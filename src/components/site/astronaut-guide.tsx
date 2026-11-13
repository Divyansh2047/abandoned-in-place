"use client";

// ── EVA-1 · the Extravehicular Archivist ─────────────────────────────────────
// A draggable, talking, teaching astronaut:
//  · Drag him anywhere on the page; he saves his parking spot.
//  · Click him to open Flight School — five narrated lessons with animated
//    diagrams, spoken aloud via text-to-speech.
//  · Opening any exhibit card makes him fly beside it with original
//    behind-the-scenes curator notes (never the card text).
//  · His eyes track the cursor; he waves when you hover.
//  · He earns gear as the visitor explores: patch → beacon → jetpack →
//    holo-tablet → curator's laurel.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import confetti from "canvas-confetti";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Lock,
  Minus,
  Rocket,
  Send,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Canvas } from "@react-three/fiber";
import type { Gesture } from "@/components/site/astronaut-model";
import type { ArtifactDTO } from "@/lib/types";
import type { Lesson } from "@/lib/eva-curriculum";
import {
  CURATOR_NOTES,
  GEAR_TOAST,
  GREETING_FIRST,
  GREETING_RETURN,
  GRADUATION_LINES,
  HOVER_LINES,
  IDLE_LINES,
  LESSONS,
  MEET_LINE,
  moduleBridgeLine,
  NEXT_UP,
  QUIZ_LINES,
  SECTION_BRIEF,
} from "@/lib/eva-curriculum";
import { GEAR_LADDER, gearStageFor } from "@/lib/eva-store";
import {
  installAudioUnlock,
  installCursorSensor,
  isAudioArmed,
  isFilmHeld,
  onAudioArmed,
  playVoice,
  prefetchVoice,
  stopVoice,
  useEvaProgress,
  warmVoiceEssentials,
} from "@/lib/eva-store";
import { SlideVisual } from "@/components/site/eva-visuals";

const AstronautModel = dynamic(() => import("@/components/site/astronaut-model"), { ssr: false });

const SECTION_ORDER = ["top", "scale", "reel", "stories", "exhibits", "timeline", "orbit", "debris", "archive", "finalcall", "quiz", "wall", "about"];
const SECTION_LABEL: Record<string, string> = {
  top: "ENTRANCE HALL",
  scale: "EXHIBIT 00 · THE SCALE",
  reel: "THE TRIPLE FEATURE",
  stories: "THE STORY VAULT",
  exhibits: "EXHIBIT CATALOG",
  timeline: "TIMELINE WING",
  orbit: "ORBIT THEATER",
  debris: "DEBRIS REALITY",
  archive: "LIVE ARCHIVE",
  finalcall: "GRAVEYARD SHIFT",
  quiz: "EXAM ROOM",
  wall: "RELIC WALL",
  about: "STAFF OFFICE",
  footer: "MUSEUM EXIT",
};

const POS_KEY = "eva-pos-v3";
const NARRATE_DEBOUNCE_MS = 450; // fast scrolling crosses many wings — only the settled one speaks
const BRIDGE_SECONDS = 6; // pause between modules before the course auto-continues

type Mode = "corner" | "artifact" | "lesson" | "menu";
type Toast = { title: string; desc: string } | null;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function loadPos(): { x: number; y: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(POS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as { x?: number; y?: number };
    if (typeof p.x === "number" && typeof p.y === "number") return { x: p.x, y: p.y };
  } catch {
    /* ignore */
  }
  return null;
}

function savePos(p: { x: number; y: number }) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(POS_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

const WING_COUNT = SECTION_ORDER.length + 1; // + footer

export function AstronautGuide() {
  const [deployed, setDeployed] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [mode, setMode] = useState<Mode>("corner");
  const [section, setSection] = useState("top");
  const [typed, setTyped] = useState("");
  const [gesture, setGesture] = useState<Gesture>("idle");
  const [gestureSignal, setGestureSignal] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [hoverLine, setHoverLine] = useState("");
  const [posSide, setPosSide] = useState(false); // true → astronaut on left half
  const [toast, setToast] = useState<Toast>(null);
  const [soundArmed, setSoundArmed] = useState(false);
  const [vp, setVp] = useState({ w: 1440, h: 900 });

  const [artifact, setArtifact] = useState<ArtifactDTO | null>(null);
  const [artStep, setArtStep] = useState(0);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [slide, setSlide] = useState(0);
  const [askQ, setAskQ] = useState("");
  const [asking, setAsking] = useState(false);
  // Course flow: { from } module just completed, { to } = next module (null = graduated).
  const [bridge, setBridge] = useState<{ from: number; to: number | null } | null>(null);
  const [countdown, setCountdown] = useState(BRIDGE_SECONDS);

  const visited = useEvaProgress((s) => s.visited);
  const lessonsDone = useEvaProgress((s) => s.lessons);
  const quizPerfect = useEvaProgress((s) => s.quizPerfect);
  const voiceOn = useEvaProgress((s) => s.voiceOn);

  const stage = gearStageFor(visited.length, lessonsDone.length, quizPerfect);

  const lineIdxRef = useRef<Record<string, number>>({});
  const typeTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const modeRef = useRef<Mode>("corner");
  const sectionRef = useRef("top");
  const hoverRef = useRef(false);
  const minimizedRef = useRef(false);
  const pendingNarration = useRef<{ sec: string; timer: ReturnType<typeof setTimeout> | null }>({
    sec: "",
    timer: null,
  });
  const armNarrationRef = useRef<((sec: string, delay?: number) => void) | null>(null);
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const askHistory = useRef<{ role: "user" | "assistant"; content: string }[]>([]);
  const rafHover = useRef(false);
  // Instant-voice plumbing: the latest line said (replayed if the browser was
  // still holding audio hostage), a generation counter so stale replays die,
  // and how long the landing greeting owns the microphone.
  const pendingLineRef = useRef("");
  const sayGenRef = useRef(0);
  const greetedAtRef = useRef(0);
  const greetWingRef = useRef("");
  const greetWindowRef = useRef(0);

  const fire = useCallback((g: Gesture) => {
    setGesture(g);
    setGestureSignal((s) => s + 1);
  }, []);

  const typeLine = useCallback((full: string, speed = 13) => {
    setTyped("");
    let i = 0;
    if (typeTimer.current) clearInterval(typeTimer.current);
    typeTimer.current = setInterval(() => {
      i += 1;
      setTyped(full.slice(0, i));
      if (i >= full.length && typeTimer.current) {
        clearInterval(typeTimer.current);
        typeTimer.current = null;
      }
    }, speed);
  }, []);

  // Say it out loud (typewriter + voice) — the astronaut's mouthpiece. Cached
  // provider lines play instantly; anything uncached is spoken by the browser
  // voice the same frame, so a fresh click always starts talking in under a
  // second. playVoice() handles the "browser hasn't allowed sound yet" case
  // (it still ATTEMPTS playback — browsers that allow autoplay speak on load
  // — and the line replays the instant the visitor first taps).
  const say = useCallback(
    (text: string, speed = 13) => {
      pendingLineRef.current = text;
      sayGenRef.current += 1;
      typeLine(text, speed);
      if (voiceOn) {
        setSpeaking(true);
        playVoice(text, () => setSpeaking(false)).catch(() => setSpeaking(false));
      } else {
        setSpeaking(false);
      }
    },
    [typeLine, voiceOn],
  );

  // ── Motion values: the astronaut's position on screen ──
  const mvX = useMotionValue(-9999);
  const mvY = useMotionValue(-9999);
  const sx = useSpring(mvX, { stiffness: 150, damping: 20, mass: 0.9 });
  const sy = useSpring(mvY, { stiffness: 150, damping: 20, mass: 0.9 });

  const flyTo = useCallback(
    (x: number, y: number) => {
      setPosSide(x < (typeof window !== "undefined" ? window.innerWidth : vp.w) / 2 - 60);
      animate(mvX, x, { type: "spring", stiffness: 55, damping: 14 });
      animate(mvY, y, { type: "spring", stiffness: 55, damping: 14 });
    },
    [mvX, mvY, vp.w],
  );

  const cornerPos = useCallback(() => {
    const saved = loadPos();
    if (saved) return { x: clamp(saved.x, 8, Math.max(8, vp.w - 180)), y: clamp(saved.y, 64, Math.max(64, vp.h - 160)) };
    // Default berth: bottom-left of the viewport. The moment the visitor drags
    // EVA-1 somewhere else, that spot is saved (eva-pos-v3) and becomes home.
    return { x: 20, y: vp.h - 235 };
  }, [vp]);

  // Place EVA-1 on first mount (after layout is measurable).
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const p = cornerPos();
      mvX.jump(p.x);
      mvY.jump(p.y);
      setPosSide(p.x < window.innerWidth / 2 - 60);
    });
    return () => cancelAnimationFrame(raf);

  }, []);

  // Viewport tracking.
  useEffect(() => {
    const onResize = () => {
      setVp({ w: window.innerWidth, h: window.innerHeight });
      const p = { x: mvX.get(), y: mvY.get() };
      if (p.x > -100) {
        const c = { x: clamp(p.x, 8, window.innerWidth - 180), y: clamp(p.y, 64, window.innerHeight - 160) };
        mvX.jump(c.x);
        mvY.jump(c.y);
      }
    };
    const raf = requestAnimationFrame(onResize);
    window.addEventListener("resize", onResize);
    // Safety net: some viewport changes (orientation quirks, emulated devices)
    // never deliver a resize event — reel EVA-1 back inside the viewport.
    const guard = setInterval(() => {
      if (dragRef.current) return;
      const x = mvX.get();
      const y = mvY.get();
      if (x < -100) return; // not placed yet
      const cx = clamp(x, 8, Math.max(8, window.innerWidth - 180));
      const cy = clamp(y, 64, Math.max(64, window.innerHeight - 160));
      if (cx !== x || cy !== y) {
        mvX.jump(cx);
        mvY.jump(cy);
      }
    }, 2000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(guard);
      window.removeEventListener("resize", onResize);
    };

  }, []);

  // Cursor sensor + audio unlock + progress hydration.
  useEffect(() => {
    const c1 = installCursorSensor();
    const c2 = installAudioUnlock();
    useEvaProgress.getState().hydrate();
    return () => {
      c1();
      c2();
      if (typeTimer.current) clearInterval(typeTimer.current);
      stopVoice();
    };

  }, []);

  // ── Corner narration: debounced to the settled wing; every re-entry ──
  // advances the chat. The next line of the wing is voice-prefetched while
  // the visitor reads, so the follow-up starts speaking instantly.
  const speakFor = useCallback(
    (sec: string) => {
      // A film owns the microphone — log the wing silently. The release
      // watcher below speaks the brief the moment the reel hands back.
      if (isFilmHeld()) {
        setSection(sec);
        sectionRef.current = sec;
        return;
      }
      const bank = SECTION_BRIEF[sec] ?? SECTION_BRIEF.default;
      const idx = ((lineIdxRef.current[sec] ?? -1) + 1) % bank.length;
      lineIdxRef.current[sec] = idx;
      setSection(sec);
      sectionRef.current = sec;
      say(bank[idx], 12);
      prefetchVoice(bank[(idx + 1) % bank.length]);
    },
    [say],
  );

  // EVA-1 deploys THE MOMENT the site loads — no scroll gate, no 700ms
  // timeout. The greeting types on frame one; the voice starts immediately if
  // the browser already allows audio, otherwise the instant the visitor's
  // first tap opens the audio channel (browsers block unprompted sound, so
  // the bubble shows a "tap for sound" hint until then).
  useEffect(() => {
    setDeployed(true);
    setSoundArmed(isAudioArmed());
    const off = onAudioArmed(() => {
      setSoundArmed(true);
      // Sound just unlocked. Replay the visitor's pending line — but only if
      // nothing newer was said in the meantime (a tap that opened a lesson,
      // an exhibit, etc. already claimed the voice). The tiny 120ms breath
      // lets the unlocking click's own say() bump the generation first.
      const gen = sayGenRef.current;
      const line = pendingLineRef.current;
      setTimeout(() => {
        if (
          gen === sayGenRef.current &&
          line &&
          modeRef.current === "corner" &&
          !minimizedRef.current &&
          !isFilmHeld()
        ) {
          say(line, 12);
        }
      }, 120);
    });
    const raf = requestAnimationFrame(() => {
      fire("wave");
      // A visitor landing mid-page already has a wing narrator; greet only
      // those who actually start at the top of the museum.
      if (window.scrollY < 800) {
        const met = useEvaProgress.getState().metBefore;
        const line = met ? GREETING_RETURN : GREETING_FIRST;
        greetedAtRef.current = Date.now();
        greetWingRef.current = "top";
        // The greeting owns the microphone for about as long as it takes to
        // SAY it (~14 chars/second of speech, plus a beat of typing).
        greetWindowRef.current = 1400 + line.length * 62;
        say(line, 10);
        useEvaProgress.getState().setMet();
      }
    });
    return () => {
      off();
      cancelAnimationFrame(raf);
    };
  }, [say, fire]);

  // Voice warm-up ladder — deliberately LEAN: the provider rate-limits hard,
  // so only the lines a fresh visitor hears in their first minutes are warmed
  // (greeting, entrance-hall brief, first module). Everything else warms
  // lazily where it is used (wing change, artifact open, lesson open) and a
  // later trickle pass covers the rest. A circuit breaker in the pump stops
  // the whole thing if the provider starts refusing lines.
  useEffect(() => {
    warmVoiceEssentials([
      GREETING_FIRST,
      GREETING_RETURN,
      ...(SECTION_BRIEF.top ?? []),
      ...(SECTION_BRIEF.scale ?? []),
      ...(LESSONS[0]?.slides.map((s) => s.narration) ?? []),
    ]);
    const later = setTimeout(() => {
      warmVoiceEssentials([
        ...Object.values(SECTION_BRIEF).flat(),
        ...Object.values(CURATOR_NOTES)
          .map((steps) => steps[0]?.text ?? "")
          .filter(Boolean),
      ]);
    }, 15000);
    return () => clearTimeout(later);
  }, []);

  // Track visited sections — and narrate ONLY the wing the visitor settles in.
  // Scrolling fast fires one wing after another; the last one still standing
  // wins the voice, so exactly one astronaut narration is ever in the air.
  // While the landing greeting still owns the microphone AND the visitor
  // hasn't left the Entrance Hall, wing briefs politely wait their turn —
  // but the moment the visitor moves to another wing, the brief takes over
  // immediately (a moving visitor has no patience for a greeting).
  useEffect(() => {
    minimizedRef.current = minimized;
  }, [minimized]);

  useEffect(() => {
    const ids = [...SECTION_ORDER, "footer"];
    const armNarration = (sec: string, delay = NARRATE_DEBOUNCE_MS) => {
      if (pendingNarration.current.timer) clearTimeout(pendingNarration.current.timer);
      pendingNarration.current.sec = sec;
      pendingNarration.current.timer = setTimeout(() => {
        pendingNarration.current.timer = null;
        if (modeRef.current !== "corner" || minimizedRef.current) return;
        if (isFilmHeld()) {
          // A film is rolling — hold the brief until the theater is done.
          armNarration(sec, 1500);
          return;
        }
        const sinceGreet = greetedAtRef.current > 0 ? Date.now() - greetedAtRef.current : Infinity;
        const greetingHoldsFloor = sec === greetWingRef.current && sinceGreet < greetWindowRef.current;
        if (greetingHoldsFloor) {
          armNarration(sec, Math.min(2200, greetWindowRef.current - sinceGreet + 250));
          return;
        }
        speakFor(sec);
      }, delay);
    };
    armNarrationRef.current = armNarration;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && ids.includes(entry.target.id)) {
            const id = entry.target.id;
            useEvaProgress.getState().markVisited(id);
            if (modeRef.current === "corner" && !minimizedRef.current) {
              // Warm the voice for the line this wing is about to say.
              const bank = SECTION_BRIEF[id] ?? SECTION_BRIEF.default;
              const idx = ((lineIdxRef.current[id] ?? -1) + 1) % bank.length;
              prefetchVoice(bank[idx]);
              // Debounce: the LAST wing still in view after the dust settles speaks.
              armNarration(id);
            } else {
              setSection(id);
              sectionRef.current = id;
            }
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => {
      observer.disconnect();
      armNarrationRef.current = null;
      if (pendingNarration.current.timer) {
        clearTimeout(pendingNarration.current.timer);
        pendingNarration.current.timer = null;
      }
    };
  }, [speakFor]);

  // ── Film-hold watcher: EVA-1 is silent while a reel rolls; when the last
  // film hands the microphone back, she picks up the wing brief she swallowed.
  const holdRef = useRef(false);
  useEffect(() => {
    const id = window.setInterval(() => {
      const held = isFilmHeld();
      if (held === holdRef.current) return;
      holdRef.current = held;
      if (held) {
        // The theater just claimed the room — drop any queued wing narration.
        if (pendingNarration.current.timer) {
          clearTimeout(pendingNarration.current.timer);
          pendingNarration.current.timer = null;
        }
        return;
      }
      if (modeRef.current === "corner" && !minimizedRef.current && sectionRef.current) {
        armNarrationRef.current?.(sectionRef.current, 900);
      }
    }, 400);
    return () => window.clearInterval(id);
  }, []);

  // ── Gear unlock toasts (driven by the persisted store) ──
  useEffect(() => {
    let prev = gearStageFor(
      useEvaProgress.getState().visited.length,
      useEvaProgress.getState().lessons.length,
      useEvaProgress.getState().quizPerfect,
    );
    const unsub = useEvaProgress.subscribe((s) => {
      const st = gearStageFor(s.visited.length, s.lessons.length, s.quizPerfect);
      if (st > prev && GEAR_TOAST[st]) {
        setToast({ title: `EQUIPMENT LOG · ${GEAR_TOAST[st].name}`, desc: GEAR_TOAST[st].desc });
        setTimeout(() => setToast(null), 5200);
        fire("spin");
      }
      prev = st;
    });
    return unsub;
  }, [fire]);

  // ── Artifact presentations: fly beside the open exhibit dialog ──
  const dockForArtifact = useCallback(() => {
    if (vp.w >= 1024) {
      const leftEdge = (vp.w - Math.min(896, vp.w - 48)) / 2;
      flyTo(Math.max(10, leftEdge - 190), vp.h - 310);
    } else {
      flyTo(vp.w - 178, vp.h - 268);
    }
  }, [vp, flyTo]);

  const gotoArtStep = useCallback(
    (idx: number) => {
      if (!artifact) return;
      const notes = CURATOR_NOTES[artifact.slug] ?? [
        { label: "FROM THE FLIGHT LOG", text: `Some files I keep close to the chest, and this is one of them. But look again at the facts sheet — the numbers tell the story on their own.` },
        { label: "MY ADVICE", text: `Open another exhibit after this one. Twenty artifacts, one long story about letting go.` },
      ];
      const s = ((idx % notes.length) + notes.length) % notes.length;
      setArtStep(s);
      say(notes[s].text, 9);
      prefetchVoice(notes[(s + 1) % notes.length]?.text ?? "");
      fire(s % 2 === 0 ? "explain" : "nod");
    },
    [artifact, say, fire],
  );

  useEffect(() => {
    const onPresent = (e: Event) => {
      const detail = (e as CustomEvent<ArtifactDTO>).detail;
      if (!detail) return;
      modeRef.current = "artifact";
      setMode("artifact");
      setArtifact(detail);
      setArtStep(0);
      setMinimized(false);
      setDeployed(true);
      stopVoice();
      dockForArtifact();
      const notesList = CURATOR_NOTES[detail.slug];
      const first = notesList?.[0];
      if (first) {
        // ZERO delay: the moment the information box opens, EVA-1 talks. The
        // first sentence rides the high-priority voice lane and the typewriter
        // starts on the very same frame as the dialog.
        say(first.text, 9);
        fire("wave");
      }
      // The rest of this presentation warms while the visitor reads part one,
      // so every "next" click speaks instantly.
      warmVoiceEssentials((notesList ?? []).slice(1).map((n) => n.text));
    };
    const onDismiss = () => {
      if (modeRef.current !== "artifact") return;
      modeRef.current = "corner";
      setMode("corner");
      setArtifact(null);
      const p = cornerPos();
      flyTo(p.x, p.y);
      fire("wave");
      setTimeout(() => speakFor(sectionRef.current), 150);
    };
    window.addEventListener("eva:present", onPresent);
    window.addEventListener("eva:dismiss", onDismiss);
    return () => {
      window.removeEventListener("eva:present", onPresent);
      window.removeEventListener("eva:dismiss", onDismiss);
    };
  }, [say, fire, dockForArtifact, cornerPos, flyTo, speakFor]);

  // ── Quiz results fly in from the exam room ──
  useEffect(() => {
    const onQuiz = (e: Event) => {
      const d = (e as CustomEvent<{ score: number; total: number }>).detail;
      if (!d) return;
      useEvaProgress.getState().setQuizPerfect(d.score === d.total);
      const bank = d.score === d.total ? QUIZ_LINES.perfect : d.score >= d.total - 2 ? QUIZ_LINES.good : QUIZ_LINES.meh;
      const line = bank[Math.floor(Math.random() * bank.length)];
      if (modeRef.current === "corner") say(line, 10);
      fire("burst");
    };
    window.addEventListener("eva:quiz", onQuiz);
    return () => window.removeEventListener("eva:quiz", onQuiz);
  }, [say, fire]);

  // ── "Meet your guide" — the hero's comms button calls EVA-1 in ──
  useEffect(() => {
    const onMeet = () => {
      setMinimized(false);
      fire("wave");
      say(MEET_LINE, 10);
    };
    window.addEventListener("eva:meet", onMeet);
    return () => window.removeEventListener("eva:meet", onMeet);
  }, [say, fire]);

  // ── The Graveyard Shift console asks EVA-1 to step back while its own
  //    comms feed carries the mission. She docks minimized; one tap on her
  //    helmet brings her back. ──
  useEffect(() => {
    const onMinimize = () => setMinimized(true);
    window.addEventListener("eva:minimize", onMinimize);
    return () => window.removeEventListener("eva:minimize", onMinimize);
  }, []);

  // ── Idle life: drift-gesture + occasional reminder with the next stop ──
  useEffect(() => {
    const acrobat = setInterval(() => {
      if (modeRef.current === "corner" && !minimizedRef.current && Math.random() > 0.55) fire("spin");
    }, 16000);
    const idle = setInterval(() => {
      if (isFilmHeld()) return; // a film is on — the museum stays quiet
      if (modeRef.current === "corner" && !minimizedRef.current && document.visibilityState === "visible") {
        const base = IDLE_LINES[Math.floor(Math.random() * IDLE_LINES.length)];
        const hint =
          Math.random() > 0.45
            ? ` Next stop when you are ready: ${NEXT_UP[sectionRef.current] ?? NEXT_UP.default}.`
            : "";
        say(base + hint, 12);
      }
    }, 26000);
    return () => {
      clearInterval(acrobat);
      clearInterval(idle);
    };
  }, [fire, say]);

  // ── Hover: wave + a one-liner when the cursor comes close ──
  // Real hover tracker (pointermove → distance to astronaut centre).
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (rafHover.current) return;
      rafHover.current = true;
      requestAnimationFrame(() => {
        rafHover.current = false;
        if (mvX.get() < -100 || minimized) return;
        const cx = mvX.get() + 66;
        const cy = mvY.get() + 75;
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
        if (d < 150 && !hoverRef.current) {
          hoverRef.current = true;
          setHovered(true);
          setHoverLine(HOVER_LINES[Math.floor(Math.random() * HOVER_LINES.length)]);
          fire("wave");
        } else if (d > 200 && hoverRef.current) {
          hoverRef.current = false;
          setHovered(false);
        }
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mvX, mvY, fire, minimized]);

  // ── Lesson choreography: fly to a new spot for every slide ──
  const dockForLesson = useCallback(
    (idx: number) => {
      if (vp.w >= 1024) {
        const panelW = 404;
        const panelLeft = vp.w - panelW - 24;
        const spots = [
          { x: Math.max(16, panelLeft - 200), y: Math.max(90, vp.h * 0.3) },
          { x: Math.max(16, panelLeft - 220), y: Math.max(90, vp.h * 0.6) },
          { x: Math.max(16, vp.w * 0.42), y: 96 },
        ];
        const t = spots[idx % spots.length];
        flyTo(t.x, t.y);
      } else {
        const panelH = Math.min(vp.h * 0.52, 400);
        const spots = [
          { x: 14, y: Math.max(70, vp.h - panelH - 180) },
          { x: vp.w - 175, y: Math.max(70, vp.h - panelH - 195) },
          { x: Math.max(14, vp.w * 0.5 - 80), y: Math.max(70, vp.h - panelH - 172) },
        ];
        const t = spots[idx % spots.length];
        flyTo(t.x, t.y);
      }
    },
    [vp, flyTo],
  );

  // ── Flight School — the hero's curriculum button rolls out the modules ──
  useEffect(() => {
    const onSchool = () => {
      stopVoice();
      modeRef.current = "menu";
      setMode("menu");
      setMinimized(false);
      setTyped("");
      dockForLesson(0);
      fire("wave");
    };
    window.addEventListener("eva:flight-school", onSchool);
    return () => window.removeEventListener("eva:flight-school", onSchool);
  }, [dockForLesson, fire]);

  // Course flow: when a module's final slide ends, announce the hand-off and
  // roll straight into the next module — no trek back to the menu. The last
  // module ends in a confetti graduation.
  const finishModule = useCallback(
    (lessonId: string) => {
      const idx = LESSONS.findIndex((l) => l.id === lessonId);
      if (idx < 0) return;
      const to = idx + 1 < LESSONS.length ? idx + 1 : null;
      setBridge({ from: idx, to });
      setCountdown(BRIDGE_SECONDS);
      if (to != null) {
        say(moduleBridgeLine(idx, LESSONS[to].title), 10);
        // The WHOLE next module warms during the bridge, so the auto-continue
        // opens with the voice already loaded.
        warmVoiceEssentials(LESSONS[to].slides.map((s) => s.narration));
        fire("explain");
      } else {
        say(GRADUATION_LINES[idx % GRADUATION_LINES.length], 10);
        fire("burst");
        confetti({
          particleCount: 170,
          spread: 85,
          origin: { y: 0.7 },
          colors: ["#e9c46a", "#f6e3b4", "#e76f51", "#f0e7d3"],
        });
      }
    },
    [say, fire],
  );

  const openLesson = useCallback(
    (l: Lesson, announce = true) => {
      modeRef.current = "lesson";
      setMode("lesson");
      setLesson(l);
      setSlide(0);
      setBridge(null);
      setMinimized(false);
      stopVoice();
      dockForLesson(0);
      const idx = Math.max(0, LESSONS.findIndex((x) => x.id === l.id));
      const head = announce ? `Module ${idx + 1}: ${l.title}. ` : "";
      // ZERO delay — the module's first lesson is spoken as the panel opens.
      say(`${head}${l.slides[0].narration}`, 9);
      fire("explain");
      // Every remaining slide of this module warms while slide one plays.
      warmVoiceEssentials(l.slides.slice(1).map((s) => s.narration));
    },
    [say, fire, dockForLesson],
  );

  const gotoSlide = useCallback(
    (idx: number, dir: 1 | -1 = 1) => {
      if (!lesson) return;
      const n = lesson.slides.length;
      const s = ((idx % n) + n) % n;
      // Forward exit from the FINAL lesson = module complete → the course
      // immediately flows into the next module. (Dots navigate; they never
      // complete a module for you.)
      const leavingLastForward = dir > 0 && slide === n - 1 && s === 0;
      setSlide(s);
      stopVoice();
      if (leavingLastForward) {
        const isNew = useEvaProgress.getState().completeLesson(lesson.id);
        if (isNew) {
          const mi = LESSONS.findIndex((l) => l.id === lesson.id);
          setToast({
            title: `MODULE ${mi + 1} COMPLETE · ${lesson.title}`,
            desc: "Logged in EVA-1's flight school record.",
          });
          setTimeout(() => setToast(null), 5200);
        }
        finishModule(lesson.id);
        return;
      }
      dockForLesson(s);
      say(lesson.slides[s].narration, 9);
      fire(dir > 0 ? (s % 2 === 0 ? "explain" : "burst") : "nod");
      // Warm the voice of the lesson the visitor is heading toward.
      prefetchVoice(lesson.slides[Math.min(s + 1, n - 1)].narration);
    },
    [lesson, slide, say, fire, dockForLesson, finishModule],
  );

  const exitTeaching = useCallback(() => {
    modeRef.current = "corner";
    setMode("corner");
    setLesson(null);
    setBridge(null);
    stopVoice();
    const p = cornerPos();
    flyTo(p.x, p.y);
    fire("wave");
    speakFor(sectionRef.current);
  }, [cornerPos, flyTo, fire, speakFor]);

  // Bridge: the pause between modules. Countdown hits zero → next module opens
  // itself; "Teach me now" skips the wait. Null `to` = graduation exit.
  const continueCourse = useCallback(() => {
    if (!bridge) return;
    const to = bridge.to;
    setBridge(null);
    if (to != null) {
      openLesson(LESSONS[to], false); // the hand-off was already announced
    } else {
      exitTeaching();
    }
  }, [bridge, openLesson, exitTeaching]);

  useEffect(() => {
    if (!bridge) return;
    setCountdown(BRIDGE_SECONDS);
    const iv = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(iv);
  }, [bridge]);

  useEffect(() => {
    if (!bridge || countdown > 0) return;
    const t = setTimeout(() => continueCourse(), 400);
    return () => clearTimeout(t);
  }, [countdown, bridge, continueCourse]);

  // ── Ask the Curator (LLM Q&A, spoken aloud) ──
  const askCurator = useCallback(async () => {
    const question = askQ.trim();
    if (!question || asking) return;
    setAskQ("");
    setAsking(true);
    say("Consulting the deep archive. One moment, groundling.", 14);
    try {
      const res = await fetch("/api/curator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history: askHistory.current.slice(-4) }),
      });
      const j = (await res.json()) as { answer?: string };
      const answer = j.answer ?? "My uplink hiccuped. Ask me again and I will try twice as hard.";
      askHistory.current.push({ role: "user", content: question });
      askHistory.current.push({ role: "assistant", content: answer });
      say(answer, 9);
      fire("explain");
    } catch {
      say("The uplink to mission control dropped. The archive answers anyway — try another exhibit.", 12);
    } finally {
      setAsking(false);
    }
  }, [askQ, asking, say, fire]);

  // ── Click on the astronaut (tap vs drag resolved by the pointer handlers) ──
  const handleTap = useCallback(() => {
    if (modeRef.current === "artifact") {
      gotoArtStep(artStep + 1);
    } else if (modeRef.current === "lesson" && lesson) {
      if (bridge) {
        continueCourse();
      } else {
        const n = lesson.slides.length;
        if (slide + 1 >= n) gotoSlide(0, 1);
        else gotoSlide(slide + 1, 1);
      }
    } else if (modeRef.current === "menu") {
      exitTeaching();
    } else {
      stopVoice();
      modeRef.current = "menu";
      setMode("menu");
      setMinimized(false);
      setTyped("");
      dockForLesson(0);
      fire("wave");
    }
  }, [artStep, gotoArtStep, lesson, slide, gotoSlide, bridge, continueCourse, exitTeaching, dockForLesson, fire]);

  // ── Pointer handlers: drag & drop with click detection ──
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: mvX.get(), oy: mvY.get(), moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 8) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      stopVoice();
    }
    mvX.set(clamp(d.ox + dx, 8, Math.max(8, window.innerWidth - 180)));
    mvY.set(clamp(d.oy + dy, 64, Math.max(64, window.innerHeight - 160)));
  };
  const onPointerUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d?.moved) {
      setDragging(false);
      setPosSide(mvX.get() < window.innerWidth / 2 - 60);
      savePos({ x: mvX.get(), y: mvY.get() });
      fire("spin");
      return;
    }
    handleTap();
  };

  const notes = useMemo(
    () => (artifact ? CURATOR_NOTES[artifact.slug] ?? [] : []),
    [artifact],
  );

  // The next module in the course — powers the "Continue course" CTA.
  const nextModuleIdx = useMemo(() => {
    const i = LESSONS.findIndex((l) => !lessonsDone.includes(l.id));
    return i === -1 ? null : i;
  }, [lessonsDone]);

  const typing = typed.length > 0 && typeTimer.current !== null;

  // On the timeline wing (desktop), the wing has its own resident narrator.
  const wingNarrating = section === "timeline" && mode === "corner" && vp.w >= 1024;

  if (!deployed) return null;

  const bubbleVisible = !minimized && (mode === "corner" || mode === "artifact") && !wingNarrating;
  const panelVisible = !minimized && (mode === "lesson" || mode === "menu");

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" data-eva-root aria-live="polite">
      {/* ── Equipment / lesson toast ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.title}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            className="pointer-events-auto absolute bottom-4 left-4 z-10 max-w-[300px] rounded-xl border border-primary/50 bg-popover/95 p-3.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md"
            role="status"
          >
            <p className="font-label text-[9px] uppercase tracking-widest text-primary">{toast.title}</p>
            <p className="mt-1 text-[12px] leading-snug text-foreground/85">{toast.desc}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Flight school panel (menu + lesson player) ── */}
      <AnimatePresence>
        {panelVisible && (
          <motion.aside
            key="school"
            initial={{ opacity: 0, y: 30, x: 0 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 160, damping: 22 }}
            className="pointer-events-auto fixed inset-x-2 bottom-2 z-10 max-h-[54vh] overflow-y-auto rounded-2xl border border-primary/30 bg-popover/95 p-4 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)] backdrop-blur-md no-scrollbar sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-1/2 sm:w-[404px] sm:max-h-[86vh] sm:-translate-y-1/2"
            aria-label="EVA-1 flight school"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-label text-[10px] uppercase tracking-widest text-primary">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                EVA-1 Flight School
                <span className="text-muted-foreground/70">
                  · {lessonsDone.length}/{LESSONS.length} modules
                </span>
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    useEvaProgress.getState().toggleVoice();
                    if (voiceOn) stopVoice();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={voiceOn ? "Mute EVA-1's voice" : "Unmute EVA-1's voice"}
                >
                  {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>
                {mode === "lesson" && (
                  <button
                    onClick={() => {
                      modeRef.current = "menu";
                      setMode("menu");
                      setLesson(null);
                      setBridge(null);
                      stopVoice();
                      dockForLesson(0);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label="Back to the module list"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  onClick={exitTeaching}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  aria-label="Close flight school"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {mode === "menu" ? (
              <>
                {/* Continue the course — straight into the next untaught module */}
                {nextModuleIdx != null && (
                  <button
                    onClick={() => openLesson(LESSONS[nextModuleIdx])}
                    className="group mb-3 flex w-full items-center gap-3 rounded-xl border border-primary/50 bg-primary/10 p-3 text-left transition-colors hover:bg-primary/20"
                    aria-label={`Continue the course with module ${nextModuleIdx + 1}: ${LESSONS[nextModuleIdx].title}`}
                  >
                    <Rocket className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-label text-[8px] uppercase tracking-widest text-primary">
                        Continue course · flows module to module
                      </span>
                      <span className="block truncate text-[13px] font-semibold text-foreground">
                        Module {nextModuleIdx + 1}: {LESSONS[nextModuleIdx].title}
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                )}

                <div className="space-y-2">
                  {LESSONS.map((l, i) => {
                    const done = lessonsDone.includes(l.id);
                    return (
                      <button
                        key={l.id}
                        onClick={() => openLesson(l)}
                        className="group flex w-full items-start gap-3 rounded-xl border border-border/60 bg-card/50 p-3 text-left transition-all hover:border-primary/50 hover:bg-accent"
                        aria-label={`Start module ${i + 1}: ${l.title}`}
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 font-label text-[9px] text-primary">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
                            {l.title}
                            {done && <Check className="h-3.5 w-3.5 shrink-0 text-[#8ab17d]" aria-label="completed" />}
                          </span>
                          <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
                            {l.tagline} · {l.slides.length} lessons · {l.minutes}
                          </span>
                        </span>
                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </button>
                    );
                  })}
                </div>

                {/* Ask the Curator */}
                <form
                  className="mt-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void askCurator();
                  }}
                >
                  <label htmlFor="eva-ask" className="mb-1.5 block font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                    Ask EVA-1 anything — he answers out loud
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="eva-ask"
                      value={askQ}
                      onChange={(e) => setAskQ(e.target.value)}
                      maxLength={200}
                      placeholder="Why did Apollo leave the rovers behind?"
                      className="min-w-0 flex-1 rounded-lg border border-border/70 bg-background/70 px-3 py-2 text-[12.5px] text-foreground placeholder:text-muted-foreground/50 focus:border-primary/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={asking || !askQ.trim()}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-primary/15 text-primary transition-colors hover:bg-primary/25 disabled:opacity-40"
                      aria-label="Send your question to EVA-1"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>

                {/* EVA-1's reply (typed + spoken) */}
                {(asking || typed) && (
                  <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-3" role="status">
                    <p className="mb-1 flex items-center gap-1.5 font-label text-[9px] uppercase tracking-widest text-primary">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e76f51] opacity-60" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#e76f51]" />
                      </span>
                      {asking ? "Consulting the deep archive…" : "EVA-1 replies (out loud)"}
                    </p>
                    <p className="min-h-[34px] text-[12.5px] leading-relaxed text-foreground/85">
                      {typed || "…"}
                      <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse bg-primary" aria-hidden="true" />
                    </p>
                  </div>
                )}

                {/* Suit progress */}
                <div className="mt-4 rounded-xl border border-border/60 bg-card/40 p-3">
                  <p className="mb-2 font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                    Suit status · {visited.length}/{WING_COUNT} wings toured
                  </p>
                  <ul className="space-y-1.5">
                    {GEAR_LADDER.map((g) => {
                      const got = stage >= g.id;
                      return (
                        <li key={g.id} className={`flex items-center gap-2 text-[11.5px] ${got ? "text-foreground" : "text-muted-foreground/60"}`}>
                          <span className="w-4 text-center" aria-hidden="true">{got ? g.icon : <Lock className="inline h-3 w-3" />}</span>
                          <span className="font-semibold">{g.name}</span>
                          <span className="truncate opacity-70">— {g.desc}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            ) : lesson ? (
              bridge ? (
                <div className="flex flex-col items-center gap-3 py-3 text-center" role="status" aria-live="polite">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/50 bg-primary/10">
                    {bridge.to != null ? (
                      <Rocket className="h-5 w-5 text-primary" aria-hidden="true" />
                    ) : (
                      <Trophy className="h-5 w-5 text-primary" aria-hidden="true" />
                    )}
                  </span>
                  <p className="font-label text-[10px] uppercase tracking-widest text-primary">
                    {bridge.to != null ? `Module ${bridge.from + 1} complete` : "Flight course complete"}
                  </p>
                  {bridge.to != null ? (
                    <>
                      <p className="text-[14px] font-bold text-foreground">
                        Next · Module {bridge.to + 1}: {LESSONS[bridge.to].title}
                      </p>
                      <p className="max-w-[300px] text-[11.5px] leading-relaxed text-muted-foreground">
                        {LESSONS[bridge.to].tagline} — EVA-1 keeps teaching in {countdown}s
                      </p>
                      <div
                        className="h-1 w-40 overflow-hidden rounded-full bg-border"
                        role="timer"
                        aria-label={`Next module starts in ${countdown} seconds`}
                      >
                        <div
                          className="h-full bg-primary transition-[width] duration-1000 ease-linear"
                          style={{ width: `${(countdown / BRIDGE_SECONDS) * 100}%` }}
                        />
                      </div>
                      <button
                        onClick={continueCourse}
                        className="rounded-lg border border-primary/40 bg-primary/15 px-4 py-2 font-label text-[9px] uppercase tracking-widest text-primary transition-colors hover:bg-primary/25"
                      >
                        Teach me now
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-[14px] font-bold text-foreground">
                        All {LESSONS.length} modules taught.
                      </p>
                      <p className="max-w-[300px] text-[11.5px] leading-relaxed text-muted-foreground">
                        EVA-1 salutes you. Make it official — take the exam in the Exam Room and
                        claim your certificate.
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <button
                          onClick={() => {
                            exitTeaching();
                            document.getElementById("quiz")?.scrollIntoView({ behavior: "smooth", block: "start" });
                          }}
                          className="rounded-lg border border-primary/40 bg-primary/15 px-3.5 py-2 font-label text-[9px] uppercase tracking-widest text-primary transition-colors hover:bg-primary/25"
                        >
                          Go to the exam
                        </button>
                        <button
                          onClick={exitTeaching}
                          className="rounded-lg border border-border/60 px-3.5 py-2 font-label text-[9px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                        >
                          Stay here
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  <SlideVisual visual={lesson.slides[slide].visual} />
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-bold text-foreground">
                      <span className="mr-2 font-label text-[9px] uppercase tracking-widest text-primary">
                        M{LESSONS.findIndex((l) => l.id === lesson.id) + 1} · L{slide + 1}
                      </span>
                      {lesson.slides[slide].title}
                    </h3>
                    <span className="shrink-0 font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                      {slide + 1}/{lesson.slides.length}
                    </span>
                  </div>
                  <p className="mt-1.5 min-h-[66px] text-[12.5px] leading-relaxed text-foreground/85">
                    {typed}
                    <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse bg-primary" aria-hidden="true" />
                  </p>
                  <p className="mt-1 font-label text-[9px] uppercase tracking-widest text-primary/80">
                    {lesson.slides[slide].caption}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5" aria-label="Slide progress">
                      {lesson.slides.map((s, i) => (
                        <button
                          key={s.title}
                          onClick={() => gotoSlide(i, i > slide ? 1 : -1)}
                          aria-label={`Lesson ${i + 1}: ${s.title}`}
                          className={`h-1.5 rounded-full transition-all ${i === slide ? "w-5 bg-primary" : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70"}`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => gotoSlide(slide - 1, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-border/60 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        aria-label="Previous lesson"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => gotoSlide(slide + 1, 1)}
                        className="flex h-7 items-center gap-1 rounded border border-primary/40 bg-primary/10 px-2.5 font-label text-[9px] uppercase tracking-widest text-primary transition-colors hover:bg-primary/20"
                        aria-label={slide + 1 >= lesson.slides.length ? "Finish module and continue the course" : "Next lesson"}
                      >
                        {slide + 1 >= lesson.slides.length ? "Finish" : "Next"}{" "}
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            ) : null}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── The astronaut himself ── */}
      {!wingNarrating && (
        <motion.div
          style={{ x: sx, y: sy }}
          className="pointer-events-auto absolute left-0 top-0 touch-none select-none"
        >
          {/* Speech bubble (corner + artifact modes) */}
          <AnimatePresence>
            {bubbleVisible && (
              <motion.div
                key="bubble"
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className={`absolute bottom-[calc(100%+14px)] w-[min(78vw,324px)] ${posSide ? "left-0" : "right-0"}`}
              >
                <div className={`relative rounded-2xl border border-primary/30 bg-popover/95 p-3.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75)] backdrop-blur-md ${posSide ? "rounded-bl-sm" : "rounded-br-sm"}`}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-label text-[9px] uppercase tracking-widest text-primary">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${speaking ? "bg-[#e76f51]" : "bg-primary"} opacity-60`} />
                        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${speaking ? "bg-[#e76f51]" : "bg-primary"}`} />
                      </span>
                      EVA-1
                      {speaking && (
                        <span className="ml-0.5 flex items-end gap-[2px]" aria-label="speaking">
                          {[0, 1, 2].map((i) => (
                            <motion.span
                              key={i}
                              className="w-[2px] rounded-sm bg-[#e76f51]"
                              animate={{ height: [3, 9, 4, 8, 3] }}
                              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12 }}
                            />
                          ))}
                        </span>
                      )}
                    </span>
                    {mode === "artifact" ? (
                      <span className="shrink-0 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 font-label text-[8px] uppercase tracking-widest text-primary">
                        {notes[artStep]?.label ?? "FLIGHT LOG"}
                      </span>
                    ) : (
                      <span className="shrink-0 font-label text-[8px] uppercase tracking-widest text-muted-foreground/70">
                        {SECTION_LABEL[section] ?? "ON TOUR"}
                      </span>
                    )}
                  </div>

                  {mode === "artifact" && artifact && (
                    <p className="mb-1 truncate font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                      Curator's notes · {artifact.name} ({artifact.year})
                    </p>
                  )}

                  <button
                    onClick={() => {
                      if (mode === "artifact") gotoArtStep(artStep + 1);
                      else if (mode === "corner") speakFor(section);
                    }}
                    className="w-full text-left text-[12.5px] leading-relaxed text-foreground/90"
                    aria-label={typing ? "EVA-1 is speaking" : "Next message from EVA-1"}
                  >
                    {typed}
                    <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse bg-primary" aria-hidden="true" />
                  </button>

                  {/* Browsers hold audio hostage until the first interaction —
                      tell the visitor exactly how to open EVA-1's voice line. */}
                  {mode === "corner" && !soundArmed && voiceOn && (
                    <div
                      className="mt-2 flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1.5"
                      role="status"
                    >
                      <VolumeX className="h-3.5 w-3.5 shrink-0 animate-pulse text-primary" aria-hidden="true" />
                      <span className="font-label text-[8px] uppercase leading-snug tracking-widest text-primary">
                        One tap anywhere — then I speak out loud
                      </span>
                    </div>
                  )}

                  {/* The tour hand-off: always show where he is taking you next */}
                  {mode === "corner" && (
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/40 pt-1.5">
                      <span className="font-label text-[8px] uppercase tracking-widest text-muted-foreground">
                        Touring · {SECTION_LABEL[section] ?? "ON TOUR"}
                      </span>
                      <span
                        className="font-label text-[8px] uppercase tracking-widest text-primary"
                        aria-label={`Next stop: ${NEXT_UP[section] ?? NEXT_UP.default}`}
                      >
                        Next → {NEXT_UP[section] ?? NEXT_UP.default}
                      </span>
                    </div>
                  )}

                  {mode === "artifact" ? (
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5" aria-label="Presentation progress">
                        {notes.map((n, i) => (
                          <button
                            key={n.label}
                            onClick={() => gotoArtStep(i)}
                            aria-label={`Part ${i + 1}: ${n.label}`}
                            className={`h-1.5 rounded-full transition-all ${i === artStep ? "w-5 bg-primary" : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70"}`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => gotoArtStep(artStep - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-border/60 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          aria-label="Previous part"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => gotoArtStep(artStep + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-border/60 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          aria-label="Next part"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => window.dispatchEvent(new CustomEvent("eva:dismiss"))}
                          className="ml-1 flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          aria-label="Send EVA-1 back to the corner"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      {!typing && (
                        <button
                          onClick={() => speakFor(section)}
                          className="inline-flex items-center gap-1 font-label text-[9px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
                        >
                          More from EVA-1 <ChevronRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                      <div className="ml-auto flex items-center gap-1">
                        <button
                          onClick={() => {
                            stopVoice();
                            modeRef.current = "menu";
                            setMode("menu");
                            setMinimized(false);
                            setTyped("");
                            dockForLesson(0);
                            fire("wave");
                          }}
                          className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                          aria-label="Open EVA-1 flight school"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            useEvaProgress.getState().toggleVoice();
                            if (voiceOn) stopVoice();
                          }}
                          className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          aria-label={voiceOn ? "Mute EVA-1" : "Unmute EVA-1"}
                        >
                          {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          onClick={() => setMinimized(true)}
                          className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          aria-label="Minimize EVA-1"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hover reaction chip */}
          <AnimatePresence>
            {hovered && mode === "corner" && !minimized && (
              <motion.span
                key="hoverchip"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className={`absolute bottom-[calc(100%+6px)] z-10 rounded-full border border-primary/40 bg-background/90 px-2.5 py-1 text-[10px] text-primary shadow backdrop-blur ${posSide ? "left-2" : "right-2"}`}
              >
                {hoverLine}
              </motion.span>
            )}
          </AnimatePresence>

          {/* Drag handle + 3D stage */}
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleTap();
              }
            }}
            aria-label="EVA-1, your astronaut teacher. Click for a lesson, drag to move him anywhere."
            className={`relative block h-[124px] w-[110px] touch-none outline-none transition-[width,height] duration-500 focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-[158px] sm:w-[140px] ${
              dragging ? "" : "cursor-pointer"
            }`}
          >
            <Canvas
              camera={{ position: [0, 0.4, 4.5], fov: 40 }}
              dpr={[1, 1.75]}
              gl={{ alpha: true, antialias: true }}
              style={{ background: "transparent" }}
            >
              <ambientLight intensity={0.85} />
              <directionalLight position={[3, 4, 5]} intensity={1.35} />
              <pointLight position={[-3, -2, 3]} intensity={5} color="#e9c46a" distance={12} />
              <directionalLight position={[-2, 1, -3]} intensity={0.4} color="#b08968" />
              <AstronautModel
                gesture={gesture}
                signal={gestureSignal}
                stage={stage}
                talking={speaking}
                dragging={dragging}
              />
            </Canvas>
            <div
              className="pointer-events-none absolute inset-x-4 bottom-1 h-4 rounded-full bg-primary/15 blur-md"
              aria-hidden="true"
            />
            {/* Drag affordance */}
            <span
              className={`absolute -top-1 left-1/2 -translate-x-1/2 rounded-full border border-border/60 bg-background/80 px-1.5 py-px font-label text-[7px] uppercase tracking-widest text-muted-foreground transition-opacity duration-300 ${dragging ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`}
              aria-hidden="true"
            >
              {dragging ? "EVA OUT" : "DRAG ME"}
            </span>
          </div>
        </motion.div>
      )}

      {/* ── Minimized chip ── */}
      <AnimatePresence>
        {minimized && !wingNarrating && (
          <motion.button
            key="chip"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={() => {
              setMinimized(false);
              if (mode === "artifact") dockForArtifact();
              else if (mode === "lesson" || mode === "menu") dockForLesson(mode === "lesson" ? slide : 0);
              else {
                const p = cornerPos();
                flyTo(p.x, p.y);
              }
              fire("wave");
            }}
            className="pointer-events-auto absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border border-primary/40 bg-background/90 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.8)] backdrop-blur transition-transform hover:scale-105 sm:bottom-5 sm:right-5"
            aria-label="Bring back EVA-1, the astronaut guide"
          >
            <Rocket className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
