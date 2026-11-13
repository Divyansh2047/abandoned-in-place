// ── Story narration — audio-gated, disk-cached server-side ──────────────────
// Shared by the Story Vault's projectionist: a cue's slot is sized from the
// REAL duration of its synthesized audio (X-Audio-Duration), and the film
// clock physically cannot advance past a cue while its narration is still
// speaking — no sentence is ever cut mid-breath. Captions still lead when
// audio is late (instant-first), and the ambient score is synthesized in the
// browser. Extracted from the old Triple Feature, unchanged in spirit.

export type Narr = { url: string; dur: number };
const narrCache = new Map<string, Narr>();
const narrInflight = new Map<string, Promise<Narr | null>>();

export function narrKey(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return `n${h.toString(36)}`;
}

/** Measure an object URL's duration client-side (header fallback). */
function measureAudio(url: string): Promise<number> {
  return new Promise((resolve) => {
    const a = new Audio();
    const done = (v: number) => {
      a.src = "";
      resolve(v);
    };
    const timer = window.setTimeout(() => done(0), 3500);
    a.addEventListener("loadedmetadata", () => {
      window.clearTimeout(timer);
      done(Number.isFinite(a.duration) ? a.duration : 0);
    });
    a.addEventListener("error", () => {
      window.clearTimeout(timer);
      done(0);
    });
    a.src = url;
  });
}

/** Rough spoken-seconds estimate (matches the server's slot math). */
export function narrEstimate(words: number): number {
  return words / 2.55 + 0.7;
}

async function fetchNarration(text: string, prio: "high" | "low"): Promise<Narr | null> {
  const key = narrKey(text);
  const hit = narrCache.get(key);
  if (hit) return hit;
  const running = narrInflight.get(key);
  if (running) return running;
  const job = (async () => {
    try {
      const r = await fetch("/api/reel-narration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice: "jam", speed: 1.0, prio }),
      });
      if (!r.ok) return null;
      const header = parseFloat(r.headers.get("X-Audio-Duration") ?? "0");
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      let dur = Number.isFinite(header) && header > 0 ? header : 0;
      if (!dur) dur = await measureAudio(url);
      const item: Narr = { url, dur: dur || narrEstimate(text.trim().split(/\s+/).length) };
      if (narrCache.size > 120) {
        const oldest = narrCache.keys().next().value;
        if (oldest) {
          const old = narrCache.get(oldest);
          if (old) URL.revokeObjectURL(old.url);
          narrCache.delete(oldest);
        }
      }
      narrCache.set(key, item);
      return item;
    } catch {
      return null;
    } finally {
      narrInflight.delete(key);
    }
  })();
  narrInflight.set(key, job);
  return job;
}

/** Prime the cache without sound. "high" = pre-roll lane (a theater is waiting on this line). */
export function primeNarration(text: string, prio: "high" | "low" = "low"): Promise<Narr | null> {
  return fetchNarration(text, prio);
}

export function cachedNarration(text: string): Narr | undefined {
  return narrCache.get(narrKey(text));
}

// the narration gate — the projectionist reads this every frame.
// `until` is a failsafe timestamp: a broken/stalled voice can never freeze
// the film for longer than the estimate + grace.
const gate = { hold: false, key: "", until: 0 };

let currentAudio: HTMLAudioElement | null = null;
let currentKey = "";

// A pre-loaded, not-yet-played element for an upcoming cue. Warm during the
// previous line / lead beat so playCue starts with zero media lag.
let warmedAudio: { key: string; el: HTMLAudioElement } | null = null;

function releaseGate(key: string) {
  if (gate.key === key) gate.hold = false;
}

/** True while narration audio is actually sounding (drives EVA-1's mouth). */
export function narrationSpeaking(): boolean {
  if (!gate.hold) return false;
  if (currentAudio) return !currentAudio.paused;
  return true; // browser-speech fallback path
}

/** Live read-only view of the narration gate (the projectionist polls it). */
export function narrationGate(): { hold: boolean; key: string; until: number } {
  return gate;
}

export function stopNarration() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.removeAttribute("src");
    currentAudio.load();
    currentAudio = null;
  }
  currentKey = "";
  gate.hold = false;
  gate.key = "";
  warmedAudio = null;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
}

export function pauseNarration() {
  if (currentAudio) currentAudio.pause();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.pause();
    } catch {
      /* ignore */
    }
  }
}

function browserSpeak(text: string, key: string) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.02;
    u.pitch = 0.92;
    u.volume = 0.9;
    gate.key = key;
    gate.hold = true;
    gate.until = performance.now() + narrEstimate(text.trim().split(/\s+/).length) + 8;
    u.addEventListener("end", () => releaseGate(key));
    u.addEventListener("error", () => releaseGate(key));
    window.speechSynthesis.speak(u);
  } catch {
    /* silent */
  }
}

/** Pre-load an audio element for a cached line; playCue reuses it verbatim. */
export function warmCue(text: string) {
  const key = narrKey(text);
  const cached = narrCache.get(key);
  if (!cached || currentKey === key) return;
  if (warmedAudio?.key === key) return;
  if (warmedAudio && warmedAudio.key !== key) warmedAudio = null;
  try {
    const el = new Audio(cached.url);
    el.preload = "auto";
    el.load();
    warmedAudio = { key, el };
  } catch {
    /* ignore */
  }
}

function startAudio(url: string, key: string, dur = 0) {
  let a: HTMLAudioElement;
  if (warmedAudio && warmedAudio.key === key) {
    a = warmedAudio.el;
    warmedAudio = null;
  } else {
    a = new Audio(url);
  }
  a.volume = 0.94;
  currentAudio = a;
  currentKey = key;
  gate.key = key;
  gate.hold = true;
  gate.until = performance.now() + (dur > 0 ? dur + 4 : 30);
  a.addEventListener("ended", () => {
    if (currentAudio === a) releaseGate(key);
  });
  a.addEventListener("error", () => {
    if (currentAudio === a) releaseGate(key);
  });
  void a.play().catch(() => {
    releaseGate(key);
  });
}

/** Play (or join) the narration for one cue. Captions lead; voice follows. */
export function playCue(text: string) {
  const key = narrKey(text);
  if (currentAudio && currentKey === key) {
    void currentAudio.play().catch(() => releaseGate(key));
    return;
  }
  if (currentAudio || currentKey) stopNarration();
  gate.key = key;
  gate.hold = false;
  currentKey = key;
  const cached = narrCache.get(key);
  if (cached) {
    startAudio(cached.url, key, cached.dur);
    return;
  }
  // instant-first: captions lead; the real voice joins as soon as it exists
  void fetchNarration(text, "high").then((n) => {
    if (currentKey !== key) return;
    if (n) startAudio(n.url, key, n.dur);
    else browserSpeak(text, key);
  });
}

// ── ambient score — synthesized in-browser, no assets ───────────────────────
export function createAmbient() {
  type Ctx = AudioContext & { __reelNodes?: { master: GainNode; stop: () => void } };
  let ctx: Ctx | null = null;

  const boot = () => {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const c = new AC() as Ctx;
    const master = c.createGain();
    master.gain.value = 0;
    master.connect(c.destination);

    const o1 = c.createOscillator();
    o1.type = "sine";
    o1.frequency.value = 54;
    const o2 = c.createOscillator();
    o2.type = "sine";
    o2.frequency.value = 54 * 1.008;
    const og = c.createGain();
    og.gain.value = 0.5;
    o1.connect(og);
    o2.connect(og);
    og.connect(master);

    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      data[i] = last * 3.5;
    }
    const noise = c.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const nf = c.createBiquadFilter();
    nf.type = "lowpass";
    nf.frequency.value = 210;
    const ng = c.createGain();
    ng.gain.value = 0.16;
    noise.connect(nf);
    nf.connect(ng);

    const lfo = c.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoG = c.createGain();
    lfoG.gain.value = 0.011;
    lfo.connect(lfoG);
    lfoG.connect(master.gain);

    o1.start();
    o2.start();
    noise.start();
    lfo.start();
    c.__reelNodes = {
      master,
      stop: () => {
        try {
          o1.stop();
          o2.stop();
          noise.stop();
          lfo.stop();
        } catch {
          /* already stopped */
        }
      },
    };
    return c;
  };

  return {
    on() {
      if (!ctx) {
        ctx = boot() as Ctx | null;
        if (!ctx) return;
      }
      void ctx.resume();
      const master = ctx.__reelNodes?.master;
      if (master) master.gain.setTargetAtTime(0.05, ctx.currentTime, 0.8);
    },
    off() {
      if (!ctx) return;
      const master = ctx.__reelNodes?.master;
      if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
    },
  };
}
