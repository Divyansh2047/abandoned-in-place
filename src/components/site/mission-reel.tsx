"use client";

// ── The Triple Feature — three 5-minute 3D films, rendered live ─────────────
// An in-museum cinema with three reels: THE MOON, MARS and DEEP SPACE. Six
// chapters each, drawn live in WebGL (reel-scenes.tsx). The projectionist is
// AUDIO-GATED: a narration cue's slot is sized from the real duration of its
// synthesized audio (X-Audio-Duration), and the film clock physically cannot
// advance past a cue while its narration is still speaking — no sentence is
// ever cut mid-breath. Captions still lead when audio is late (instant-first),
// and the ambient score is synthesized in the browser.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Film,
  Globe,
  Loader2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { setFilmHold } from "@/lib/eva-store";
import { ChapterGate, ChapterScene, FilmCamera, FilmStars } from "@/components/site/reel-scenes";
import {
  FILMS,
  buildTimeline,
  estimateDur,
  fmtReel,
  locateTimeline,
  reelClock,
  reelSetFilm,
  reelSetReduced,
  reelSetTime,
  type ReelFilm,
  type ReelTimeline,
} from "@/lib/reel-films";

// ── narration engine — audio-gated, disk-cached server-side ──────────────────
type Narr = { url: string; dur: number };
const narrCache = new Map<string, Narr>();
const narrInflight = new Map<string, Promise<Narr | null>>();

function narrKey(text: string): string {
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
      const item: Narr = { url, dur: dur || estimateDur(text) };
      if (narrCache.size > 80) {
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

// the narration gate — the projectionist reads this every frame.
// `until` is a failsafe timestamp: a broken/stalled voice can never freeze
// the film for longer than the estimate + grace.
const gate = { hold: false, key: "", until: 0 };

let currentAudio: HTMLAudioElement | null = null;
let currentKey = "";

function releaseGate(key: string) {
  if (gate.key === key) gate.hold = false;
}

function stopNarration() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.removeAttribute("src");
    currentAudio.load();
    currentAudio = null;
  }
  currentKey = "";
  gate.hold = false;
  gate.key = "";
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
}

function pauseNarration() {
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
    gate.until = performance.now() + estimateDur(text) + 8;
    u.addEventListener("end", () => releaseGate(key));
    u.addEventListener("error", () => releaseGate(key));
    window.speechSynthesis.speak(u);
  } catch {
    /* silent */
  }
}

function startAudio(url: string, key: string, dur = 0) {
  const a = new Audio(url);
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

function playCue(text: string) {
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
function createAmbient() {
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

// ── the section ──────────────────────────────────────────────────────────────
const FILM_ICONS = [Moon, Globe, Film];

export function MissionReel({ lowTier = false }: { lowTier?: boolean }) {
  const [filmIdx, setFilmIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [cueIdx, setCueIdx] = useState(-1);
  const [soundOn, setSoundOn] = useState(true);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [spooled, setSpooled] = useState(0);
  // Audio pre-roll: true while the projector waits for the first line of a
  // reel/chapter to finish spooling, so playback starts WITH its voice.
  const [preroll, setPreroll] = useState(false);
  const prerollGen = useRef(0);
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const theaterRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const chapterIdxRef = useRef(0);
  const cueIdxRef = useRef(-1);
  const ambient = useRef<ReturnType<typeof createAmbient> | null>(null);
  const rebuildTimer = useRef<number | null>(null);
  const [tlState, setTlState] = useState<ReelTimeline>(() => buildTimeline(FILMS[0], undefined, 0));
  const tlRef = useRef<ReelTimeline>(tlState);

  const film: ReelFilm = FILMS[filmIdx];
  const total = tlState.total;
  const runnable = playing && !ended && inView && !tabHidden && !preroll;

  const getDur = useCallback((text: string) => narrCache.get(narrKey(text))?.dur ?? 0, []);

  useEffect(() => {
    reelSetReduced(reduced);
  }, [reduced]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = theaterRef.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setInView(e.isIntersecting && e.intersectionRatio > 0.2);
      },
      { threshold: [0, 0.2, 0.5] },
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);

  useEffect(() => {
    if (!ambient.current) ambient.current = createAmbient();
  }, []);

  const paint = useCallback((t: number, tot: number) => {
    if (barRef.current) barRef.current.style.width = `${Math.min(100, (t / tot) * 100)}%`;
    if (timeRef.current) timeRef.current.textContent = `${fmtReel(t)} / ${fmtReel(tot)}`;
  }, []);

  const rebuildTimeline = useCallback(
    (filmId: number, freezeBefore: number) => {
      const tl = buildTimeline(FILMS[filmId], getDur, freezeBefore);
      tlRef.current = tl;
      setTlState(tl);
    },
    [getDur],
  );

  const scheduleRebuild = useCallback(() => {
    if (rebuildTimer.current) return;
    rebuildTimer.current = window.setTimeout(() => {
      rebuildTimer.current = null;
      rebuildTimeline(reelClock.film, reelClock.chapter);
    }, 900);
  }, [rebuildTimeline]);

  // a pending spool-rebuild must never fire into an unmounted theater
  useEffect(
    () => () => {
      if (rebuildTimer.current) window.clearTimeout(rebuildTimer.current);
    },
    [],
  );

  // ── narration spooler — background, serial, disk-cached server-side ────────
  // Spooling begins the moment the theater is in view — long before the
  // visitor presses play — so the first word of narration is ready and waiting.
  useEffect(() => {
    if (!inView && !started) return;
    let alive = true;
    const f = FILMS[filmIdx];
    const texts = f.chapters.flatMap((c) => c.cues.map((cue) => cue.text));
    void (async () => {
      setSpooled(texts.filter((t) => narrCache.has(narrKey(t))).length);
      for (const text of texts) {
        if (!alive) return;
        if (!narrCache.has(narrKey(text))) {
          const n = await fetchNarration(text, "low");
          if (!alive) return;
          if (n) scheduleRebuild();
        }
        setSpooled((s) => Math.min(texts.length, s + 1));
      }
    })();
    return () => {
      alive = false;
    };
  }, [inView, started, filmIdx, scheduleRebuild]);

  // ── audio pre-roll — the “immediately audible” contract ──────────────────
  // Starting a reel (or landing on a chapter) whose first line is not spooled
  // yet holds the projector for a beat while that line is fetched at HIGH
  // priority, so the first word lands the moment the picture moves — never a
  // silent caption. A 3.2s failsafe keeps a slow provider from stalling the
  // show: past it, captions lead and the voice joins late (instant-first).
  const beginPreroll = useCallback(
    (text: string | undefined) => {
      if (!text || !soundOn || narrCache.has(narrKey(text))) {
        setPreroll(false);
        return;
      }
      const gen = ++prerollGen.current;
      setPreroll(true);
      void fetchNarration(text, "high").then(() => {
        if (prerollGen.current === gen) setPreroll(false);
      });
      window.setTimeout(() => {
        if (prerollGen.current === gen) setPreroll(false);
      }, 3200);
    },
    [soundOn],
  );

  // While this theater is rolling, EVA-1 hands over the microphone — the
  // film's narration must never fight the museum guide for the airwaves.
  useEffect(() => {
    setFilmHold("mission-reel", playing && !ended && inView && !tabHidden);
    return () => setFilmHold("mission-reel", false);
  }, [playing, ended, inView, tabHidden]);

  const endFilm = useCallback(() => {
    stopNarration();
    setPlaying(false);
    setEnded(true);
  }, []);

  // ── the projectionist — one rAF loop, audio-gated ──────────────────────────
  useEffect(() => {
    if (!runnable) return;
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const tl = tlRef.current;
      const st = locateTimeline(tl, reelClock.t);
      let adv = dt;
      // failsafe: a stalled voice can never hold the projector forever
      if (gate.hold && performance.now() > gate.until) gate.hold = false;
      // GATE: never advance past the current cue's slot while it is speaking
      if (gate.hold) {
        const ch = FILMS[reelClock.film].chapters[st.ci];
        const cueText = ch?.cues[st.cue]?.text;
        if (cueText && gate.key === narrKey(cueText)) {
          const slot = tl.chapters[st.ci];
          const isLast = st.cue >= (ch?.cues.length ?? 1) - 1;
          const boundary = isLast
            ? slot.start + slot.dur
            : slot.start + slot.cues[st.cue + 1].start;
          if (reelClock.t + adv >= boundary - 0.03) {
            adv = Math.max(0, boundary - 0.03 - reelClock.t);
          }
        }
      }
      const nt = reelClock.t + adv;
      if (nt >= tl.total - 0.02) {
        paint(tl.total, tl.total);
        endFilm();
        return;
      }
      const st2 = locateTimeline(tl, nt);
      reelSetTime(nt, st2.ci, st2.lt, st2.cue, st2.cueT, st2.cueDur);
      if (st2.ci !== chapterIdxRef.current) {
        chapterIdxRef.current = st2.ci;
        setChapterIdx(st2.ci);
      }
      if (st2.cue !== cueIdxRef.current) {
        cueIdxRef.current = st2.cue;
        setCueIdx(st2.cue);
      }
      paint(nt, tl.total);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [runnable, endFilm, paint]);

  // ── narration follows the captions, gated ──────────────────────────────────
  useEffect(() => {
    if (!runnable || !soundOn) {
      pauseNarration();
      return;
    }
    const ch = FILMS[reelClock.film].chapters[chapterIdx];
    const cue = ch?.cues[cueIdx];
    if (cue) playCue(cue.text);
  }, [runnable, soundOn, chapterIdx, cueIdx]);

  useEffect(() => {
    if (!ambient.current) return;
    if (runnable && soundOn) ambient.current.on();
    else ambient.current.off();
  }, [runnable, soundOn]);

  useEffect(() => () => stopNarration(), []);

  const applyLocation = useCallback(
    (t: number) => {
      const tl = tlRef.current;
      const st = locateTimeline(tl, t);
      reelSetTime(t, st.ci, st.lt, st.cue, st.cueT, st.cueDur);
      chapterIdxRef.current = st.ci;
      cueIdxRef.current = st.cue;
      setChapterIdx(st.ci);
      setCueIdx(st.cue);
      setEnded(false);
      paint(t, tl.total);
    },
    [paint],
  );

  const seekChapter = useCallback(
    (i: number) => {
      const fi = reelClock.film;
      const clamped = Math.max(0, Math.min(FILMS[fi].chapters.length - 1, i));
      rebuildTimeline(fi, clamped);
      applyLocation(tlRef.current.chapters[clamped].start);
      // Landing on a chapter pre-rolls its first line so the voice is there
      // the instant the picture moves.
      beginPreroll(FILMS[fi].chapters[clamped]?.cues[0]?.text);
    },
    [applyLocation, rebuildTimeline, beginPreroll],
  );

  const onSeekTrack = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    applyLocation(frac * tlRef.current.total);
  };

  const switchFilm = (i: number) => {
    if (i === filmIdx) return;
    stopNarration();
    reelSetFilm(i);
    setFilmIdx(i);
    setSpooled(0);
    rebuildTimeline(i, 0);
    reelSetTime(0, 0, 0, -1, 0, 1);
    chapterIdxRef.current = 0;
    cueIdxRef.current = -1;
    setChapterIdx(0);
    setCueIdx(-1);
    setEnded(false);
    paint(0, tlRef.current.total);
    // A new reel pre-rolls its opening line the same way.
    beginPreroll(FILMS[i].chapters[0]?.cues[0]?.text);
  };

  const togglePlay = () => {
    if (ended) {
      stopNarration();
      seekChapter(0);
      setStarted(true);
      setPlaying(true);
      return;
    }
    if (!started) {
      reelSetFilm(filmIdx);
      rebuildTimeline(filmIdx, 0);
      reelSetTime(0, 0, 0, -1, 0, 1);
      chapterIdxRef.current = 0;
      cueIdxRef.current = -1;
      setChapterIdx(0);
      setCueIdx(-1);
      setStarted(true);
      setPlaying(true);
      paint(0, tlRef.current.total);
      // Roll the opening line into the booth first, so the voice lands with
      // the picture instead of chasing it.
      beginPreroll(film.chapters[0]?.cues[0]?.text);
      return;
    }
    setPlaying((p) => {
      if (p) pauseNarration();
      return !p;
    });
  };

  const chapter = film.chapters[chapterIdx];
  const cue = chapter && cueIdx >= 0 ? chapter.cues[cueIdx] : undefined;
  const chapterSlot = tlState.chapters[chapterIdx];
  const nextFilm = FILMS[(filmIdx + 1) % FILMS.length];
  const spoolTotal = film.chapters.reduce((s, c) => s + c.cues.length, 0);
  const spooling = started && spooled < spoolTotal;
  const visibleCallouts = useMemo(() => {
    if (!chapter?.callouts) return [];
    return chapter.callouts.filter((c) => cueIdx >= 0 && c.cue <= cueIdx);
  }, [chapter, cueIdx]);

  return (
    <section
      id="reel"
      aria-label="The Triple Feature — three five minute 3D films on NASA missions"
      className="relative scroll-mt-16 py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="00½"
          kicker="The Triple Feature"
          title="Three films. Every mission."
          description="Three five-minute 3D pictures — the Moon, Mars, and everything beyond. Every frame is drawn live in WebGL, every sentence narrated end-to-end: the projector refuses to cut a line of narration mid-breath."
        />

        {/* ── reel selector ─────────────────────────────────────────────── */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3" role="tablist" aria-label="Choose a film reel">
          {FILMS.map((f, i) => {
            const Icon = FILM_ICONS[i] ?? Film;
            const active = i === filmIdx;
            return (
              <button
                key={f.id}
                role="tab"
                aria-selected={active}
                onClick={() => {
                  if (!started) setFilmIdx(i);
                  else switchFilm(i);
                }}
                className={`group flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-all ${
                  active
                    ? "border-primary/60 bg-primary/10 shadow-[0_10px_40px_-18px] shadow-primary/50"
                    : "border-border/70 bg-background/40 hover:border-primary/30 hover:bg-accent"
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    active ? "border-primary/50 bg-primary/15" : "border-border/70 bg-background/60"
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? "text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold tracking-tight ${active ? "text-foreground" : "text-foreground/90"}`}>
                    {f.title}
                  </span>
                  <span className="mt-0.5 block truncate font-label text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                    {f.chapters.length} chapters · reel {i + 1} of 3
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* ── the theater ────────────────────────────────────────────────── */}
        <div
          ref={theaterRef}
          role="region"
          aria-label={`${film.title} reel theater`}
          className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/70 bg-[#0d0a07] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]"
        >
          <Canvas
            dpr={lowTier ? [1, 1.2] : [1, 1.5]}
            camera={{ position: [0, 0.7, 7.6], fov: 45, near: 0.1, far: 90 }}
            frameloop={started && inView && !ended && !reduced ? "always" : "demand"}
            gl={{ antialias: !lowTier, alpha: true, powerPreference: "high-performance" }}
            className="absolute inset-0"
          >
            <ambientLight intensity={0.4} />
            <hemisphereLight args={["#3a3630", "#14100c", 0.5]} />
            <FilmStars low={lowTier} />
            {film.chapters.map((ch, i) => (
              <ChapterGate key={`${film.id}-${ch.id}`} idx={i} active={i === chapterIdx}>
                <ChapterScene scene={ch.scene} />
              </ChapterGate>
            ))}
            <FilmCamera />
          </Canvas>

          {/* cinema dressing */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[6%] bg-black/85" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[6%] bg-black/85" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 z-[5]"
            style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)" }}
            aria-hidden="true"
          />

          {/* chapter title card — during the opening beat */}
          <AnimatePresence>
            {started && !ended && cueIdx === -1 && chapter && (
              <motion.div
                key={`card-${filmIdx}-${chapterIdx}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.5 } }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
              >
                <p className="font-label text-[10px] uppercase tracking-[0.42em] text-primary/90">
                  {film.title} · {film.subtitle}
                </p>
                <h3 className="mt-3 text-4xl font-semibold tracking-tight text-foreground drop-shadow-lg sm:text-6xl">
                  {chapter.title.toUpperCase()}
                </h3>
                <p className="mt-2 font-label text-[11px] uppercase tracking-[0.32em] text-muted-foreground">
                  Chapter {String(chapterIdx + 1).padStart(2, "0")} · {chapter.years}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* running indicator + spool chip */}
          {started && !ended && (
            <div className="absolute right-4 top-[9%] z-10 flex items-center gap-3" aria-hidden="true">
              {spooling && (
                <span className="flex items-center gap-1.5 rounded-full border border-border/60 bg-black/45 px-2.5 py-1 font-label text-[8px] uppercase tracking-[0.24em] text-muted-foreground backdrop-blur-sm">
                  <Loader2 className="h-3 w-3 animate-spin text-primary" aria-hidden="true" />
                  spooling {spooled}/{spoolTotal}
                </span>
              )}
              {playing && (
                <>
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#e06550]" />
                  <span className="hidden font-label text-[9px] uppercase tracking-[0.3em] text-muted-foreground sm:inline">
                    Archive film
                  </span>
                </>
              )}
            </div>
          )}

          {/* corner label — after the title card */}
          {started && !ended && cueIdx >= 0 && chapter && (
            <div className="absolute left-4 top-[9%] z-10 max-w-[62%]">
              <p className="font-label text-[9px] uppercase tracking-[0.3em] text-primary/90">
                {film.title} · Chapter {String(chapterIdx + 1).padStart(2, "0")} of {film.chapters.length}
              </p>
              <p className="mt-1 text-base font-semibold tracking-tight text-foreground drop-shadow sm:text-lg">
                {chapter.title}
                <span className="ml-2 font-label text-[10px] font-normal uppercase tracking-widest text-muted-foreground">
                  {chapter.years}
                </span>
              </p>
            </div>
          )}

          {/* HUD callouts — 3D annotations that appear with their cue */}
          {started && !ended && (
            <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
              {visibleCallouts.map((c, i) => {
                const isNewest = c.cue === cueIdx;
                return (
                  <motion.div
                    key={`${chapter?.id}-${c.label}`}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: isNewest ? 0.15 : i * 0.05 }}
                    className={`absolute flex items-center gap-1.5 ${isNewest ? "" : "hidden sm:flex"}`}
                    style={{ left: `${Math.min(78, Math.max(4, c.x))}%`, top: `${Math.min(72, Math.max(16, c.y))}%` }}
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                    </span>
                    <span className="h-px w-5 bg-primary/50 sm:w-8" />
                    <span className="whitespace-nowrap rounded border border-primary/30 bg-black/55 px-1.5 py-0.5 font-label text-[8px] uppercase tracking-[0.18em] text-[#f0e7d3] backdrop-blur-sm sm:text-[9px]">
                      {c.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* HUD facts — the data strip */}
          {started && !ended && cueIdx >= 0 && chapter && (
            <div className="absolute bottom-[68px] left-4 z-10 hidden flex-col gap-1 sm:flex">
              {chapter.facts.map(([k, v], i) => (
                <motion.div
                  key={`${chapter.id}-${k}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 + i * 0.08 }}
                  className="flex items-center gap-2 border-l-2 border-primary/60 pl-2"
                >
                  <span className="font-label text-[8px] uppercase tracking-[0.2em] text-muted-foreground">{k}</span>
                  <span className="font-label text-[9px] uppercase tracking-[0.12em] text-[#f0e7d3]">{v}</span>
                </motion.div>
              ))}
            </div>
          )}

          {/* audio pre-roll — the projector waits for the voice */}
          {started && !ended && preroll && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center pb-[88px]" aria-live="polite">
              <span className="flex items-center gap-2 rounded-full border border-primary/40 bg-black/60 px-4 py-1.5 font-label text-[9px] uppercase tracking-[0.3em] text-primary backdrop-blur-sm">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Spooling audio
              </span>
            </div>
          )}

          {/* subtitles */}
          {started && !ended && cue && (
            <div className="pointer-events-none absolute inset-x-0 bottom-[64px] z-10 flex justify-center px-6">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`cue-${filmIdx}-${chapterIdx}-${cueIdx}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.18 } }}
                  transition={{ duration: 0.3 }}
                  aria-live="polite"
                  className="max-w-[34rem] rounded-md bg-black/60 px-4 py-2 text-center text-[13px] leading-relaxed text-[#f0e7d3] backdrop-blur-sm sm:text-[15px]"
                >
                  {cue.text}
                </motion.p>
              </AnimatePresence>
            </div>
          )}

          {/* control bar */}
          {started && !ended && (
            <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/5 bg-gradient-to-t from-black/85 to-black/25 px-3 pb-2 pt-1.5 backdrop-blur-sm">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => seekChapter(chapterIdx - 1)}
                  aria-label="Previous chapter"
                  className="flex h-11 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
                >
                  <SkipBack className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  onClick={togglePlay}
                  aria-label={playing ? "Pause film" : "Play film"}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
                >
                  {playing ? (
                    <Pause className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                  )}
                </button>
                <button
                  onClick={() => seekChapter(chapterIdx + 1)}
                  aria-label="Next chapter"
                  className="flex h-11 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                </button>

                <div
                  className="group relative h-9 flex-1 cursor-pointer"
                  onClick={onSeekTrack}
                  role="slider"
                  aria-label="Seek film"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round((reelClock.t / total) * 100)}
                >
                  <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/15">
                    <div ref={barRef} className="h-full rounded-full bg-primary" style={{ width: "0%" }} />
                  </div>
                  {chapterSlot &&
                    tlState.chapters.slice(1).map((ch, i) => (
                      <span
                        key={i}
                        className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/35"
                        style={{ left: `${(ch.start / total) * 100}%` }}
                        aria-hidden="true"
                      />
                    ))}
                </div>

                <span
                  ref={timeRef}
                  className="w-[84px] text-center font-label text-[10px] tracking-wider text-muted-foreground"
                >
                  0:00 / {fmtReel(total)}
                </span>

                <button
                  onClick={() => setSoundOn((s) => !s)}
                  aria-label={soundOn ? "Mute narration and score" : "Unmute narration and score"}
                  className="flex h-11 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
                >
                  {soundOn ? (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* chapter-change flash — the film cut */}
          {started && !ended && !reduced && (
            <motion.div
              key={`flash-${filmIdx}-${chapterIdx}`}
              initial={{ opacity: 0.85 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 z-10 bg-black"
              aria-hidden="true"
            />
          )}

          {/* ── poster ────────────────────────────────────────────────────── */}
          <AnimatePresence>
            {!started && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.6 } }}
                className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 bg-[radial-gradient(ellipse_at_center,#1a1209,#0d0a07_75%)] px-6 text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10">
                  <Film className="h-6 w-6 text-primary" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-label text-[10px] uppercase tracking-[0.4em] text-primary/80">
                    A triple feature
                  </p>
                  <h3 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
                    THE MISSION <span className="text-primary">REELS</span>
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                    Three films, three destinies — the Moon, Mars, and deep space. Rendered live in
                    3D, narrated line-by-line by the museum archive.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {FILMS.map((f) => (
                    <span
                      key={f.id}
                      className="rounded-full border border-border/70 bg-background/40 px-3 py-1 font-label text-[9px] uppercase tracking-[0.22em] text-muted-foreground"
                    >
                      {f.title} · {f.tagline}
                    </span>
                  ))}
                </div>
                <button
                  onClick={togglePlay}
                  className="group flex items-center gap-3 rounded-full bg-primary py-3 pl-3 pr-6 text-primary-foreground shadow-[0_10px_40px_-10px] shadow-primary/60 transition-transform hover:scale-[1.04]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/25">
                    <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-label text-xs font-semibold uppercase tracking-[0.28em]">
                    Roll “{film.title}”
                  </span>
                </button>
                <p className="font-label text-[8px] uppercase tracking-[0.3em] text-muted-foreground/60">
                  narration spools behind the picture · nothing is ever cut off mid-sentence
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── FIN ────────────────────────────────────────────────────────── */}
          <AnimatePresence>
            {ended && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.8 } }}
                className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black/70 px-6 text-center backdrop-blur-[2px]"
              >
                <p className="text-4xl font-semibold tracking-[0.4em] text-foreground sm:text-6xl">FIN</p>
                <p className="max-w-md text-sm text-muted-foreground">
                  {film.title} in {fmtReel(tlState.total)}. Two more reels are waiting in the projection booth.
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={togglePlay}
                    className="flex items-center gap-2 rounded-full bg-primary py-2.5 pl-4 pr-5 font-label text-[11px] font-semibold uppercase tracking-[0.24em] text-primary-foreground transition-transform hover:scale-105"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Replay
                  </button>
                  <button
                    onClick={() => switchFilm((filmIdx + 1) % FILMS.length)}
                    className="flex items-center gap-2 rounded-full border border-primary/50 bg-primary/10 py-2.5 pl-4 pr-5 font-label text-[11px] uppercase tracking-[0.24em] text-primary transition-colors hover:bg-primary/20"
                  >
                    Next reel: {nextFilm.title}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href="#exhibits"
                    className="flex items-center gap-2 rounded-full border border-border/80 bg-background/40 py-2.5 pl-4 pr-5 font-label text-[11px] uppercase tracking-[0.24em] text-foreground transition-colors hover:bg-accent"
                  >
                    Enter the exhibits
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── chapter strip ──────────────────────────────────────────────── */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={`${film.title} chapters`}>
          {film.chapters.map((ch, i) => {
            const dur = tlState.chapters[i]?.dur ?? 0;
            return (
              <button
                key={ch.id}
                role="tab"
                aria-selected={i === chapterIdx && started}
                onClick={() => {
                  seekChapter(i);
                  setStarted(true);
                }}
                className={`shrink-0 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                  i === chapterIdx && started
                    ? "border-primary/60 bg-primary/10"
                    : "border-border/70 bg-background/40 hover:bg-accent"
                }`}
              >
                <span className="block font-label text-[9px] uppercase tracking-[0.24em] text-primary/80">
                  CH {String(i + 1).padStart(2, "0")} · {ch.years} · {fmtReel(dur)}
                </span>
                <span className="mt-0.5 block whitespace-nowrap text-xs font-medium text-foreground">
                  {ch.title}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-center font-label text-[9px] uppercase tracking-[0.26em] text-muted-foreground/70">
          Three reels · rendered live in WebGL · narration gated to full sentences · no video file was streamed
        </p>
      </div>
    </section>
  );
}
