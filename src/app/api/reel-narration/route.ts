import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs";
import path from "path";

// ── Reel narration — disk-cached, duration-tagged synthesis ─────────────────
// The Triple Feature asks for every narration line with its EXACT duration so
// the film's cue slots can be sized from the real audio (a sentence is never
// cut mid-breath). Audio is cached on disk under .cache/narration so a line is
// synthesized once per machine, not once per page view.
//
// It reuses the same safety posture as /api/tts: a strict serial queue, a
// pacing gap for background work, priority for "a human is waiting" lines,
// and fast-fail during provider cooldowns.

const CACHE_DIR = path.join(process.cwd(), ".cache", "narration");
const ALLOWED_VOICES = new Set(["tongtong", "chuichui", "xiaochen", "jam", "kazi", "douji", "luodo"]);

let zaiPromise: Promise<Awaited<ReturnType<typeof import("z-ai-web-dev-sdk").default.create>>> | null = null;
function getZAI() {
  if (!zaiPromise) {
    zaiPromise = import("z-ai-web-dev-sdk").then((m) => m.default.create());
  }
  return zaiPromise;
}
void getZAI().catch(() => undefined);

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

// Background spooling never fires two synths closer together than this gap;
// the current cue ("high") barely pauses.
const GAP_MS = 2300;
const GAP_HIGH_MS = 250;
let lastSynthAt = 0;
async function paced(prio: "high" | "low") {
  const wait = lastSynthAt + (prio === "high" ? GAP_HIGH_MS : GAP_MS) - Date.now();
  if (wait > 0) await sleep(wait);
  lastSynthAt = Date.now();
}

let cooldownUntil = 0;
const COOLDOWN_MS = 20000;

function ensureCacheDir() {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  } catch {
    /* exists */
  }
}

/** Parse a RIFF/WAVE buffer's exact playback seconds (0 when unknown). */
function wavDuration(buf: Buffer): number {
  try {
    if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF") return 0;
    let off = 12;
    let byteRate = 0;
    let dataSize = 0;
    while (off + 8 <= buf.length) {
      const id = buf.toString("ascii", off, off + 4);
      const size = buf.readUInt32LE(off + 4);
      if (id === "fmt ") byteRate = buf.readUInt32LE(off + 16);
      if (id === "data") {
        dataSize = Math.min(size, buf.length - off - 8);
        break;
      }
      off += 8 + size + (size % 2);
    }
    if (!byteRate || !dataSize) return 0;
    return dataSize / byteRate;
  } catch {
    return 0;
  }
}

function audioResponse(buf: Buffer, cacheState: string) {
  const dur = wavDuration(buf);
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "audio/wav",
      "Content-Length": String(buf.length),
      "Cache-Control": "public, max-age=604800, immutable",
      "X-Audio-Duration": dur > 0 ? dur.toFixed(3) : "",
      "X-Reel-Cache": cacheState,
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

    const text = (body.text ?? "").replace(/\s+/g, " ").trim().slice(0, 600);
    if (!text) {
      return NextResponse.json({ error: "text is required" }, { status: 400 });
    }

    const voice = ALLOWED_VOICES.has(body.voice ?? "") ? (body.voice as string) : "jam";
    const speed = Math.min(2, Math.max(0.5, typeof body.speed === "number" ? body.speed : 1.0));
    const prio = body.prio === "high" ? "high" : "low";

    ensureCacheDir();
    const hash = crypto.createHash("sha1").update(`${voice}|${speed}|${text}`).digest("hex");
    const file = path.join(CACHE_DIR, `${hash}.wav`);

    // Disk hit — this is what makes the second viewing perfectly synced.
    const hit = await fs.promises.readFile(file).catch(() => null);
    if (hit) return audioResponse(hit, "disk-hit");

    if (prio === "low" && Date.now() < cooldownUntil) {
      return NextResponse.json({ error: "voice provider is cooling down" }, { status: 503 });
    }

    const synth = enqueueSynth(async () => {
      await paced(prio);
      const zai = await getZAI();
      let response: Response | null = null;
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
          const throttled = msg.includes("429") || msg.toLowerCase().includes("too many requests");
          if (throttled) cooldownUntil = Date.now() + COOLDOWN_MS;
          if (attempt < 1 && throttled) {
            await sleep(900);
            continue;
          }
          throw err;
        }
      }
      if (!response) throw new Error("tts unavailable");
      const buf = Buffer.from(new Uint8Array(await response.arrayBuffer()));
      if (buf.length === 0) throw new Error("empty audio");
      cooldownUntil = 0;
      return buf;
    }, prio);

    const buffer = await synth;
    // best-effort persist; a read-only filesystem just means no disk cache
    await fs.promises.writeFile(file, buffer).catch(() => undefined);
    return audioResponse(buffer, "miss");
  } catch (error) {
    console.error("[reel-narration] failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "tts failed" },
      { status: 503 },
    );
  }
}
