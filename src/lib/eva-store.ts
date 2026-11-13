"use client";

// ── EVA-1 mission state ──────────────────────────────────────────────────────
// Global, persisted store for the astronaut docent: which sections the visitor
// has toured, which lessons they completed, voice preference — plus the gear
// stages those unlock. Also exports the high-frequency cursor sensor (a plain
// mutable object read inside the 3D render loop, never through React state)
// and the voice playback engine used by the speech bubble.

import { create } from "zustand";

// ── Cursor sensor (module-level, zero re-renders) ────────────────────────────
export const evaCursor = {
  // Normalised to viewport centre: -1..1 on both axes.
  nx: 0,
  ny: 0,
  // Absolute viewport pixels of the last pointer position.
  px: 0,
  py: 0,
  active: false,
};

export function installCursorSensor() {
  if (typeof window === "undefined") return () => {};
  const onMove = (e: PointerEvent) => {
    evaCursor.px = e.clientX;
    evaCursor.py = e.clientY;
    evaCursor.nx = (e.clientX / window.innerWidth) * 2 - 1;
    evaCursor.ny = (e.clientY / window.innerHeight) * 2 - 1;
    evaCursor.active = true;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => window.removeEventListener("pointermove", onMove);
}

// ── Gear ladder ──────────────────────────────────────────────────────────────
export type GearInfo = {
  id: number;
  name: string;
  icon: string;
  desc: string;
};

export const GEAR_LADDER: GearInfo[] = [
  { id: 1, name: "Archive Patch", icon: "🎖", desc: "Sewn on after touring 2 wings of the archive." },
  { id: 2, name: "Telemetry Beacon", icon: "📡", desc: "Antenna uplink unlocked — 4 wings toured." },
  { id: 3, name: "MMU Jetpack", icon: "🚀", desc: "Manned Maneuvering Unit — 6 wings toured." },
  { id: 4, name: "Holo-Tablet", icon: "📟", desc: "Field research kit — 1 lesson taught." },
  { id: 5, name: "Curator's Laurel", icon: "🏆", desc: "Full docent honours — 3 lessons taught." },
];

export function gearStageFor(visited: number, lessons: number, quizPerfect: boolean): number {
  let stage = 0;
  if (visited >= 2) stage = 1;
  if (visited >= 4) stage = 2;
  if (visited >= 6) stage = 3;
  if (lessons >= 1) stage = Math.max(stage, 4);
  if (lessons >= 3 || quizPerfect) stage = 5;
  return stage;
}

// ── Persisted progress store ─────────────────────────────────────────────────
type EvaState = {
  visited: string[]; // section ids toured
  lessons: string[]; // lesson ids completed
  quizPerfect: boolean;
  voiceOn: boolean;
  metBefore: boolean;
  hydrate: () => void;
  markVisited: (id: string) => boolean; // returns true when new
  completeLesson: (id: string) => boolean;
  setQuizPerfect: (perfect: boolean) => void;
  toggleVoice: () => void;
  setMet: () => void;
};

const KEY = "eva-progress-v1";

function load(): Pick<EvaState, "visited" | "lessons" | "quizPerfect" | "voiceOn" | "metBefore"> {
  if (typeof window === "undefined") {
    return { visited: [], lessons: [], quizPerfect: false, voiceOn: true, metBefore: false };
  }
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) throw new Error("empty");
    const p = JSON.parse(raw) as Partial<ReturnType<typeof load>>;
    return {
      visited: Array.isArray(p.visited) ? p.visited : [],
      lessons: Array.isArray(p.lessons) ? p.lessons : [],
      quizPerfect: !!p.quizPerfect,
      voiceOn: p.voiceOn !== false,
      metBefore: !!p.metBefore,
    };
  } catch {
    return { visited: [], lessons: [], quizPerfect: false, voiceOn: true, metBefore: false };
  }
}

export const useEvaProgress = create<EvaState>((set, get) => ({
  ...load(),
  hydrate: () => set(load()),
  markVisited: (id) => {
    if (get().visited.includes(id)) return false;
    const visited = [...get().visited, id];
    set({ visited });
    save({ ...get() });
    return true;
  },
  completeLesson: (id) => {
    if (get().lessons.includes(id)) return false;
    const lessons = [...get().lessons, id];
    set({ lessons });
    save({ ...get() });
    return true;
  },
  setQuizPerfect: (perfect) => {
    if (perfect === get().quizPerfect) return;
    set({ quizPerfect: perfect });
    save({ ...get() });
  },
  toggleVoice: () => {
    set({ voiceOn: !get().voiceOn });
    save({ ...get() });
  },
  setMet: () => {
    if (get().metBefore) return;
    set({ metBefore: true });
    save({ ...get() });
  },
}));

function save(p: { visited: string[]; lessons: string[]; quizPerfect: boolean; voiceOn: boolean; metBefore: boolean }) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        visited: p.visited,
        lessons: p.lessons,
        quizPerfect: p.quizPerfect,
        voiceOn: p.voiceOn,
        metBefore: p.metBefore,
      }),
    );
  } catch {
    /* storage unavailable */
  }
}

// ── Audio unlock (browsers require a gesture before sound) ───────────────────
let audioArmed = false;
const armedCallbacks = new Set<() => void>();

export function isAudioArmed() {
  return audioArmed;
}

// Run cb the moment the audio channel opens (immediately if already armed).
export function onAudioArmed(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (audioArmed) {
    cb();
    return () => {};
  }
  armedCallbacks.add(cb);
  return () => armedCallbacks.delete(cb);
}

function armAudio() {
  if (audioArmed) return;
  audioArmed = true;
  // Flush the speech queue: utterances attempted before this moment were
  // silently blocked by autoplay policy and must never blurt out mid-visit
  // now that sound is allowed.
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* noop */
    }
  }
  const cbs = [...armedCallbacks];
  armedCallbacks.clear();
  for (const cb of cbs) {
    try {
      cb();
    } catch {
      /* listener errors never break the unlock */
    }
  }
}

export function installAudioUnlock() {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("pointerdown", armAudio, { capture: true });
  window.addEventListener("keydown", armAudio, { capture: true });
  window.addEventListener("touchstart", armAudio, { capture: true, passive: true });
  return () => {
    window.removeEventListener("pointerdown", armAudio, { capture: true });
    window.removeEventListener("keydown", armAudio, { capture: true });
    window.removeEventListener("touchstart", armAudio);
  };
}

// ── Film hold (one microphone in the museum) ─────────────────────────────────
// While any theater is actually rolling a film (Mission Reels, Story Vault),
// EVA-1 hands over the airwaves: her current line is cut and no new line is
// voiced until the film stops. The theaters register themselves by owner id;
// the hold ends when every owner has released.

const filmHolds = new Set<string>();

/** A theater claims (held=true) or releases (held=false) the microphone. */
export function setFilmHold(owner: string, held: boolean) {
  if (held) {
    if (filmHolds.has(owner)) return;
    filmHolds.add(owner);
    // The film just claimed the room — cut whatever EVA-1 was mid-saying.
    if (filmHolds.size === 1) stopVoice();
  } else {
    filmHolds.delete(owner);
  }
}

/** True while at least one film is rolling (EVA-1 must stay silent). */
export function isFilmHeld(): boolean {
  return filmHolds.size > 0;
}

// ── Voice engine ─────────────────────────────────────────────────────────────
// House rules: ONE voice, ever, and the first word lands in well under a
// second — no exceptions. Priority order:
//   1. A pre-cached provider line plays instantly (the nice voice).
//   2. Anything NOT cached is spoken by the browser's built-in voice THE SAME
//      FRAME while the provider copy is fetched in the background for next
//      time. A visitor never waits on a synth to start hearing the museum.
// Long narrations still stream in sentence-sized chunks so pre-cached lines
// sound seamless, and fallbackSpeak() is token + watchdog guarded so a stale
// or silently-blocked browser voice can never hang or overlap (the old
// overlapping-speech bug).

const VOICE = "jam";
const blobCache = new Map<string, string>();
const inflightChunks = new Map<string, Promise<string | null>>();
let currentAudio: HTMLAudioElement | null = null;
let currentAbort: AbortController | null = null;
let speakToken = 0;
// Mirrors the server's provider cooldown: while the voice provider is being
// throttled, background warm-up fetches fail fast client-side — no network
// noise, no wasted quota. Real clicks ("high") always get to try.
let warmCooldownUntil = 0;
const WARM_COOLDOWN_MS = 20000;

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

function spoken(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, 900);
}

// Split into sentence-ish chunks. Chunk 0 is ALWAYS a single sentence — the
// shorter it is, the faster the provider synthesizes it and the sooner the
// visitor hears the first words. Later chunks may merge crumbs to reduce the
// little gaps between sentences.
function splitChunks(text: string): string[] {
  const clean = spoken(text);
  if (!clean) return [];
  const parts = clean.match(/[^.!?…]+[.!?…]+["']?\s*|[^.!?…]+$/g) ?? [clean];
  const chunks: string[] = [];
  for (const raw of parts) {
    const p = raw.trim();
    if (!p) continue;
    const last = chunks[chunks.length - 1];
    // Crumb fragments merge forward — but never into chunk 0, whose whole job
    // is to be tiny enough to synthesize near-instantly.
    if (last && chunks.length > 1 && (last.length < 40 || p.length < 25) && last.length + p.length <= 240) {
      chunks[chunks.length - 1] = `${last} ${p}`;
    } else {
      chunks.push(p);
    }
  }
  return chunks;
}

async function fetchChunk(chunk: string, signal: AbortSignal, prio: "high" | "low" = "low"): Promise<string | null> {
  const hit = blobCache.get(chunk);
  if (hit) return hit;
  const running = inflightChunks.get(chunk);
  if (running) return running;
  if (prio === "low" && Date.now() < warmCooldownUntil) return null;
  const task = (async () => {
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: chunk, voice: VOICE, speed: 1.0, prio }),
        signal,
      });
      if (!res.ok) {
        if (res.status === 503) warmCooldownUntil = Date.now() + WARM_COOLDOWN_MS;
        throw new Error(`tts ${res.status}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      blobCache.set(chunk, url);
      if (blobCache.size > 240) {
        const oldest = blobCache.keys().next().value;
        if (oldest) {
          const old = blobCache.get(oldest);
          if (old) URL.revokeObjectURL(old);
          blobCache.delete(oldest);
        }
      }
      return url;
    } catch {
      return null;
    } finally {
      inflightChunks.delete(chunk);
    }
  })();
  inflightChunks.set(chunk, task);
  return task;
}

// Warm the cache without making a sound — call this the moment a line is
// likely to be spoken so the real playVoice() starts almost instantly.
// NOTE: this deliberately does NOT require the audio unlock — downloading
// audio is never blocked by the browser, only playing it is.
export function prefetchVoice(text: string) {
  if (typeof window === "undefined") return;
  const chunks = splitChunks(text);
  if (!chunks.length) return;
  const quiet = new AbortController();
  for (const chunk of chunks.slice(0, 3)) {
    void fetchChunk(chunk, quiet.signal).catch(() => undefined);
  }
}

// Background cache filler for lines the visitor will probably hear soon.
// Walks the list two fetches at a time so it never floods the server; every
// request is "low" priority, so a live click always overtakes it. If the
// provider starts refusing lines (throttled account), the pump trips a
// circuit breaker and stops — real clicks keep their high-priority lane.
export function warmVoiceEssentials(lines: string[]) {
  if (typeof window === "undefined") return;
  const todo: string[] = [];
  for (const line of lines) {
    for (const chunk of splitChunks(line)) {
      if (!blobCache.has(chunk) && !inflightChunks.has(chunk)) todo.push(chunk);
    }
  }
  const controller = new AbortController();
  let cursor = 0;
  let active = 0;
  let consecutiveFailures = 0;
  const pump = () => {
    if (consecutiveFailures >= 3) {
      todo.length = 0; // breaker tripped — stop warming, let clicks speak
      return;
    }
    while (active < 2 && cursor < todo.length) {
      const chunk = todo[cursor++];
      active += 1;
      fetchChunk(chunk, controller.signal)
        .catch(() => null)
        .then((ok) => {
          consecutiveFailures = ok ? 0 : consecutiveFailures + 1;
        })
        .finally(() => {
          active -= 1;
          pump();
        });
    }
  };
  pump();
}

export function stopVoice() {
  speakToken += 1;
  if (currentAbort) {
    currentAbort.abort();
    currentAbort = null;
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = "";
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* noop */
    }
  }
}

// How a playback attempt ended:
//  "played"  — sound really started (and ran to the end or was replaced)
//  "blocked" — the browser refuses sound until the visitor interacts
//  "failed"  — genuine playback error (bad blob, decode failure…)
type PlayResult = "played" | "blocked" | "failed";

function playUrl(url: string): Promise<PlayResult> {
  return new Promise((resolve) => {
    const audio = new Audio(url);
    currentAudio = audio;
    const done = (result: PlayResult) => {
      audio.onended = null;
      audio.onerror = null;
      if (currentAudio === audio) currentAudio = null;
      resolve(result);
    };
    audio.onended = () => done("played");
    audio.onerror = () => done("failed");
    audio.play().then(
      () => undefined,
      (err?: DOMException) => done(err?.name === "NotAllowedError" ? "blocked" : "failed"),
    );
  });
}

export async function playVoice(text: string, onEnded?: () => void): Promise<boolean> {
  // A film owns the microphone right now — EVA-1 mouths nothing. Her bubble
  // still types (captions lead), but the airwaves belong to the theater.
  if (isFilmHeld()) {
    onEnded?.();
    return false;
  }
  stopVoice();
  const token = speakToken;
  const stale = () => token !== speakToken;
  const chunks = splitChunks(text);
  if (chunks.length === 0) {
    onEnded?.();
    return false;
  }

  // Hand everything from chunk `from` to the instant browser voice. Used the
  // moment the provider can't keep up — the visitor hears words the same
  // frame instead of staring at a silent, flapping astronaut.
  const browserFrom = (from: number) => {
    if (stale()) return;
    fallbackSpeak(chunks.slice(from).join(" "), () => {
      if (!stale()) onEnded?.();
    });
  };

  // No interaction yet? Most browsers refuse to make sound, but we STILL try
  // (autoplay-permitted browsers and Firefox's speech engine speak instantly)
  // and warm every chunk in the background so the unlock replay — the line
  // the guide re-queues on first tap — starts with zero fetching.
  if (!audioArmed) {
    const quiet = new AbortController();
    for (const chunk of chunks) {
      void fetchChunk(chunk, quiet.signal).catch(() => undefined);
    }
  }

  const abort = new AbortController();
  currentAbort = abort;

  for (let i = 0; i < chunks.length; i++) {
    if (stale()) return false;
    const cached = blobCache.get(chunks[i]);
    if (cached) {
      // Start the next sentence's fetch NOW (it rides the high lane — a gap
      // mid-line is audible) so the chain never stalls between sentences.
      if (i + 1 < chunks.length && !blobCache.has(chunks[i + 1])) {
        void fetchChunk(chunks[i + 1], abort.signal, "high").catch(() => undefined);
      }
      const result = await playUrl(cached);
      if (stale()) return false;
      if (result === "blocked") {
        // Sound exists but the visitor hasn't unlocked it yet — the guide
        // replays this line on first tap. Warm what we can meanwhile.
        for (const chunk of chunks.slice(i)) {
          void fetchChunk(chunk, abort.signal).catch(() => undefined);
        }
        onEnded?.();
        return false;
      }
      if (result === "failed") {
        abort.abort();
        browserFrom(i);
        return true;
      }
      continue;
    }

    // Not cached. For the FIRST sentence there is exactly one correct answer:
    // speak it with the browser voice right now (the provider copy is being
    // fetched in the background for next time). Mid-line, give a background
    // fetch a brief grace period before switching voices.
    if (i === 0) {
      void fetchChunk(chunks[0], abort.signal, "high").catch(() => undefined);
      for (const chunk of chunks.slice(1)) {
        void fetchChunk(chunk, abort.signal).catch(() => undefined);
      }
      browserFrom(0);
      return true;
    }
    const url = await Promise.race([
      fetchChunk(chunks[i], abort.signal, "high"),
      sleep(600).then(() => null),
    ]);
    if (stale()) return false;
    if (!url) {
      abort.abort();
      browserFrom(i);
      return true;
    }
    const result = await playUrl(url);
    if (stale()) return false;
    if (result === "blocked") {
      onEnded?.();
      return false;
    }
    if (result === "failed") {
      abort.abort();
      browserFrom(i);
      return true;
    }
  }
  onEnded?.();
  return true;
}

function fallbackSpeak(text: string, onEnded?: () => void): boolean {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      onEnded?.();
      return false;
    }
    let fired = false;
    const finish = () => {
      if (fired) return;
      fired = true;
      onEnded?.();
    };
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.04;
    u.pitch = 0.92;
    u.volume = 0.9;
    // Watchdog: some browsers swallow a blocked utterance without ever firing
    // onend/onerror — the mouth must never flap forever, and the guide's
    // speaking state must always settle.
    const cap = window.setTimeout(finish, 1800 + text.length * 85);
    u.onend = () => {
      window.clearTimeout(cap);
      finish();
    };
    u.onerror = () => {
      window.clearTimeout(cap);
      finish();
    };
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    onEnded?.();
    return false;
  }
}
