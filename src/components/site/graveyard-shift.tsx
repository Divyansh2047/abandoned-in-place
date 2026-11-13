"use client";

// ── THE GRAVEYARD SHIFT · the museum's arcade wing ───────────────────────────
// "Bring them home." — a five-mission recovery game with a real ending.
// Each mission is a REAL abandoned spacecraft with a real story: Sputnik 1,
// Gagarin's Vostok capsule, Apollo 11's Eagle, Hubble, and tonight's Kessler
// debris field. Every mission runs the same kid-simple loop:
//   BRIEF (read three true facts) → FLY (a 30–60 s challenge) →
//   DEBRIEF (answer one question to lock in the lesson) → LOG (the relic
//   ships to the museum). Recover all five and the night shift ENDS with
//   a completed museum hall — the ending is the whole point.
// Canvas 2D runs the hot loop; React renders only the chrome around it.

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Gauge,
  Moon,
  MousePointer2,
  Play,
  Radio,
  Rocket,
  RotateCcw,
  Satellite,
  Sparkles,
  Telescope,
  Timer,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";

// ── The mission manifest — five true chapters ────────────────────────────────
type MissionMech = "beacon" | "capsule" | "pods" | "stabilize" | "cascade";

type MissionDef = {
  id: string;
  mech: MissionMech;
  no: string;
  year: string;
  name: string;
  codename: string;
  tagline: string;
  brief: string[];
  goalLabel: string;
  goalTotal: number;
  timer?: number;
  briefLine: string;
  catchLines: string[];
  knockLine: string;
  dropLine?: string;
  deliverLine?: string;
  timeoutLine?: string;
  winLine: string;
  relic: string;
  icon: LucideIcon;
  quiz: { q: string; options: string[]; answer: number; why: string };
};

const MISSIONS: MissionDef[] = [
  {
    id: "sputnik",
    mech: "beacon",
    no: "01",
    year: "1957",
    name: "Sputnik 1",
    codename: "FIRST VOICE",
    tagline: "The first satellite ever launched is still the loudest memory in orbit.",
    brief: [
      "Launched October 4, 1957 — the first artificial satellite, a polished 58 cm sphere.",
      "Its “beep… beep… beep” radio was picked up worldwide and even mapped the density of the upper atmosphere.",
      "It burned up on reentry January 4, 1958, after about 1,440 orbits. The beeps you chase tonight are an echo.",
    ],
    goalLabel: "beacons heard",
    goalTotal: 5,
    briefLine: "Mission One. A polished sphere that told the whole world it was there. Follow the beeps — five of them.",
    catchLines: [
      "Beep locked. The real Sputnik's signal ran at 20.005 and 40.002 MHz — radio hams everywhere tuned in.",
      "That ping circled Earth every 96 minutes. Everyone looked up at the same sky for the first time.",
      "Tracking Sputnik's drag proved thin air could pull satellites down — that is how reentry science started.",
    ],
    knockLine: "Debris drift — careful. In 1957 there were only three objects up here. Tonight there are thousands.",
    winLine: "All five beeps logged. The real one burned up in the glow — small satellites always do. Time for debrief.",
    relic: "Sputnik's last call",
    icon: Satellite,
    quiz: {
      q: "What really happened to Sputnik 1 in January 1958?",
      options: ["It landed softly and was recovered", "It burned up on reentry", "It is still beeping up there today"],
      answer: 1,
      why: "Thin air slowly drags low satellites down, and almost all small debris dies in the glow exactly like Sputnik did.",
    },
  },
  {
    id: "vostok",
    mech: "capsule",
    no: "02",
    year: "1961",
    name: "Vostok 1 “Kedr”",
    codename: "FIRST SEAT",
    tagline: "The capsule that carried the first human is falling. Catch it gently.",
    brief: [
      "April 12, 1961: Yuri Gagarin became the first human in space — one orbit, 108 minutes.",
      "His capsule “Kedr” had no landing engine. It fell like a fireball, then parachuted down over the Volga region.",
      "Gagarin ejected at about 7 km altitude and landed on his own parachute. The capsule lives in a museum now.",
    ],
    goalLabel: "capsules delivered",
    goalTotal: 2,
    briefLine: "Mission Two. A hero is falling out of the sky. Catch it and walk it down to the landing deck — twice.",
    catchLines: [
      "Got it! The real Kedr pulled about 10 g of braking before its chute opened. Ease it down.",
      "Carrying weight now — Gagarin rode this exact kind of fall with no engine, just physics.",
    ],
    knockLine: "",
    dropLine: "It hit the ground hard. The real capsule floated down gently — soften the approach.",
    deliverLine: "Delivered. The real Kedr came down near the Volga and went straight into a museum — just like this one.",
    winLine: "Two capsules down, both safe. One orbit was all it took to change history. Time for debrief.",
    relic: "The seat where spaceflight began",
    icon: Rocket,
    quiz: {
      q: "How long did Gagarin's entire flight last?",
      options: ["108 minutes — a single orbit", "Three days", "Eight hours"],
      answer: 0,
      why: "One lap of Earth in 108 minutes — short enough to prove it could be done, long enough to be remembered forever.",
    },
  },
  {
    id: "eagle",
    mech: "pods",
    no: "03",
    year: "1969",
    name: "Apollo 11's Eagle",
    codename: "LEFT BEHIND",
    tagline: "The Moon is already a museum. Its newest exhibits were left by us.",
    brief: [
      "After the Moon landing, the Eagle's ascent stage was left in lunar orbit. Its final crash site is still unknown.",
      "The descent stage still sits at Tranquility Base under a plaque: “We came in peace for all mankind.”",
      "Apollo crews left six flags, three rovers and nearly 100 bags of trash on the Moon — abandoned in place.",
    ],
    goalLabel: "heritage pods",
    goalTotal: 6,
    briefLine: "Mission Three. Low gravity, drifting heritage. Collect all six pods over the Sea of Tranquility — and mind the meteor streaks.",
    catchLines: [
      "Pod secured. The Eagle ascent stage may still be circling the Moon tonight — nobody knows where it fell.",
      "Every pod is a story tag: flags, rovers, bags of trash. The Moon keeps everything perfectly.",
      "No wind, no rain up there. A boot print lasts a million years.",
    ],
    knockLine: "Micrometeorite — hold your line! Even the Moon's orbit will need sweeping someday.",
    winLine: "All six pods aboard. The Moon remembers everything we did there. Time for debrief.",
    relic: "Eagle's unfinished orbit",
    icon: Moon,
    quiz: {
      q: "What happened to the Eagle ascent stage after Armstrong and Aldrin lifted off?",
      options: ["It flew home with the crew", "It was abandoned in lunar orbit — its crash site is unknown", "NASA burned it up over the Pacific on purpose"],
      answer: 1,
      why: "It was left orbiting the Moon and its final resting place is still unknown — the museum's whole theme, 380,000 km from home.",
    },
  },
  {
    id: "hubble",
    mech: "stabilize",
    no: "04",
    year: "1990",
    name: "Hubble",
    codename: "THE FIXED EYE",
    tagline: "The eye that saw too blurry — until human hands flew to fix it.",
    brief: [
      "Hubble launched in 1990 with a mirror polished wrong — a 2.2 micron error blurred every photo.",
      "Astronauts flew up in 1993 and installed corrective “glasses”. Five servicing missions kept it sharp for 30 years.",
      "It circles about 530 km up — the same neighborhood your tug flies tonight. No shuttle exists anymore, so the next rescue will be robotic.",
    ],
    goalLabel: "grapple hold",
    goalTotal: 100,
    briefLine: "Mission Four. Drift with Hubble and hold the grapple steady until the meter fills. Debris strikes shake the lock.",
    catchLines: [],
    knockLine: "Strike! You lost the lock. The crews who fixed Hubble trained for two years to have hands this steady.",
    winLine: "Lock held at one hundred percent. That is exactly what the 1993 crew did — they saved the eye. Time for debrief.",
    relic: "The fixed eye's calibration seal",
    icon: Telescope,
    quiz: {
      q: "How was Hubble's blurry mirror finally fixed?",
      options: ["Computers corrected it from the ground", "The telescope was replaced with a new one", "Astronauts flew to it and installed corrective optics"],
      answer: 2,
      why: "Five shuttle servicing missions — the only telescope humans have ever repaired in space.",
    },
  },
  {
    id: "kessler",
    mech: "cascade",
    no: "05",
    year: "TODAY",
    name: "The Kessler Field",
    codename: "CASCADE WATCH",
    tagline: "Tonight's real job: keep one collision from becoming a thousand.",
    brief: [
      "About 36,500 tracked objects orbit Earth — plus more than 100 million fragments too small to track.",
      "In 1978 Donald Kessler warned that one collision breeds fragments that cause more collisions — a chain reaction now called the Kessler syndrome.",
      "Real cleanup tugs are being built right now. Tonight, you are flying one.",
    ],
    goalLabel: "junk captured",
    goalTotal: 15,
    timer: 60,
    briefLine: "Mission Five. Sixty seconds on the cascade watch. Catch fifteen pieces of junk before the watch ends — and let the tiny gravel pass.",
    catchLines: [
      "A lost glove — spacewalkers have dropped more than two hundred objects over the decades.",
      "A rocket-stage fragment — spent uppers are the biggest, heaviest junk class up there.",
      "A stray bolt. At 28,000 km/h it hits harder than a hand grenade. Safely in the bay now.",
      "A fuel-tank shard — big pieces like this are exactly why cleanup tugs exist.",
      "A lens cap. Missions really do lose these. One less thing to track.",
    ],
    knockLine: "Gravel — too small to track, too fast to matter. That one cost you three seconds.",
    timeoutLine: "Watch ended. Real tugs have schedules too — fly it again and beat the clock.",
    winLine: "Fifteen pieces and a cleaner shell. That is the real job — the tugs being built this very year. Time for debrief.",
    relic: "A cleaner orbit",
    icon: Trash2,
    quiz: {
      q: "What is the Kessler syndrome?",
      options: ["A satellite's fuel going bad", "Debris colliding and creating more debris — a chain reaction", "Rust spreading on old rockets in orbit"],
      answer: 1,
      why: "Each collision multiplies the fragments. Cleanup tugs and graveyard orbits exist to break that chain before it starts.",
    },
  },
];

const CHATTER = [
  "Roughly 36,500 objects are tracked up here. You are catching the story behind each one.",
  "Debris moves at 28,000 km/h — a paint fleck hits like a hand grenade.",
  "Low orbits self-clean within a few years. The crowded shells up high take centuries.",
  "The 1978 Kessler warning is why tonight's shift exists at all.",
  "Most of what falls burns in the glow. The big pieces need tugs like yours.",
];

const STORE_KEY = "aip-recovery-log-v1";
const END_RADIO =
  "Bay doors closed. Five relics home. The museum hall is complete — scroll on, the other wings are waiting for you.";

// ── Canvas runtime types ─────────────────────────────────────────────────────
type Puff = { x: number; y: number; age: number; max: number; color: string; label?: string };

type Ent = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: "beacon" | "chunk" | "capsule" | "pod" | "meteor" | "junkfall" | "gravel";
  born: number;
  sway: number;
  swayPhase: number;
  seed: number;
  dead?: boolean;
};

// ── Module-level canvas painters (pure, no component state) ─────────────────
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTug(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, near: boolean) {
  const pulse = near ? 0.65 + 0.35 * Math.sin(t * 9) : 0.5;
  ctx.save();
  ctx.strokeStyle = `rgba(233,196,106,${pulse})`;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "rgba(233,196,106,0.8)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x, y - 30, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#c8c2b4";
  roundRect(ctx, x - 32, y - 12, 64, 24, 8);
  ctx.fill();
  ctx.fillStyle = "#e9c46a";
  roundRect(ctx, x - 32, y - 2, 64, 5, 2.5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 6, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#2b2419";
  ctx.fill();
  ctx.strokeStyle = "#c8c2b4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 12);
  ctx.lineTo(x, y - 16);
  ctx.stroke();
  // thruster flicker
  ctx.fillStyle = `rgba(233,196,106,${0.35 + 0.3 * Math.sin(t * 22)})`;
  roundRect(ctx, x - 10, y + 12, 20, 4 + Math.abs(Math.sin(t * 14)) * 4, 2);
  ctx.fill();
  ctx.restore();
}

function drawBeacon(ctx: CanvasRenderingContext2D, e: Ent, t: number) {
  const age = (t - e.born) % 1.4;
  const k = age / 1.4;
  ctx.save();
  // expanding ping rings
  for (let i = 0; i < 2; i++) {
    const kk = (k + i * 0.5) % 1;
    ctx.globalAlpha = (1 - kk) * 0.8;
    ctx.strokeStyle = "#e9c46a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(e.x, e.y, 8 + kk * 44, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#e9c46a";
  ctx.shadowColor = "rgba(233,196,106,0.9)";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(e.x, e.y, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "rgba(233,196,106,0.85)";
  ctx.font = "600 10px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.fillText("20.005 MHz", e.x, e.y - 16);
}

function drawChunk(ctx: CanvasRenderingContext2D, e: Ent, t: number) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(Math.sin(t * 0.9 + e.swayPhase) * 0.3);
  ctx.fillStyle = "#b8b2a4";
  ctx.strokeStyle = "rgba(233,196,106,0.55)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const r = e.r;
  for (let i = 0; i < 7; i++) {
    const a = (Math.PI * 2 * i) / 7 + e.seed;
    const rr = r * (0.72 + 0.4 * Math.abs(Math.sin(e.seed * (i + 2))));
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-r * 0.25, -r * 0.25, 2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fill();
  ctx.restore();
}

function drawGravel(ctx: CanvasRenderingContext2D, e: Ent) {
  ctx.fillStyle = "#8d8677";
  ctx.beginPath();
  ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
  ctx.fill();
}

function drawCapsule(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, carrying: boolean, falling: boolean) {
  ctx.save();
  ctx.translate(x, y);
  const tilt = falling ? Math.sin(t * 2.2) * 0.12 : 0;
  ctx.rotate(tilt);
  if (falling) {
    // reentry flame
    ctx.fillStyle = `rgba(231,111,81,${0.5 + 0.3 * Math.sin(t * 18)})`;
    ctx.beginPath();
    ctx.moveTo(-7, -12);
    ctx.lineTo(0, -12 - 16 - Math.abs(Math.sin(t * 12)) * 8);
    ctx.lineTo(7, -12);
    ctx.closePath();
    ctx.fill();
  }
  if (carrying) {
    // little parachute canopy
    ctx.strokeStyle = "rgba(233,196,106,0.9)";
    ctx.lineWidth = 1.6;
    ctx.fillStyle = "rgba(233,196,106,0.22)";
    ctx.beginPath();
    ctx.arc(0, -26, 16, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, -26);
    ctx.lineTo(-5, -10);
    ctx.moveTo(14, -26);
    ctx.lineTo(5, -10);
    ctx.stroke();
  }
  // bell body
  ctx.fillStyle = "#cfd3d6";
  ctx.strokeStyle = "rgba(233,196,106,0.7)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.lineTo(6, -10);
  ctx.lineTo(11, 8);
  ctx.lineTo(-11, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#e9c46a";
  roundRect(ctx, -9, 8, 18, 4, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -4, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = "#2b2419";
  ctx.fill();
  ctx.restore();
}

function drawPod(ctx: CanvasRenderingContext2D, e: Ent, t: number) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(Math.sin(t * 0.7 + e.swayPhase) * 0.2);
  ctx.strokeStyle = "#e9c46a";
  ctx.lineWidth = 2;
  ctx.shadowColor = "rgba(233,196,106,0.7)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const px = Math.cos(a) * 13;
    const py = Math.sin(a) * 13;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = `rgba(233,196,106,${0.4 + 0.3 * Math.sin(t * 4 + e.seed)})`;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMeteor(ctx: CanvasRenderingContext2D, e: Ent, t: number) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.vx > 0 ? 0.5 : Math.PI - 0.5);
  ctx.fillStyle = "rgba(231,111,81,0.95)";
  ctx.shadowColor = "rgba(231,111,81,0.8)";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(-10, 3.5);
  ctx.lineTo(-10, -3.5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = "rgba(231,111,81,0.6)";
  roundRect(ctx, -30 - ((t * 40) % 14), -2, 26, 4, 2);
  ctx.fill();
  ctx.restore();
}

function drawHubble(ctx: CanvasRenderingContext2D, hb: { x: number; y: number }, t: number) {
  ctx.save();
  ctx.translate(hb.x, hb.y);
  ctx.rotate(Math.sin(t * 0.4) * 0.15);
  // solar panels (gold for palette)
  ctx.fillStyle = "#8a6f35";
  roundRect(ctx, -46, -8, 26, 16, 2);
  ctx.fill();
  roundRect(ctx, 20, -8, 26, 16, 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(233,196,106,0.8)";
  ctx.lineWidth = 1.4;
  roundRect(ctx, -46, -8, 26, 16, 2);
  ctx.stroke();
  roundRect(ctx, 20, -8, 26, 16, 2);
  ctx.stroke();
  // tube
  ctx.fillStyle = "#cfd3d6";
  roundRect(ctx, -20, -10, 40, 20, 9);
  ctx.fill();
  ctx.strokeStyle = "rgba(233,196,106,0.8)";
  ctx.stroke();
  // aperture
  ctx.beginPath();
  ctx.arc(20, 0, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = "#2b2419";
  ctx.fill();
  ctx.strokeStyle = "#e9c46a";
  ctx.stroke();
  // blinking status light
  if (Math.sin(t * 5) > 0) {
    ctx.beginPath();
    ctx.arc(-20, -4, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "#fff6e0";
    ctx.fill();
  }
  ctx.restore();
}

function drawDeck(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const w = 150;
  ctx.save();
  ctx.strokeStyle = `rgba(154,206,135,${0.7 + 0.3 * Math.sin(t * 4)})`;
  ctx.lineWidth = 2;
  ctx.shadowColor = "rgba(154,206,135,0.8)";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 10, y - 8);
  ctx.lineTo(x - w / 2, y);
  ctx.moveTo(x + w / 2 - 10, y - 8);
  ctx.lineTo(x + w / 2, y);
  ctx.stroke();
  ctx.fillStyle = "rgba(154,206,135,0.9)";
  ctx.font = "600 10px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.fillText("LANDING DECK", x, y + 14);
  ctx.restore();
}

function drawMeterBar(ctx: CanvasRenderingContext2D, W: number, pct: number) {
  const w = Math.min(300, W - 160);
  const x = (W - w) / 2;
  const y = 54;
  ctx.save();
  ctx.fillStyle = "rgba(13,10,7,0.75)";
  roundRect(ctx, x, y, w, 12, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(233,196,106,0.6)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = "#e9c46a";
  if (pct > 0) {
    roundRect(ctx, x + 2, y + 2, Math.max(4, ((w - 4) * pct) / 100), 8, 4);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(240,231,211,0.9)";
  ctx.font = "600 9px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.fillText("GRAPPLE LOCK", W / 2, y - 5);
  ctx.restore();
}

// ── Tiny WebAudio sfx (armed on first interaction, always tasteful) ──────────
type SfxKit = { ctx: AudioContext; muted: boolean };
function tone(kit: SfxKit, freq: number, dur: number, type: OscillatorType, gain: number) {
  if (kit.muted) return;
  try {
    const o = kit.ctx.createOscillator();
    const g = kit.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, kit.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, kit.ctx.currentTime + dur);
    o.connect(g).connect(kit.ctx.destination);
    o.start();
    o.stop(kit.ctx.currentTime + dur);
  } catch {
    // audio is decorative — never let it break the game
  }
}

// ── The component ────────────────────────────────────────────────────────────
type Phase = "intro" | "brief" | "play" | "quiz" | "ending";

export function GraveyardShift() {
  const reduced = useReducedMotion();

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dimsRef = useRef({ W: 0, H: 0 });
  const starsRef = useRef<{ x: number; y: number; r: number; p: number }[]>([]);
  const gameRef = useRef({
    running: false,
    tugX: 0,
    tugY: 0,
    targetX: 0,
    targetY: 0,
    keyL: false,
    keyR: false,
    keyU: false,
    keyD: false,
    ents: [] as Ent[],
    puffs: [] as Puff[],
    banner: null as { text: string; until: number } | null,
    flashUntil: 0,
    goal: 0,
    delivered: 0,
    dropped: 0,
    meter: 0,
    timer: 60,
    lastSec: -1,
    lastGoal: -1,
    lastMeter: -1,
    lastDropped: -1,
    spawnIn: 0.5,
    gravelIn: 1.4,
    meteorIn: 3,
    capsuleWait: 0.7,
    carry: false,
    knockUntil: 0,
    chatterIn: 16,
    chatterIdx: 0,
    catchIdx: {} as Record<string, number>,
    banner30: false,
    deck: { x: 220, w: 150 },
    hb: { x: 300, y: 200, vx: 36, vy: 26 },
  });
  const phaseRef = useRef<Phase>("intro");
  const missionRef = useRef<MissionDef | null>(null);
  const doneRef = useRef<string[]>([]);
  const sfxRef = useRef<SfxKit | null>(null);
  const factSeq = useRef(0);
  const radioSeq = useRef(0);
  const quizWrongRef = useRef(false);
  const loadedRef = useRef(false);

  const [phase, setPhase] = useState<Phase>("intro");
  const [mission, setMission] = useState<MissionDef | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [firstTryWin, setFirstTryWin] = useState(0);
  const [goal, setGoal] = useState(0);
  const [timerSec, setTimerSec] = useState(60);
  const [meterPct, setMeterPct] = useState(0);
  const [dropped, setDropped] = useState(0);
  const [watchOver, setWatchOver] = useState(false);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [fact, setFact] = useState<{ id: number; title: string; text: string; tone: "gold" | "alert" } | null>(null);
  const [radio, setRadio] = useState({ seq: 0, text: "Five relics on tonight's manifest. Pick a mission and I'll brief you." });
  const [muted, setMuted] = useState(false);

  const armSfx = useCallback(() => {
    if (sfxRef.current) {
      void sfxRef.current.ctx.resume().catch(() => undefined);
      return;
    }
    try {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      sfxRef.current = { ctx: new Ctor(), muted: false };
    } catch {
      sfxRef.current = null;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      if (sfxRef.current) sfxRef.current.muted = next;
      return next;
    });
  }, []);

  const openBrief = useCallback((m: MissionDef) => {
    missionRef.current = m;
    setMission(m);
    radioSeq.current += 1;
    setRadio({ seq: radioSeq.current, text: m.briefLine });
    setPhase("brief");
  }, []);

  const backToManifest = useCallback(() => {
    setPhase("intro");
  }, []);

  const startMission = useCallback(
    (m: MissionDef | null) => {
      if (!m) return;
      missionRef.current = m;
      setMission(m);
      const g = gameRef.current;
      const d = dimsRef.current;
      g.running = true;
      g.ents = [];
      g.puffs = [];
      g.banner = null;
      g.flashUntil = 0;
      g.goal = 0;
      g.delivered = 0;
      g.dropped = 0;
      g.meter = 0;
      g.timer = m.timer ?? 0;
      g.lastSec = -1;
      g.lastGoal = -1;
      g.lastMeter = -1;
      g.lastDropped = -1;
      g.spawnIn = 0.5;
      g.gravelIn = 1.4;
      g.meteorIn = 3;
      g.capsuleWait = 0.7;
      g.carry = false;
      g.knockUntil = 0;
      g.chatterIn = 16;
      g.chatterIdx = 0;
      g.catchIdx = {};
      g.banner30 = false;
      g.tugX = d.W / 2;
      g.tugY = d.H * 0.5;
      g.targetX = g.tugX;
      g.targetY = g.tugY;
      g.deck = { x: 90 + Math.random() * Math.max(1, d.W - 180), w: 150 };
      g.hb = { x: d.W * 0.6, y: d.H * 0.3, vx: 36, vy: 26 };

      const skyY = () => 80 + Math.random() * Math.max(60, d.H * 0.55);
      if (m.mech === "beacon") {
        for (let i = 0; i < 4; i++) {
          g.ents.push({
            x: 60 + Math.random() * Math.max(1, d.W - 120),
            y: skyY(),
            vx: (Math.random() < 0.5 ? -1 : 1) * (26 + Math.random() * 34),
            vy: (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 20),
            r: 11,
            kind: "chunk",
            born: 0,
            sway: 0,
            swayPhase: Math.random() * Math.PI * 2,
            seed: Math.random() * 6,
          });
        }
      }
      if (m.mech === "pods") {
        for (let i = 0; i < m.goalTotal; i++) {
          g.ents.push({
            x: 70 + ((d.W - 140) / m.goalTotal) * i + Math.random() * 30,
            y: skyY(),
            vx: (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 20),
            vy: 0,
            r: 13,
            kind: "pod",
            born: 0,
            sway: 10 + Math.random() * 12,
            swayPhase: Math.random() * Math.PI * 2,
            seed: Math.random() * 6,
          });
        }
      }
      if (m.mech === "stabilize") {
        for (let i = 0; i < 3; i++) {
          g.ents.push({
            x: 60 + Math.random() * Math.max(1, d.W - 120),
            y: skyY(),
            vx: (Math.random() < 0.5 ? -1 : 1) * (22 + Math.random() * 26),
            vy: (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 16),
            r: 12,
            kind: "chunk",
            born: 0,
            sway: 0,
            swayPhase: Math.random() * Math.PI * 2,
            seed: Math.random() * 6,
          });
        }
      }

      radioSeq.current += 1;
      setRadio({ seq: radioSeq.current, text: m.briefLine });
      setGoal(0);
      setTimerSec(m.timer ?? 0);
      setMeterPct(0);
      setDropped(0);
      setWatchOver(false);
      setFact(null);
      setQuizPicked(null);
      armSfx();
      window.dispatchEvent(new CustomEvent("eva:minimize"));
      setPhase("play");
    },
    [armSfx],
  );

  const finishMission = useCallback(() => {
    const m = missionRef.current;
    if (!m) return;
    const wasNew = !doneRef.current.includes(m.id);
    if (wasNew) {
      const nextDone = [...doneRef.current, m.id];
      doneRef.current = nextDone;
      setDone(nextDone);
      if (!quizWrongRef.current) setFirstTryWin((n) => Math.min(5, n + 1));
    }
    const remaining = MISSIONS.filter((x) => !doneRef.current.includes(x.id));
    radioSeq.current += 1;
    setRadio({ seq: radioSeq.current, text: remaining.length === 0 ? END_RADIO : m.briefLine });
    setPhase(remaining.length === 0 ? "ending" : "intro");
  }, []);

  const resetProgress = useCallback(() => {
    doneRef.current = [];
    setDone([]);
    setFirstTryWin(0);
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {
      // storage may be unavailable — progress simply stays in memory
    }
    radioSeq.current += 1;
    setRadio({ seq: radioSeq.current, text: "Archive reset. Five relics back on the manifest — fresh shift, fresh facts." });
    setPhase("intro");
  }, []);

  // sync the loop's view of phase and completed missions
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    doneRef.current = done;
  }, [done]);

  // fact card auto-dismiss
  useEffect(() => {
    if (!fact) return;
    const t = setTimeout(() => setFact(null), 3400);
    return () => clearTimeout(t);
  }, [fact]);

  // load saved progress once (deferred so the effect body stays free of setState)
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      loadedRef.current = true;
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as { done?: string[]; firstTry?: number };
        if (Array.isArray(parsed.done)) {
          const valid = parsed.done.filter((id) => MISSIONS.some((m) => m.id === id));
          doneRef.current = valid;
          setDone(valid);
        }
        if (typeof parsed.firstTry === "number") {
          setFirstTryWin(Math.min(5, Math.max(0, Math.round(parsed.firstTry))));
        }
      } catch {
        // storage unavailable — start fresh
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // persist progress (only after the saved log has been restored)
  useEffect(() => {
    if (!loadedRef.current) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ done, firstTry: firstTryWin }));
    } catch {
      // storage unavailable — progress stays in memory
    }
  }, [done, firstTryWin]);

  // ── canvas sizing ──
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const resize = () => {
      const cssW = wrap.clientWidth;
      const cssH = Math.round(Math.min(600, Math.max(420, cssW * 0.62)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.height = `${cssH}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dimsRef.current = { W: cssW, H: cssH };
      const count = Math.round((cssW * cssH) / 5200);
      starsRef.current = Array.from({ length: count }, () => ({
        x: Math.random() * cssW,
        y: Math.random() * cssH * 0.85,
        r: 0.5 + Math.random() * 1.3,
        p: Math.random() * Math.PI * 2,
      }));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // ── keyboard (tug moves in two axes now) ──
  useEffect(() => {
    const setKey = (e: KeyboardEvent, down: boolean) => {
      const g = gameRef.current;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") g.keyL = down;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") g.keyR = down;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") g.keyU = down;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") g.keyD = down;
    };
    const down = (e: KeyboardEvent) => setKey(e, true);
    const up = (e: KeyboardEvent) => setKey(e, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // ── the hot loop ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000));
      last = ts;
      const t = ts / 1000;
      const g = gameRef.current;
      const d = dimsRef.current;
      if (d.W < 10) return;

      const m = missionRef.current;
      const mech = m?.mech ?? "beacon";
      const playing = phaseRef.current === "play" && g.running;
      const groundY = d.H - (mech === "capsule" ? 30 : mech === "pods" ? 36 : 46);

      const say = (text: string, hold = 2.6) => {
        radioSeq.current += 1;
        setRadio({ seq: radioSeq.current, text });
        g.knockUntil = t + hold;
      };
      const showCatchFact = (mi: MissionDef, lines: string[]) => {
        if (lines.length === 0) return;
        const idx = g.catchIdx[mi.id] ?? 0;
        g.catchIdx[mi.id] = idx + 1;
        factSeq.current += 1;
        setFact({ id: factSeq.current, title: `${mi.no} · ${mi.name}`, text: lines[idx % lines.length], tone: "gold" });
      };
      const puff = (x: number, y: number, color: string, label?: string, max = 0.55) => {
        g.puffs.push({ x, y, age: 0, max, color, label });
      };
      const sfx = (freq: number, dur: number, type: OscillatorType, gain: number) => {
        if (sfxRef.current) tone(sfxRef.current, freq, dur, type, gain);
      };
      const winRun = (mi: MissionDef) => {
        g.running = false;
        quizWrongRef.current = false;
        setQuizPicked(null);
        radioSeq.current += 1;
        setRadio({ seq: radioSeq.current, text: mi.winLine });
        setPhase("quiz");
        sfx(660, 0.12, "triangle", 0.08);
        window.setTimeout(() => sfx(880, 0.16, "triangle", 0.07), 110);
      };
      const hitTug = (e: Ent, push: number) => {
        const dx = g.tugX - e.x;
        const dy = g.tugY - e.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        g.targetX = Math.max(30, Math.min(d.W - 30, g.tugX + (dx / len) * push));
        g.targetY = Math.max(56, Math.min(groundY - 26, g.tugY + (dy / len) * push));
        g.flashUntil = t + 0.3;
      };

      if (playing && m) {
        // chatter — real numbers between events
        g.chatterIn -= dt;
        if (g.chatterIn <= 0) {
          g.chatterIn = 15 + Math.random() * 8;
          if (t > g.knockUntil) {
            g.chatterIdx = (g.chatterIdx + 1) % CHATTER.length;
            radioSeq.current += 1;
            setRadio({ seq: radioSeq.current, text: CHATTER[g.chatterIdx] });
            g.knockUntil = t + 2.4;
          }
        }

        // steer the tug in two axes
        const steer = 560 * dt;
        if (g.keyL) g.targetX -= steer;
        if (g.keyR) g.targetX += steer;
        if (g.keyU) g.targetY -= steer;
        if (g.keyD) g.targetY += steer;
        g.targetX = Math.max(30, Math.min(d.W - 30, g.targetX));
        g.targetY = Math.max(56, Math.min(groundY - 26, g.targetY));
        const stepX = Math.max(-720 * dt, Math.min(720 * dt, g.targetX - g.tugX));
        const stepY = Math.max(-620 * dt, Math.min(620 * dt, g.targetY - g.tugY));
        g.tugX += stepX;
        g.tugY += stepY;

        // per-mission update
        if (mech === "beacon") {
          const beacon = g.ents.find((e) => e.kind === "beacon");
          if (!beacon) {
            let bx = 0;
            let by = 0;
            for (let tries = 0; tries < 8; tries++) {
              bx = 60 + Math.random() * Math.max(1, d.W - 120);
              by = 90 + Math.random() * Math.max(40, d.H * 0.5);
              if (Math.hypot(bx - g.tugX, by - g.tugY) > 130) break;
            }
            g.ents.push({ x: bx, y: by, vx: 0, vy: 0, r: 8, kind: "beacon", born: t, sway: 0, swayPhase: 0, seed: 0 });
          }
          for (const e of g.ents) {
            if (e.kind === "beacon") {
              if (t - e.born > 8) {
                e.born = t;
                e.x = 60 + Math.random() * Math.max(1, d.W - 120);
                e.y = 90 + Math.random() * Math.max(40, d.H * 0.5);
              }
            } else {
              e.x += e.vx * dt;
              e.y += e.vy * dt;
              if (e.x < 34 || e.x > d.W - 34) {
                e.vx *= -1;
                e.x = Math.max(34, Math.min(d.W - 34, e.x));
              }
              if (e.y < 80 || e.y > groundY - 60) {
                e.vy *= -1;
                e.y = Math.max(80, Math.min(groundY - 60, e.y));
              }
              if (Math.hypot(e.x - g.tugX, e.y - g.tugY) < 38 && t > g.knockUntil) {
                hitTug(e, 54);
                puff(e.x, e.y, "231,111,81", undefined, 0.4);
                sfx(150, 0.2, "sawtooth", 0.07);
                if (t > g.knockUntil) say(m.knockLine);
              }
            }
          }
          const b2 = g.ents.find((e) => e.kind === "beacon");
          if (b2 && Math.hypot(b2.x - g.tugX, b2.y - (g.tugY - 30)) < 46) {
            b2.dead = true;
            g.goal += 1;
            puff(b2.x, b2.y, "233,196,106", "beep logged");
            showCatchFact(m, m.catchLines);
            sfx(620, 0.08, "sine", 0.09);
            window.setTimeout(() => sfx(930, 0.09, "sine", 0.07), 70);
          }
          if (g.goal >= m.goalTotal) winRun(m);
        }

        if (mech === "capsule") {
          g.capsuleWait -= dt;
          const cap = g.ents.find((e) => e.kind === "capsule");
          if (!cap && !g.carry && g.capsuleWait <= 0) {
            g.ents.push({
              x: 70 + Math.random() * Math.max(1, d.W - 140),
              y: 20,
              vx: 0,
              vy: 128 + Math.random() * 34,
              r: 14,
              kind: "capsule",
              born: t,
              sway: 24 + Math.random() * 18,
              swayPhase: Math.random() * Math.PI * 2,
              seed: 0,
            });
          }
          for (const e of g.ents) {
            if (e.kind !== "capsule") continue;
            e.y += e.vy * dt;
            e.x += Math.sin(t * 1.2 + e.swayPhase) * e.sway * dt;
            e.x = Math.max(40, Math.min(d.W - 40, e.x));
            if (Math.hypot(e.x - g.tugX, e.y - g.tugY) < 50) {
              e.dead = true;
              g.carry = true;
              puff(e.x, e.y, "233,196,106", "grappled");
              say(m.catchLines[g.goal % Math.max(1, m.catchLines.length)] ?? "Got it! Walk it down.");
              sfx(520, 0.1, "sine", 0.09);
            } else if (e.y > groundY - 6) {
              e.dead = true;
              g.dropped += 1;
              puff(e.x, groundY, "154,206,135", "missed", 0.8);
              if (m.dropLine) say(m.dropLine);
              sfx(120, 0.25, "sawtooth", 0.07);
              g.capsuleWait = 1.1;
            }
          }
          if (g.carry) {
            if (Math.abs(g.tugX - g.deck.x) < 85 && g.tugY > groundY - 120) {
              g.carry = false;
              g.goal += 1;
              g.delivered = g.goal;
              puff(g.deck.x, groundY - 10, "154,206,135", "delivered", 0.7);
              if (m.deliverLine) say(m.deliverLine);
              sfx(660, 0.12, "triangle", 0.08);
              if (g.goal < m.goalTotal) {
                g.deck.x = 90 + Math.random() * Math.max(1, d.W - 180);
                g.capsuleWait = 1.1;
              } else {
                winRun(m);
              }
            }
          }
        }

        if (mech === "pods") {
          g.meteorIn -= dt;
          if (g.meteorIn <= 0) {
            g.meteorIn = 3.2 + Math.random() * 2.2;
            const fromLeft = Math.random() < 0.5;
            g.ents.push({
              x: fromLeft ? -20 : d.W + 20,
              y: 90 + Math.random() * Math.max(60, groundY - 190),
              vx: (fromLeft ? 1 : -1) * (150 + Math.random() * 60),
              vy: 0,
              r: 8,
              kind: "meteor",
              born: t,
              sway: 0,
              swayPhase: 0,
              seed: 0,
            });
          }
          for (const e of g.ents) {
            if (e.kind === "pod") {
              e.x += e.vx * dt;
              if (e.x < 50 || e.x > d.W - 50) {
                e.vx *= -1;
                e.x = Math.max(50, Math.min(d.W - 50, e.x));
              }
            } else if (e.kind === "meteor") {
              e.x += e.vx * dt;
              if (e.x < -40 || e.x > d.W + 40) e.dead = true;
            }
          }
          const bobY = (e: Ent) => e.y + Math.sin(t * 1.1 + e.swayPhase) * e.sway;
          for (const e of g.ents) {
            if (e.kind === "pod" && Math.hypot(e.x - g.tugX, bobY(e) - g.tugY) < 42) {
              e.dead = true;
              g.goal += 1;
              puff(e.x, bobY(e), "233,196,106", "pod secured");
              showCatchFact(m, m.catchLines);
              sfx(560 + g.goal * 40, 0.1, "sine", 0.09);
            }
            if (e.kind === "meteor" && Math.hypot(e.x - g.tugX, e.y - g.tugY) < 34 && t > g.knockUntil) {
              hitTug(e, 60);
              puff(e.x, e.y, "231,111,81", "meteorite", 0.4);
              sfx(150, 0.22, "sawtooth", 0.08);
              if (t > g.knockUntil) say(m.knockLine);
            }
          }
          if (g.goal >= m.goalTotal) winRun(m);
        }

        if (mech === "stabilize") {
          const hb = g.hb;
          hb.x += hb.vx * dt;
          hb.y += hb.vy * dt;
          if (hb.x < 50 || hb.x > d.W - 50) {
            hb.vx *= -1;
            hb.x = Math.max(50, Math.min(d.W - 50, hb.x));
          }
          if (hb.y < 90 || hb.y > groundY - 70) {
            hb.vy *= -1;
            hb.y = Math.max(90, Math.min(groundY - 70, hb.y));
          }
          for (const e of g.ents) {
            e.x += e.vx * dt;
            e.y += e.vy * dt;
            if (e.x < 34 || e.x > d.W - 34) {
              e.vx *= -1;
              e.x = Math.max(34, Math.min(d.W - 34, e.x));
            }
            if (e.y < 80 || e.y > groundY - 50) {
              e.vy *= -1;
              e.y = Math.max(80, Math.min(groundY - 50, e.y));
            }
            if (Math.hypot(e.x - g.tugX, e.y - g.tugY) < 38) {
              g.meter = Math.max(0, g.meter - 12);
              hitTug(e, 50);
              puff(e.x, e.y, "231,111,81", "strike", 0.4);
              sfx(140, 0.2, "sawtooth", 0.08);
              if (t > g.knockUntil) say(m.knockLine);
              e.vx *= -1;
              e.vy *= -1;
            }
          }
          const near = Math.hypot(hb.x - g.tugX, hb.y - g.tugY) < 88;
          g.meter = Math.max(0, Math.min(100, g.meter + (near ? 9 : -2.5) * dt));
          if (near && t > g.knockUntil && Math.sin(t * 2) > 0.9) {
            radioSeq.current += 1;
            setRadio({ seq: radioSeq.current, text: "Steady… hold. This is what the 1993 crew did — position, then work." });
          }
          if (g.meter >= 100) winRun(m);
        }

        if (mech === "cascade") {
          g.timer -= dt;
          const sec = Math.max(0, Math.ceil(g.timer));
          if (sec !== g.lastSec) {
            g.lastSec = sec;
            setTimerSec(sec);
            if (sec === 30 && !g.banner30) {
              g.banner30 = true;
              g.banner = { text: "30 SECONDS LEFT", until: t + 1.6 };
              sfx(784, 0.1, "triangle", 0.07);
            }
          }
          if (g.timer <= 0) {
            g.running = false;
            setWatchOver(true);
            if (m.timeoutLine) say(m.timeoutLine);
            sfx(200, 0.3, "sawtooth", 0.08);
          } else {
            g.spawnIn -= dt;
            if (g.spawnIn <= 0) {
              g.spawnIn = 0.62 + Math.random() * 0.5;
              g.ents.push({
                x: 44 + Math.random() * Math.max(1, d.W - 88),
                y: -24,
                vx: 0,
                vy: 92 + Math.random() * 60,
                r: 12,
                kind: "junkfall",
                born: t,
                sway: 14 + Math.random() * 14,
                swayPhase: Math.random() * Math.PI * 2,
                seed: Math.random() * 6,
              });
            }
            g.gravelIn -= dt;
            if (g.gravelIn <= 0) {
              g.gravelIn = 1.2 + Math.random() * 0.8;
              g.ents.push({
                x: 44 + Math.random() * Math.max(1, d.W - 88),
                y: -14,
                vx: 0,
                vy: 64 + Math.random() * 50,
                r: 4,
                kind: "gravel",
                born: t,
                sway: 10,
                swayPhase: Math.random() * Math.PI * 2,
                seed: 0,
              });
            }
            for (const e of g.ents) {
              e.y += e.vy * dt;
              e.x += Math.sin(t * 1.1 + e.swayPhase) * e.sway * dt;
              e.x = Math.max(30, Math.min(d.W - 30, e.x));
              if (e.kind === "junkfall" && Math.hypot(e.x - g.tugX, e.y - g.tugY) < 48) {
                e.dead = true;
                g.goal += 1;
                puff(e.x, e.y, "233,196,106", "captured");
                showCatchFact(m, m.catchLines);
                sfx(600, 0.08, "sine", 0.09);
              } else if (e.kind === "gravel" && Math.hypot(e.x - g.tugX, e.y - g.tugY) < 36) {
                e.dead = true;
                g.timer = Math.max(0, g.timer - 3);
                g.flashUntil = t + 0.25;
                puff(e.x, e.y, "231,111,81", "-3s", 0.4);
                sfx(140, 0.18, "sawtooth", 0.07);
                if (t > g.knockUntil) say(m.knockLine);
              } else if (e.y > groundY + 6) {
                e.dead = true;
                puff(e.x, groundY, "154,206,135", e.kind === "gravel" ? "vaporized" : "burned up", 0.8);
              }
            }
            if (g.goal >= m.goalTotal) winRun(m);
          }
        }

        // filter dead + sync HUD state (throttled by change)
        g.ents = g.ents.filter((e) => !e.dead);
        if (g.goal !== g.lastGoal) {
          g.lastGoal = g.goal;
          setGoal(g.goal);
        }
        const mp = Math.round(g.meter / 5) * 5;
        if (mp !== g.lastMeter) {
          g.lastMeter = mp;
          setMeterPct(mp);
        }
        if (g.dropped !== g.lastDropped) {
          g.lastDropped = g.dropped;
          setDropped(g.dropped);
        }
      }

      // puffs decay in every phase
      g.puffs = g.puffs.filter((p) => {
        p.age += dt;
        return p.age < p.max;
      });

      // ── paint ──
      ctx.clearRect(0, 0, d.W, d.H);
      const bg = ctx.createLinearGradient(0, 0, 0, d.H);
      bg.addColorStop(0, "#0d0a07");
      bg.addColorStop(0.72, "#120c08");
      bg.addColorStop(1, "#1a120a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, d.W, d.H);

      // stars
      for (const s of starsRef.current) {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + s.p));
        ctx.globalAlpha = tw * 0.8;
        ctx.fillStyle = "#f0e7d3";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ground per mission
      if (mech === "capsule") {
        ctx.fillStyle = "#221709";
        ctx.fillRect(0, groundY, d.W, d.H - groundY);
        ctx.strokeStyle = "rgba(233,196,106,0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(d.W, groundY);
        ctx.stroke();
      } else if (mech === "pods") {
        const bulge = 22;
        ctx.beginPath();
        ctx.moveTo(0, d.H);
        ctx.lineTo(0, groundY + bulge * 0.4);
        ctx.quadraticCurveTo(d.W / 2, groundY - bulge, d.W, groundY + bulge * 0.4);
        ctx.lineTo(d.W, d.H);
        ctx.closePath();
        const moon = ctx.createLinearGradient(0, groundY - bulge, 0, d.H);
        moon.addColorStop(0, "#241d14");
        moon.addColorStop(1, "#15100a");
        ctx.fillStyle = moon;
        ctx.fill();
        ctx.strokeStyle = "rgba(233,196,106,0.8)";
        ctx.lineWidth = 2;
        ctx.stroke();
        // craters
        ctx.fillStyle = "rgba(240,231,211,0.08)";
        for (const c of [
          { x: d.W * 0.18, y: groundY + 18, r: 14 },
          { x: d.W * 0.46, y: groundY + 26, r: 9 },
          { x: d.W * 0.72, y: groundY + 16, r: 12 },
          { x: d.W * 0.88, y: groundY + 30, r: 7 },
        ]) {
          ctx.beginPath();
          ctx.ellipse(c.x, c.y, c.r, c.r * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const bulge = 26;
        ctx.beginPath();
        ctx.moveTo(0, d.H);
        ctx.lineTo(0, groundY + bulge * 0.4);
        ctx.quadraticCurveTo(d.W / 2, groundY - bulge, d.W, groundY + bulge * 0.4);
        ctx.lineTo(d.W, d.H);
        ctx.closePath();
        const earth = ctx.createLinearGradient(0, groundY - bulge, 0, d.H);
        earth.addColorStop(0, "#2a1c10");
        earth.addColorStop(1, "#15100a");
        ctx.fillStyle = earth;
        ctx.fill();
        ctx.strokeStyle = "rgba(233,196,106,0.85)";
        ctx.lineWidth = 2;
        ctx.shadowColor = "rgba(233,196,106,0.9)";
        ctx.shadowBlur = 16;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // mission furniture
      if (mech === "capsule" && playing) drawDeck(ctx, g.deck.x, groundY, t);
      if (mech === "stabilize") drawHubble(ctx, g.hb, t);
      if (mech === "stabilize" && playing) drawMeterBar(ctx, d.W, Math.round(g.meter));

      // entities
      for (const e of g.ents) {
        const bob = e.kind === "pod" ? Math.sin(t * 1.1 + e.swayPhase) * e.sway : 0;
        if (e.kind === "beacon") drawBeacon(ctx, e, t);
        else if (e.kind === "chunk" || e.kind === "junkfall") drawChunk(ctx, e, t);
        else if (e.kind === "gravel") drawGravel(ctx, e);
        else if (e.kind === "pod") drawPod(ctx, { ...e, y: e.y + bob }, t);
        else if (e.kind === "meteor") drawMeteor(ctx, e, t);
        else if (e.kind === "capsule") drawCapsule(ctx, e.x, e.y, t, false, true);
      }

      // puffs
      for (const p of g.puffs) {
        const k = p.age / p.max;
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = `rgba(${p.color},0.9)`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6 + k * 26, 0, Math.PI * 2);
        ctx.stroke();
        if (p.label) {
          ctx.fillStyle = `rgba(${p.color},0.95)`;
          ctx.font = "600 11px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText(p.label.toUpperCase(), p.x, p.y + 24);
        }
        ctx.globalAlpha = 1;
      }

      // tug + carried capsule
      const near =
        mech === "stabilize"
          ? Math.hypot(g.hb.x - g.tugX, g.hb.y - g.tugY) < 130
          : g.ents.some((e) => e.kind !== "gravel" && Math.hypot(e.x - g.tugX, e.y - g.tugY) < 84);
      drawTug(ctx, g.tugX, g.tugY, t, near);
      if (mech === "capsule" && g.carry) drawCapsule(ctx, g.tugX, g.tugY + 44, t, true, false);

      // banner
      if (g.banner && t < g.banner.until) {
        ctx.globalAlpha = Math.min(1, (g.banner.until - t) * 2);
        ctx.fillStyle = "#e9c46a";
        ctx.font = "700 30px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(233,196,106,0.8)";
        ctx.shadowBlur = 18;
        ctx.fillText(g.banner.text, d.W / 2, d.H * 0.3);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }

      // hit flash
      if (t < g.flashUntil) {
        ctx.fillStyle = "rgba(231,111,81,0.16)";
        ctx.fillRect(0, 0, d.W, d.H);
      }
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // pointer steering
  const onPointer = useCallback((e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    gameRef.current.targetX = ((e.clientX - rect.left) / rect.width) * dimsRef.current.W;
    gameRef.current.targetY = ((e.clientY - rect.top) / rect.height) * dimsRef.current.H;
  }, []);

  const showIntro = phase === "intro";
  const showBrief = phase === "brief";
  const showQuiz = phase === "quiz";
  const showEnding = phase === "ending";
  const doneCount = done.length;
  const quizMission = mission;
  const quizOk = quizMission ? quizPicked === quizMission.quiz.answer : false;

  return (
    <section id="finalcall" aria-label="The Graveyard Shift — a five-mission recovery game" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="05½"
          kicker="The Graveyard Shift"
          title="Bring them home."
          description="A five-mission recovery shift where every relic is a real abandoned spacecraft. Read the mission brief, fly the tug, answer the debrief question — and when all five relics are aboard, the night shift ends with a completed museum. The ending is the whole point."
        />

        <div className="mx-auto max-w-4xl">
          {/* legend */}
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/50 px-3 py-1.5 font-label text-[10px] uppercase tracking-wider text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> 5 real spacecraft
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/50 px-3 py-1.5 font-label text-[10px] uppercase tracking-wider text-muted-foreground">
              <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> brief → fly → debrief
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/50 px-3 py-1.5 font-label text-[10px] uppercase tracking-wider text-muted-foreground">
              <MousePointer2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> fly with mouse · finger · arrows
            </span>
          </div>

          {/* stage + radio console */}
          <div
            ref={wrapRef}
            className="overflow-hidden rounded-2xl border border-primary/25 bg-[#0d0a07] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]"
          >
            <div className="relative">
              <canvas
                ref={canvasRef}
                className="block w-full touch-none select-none"
                onPointerMove={onPointer}
                onPointerDown={onPointer}
                aria-label="Recovery missions game stage"
                role="img"
              />

              {/* HUD */}
              {phase === "play" && mission && (
                <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-background/80 px-3 py-1.5 font-label text-[11px] tracking-widest text-primary backdrop-blur">
                      <mission.icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {mission.codename}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        gameRef.current.running = false;
                        backToManifest();
                      }}
                      className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/80 px-2.5 py-1.5 font-label text-[9px] uppercase tracking-[0.18em] text-muted-foreground backdrop-blur transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      manifest
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    {mission.mech === "stabilize" ? (
                      <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-background/80 px-3 py-1.5 font-label text-[11px] tracking-widest text-primary backdrop-blur">
                        <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                        {meterPct}%
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-background/80 px-3 py-1.5 font-label text-[11px] tracking-widest text-primary backdrop-blur">
                        <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                        {mission.goalLabel} {goal}/{mission.goalTotal}
                      </span>
                    )}
                    {mission.mech === "cascade" && (
                      <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/80 px-3 py-1.5 font-label text-[11px] tracking-widest text-muted-foreground backdrop-blur">
                        <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                        {timerSec}s
                      </span>
                    )}
                    {mission.mech === "capsule" && dropped > 0 && (
                      <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/80 px-3 py-1.5 font-label text-[11px] tracking-widest text-muted-foreground backdrop-blur">
                        dropped {dropped}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* fact card */}
              <AnimatePresence>
                {fact && (
                  <motion.div
                    key={fact.id}
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: reduced ? 0 : 0.25 }}
                    className={`pointer-events-none absolute right-3 top-16 max-w-[300px] rounded-xl border p-3 backdrop-blur ${
                      fact.tone === "gold" ? "border-primary/50 bg-background/90" : "border-[#e76f51]/60 bg-background/90"
                    }`}
                  >
                    <p className="font-label text-[10px] uppercase tracking-[0.22em] text-primary">
                      {fact.tone === "gold" ? "true fact" : "careful!"}
                    </p>
                    <p className="mt-1.5 text-[13px] font-semibold text-foreground">{fact.title}</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{fact.text}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* intro — tonight's manifest */}
              <AnimatePresence>
                {showIntro && (
                  <motion.div
                    key="intro"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.3 }}
                    className="absolute inset-0 flex overflow-y-auto bg-background/80 px-4 py-5 backdrop-blur-[2px] sm:px-6"
                  >
                    <div className="m-auto flex w-full max-w-lg flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                          TONIGHT&rsquo;S <span className="text-primary">MANIFEST</span>
                        </h3>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-label text-[10px] uppercase tracking-[0.2em] text-primary">
                          <Trophy className="h-3 w-3" aria-hidden="true" />
                          {doneCount}/5 recovered
                        </span>
                      </div>
                      <p className="text-[12px] leading-snug text-muted-foreground">
                        Five true relics are still drifting up there. Fly each one home — brief, fly, debrief —
                        and when all five are aboard, the shift ends with a completed museum hall.
                      </p>
                      <div className="grid gap-2">
                        {MISSIONS.map((m) => {
                          const logged = done.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => openBrief(m)}
                              className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card/50 px-3 py-2.5 text-left transition-colors hover:border-primary/50 hover:bg-card/80"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                                <m.icon className="h-4 w-4 text-primary" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-baseline gap-x-2">
                                  <span className="font-label text-[10px] tracking-[0.22em] text-primary/80">
                                    {m.no} · {m.codename}
                                  </span>
                                  <span className="font-label text-[10px] tracking-[0.18em] text-muted-foreground/70">
                                    {m.year}
                                  </span>
                                </span>
                                <span className="block truncate text-[13px] font-semibold text-foreground group-hover:text-primary">
                                  {m.name}
                                </span>
                                <span className="block truncate text-[11px] leading-snug text-muted-foreground">
                                  {m.tagline}
                                </span>
                              </span>
                              {logged ? (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#5fa88a]/50 bg-[#5fa88a]/10 px-2 py-1 font-label text-[9px] uppercase tracking-[0.18em] text-[#5fa88a]">
                                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  logged
                                </span>
                              ) : (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-1 font-label text-[9px] uppercase tracking-[0.18em] text-primary">
                                  ready
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-label text-[9px] uppercase tracking-[0.22em] text-primary/70">
                          the ending is real: recover all five to complete the hall
                        </p>
                        {doneCount > 0 && (
                          <button
                            type="button"
                            onClick={resetProgress}
                            className="inline-flex items-center gap-1.5 rounded-md border border-border/60 px-3 py-1.5 font-label text-[9px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            reset the archive
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* brief — the mission file */}
              <AnimatePresence>
                {showBrief && mission && (
                  <motion.div
                    key="brief"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.3 }}
                    className="absolute inset-0 flex overflow-y-auto bg-background/88 px-5 py-6 backdrop-blur-[2px] sm:px-6"
                  >
                    <div className="m-auto flex w-full max-w-lg flex-col gap-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/10">
                          <mission.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-label text-[10px] uppercase tracking-[0.24em] text-primary/80">
                            mission {mission.no} · {mission.year} · {mission.codename}
                          </p>
                          <h3 className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                            {mission.name}
                          </h3>
                        </div>
                      </div>
                      <p className="text-[13px] italic leading-snug text-muted-foreground">{mission.tagline}</p>
                      <div className="rounded-xl border border-primary/30 bg-card/60 p-3.5">
                        <p className="mb-2 flex items-center gap-2 font-label text-[10px] uppercase tracking-[0.22em] text-primary">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          mission file · three true facts
                        </p>
                        <ul className="space-y-2">
                          {mission.brief.map((b, i) => (
                            <li key={i} className="flex gap-2 text-[12.5px] leading-snug text-foreground/90">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="flex items-center gap-2 font-label text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                        <Gauge className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        objective: {mission.goalLabel} — reach {mission.goalTotal}
                        {mission.timer ? ` in ${mission.timer}s` : ""}
                      </p>
                      <div className="mt-1 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => startMission(mission)}
                          className="sheen inline-flex items-center gap-2 rounded-md bg-primary px-8 py-3.5 font-label text-xs uppercase tracking-wider text-primary-foreground shadow-[0_10px_36px_-10px] shadow-primary/60 transition-transform duration-300 hover:-translate-y-0.5"
                        >
                          <Play className="h-4 w-4" aria-hidden="true" />
                          Launch
                        </button>
                        <button
                          type="button"
                          onClick={backToManifest}
                          className="inline-flex items-center gap-2 rounded-md border border-border/70 px-5 py-3.5 font-label text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          Manifest
                        </button>
                        <button
                          type="button"
                          onClick={toggleMute}
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                          aria-label={muted ? "Unmute game sounds" : "Mute game sounds"}
                        >
                          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* quiz — the debrief that locks in the lesson */}
              <AnimatePresence>
                {showQuiz && quizMission && (
                  <motion.div
                    key="quiz"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.3 }}
                    className="absolute inset-0 flex overflow-y-auto bg-background/88 px-5 py-6 backdrop-blur-[2px] sm:px-6"
                  >
                    <div className="m-auto flex w-full max-w-lg flex-col gap-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/10">
                          <quizMission.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-label text-[10px] uppercase tracking-[0.24em] text-primary/80">
                            debrief · mission {quizMission.no}
                          </p>
                          <h3 className="truncate text-xl font-semibold tracking-tight text-foreground">
                            {quizMission.name} — relic secured
                          </h3>
                        </div>
                      </div>
                      <div className="rounded-xl border border-primary/30 bg-card/60 p-3.5">
                        <p className="text-[13.5px] font-semibold leading-snug text-foreground">
                          {quizMission.quiz.q}
                        </p>
                        <div className="mt-3 grid gap-2">
                          {quizMission.quiz.options.map((opt, i) => {
                            const picked = quizPicked === i;
                            const isAnswer = i === quizMission.quiz.answer;
                            const ring = quizPicked === null
                              ? "border-border/60 hover:border-primary/50"
                              : isAnswer
                                ? "border-[#5fa88a]/70 bg-[#5fa88a]/10"
                                : picked
                                  ? "border-[#e76f51]/70 bg-[#e76f51]/10"
                                  : "border-border/40 opacity-70";
                            return (
                              <button
                                key={i}
                                type="button"
                                disabled={quizOk}
                                onClick={() => {
                                  setQuizPicked(i);
                                  if (i === quizMission.quiz.answer) {
                                    if (sfxRef.current) tone(sfxRef.current, 880, 0.14, "triangle", 0.08);
                                  } else {
                                    quizWrongRef.current = true;
                                    if (sfxRef.current) tone(sfxRef.current, 160, 0.18, "sawtooth", 0.07);
                                  }
                                }}
                                className={`rounded-lg border px-3 py-2.5 text-left text-[12.5px] leading-snug text-foreground/90 transition-colors ${ring}`}
                              >
                                <span className="font-label mr-2 text-[10px] tracking-[0.2em] text-primary/80">
                                  {String.fromCharCode(65 + i)}
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {quizOk && (
                          <motion.div
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: reduced ? 0 : 0.25 }}
                            className="mt-3 rounded-lg border border-[#5fa88a]/40 bg-[#5fa88a]/10 p-3"
                          >
                            <p className="flex items-center gap-1.5 font-label text-[10px] uppercase tracking-[0.2em] text-[#5fa88a]">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              correct — lesson locked in
                            </p>
                            <p className="mt-1.5 text-[12px] leading-snug text-foreground/90">
                              {quizMission.quiz.why}
                            </p>
                          </motion.div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={finishMission}
                        disabled={!quizOk}
                        className="sheen inline-flex items-center gap-2 self-start rounded-md bg-primary px-7 py-3 font-label text-xs uppercase tracking-wider text-primary-foreground shadow-[0_10px_36px_-10px] shadow-primary/60 transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Log the relic
                      </button>
                      {!quizOk && (
                        <p className="text-[11px] leading-snug text-muted-foreground/80">
                          Answer the debrief to log the relic — you can try as many times as you like.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* cascade watch timeout */}
              <AnimatePresence>
                {phase === "play" && watchOver && (
                  <motion.div
                    key="watchover"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.25 }}
                    className="absolute inset-0 flex overflow-y-auto bg-background/85 px-6 py-6 text-center backdrop-blur-[2px]"
                  >
                    <div className="m-auto flex w-full max-w-sm flex-col items-center gap-3">
                      <Timer className="h-8 w-8 text-[#e76f51]" aria-hidden="true" />
                      <h3 className="text-2xl font-semibold tracking-tight text-foreground">
                        The watch ended
                      </h3>
                      <p className="text-[13px] leading-snug text-muted-foreground">
                        {goal}/15 captured. Real cleanup tugs work on a schedule too — fly it again and beat the clock.
                      </p>
                      <button
                        type="button"
                        onClick={() => startMission(missionRef.current)}
                        className="sheen inline-flex items-center gap-2 rounded-md bg-primary px-7 py-3 font-label text-xs uppercase tracking-wider text-primary-foreground shadow-[0_10px_36px_-10px] shadow-primary/60 transition-transform duration-300 hover:-translate-y-0.5"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        Restart the watch
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ending — the completed hall */}
              <AnimatePresence>
                {showEnding && (
                  <motion.div
                    key="ending"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.3 }}
                    className="absolute inset-0 flex overflow-y-auto bg-background/90 px-5 py-6 backdrop-blur-[2px] sm:px-6"
                  >
                    <div className="m-auto flex w-full max-w-lg flex-col items-center gap-3.5 text-center">
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10">
                        <Trophy className="h-6 w-6 text-primary" aria-hidden="true" />
                      </span>
                      <h3 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                        MUSEUM <span className="text-primary">COMPLETE</span>
                      </h3>
                      <p className="max-w-md text-[13px] leading-relaxed text-muted-foreground">
                        Bay doors closed. Five relics home: a first voice, a first seat, an unfinished orbit,
                        a fixed eye, and a cleaner sky. Every one was abandoned in place — and every one came
                        home tonight. That is the real ending being written right now: the stories we left up
                        there are the stories we are learning to bring back.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 font-label text-[10px] uppercase tracking-[0.18em] text-primary">
                          <Trophy className="h-3 w-3" aria-hidden="true" /> 5/5 relics
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card/50 px-3 py-1.5 font-label text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                          <Sparkles className="h-3 w-3 text-primary" aria-hidden="true" /> {firstTryWin}/5 debriefs first try
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card/50 px-3 py-1.5 font-label text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                          <BookOpen className="h-3 w-3 text-primary" aria-hidden="true" /> 15 facts briefed
                        </span>
                      </div>
                      <div className="w-full rounded-xl border border-primary/30 bg-card/60 p-3.5 text-left">
                        <p className="mb-2 flex items-center gap-2 font-label text-[10px] uppercase tracking-[0.22em] text-primary">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          the recovery log
                        </p>
                        <ul className="space-y-1.5">
                          {MISSIONS.map((m) => (
                            <li key={m.id} className="flex items-center gap-2 text-[12px] leading-snug text-muted-foreground">
                              <m.icon className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                              <span className="truncate">
                                <span className="font-semibold text-foreground/90">{m.name}</span>
                                <span className="text-primary/80"> · {m.year}</span> — {m.relic}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPhase("intro")}
                          className="sheen inline-flex items-center gap-2 rounded-md bg-primary px-7 py-3 font-label text-xs uppercase tracking-wider text-primary-foreground shadow-[0_10px_36px_-10px] shadow-primary/60 transition-transform duration-300 hover:-translate-y-0.5"
                        >
                          <Play className="h-4 w-4" aria-hidden="true" />
                          Fly the shift again
                        </button>
                        <button
                          type="button"
                          onClick={resetProgress}
                          className="inline-flex items-center gap-2 rounded-md border border-border/70 px-5 py-3 font-label text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          Reset the archive
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* EVA-1 radio — the story channel */}
            <div
              className="flex min-h-[46px] items-center gap-3 border-t border-primary/20 bg-background/70 px-4 py-2"
              aria-live="polite"
            >
              <span className="inline-flex shrink-0 items-center gap-1.5 font-label text-[9px] uppercase tracking-[0.24em] text-primary">
                <Radio className="h-3 w-3" aria-hidden="true" />
                EVA-1 radio
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={radio.seq}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.18 }}
                  className="min-w-0 flex-1 text-[12px] leading-snug text-foreground/90"
                >
                  {radio.text}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <p className="mt-4 text-center font-label text-[9px] uppercase tracking-[0.26em] text-muted-foreground/70">
            every mission is real history · briefs and debriefs are true facts · the tug is fictional, the relics are not
          </p>
        </div>
      </div>
    </section>
  );
}
