import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

// In-memory voice cache so the same line is never synthesized twice.
const cache = new Map<string, Buffer>();
const MAX_CACHE = 300;

// Synthesis jobs currently running or queued, keyed by cache key — a warm-up
// request and a "the human just clicked" request for the same line must never
// synthesize twice.
const inflightSynth = new Map<string, Promise<Buffer>>();

let zaiPromise: Promise<Awaited<ReturnType<typeof import("z-ai-web-dev-sdk").default.create>>> | null = null;
function getZAI() {
  if (!zaiPromise) {
    zaiPromise = import("z-ai-web-dev-sdk").then((m) => m.default.create());
  }
  return zaiPromise;
}
// Bootstrap the SDK while the first request is still parsing, so the very
// first synthesis never pays the client-initialization cost twice.
void getZAI().catch(() => undefined);

const ALLOWED_VOICES = new Set(["tongtong", "chuichui", "xiaochen", "jam", "kazi", "douji", "luodo"]);

// One synthesis at a time. The voice provider rate-limits hard; a serial
// queue keeps a burst of requests (fast scrolling across sections) from
// tripping 429 storms that used to knock every line into the fallback voice.
//
// It is a PRIORITY queue: a "high" request means a human just clicked and is
// staring at a silent astronaut — it jumps ahead of every queued warm-up.
// Without this, background prefetch bursts park the visitor's own line behind
// 3-4 synths (the old 4-5 second voice delay).
type SynthTask = { run: () => Promise<Buffer>; resolve: (b: Buffer) => void; reject: (e: unknown) => void };
const synthQueue: SynthTask[] = [];
let synthBusy = false;

function pumpSynth() {
  if (synthBusy) return;
  const task = synthQueue.shift();
  if (!task) return;
  synthBusy = true;
  task
    .run()
    .then(task.resolve, task.reject)
    .finally(() => {
      synthBusy = false;
      pumpSynth();
    });
}

function enqueueSynth(task: () => Promise<Buffer>, prio: "high" | "low"): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const entry: SynthTask = { run: task, resolve, reject };
    if (prio === "high") synthQueue.unshift(entry);
    else synthQueue.push(entry);
    pumpSynth();
  });
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

// The provider throttles bursts hard (429 storms used to turn a 1s synth into
// a 22s retry spiral). Never start two synths closer together than the gap.
// The gap is only for BACKGROUND warm-ups: a "high" request means a human
// just clicked and is staring at a silent astronaut, so it barely pauses —
// waiting 2.5 seconds of pacing before even TRYING was a chief cause of the
// old 4-5 second voice delay.
const SYNTH_GAP_MS = 2500;
const SYNTH_GAP_HIGH_MS = 250;
let lastSynthAt = 0;
async function pacedSynth(prio: "high" | "low") {
  const gap = prio === "high" ? SYNTH_GAP_HIGH_MS : SYNTH_GAP_MS;
  const wait = lastSynthAt + gap - Date.now();
  if (wait > 0) await sleep(wait);
  lastSynthAt = Date.now();
}

// When the provider refuses lines, background (warm-up) jobs fast-fail for a
// while instead of piling onto the queue ahead of a real visitor click.
let providerCooldownUntil = 0;
const COOLDOWN_MS = 20000;

function audioResponse(buf: Buffer, cacheState: string) {
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "audio/wav",
      "Content-Length": String(buf.length),
      "Cache-Control": "public, max-age=604800",
      "X-Voice-Cache": cacheState,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      text?: string;
      voice?: string;
      speed?: number;
      prio?: string;
    };

    const text = (body.text ?? "").replace(/\s+/g, " ").trim().slice(0, 900);
    if (!text) {
      return NextResponse.json({ error: "text is required" }, { status: 400 });
    }

    const voice = ALLOWED_VOICES.has(body.voice ?? "") ? (body.voice as string) : "jam";
    const speedRaw = typeof body.speed === "number" ? body.speed : 1.0;
    const speed = Math.min(2.0, Math.max(0.5, speedRaw));
    const prio = body.prio === "high" ? "high" : "low";

    const key = crypto.createHash("sha1").update(`${voice}|${speed}|${text}`).digest("hex");
    const hit = cache.get(key);
    if (hit) return audioResponse(hit, "hit");

    const running = inflightSynth.get(key);
    if (running) return audioResponse(await running, "dedup");

    // Throttled provider + low-prio warm-up = 503 right away. Human clicks
    // ("high") always get their swing at the provider.
    if (prio === "low" && Date.now() < providerCooldownUntil) {
      return NextResponse.json({ error: "voice provider is cooling down" }, { status: 503 });
    }

    const synth = enqueueSynth(async () => {
      await pacedSynth(prio);
      const zai = await getZAI();
      let response: Response | null = null;
      // Patient retries on transient rate-limits from the voice provider.
      // Only TWO attempts: a throttled account must not hog the serial worker
      // (the client has a browser-voice parachute for failed lines).
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          response = await zai.audio.tts.create({
            input: text,
            voice,
            speed,
            response_format: "wav",
            stream: false,
          });
          break;
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes("429") || msg.toLowerCase().includes("too many requests")) {
            providerCooldownUntil = Date.now() + COOLDOWN_MS;
          }
          if (attempt < 1 && (msg.includes("429") || msg.toLowerCase().includes("too many requests"))) {
            await sleep(900);
            continue;
          }
          throw err;
        }
      }
      if (!response) throw new Error("tts unavailable");

      const arrayBuffer = await response.arrayBuffer();
      const buf = Buffer.from(new Uint8Array(arrayBuffer));
      if (buf.length === 0) throw new Error("empty audio");
      providerCooldownUntil = 0; // provider is healthy again
      return buf;
    }, prio);

    inflightSynth.set(key, synth);
    try {
      const buffer = await synth;

      if (cache.size >= MAX_CACHE) {
        const oldest = cache.keys().next().value;
        if (oldest) cache.delete(oldest);
      }
      cache.set(key, buffer);

      return audioResponse(buffer, "miss");
    } finally {
      inflightSynth.delete(key);
    }
  } catch (error) {
    console.error("[tts] failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "tts failed" },
      { status: 503 },
    );
  }
}
