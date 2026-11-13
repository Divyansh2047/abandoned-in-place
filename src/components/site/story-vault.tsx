"use client";

// ── The Story Vault — twenty boxes, one guide ────────────────────────────────
// The projection booth shelves twenty reels. Rest a finger on a box for one
// second and its picture starts playing right there — a live, muted preview
// with EVA-1 drifting through the frame. Open the box and the full film
// rolls: three acts, nine narrated lines, EVA-1 moving through her own set,
// gesturing and talking with the audio-gated projectionist contract from the
// old Triple Feature — no sentence is ever cut mid-breath.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Clapperboard,
  ChevronDown,
  Clock3,
  Film,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { ChapterScene, FilmCamera, FilmStars } from "@/components/site/reel-scenes";
import { StoryAstro } from "@/components/site/story-astro";
import {
  STORIES,
  buildStoryTimeline,
  estimateStoryDur,
  fmtReel,
  locateStory,
  reelClock,
  reelSetFilm,
  reelSetMode,
  reelSetPreview,
  reelSetReduced,
  reelSetTime,
  type Story,
  type StoryTimeline,
} from "@/lib/story-vault";
import {
  cachedNarration,
  createAmbient,
  narrKey,
  narrationGate,
  pauseNarration,
  playCue,
  primeNarration,
  stopNarration,
  warmCue,
} from "@/lib/story-narration";
import { stopVoice, setFilmHold } from "@/lib/eva-store";

const HOVER_MS = 1000; // the one-second hover before a box starts playing

/** Path of a reel's poster thumbnail (generated art, one per story). */
function reelPoster(num: number): string {
  // ?v marks the art revision so refreshed posters never serve stale cache.
  return `/reels/reel-${String(num).padStart(2, "0")}.png?v=2`;
}

// ── the muted hover preview — a live reel in the box ─────────────────────────
function ReelPreview({ idx, low }: { idx: number; low: boolean }) {
  const story = STORIES[idx];
  const tRef = useRef(0);

  useEffect(() => {
    reelSetMode("preview");
    reelSetFilm(idx);
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      tRef.current += dt;
      reelSetPreview(tRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [idx]);

  return (
    <Canvas
      dpr={[1, 1.2]}
      camera={{ position: [0, 1.6, 8], fov: 45, near: 0.1, far: 90 }}
      frameloop="always"
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      className="absolute inset-0"
    >
      <ambientLight intensity={0.4} />
      <hemisphereLight args={["#3a3630", "#14100c", 0.5]} />
      <FilmStars low={low} />
      <ChapterScene key={story.id} scene={story.scene} />
      <StoryAstro />
      <FilmCamera />
    </Canvas>
  );
}

// ── the theater — one story, three acts, the full picture ────────────────────
function StoryTheater({
  idx,
  low,
  onClose,
  onNext,
}: {
  idx: number;
  low: boolean;
  onClose: () => void;
  onNext: () => void;
}) {
  const story: Story = STORIES[idx];
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);
  const [actIdx, setActIdx] = useState(0);
  const [cueIdx, setCueIdx] = useState(-1);
  const [soundOn, setSoundOn] = useState(true);
  const [spooled, setSpooled] = useState(0);
  // Audio pre-roll: the theater waits a beat for a line to spool (high
  // priority) so a film starts WITH its voice — never a silent caption.
  // Computed at mount (the theater remounts per story); sound starts ON.
  const [preroll, setPreroll] = useState(() => {
    const t = story.acts[0]?.cues[0]?.text;
    return !!t && !cachedNarration(t);
  });
  const prerollGen = useRef(0);
  const [tabHidden, setTabHidden] = useState(false);
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const barRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const actIdxRef = useRef(0);
  const cueIdxRef = useRef(-1);
  const ambient = useRef<ReturnType<typeof createAmbient> | null>(null);
  const rebuildTimer = useRef<number | null>(null);
  const [tlState, setTlState] = useState<StoryTimeline>(() => buildStoryTimeline(story));
  const tlRef = useRef<StoryTimeline>(tlState);

  const total = tlState.total;
  const runnable = playing && !ended && !tabHidden && !preroll;

  const getDur = useCallback((text: string) => cachedNarration(text)?.dur ?? 0, []);

  const paint = useCallback((t: number, tot: number) => {
    if (barRef.current) barRef.current.style.width = `${Math.min(100, (t / tot) * 100)}%`;
    if (timeRef.current) timeRef.current.textContent = `${fmtReel(t)} / ${fmtReel(tot)}`;
  }, []);

  // Mount: reset the film clock to this reel's opening beat (external system
  // writes only — the component itself remounts fresh per story via key).
  useEffect(() => {
    reelSetFilm(idx);
    reelSetMode("film");
    reelSetTime(0, 0, 0, -1, 0, 1, tlRef.current.acts[0]?.dur ?? 14);
    paint(0, tlRef.current.total);
  }, [idx, paint]);

  // ── audio pre-roll — the “immediately audible” contract ────────────────────
  // Opening a reel (or landing on an act) whose first line is not spooled yet
  // holds the projector for a beat while that line is fetched at HIGH
  // priority, so the first word lands the moment the picture moves. A 2.8s
  // failsafe keeps a slow provider from stalling the show: past it, captions
  // lead and the voice joins late (instant-first).
  const beginPreroll = useCallback(
    (text: string | undefined) => {
      if (!text || !soundOn || cachedNarration(text)) {
        setPreroll(false);
        return;
      }
      const gen = ++prerollGen.current;
      setPreroll(true);
      void primeNarration(text, "high").then(() => {
        if (prerollGen.current === gen) setPreroll(false);
      });
      window.setTimeout(() => {
        if (prerollGen.current === gen) setPreroll(false);
      }, 2800);
    },
    [soundOn],
  );

  // The moment the reel opens: fetch its opening line on the high lane (the
  // waiting state itself was computed at mount — this only drives the fetch).
  // Once it lands, the element is pre-loaded so the first word is instant.
  useEffect(() => {
    const text = story.acts[0]?.cues[0]?.text;
    if (!text || !soundOn || cachedNarration(text)) {
      if (text) warmCue(text);
      return;
    }
    const gen = ++prerollGen.current;
    void primeNarration(text, "high").then(() => {
      if (prerollGen.current === gen) setPreroll(false);
      warmCue(text);
    });
    const failsafe = window.setTimeout(() => {
      if (prerollGen.current === gen) setPreroll(false);
    }, 2800);
    return () => window.clearTimeout(failsafe);
  }, [story, soundOn]);

  // While this theater is rolling, EVA-1 (the corner guide) hands over the
  // microphone — the on-set narration must never fight her for the airwaves.
  useEffect(() => {
    setFilmHold("story-theater", playing && !ended && !tabHidden);
    return () => setFilmHold("story-theater", false);
  }, [playing, ended, tabHidden]);

  const rebuildTimeline = useCallback(
    (freezeBefore: number) => {
      const tl = buildStoryTimeline(story, getDur, freezeBefore);
      tlRef.current = tl;
      setTlState(tl);
    },
    [story, getDur],
  );

  const scheduleRebuild = useCallback(() => {
    if (rebuildTimer.current) return;
    rebuildTimer.current = window.setTimeout(() => {
      rebuildTimer.current = null;
      rebuildTimeline(reelClock.act);
    }, 900);
  }, [rebuildTimeline]);

  // ── narration spooler — background, serial, disk-cached server-side ────────
  useEffect(() => {
    let alive = true;
    const texts = story.acts.flatMap((a) => a.cues.map((cue) => cue.text));
    void (async () => {
      setSpooled(texts.filter((t) => cachedNarration(t)).length);
      for (const text of texts) {
        if (!alive) return;
        if (!cachedNarration(text)) {
          const n = await primeNarration(text);
          if (!alive) return;
          if (n) scheduleRebuild();
        }
        setSpooled((s) => Math.min(texts.length, s + 1));
      }
    })();
    return () => {
      alive = false;
    };
  }, [story, scheduleRebuild]);

  useEffect(() => {
    reelSetReduced(reduced);
  }, [reduced]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!ambient.current) ambient.current = createAmbient();
  }, []);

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
      const st = locateStory(tl, reelClock.t);
      let adv = dt;
      const gate = narrationGate();
      // failsafe: a stalled voice can never hold the projector forever
      if (gate.hold && performance.now() > gate.until) gate.hold = false;
      // GATE: never advance past the current cue's slot while it is speaking
      if (gate.hold) {
        const act = story.acts[st.ai];
        const cueText = act?.cues[st.cue]?.text;
        if (cueText && gate.key === narrKey(cueText)) {
          const isLast = st.cue >= (act?.cues.length ?? 1) - 1;
          const boundary = isLast
            ? tl.acts[st.ai].start + tl.acts[st.ai].dur
            : tl.acts[st.ai].start + tl.acts[st.ai].cues[st.cue + 1].start;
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
      const st2 = locateStory(tl, nt);
      reelSetTime(nt, st2.ai, st2.lt, st2.cue, st2.cueT, st2.cueDur, tl.acts[st2.ai].dur);
      if (st2.ai !== actIdxRef.current) {
        actIdxRef.current = st2.ai;
        setActIdx(st2.ai);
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
  }, [runnable, endFilm, paint, story]);

  // ── narration follows the captions, gated ──────────────────────────────────
  useEffect(() => {
    if (!runnable || !soundOn) {
      pauseNarration();
      return;
    }
    const act = story.acts[actIdx];
    const cue = act?.cues[cueIdx];
    if (cue) playCue(cue.text);
  }, [runnable, soundOn, actIdx, cueIdx, story]);

  // While one line speaks, pre-load the next — its first word lands with zero
  // media lag, keeping the segment hand-offs tight and in sync.
  useEffect(() => {
    const act = story.acts[actIdx];
    const next = act?.cues[cueIdx + 1] ?? story.acts[actIdx + 1]?.cues[0];
    if (next?.text) warmCue(next.text);
  }, [story, actIdx, cueIdx]);

  useEffect(() => {
    if (!ambient.current) return;
    if (runnable && soundOn) ambient.current.on();
    else ambient.current.off();
  }, [runnable, soundOn]);

  useEffect(() => () => stopNarration(), []);

  // a pending spool-rebuild must never fire into an unmounted theater
  useEffect(
    () => () => {
      if (rebuildTimer.current) window.clearTimeout(rebuildTimer.current);
    },
    [],
  );

  const applyLocation = useCallback(
    (t: number) => {
      const tl = tlRef.current;
      const st = locateStory(tl, t);
      reelSetTime(t, st.ai, st.lt, st.cue, st.cueT, st.cueDur, tl.acts[st.ai].dur);
      actIdxRef.current = st.ai;
      cueIdxRef.current = st.cue;
      setActIdx(st.ai);
      setCueIdx(st.cue);
      setEnded(false);
      paint(t, tl.total);
    },
    [paint],
  );

  const seekAct = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(story.acts.length - 1, i));
      rebuildTimeline(clamped);
      applyLocation(tlRef.current.acts[clamped].start);
      // Landing on an act pre-rolls its first line so the voice is there the
      // instant the picture moves.
      beginPreroll(story.acts[clamped]?.cues[0]?.text);
    },
    [applyLocation, rebuildTimeline, story.acts, beginPreroll],
  );

  const onSeekTrack = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    applyLocation(frac * tlRef.current.total);
  };

  const toggleSound = useCallback(() => {
    setSoundOn((s) => !s);
    setPreroll(false); // any pre-roll wait ends the moment the visitor touches sound
  }, []);

  const togglePlay = useCallback(() => {
    if (ended) {
      stopNarration();
      rebuildTimeline(0);
      applyLocation(0);
      setPlaying(true);
      beginPreroll(story.acts[0]?.cues[0]?.text);
      return;
    }
    setPlaying((p) => {
      if (p) pauseNarration();
      return !p;
    });
  }, [ended, applyLocation, rebuildTimeline, story, beginPreroll]);

  // keyboard: space toggles, escape closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " && !ended) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, ended]);

  const act = story.acts[actIdx];
  const cue = act && cueIdx >= 0 ? act.cues[cueIdx] : undefined;
  const nextStory = STORIES[(idx + 1) % STORIES.length];
  const spoolTotal = story.acts.reduce((s, a) => s + a.cues.length, 0);
  const spooling = spooled < spoolTotal;
  const visibleCallouts = useMemo(() => {
    if (!act?.callouts) return [];
    return act.callouts.filter((c) => cueIdx >= 0 && c.cue <= cueIdx);
  }, [act, cueIdx]);

  return (
    <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6">
      <button
        onClick={onClose}
        aria-label="Close the theater"
        className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/50 text-[#f0e7d3] transition-colors hover:bg-black/80"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="w-full max-w-5xl">
        {/* ── the screen ───────────────────────────────────────────────────── */}
        <div
          role="region"
          aria-label={`${story.title} — reel theater`}
          className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d0a07] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)]"
        >
          <Canvas
            dpr={low ? [1, 1.2] : [1, 1.5]}
            camera={{ position: [0, 1.2, 9], fov: 45, near: 0.1, far: 90 }}
            frameloop={runnable && !reduced ? "always" : "demand"}
            gl={{ antialias: !low, alpha: true, powerPreference: "high-performance" }}
            className="absolute inset-0"
          >
            <ambientLight intensity={0.4} />
            <hemisphereLight args={["#3a3630", "#14100c", 0.5]} />
            <FilmStars low={low} />
            <ChapterScene key={story.id} scene={story.scene} />
            <StoryAstro />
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

          {/* act title card — during the opening beat */}
          <AnimatePresence>
            {!ended && cueIdx === -1 && act && (
              <motion.div
                key={`card-${story.id}-${actIdx}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.5 } }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
              >
                <p className="font-label text-[10px] uppercase tracking-[0.42em] text-primary/90">
                  Reel {String(story.num).padStart(2, "0")} · {story.tagline}
                </p>
                <h3 className="mt-3 text-3xl font-semibold tracking-tight text-foreground drop-shadow-lg sm:text-5xl">
                  {act.title.toUpperCase()}
                </h3>
                <p className="mt-2 font-label text-[11px] uppercase tracking-[0.32em] text-muted-foreground">
                  Act {["I", "II", "III"][actIdx]} · {act.years} · with EVA-1, in person
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* running indicator + spool chip */}
          {!ended && (
            <div className="absolute right-4 top-[9%] z-10 flex items-center gap-3" aria-hidden="true">
              {spooling && (
                <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 font-label text-[8px] uppercase tracking-[0.24em] text-muted-foreground backdrop-blur-sm">
                  <Loader2 className="h-3 w-3 animate-spin text-primary" />
                  spooling {spooled}/{spoolTotal}
                </span>
              )}
              {playing && (
                <>
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#e06550]" />
                  <span className="hidden font-label text-[9px] uppercase tracking-[0.3em] text-muted-foreground sm:inline">
                    EVA-1 · on set
                  </span>
                </>
              )}
            </div>
          )}

          {/* corner label */}
          {!ended && cueIdx >= 0 && act && (
            <div className="absolute left-4 top-[9%] z-10 max-w-[62%]">
              <p className="font-label text-[9px] uppercase tracking-[0.3em] text-primary/90">
                Reel {String(story.num).padStart(2, "0")} · Act {["I", "II", "III"][actIdx]} of {story.acts.length}
              </p>
              <p className="mt-1 text-base font-semibold tracking-tight text-foreground drop-shadow sm:text-lg">
                {act.title}
                <span className="ml-2 font-label text-[10px] font-normal uppercase tracking-widest text-muted-foreground">
                  {act.years}
                </span>
              </p>
            </div>
          )}

          {/* HUD callouts — 3D annotations that appear with their cue */}
          {!ended && (
            <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
              {visibleCallouts.map((c, i) => {
                const isNewest = c.cue === cueIdx;
                return (
                  <motion.div
                    key={`${act?.id}-${c.label}`}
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
          {!ended && cueIdx >= 0 && act && (
            <div className="absolute bottom-[68px] left-4 z-10 hidden flex-col gap-1 sm:flex">
              {act.facts.map(([k, v], i) => (
                <motion.div
                  key={`${act.id}-${k}`}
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
          {preroll && !ended && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center pb-[88px]" aria-live="polite">
              <span className="flex items-center gap-2 rounded-full border border-primary/40 bg-black/60 px-4 py-1.5 font-label text-[9px] uppercase tracking-[0.3em] text-primary backdrop-blur-sm">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Spooling audio
              </span>
            </div>
          )}

          {/* subtitles */}
          {!ended && cue && (
            <div className="pointer-events-none absolute inset-x-0 bottom-[64px] z-10 flex justify-center px-6">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`cue-${story.id}-${actIdx}-${cueIdx}`}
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

          {/* control bar — stays up while paused, exactly like the Mission Reels */}
          {!ended && (
            <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/5 bg-gradient-to-t from-black/85 to-black/25 px-3 pb-2 pt-1.5 backdrop-blur-sm">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => seekAct(actIdx - 1)}
                  aria-label="Previous act"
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
                  onClick={() => seekAct(actIdx + 1)}
                  aria-label="Next act"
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
                  {tlState.acts.slice(1).map((a, i) => (
                    <span
                      key={i}
                      className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/35"
                      style={{ left: `${(a.start / total) * 100}%` }}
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
                  onClick={toggleSound}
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

          {/* act-change flash — the film cut */}
          {runnable && !reduced && (
            <motion.div
              key={`flash-${story.id}-${actIdx}`}
              initial={{ opacity: 0.85 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 z-10 bg-black"
              aria-hidden="true"
            />
          )}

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
                  Reel {String(story.num).padStart(2, "0")} in {fmtReel(total)}. EVA-1 shelves it and reaches for the next box.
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
                    onClick={onNext}
                    className="flex items-center gap-2 rounded-full border border-primary/50 bg-primary/10 py-2.5 pl-4 pr-5 font-label text-[11px] uppercase tracking-[0.24em] text-primary transition-colors hover:bg-primary/20"
                  >
                    Next: {nextStory.title}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href="#exhibits"
                    onClick={onClose}
                    className="flex items-center gap-2 rounded-full border border-white/15 bg-background/40 py-2.5 pl-4 pr-5 font-label text-[11px] uppercase tracking-[0.24em] text-foreground transition-colors hover:bg-accent"
                  >
                    Enter the exhibits
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── act strip ────────────────────────────────────────────────────── */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={`${story.title} acts`}>
          {story.acts.map((a, i) => {
            const dur = tlState.acts[i]?.dur ?? 0;
            const active = i === actIdx;
            return (
              <button
                key={a.id}
                role="tab"
                aria-selected={active}
                onClick={() => seekAct(i)}
                className={`shrink-0 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                  active ? "border-primary/60 bg-primary/10" : "border-white/10 bg-black/40 hover:bg-accent"
                }`}
              >
                <span className="block font-label text-[9px] uppercase tracking-[0.24em] text-primary/80">
                  ACT {["I", "II", "III"][i]} · {a.years} · {fmtReel(dur)}
                </span>
                <span className="mt-0.5 block whitespace-nowrap text-xs font-medium text-foreground">{a.title}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── the section ──────────────────────────────────────────────────────────────
export function StoryVault() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  // The booth shelves eight reels at a time — Show More rolls out the next
  // eight, and the click after that unshelves everything left.
  const [visibleCount, setVisibleCount] = useState(8);
  const [lowTier] = useState(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia("(max-width: 640px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4),
  );
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const sectionRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<number | null>(null);
  const warmedRef = useRef(false);

  useEffect(() => {
    reelSetReduced(reduced);
  }, [reduced]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          setInView(e.isIntersecting && e.intersectionRatio > 0.12);
          if (!e.isIntersecting && hoverTimer.current) {
            window.clearTimeout(hoverTimer.current);
            hoverTimer.current = null;
            setPreviewIdx(null);
          }
        }
      },
      { threshold: [0, 0.12, 0.4] },
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);

  // one preview at a time; none while the theater is open — openTheater
  // already clears previewIdx when a box is opened, so nothing to sync here.

  // scroll lock while the theater is open
  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopNarration();
        reelSetMode("film");
        setOpenIdx(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIdx]);

  // scroll lock while the theater is open
  useEffect(() => {
    if (openIdx === null) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [openIdx]);

  // The booth warms its voices: once the shelf is in view, spool every reel's
  // opening line in the background so any future open starts WITH its voice.
  // One patient retry per line — a provider cooldown must not leave the
  // shelf cold for the whole session.
  useEffect(() => {
    if (!inView || warmedRef.current) return;
    warmedRef.current = true;
    const warmOne = async (t: string) => {
      if (cachedNarration(t)) return;
      if (!(await primeNarration(t, "low"))) {
        await new Promise((s) => window.setTimeout(s, 5000));
        if (!cachedNarration(t)) await primeNarration(t, "low");
      }
    };
    void (async () => {
      for (const s of STORIES) {
        const t = s.acts[0]?.cues[0]?.text;
        if (t) await warmOne(t);
      }
    })();
  }, [inView]);

  const beginHover = (i: number) => {
    if (reduced || openIdx !== null) return;
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      hoverTimer.current = null;
      setPreviewIdx((cur) => (cur === null ? i : cur));
      // Pre-spool the opening line at high priority while the visitor watches
      // the preview — when they open the box, the voice is already on disk.
      const first = STORIES[i].acts[0]?.cues[0]?.text;
      if (first && !cachedNarration(first)) void primeNarration(first, "high");
    }, HOVER_MS);
  };

  const endHover = (i: number) => {
    if (hoverTimer.current) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
    setPreviewIdx((cur) => (cur === i ? null : cur));
  };

  const openTheater = (i: number) => {
    if (hoverTimer.current) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
    stopVoice(); // the gallery guide stands down; EVA-1 has the stage
    stopNarration();
    setOpenIdx(i);
    setPreviewIdx(null);
  };

  const closeTheater = () => {
    stopNarration();
    reelSetMode("film");
    setOpenIdx(null);
  };

  const nextStory = () => {
    if (openIdx === null) return;
    const next = (openIdx + 1) % STORIES.length;
    stopNarration();
    setOpenIdx(next);
  };

  const previewing = previewIdx !== null && inView && openIdx === null;

  // Slice from the front so a reel's index in `shownStories` still equals its
  // index in STORIES — every hover/open handler keeps talking to the right box.
  const shownStories = useMemo(() => STORIES.slice(0, visibleCount), [visibleCount]);
  const remaining = STORIES.length - shownStories.length;

  // The deep-space backdrop measures the wing anchors from the real DOM —
  // after the shelf grows, nudge it to re-measure so the journey stays true.
  const revealMore = () => {
    setVisibleCount((v) => (STORIES.length - v > 8 ? v + 8 : STORIES.length));
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
      window.setTimeout(() => window.dispatchEvent(new Event("resize")), 350);
    });
  };

  return (
    <section
      id="stories"
      ref={sectionRef}
      aria-label="The Story Vault — twenty 3D story reels narrated in person by EVA-1"
      className="relative scroll-mt-16 py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="00½"
          kicker="The Story Vault"
          title="Twenty reels. One guide."
          description="Twenty short 3D films — every story NASA ever told, shelved as boxes in the projection booth. Rest on a box for one second and it starts playing; open it and EVA-1 walks the set with you, narrating every act in person, never cutting a sentence mid-breath."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shownStories.map((story, i) => {
            const showing = previewing && previewIdx === i;
            const est = estimateStoryDur(story);
            return (
              <motion.button
                key={story.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: Math.min(0.3, (i % 4) * 0.06) }}
                onClick={() => openTheater(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") beginHover(i);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") endHover(i);
                }}
                onFocus={() => beginHover(i)}
                onBlur={() => endHover(i)}
                aria-label={`Open reel ${String(story.num).padStart(2, "0")}: ${story.title}. ${story.tagline}`}
                className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                  showing
                    ? "border-primary/70 shadow-[0_18px_50px_-18px] shadow-primary/60"
                    : "border-border/70 hover:border-primary/40 hover:shadow-[0_14px_40px_-20px] hover:shadow-primary/40"
                }`}
              >
                {/* the box — a 16:9 frame */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#0d0a07]">
                  {/* poster state — generated mission art, one per reel */}
                  <div
                    className={`absolute inset-0 transition-opacity duration-500 ${showing ? "opacity-0" : "opacity-100"}`}
                    aria-hidden="true"
                  >
                    <Image
                      src={reelPoster(story.num)}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      priority={i < 4}
                    />
                    {/* amber grade that welds the art to the exhibit */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(to top, rgba(9,7,4,0.88) 0%, rgba(9,7,4,0.25) 45%, transparent 70%), radial-gradient(120% 90% at 30% 20%, ${story.accent}1f, transparent 55%)`,
                      }}
                    />
                    <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 transition-colors group-hover:border-primary/50 group-hover:bg-primary/15">
                      <Play className="ml-0.5 h-4 w-4 text-[#f0e7d3] transition-colors group-hover:text-primary" aria-hidden="true" />
                    </span>
                    <span className="absolute bottom-3 left-3 font-label text-[8px] uppercase tracking-[0.24em] text-[#f0e7d3]/80 drop-shadow">
                      {reduced ? "3 acts · narrated" : "hover 1s · preview plays"}
                    </span>
                  </div>

                  {/* the live preview */}
                  {showing && <ReelPreview idx={i} low={lowTier} />}

                  {/* preview badge */}
                  {showing && (
                    <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full border border-primary/40 bg-black/60 px-2.5 py-1 backdrop-blur-sm">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e06550]" />
                      <span className="font-label text-[8px] uppercase tracking-[0.24em] text-[#f0e7d3]">
                        live preview · mute
                      </span>
                    </div>
                  )}

                  {/* reel number chip */}
                  <span
                    className={`absolute right-3 top-3 z-10 rounded border px-1.5 py-0.5 font-label text-[8px] uppercase tracking-[0.2em] backdrop-blur-sm transition-colors ${
                      showing ? "border-primary/40 bg-black/60 text-primary" : "border-white/10 bg-black/45 text-muted-foreground"
                    }`}
                  >
                    reel {String(story.num).padStart(2, "0")}
                  </span>
                </div>

                {/* the box label */}
                <div className="border-t border-border/60 bg-background/50 p-4">
                  <div className="flex items-center gap-2 font-label text-[8px] uppercase tracking-[0.22em] text-muted-foreground">
                    <Clapperboard className="h-3 w-3 text-primary/70" aria-hidden="true" />
                    {story.place}
                    <span className="ml-auto flex items-center gap-1">
                      <Clock3 className="h-3 w-3" aria-hidden="true" />
                      ~{fmtReel(est)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 truncate text-sm font-semibold tracking-tight text-foreground">
                    {story.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                    {story.tagline}
                  </p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="rounded border border-border/70 px-1.5 py-0.5 font-label text-[7.5px] uppercase tracking-[0.18em] text-muted-foreground">
                      {story.years}
                    </span>
                    <span className="rounded border border-border/70 px-1.5 py-0.5 font-label text-[7.5px] uppercase tracking-[0.18em] text-muted-foreground">
                      3 acts · 9 lines
                    </span>
                    <span className="ml-auto flex items-center gap-1 font-label text-[7.5px] uppercase tracking-[0.18em] text-primary/70">
                      <Film className="h-2.5 w-2.5" aria-hidden="true" />
                      with EVA-1
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {remaining > 0 && (
          <div className="mt-8 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={revealMore}
              className="group inline-flex items-center gap-2.5 rounded-full border-2 border-primary/70 bg-card/60 px-7 py-3 font-label text-[11px] uppercase tracking-[0.22em] text-foreground backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary/15 hover:text-primary"
              aria-label={`Show more reels, ${remaining} still shelved`}
            >
              Show More
              <ChevronDown
                className="h-4 w-4 text-primary/80 transition-transform duration-300 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>
            <p className="font-label text-[9px] uppercase tracking-[0.24em] text-muted-foreground/70">
              showing {shownStories.length} of {STORIES.length} reels
            </p>
          </div>
        )}

        <p className="mt-6 text-center font-label text-[9px] uppercase tracking-[0.26em] text-muted-foreground/70">
          twenty reels · rendered live in WebGL · EVA-1 narrates in person · hover previews are muted · nothing is streamed
        </p>
      </div>

      {/* ── the theater — portaled to <body> so it stacks above the guide ── */}
      {openIdx !== null &&
        createPortal(
          <StoryTheater
            key={STORIES[openIdx].id}
            idx={openIdx}
            low={lowTier}
            onClose={closeTheater}
            onNext={nextStory}
          />,
          document.body,
        )}
    </section>
  );
}
