// ── The Story Vault — twenty reels, one guide ────────────────────────────────
// The museum's projection booth shelves twenty stories, each a short 3D film
// with three acts and nine narrated lines. EVA-1 — the Extravehicular
// Archivist — moves through every set and narrates it in person, with the
// same audio-gated contract as the old Triple Feature: a cue's slot is sized
// from the REAL duration of its synthesized audio, so a sentence is never cut
// mid-breath. Scenes live in components/site/reel-scenes.tsx and stay pure
// functions of the film clock below.

export type V3 = [number, number, number];

export type SceneKey =
  // the road to the moon
  | "sputnik"
  | "ranger"
  | "surveyor"
  | "luna"
  | "gemini"
  | "apollo"
  | "lrv"
  | "artemis"
  // mars
  | "mariner"
  | "viking"
  | "rovers"
  | "skycrane"
  | "percy"
  | "keepers"
  // deep space
  | "shuttle"
  | "iss"
  | "voyager"
  | "cassini"
  | "pluto"
  | "jwst";

/** How EVA-1 travels through a set: zero-g drift or surface hops. */
export type AstroMode = "drift" | "hop";

export type AstroGesture = "idle" | "wave" | "spin" | "burst" | "explain" | "nod";

/** One narrated sentence. `g` picks EVA-1's gesture while the line speaks. */
export type StoryLine = {
  text: string;
  g?: AstroGesture;
};

/** A screen-space annotation that appears from cue `cue` onward. */
export type StoryCallout = {
  cue: 0 | 1 | 2;
  x: number; // % of theater width
  y: number; // % of theater height
  label: string;
};

export type StoryAct = {
  id: string;
  title: string;
  years: string;
  cam: { from: V3; to: V3; look: V3 };
  facts: [string, string][];
  callouts?: StoryCallout[];
  /** EVA-1's blocking: she drifts/hops from `from` to `to` during the act. */
  astro: { from: V3; to: V3; mode: AstroMode };
  cues: StoryLine[]; // exactly 3; slots are rebuilt from real audio
};

export type Story = {
  id: string;
  num: number; // 1..20, printed on the box
  scene: SceneKey;
  title: string;
  tagline: string;
  years: string;
  place: "the road to the moon" | "mars" | "deep space";
  accent: string;
  acts: StoryAct[]; // exactly 3
  /** Optional custom orbit for the hover preview camera. */
  preview?: { center: V3; radius: number; height: number };
};

// ═════════════════════════════════════════════════════════════════════════════
// the film clock — one shared mutable source of truth, read by every scene
// ═════════════════════════════════════════════════════════════════════════════

// cue === -1 means we are inside an act's opening beat (title card up).
// mode "preview" runs the muted hover-trailer loop; "film" is the theater.
export const reelClock = {
  t: 0,
  act: 0,
  lt: 0,
  cue: -1,
  cueT: 0,
  cueDur: 1,
  film: 0, // active story index into STORIES
  actDur: 14,
  mode: "film" as "film" | "preview",
  previewT: 0,
  reduced: false,
};

// Mutators — the React compiler forbids mutating imported bindings, so every
// write to the clock goes through this module's own functions.
export function reelSetReduced(reduced: boolean) {
  reelClock.reduced = reduced;
}

export function reelSetFilm(i: number) {
  reelClock.film = i;
}

export function reelSetMode(mode: "film" | "preview") {
  reelClock.mode = mode;
}

export function reelSetPreview(pt: number) {
  reelClock.previewT = pt;
  reelClock.lt = pt;
}

export function reelSetTime(
  t: number,
  act: number,
  lt: number,
  cue: number,
  cueT = 0,
  cueDur = 1,
  actDur = 14,
) {
  reelClock.t = t;
  reelClock.act = act;
  reelClock.lt = lt;
  reelClock.cue = cue;
  reelClock.cueT = cueT;
  reelClock.cueDur = cueDur;
  reelClock.actDur = actDur;
}

// ═════════════════════════════════════════════════════════════════════════════
// timeline — cue slots sized from REAL narration audio duration
// ═════════════════════════════════════════════════════════════════════════════

export const REEL_LEAD = 1.6; // scene-only beat before the first cue
export const REEL_TAIL = 2.6; // breathing room after the last cue

/** Estimated spoken seconds for a caption (≈2.55 words/s at speed 1.0). */
export function estimateDur(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.min(13, Math.max(4.5, words / 2.55 + 0.7));
}

export type CueSlot = { start: number; dur: number };
export type ActSlot = { start: number; dur: number; cues: CueSlot[] };
export type StoryTimeline = { acts: ActSlot[]; total: number };

/** Build one act's cue layout: slot = REAL audio duration + gap, never less. */
function actSlots(
  act: StoryAct,
  getDur?: (text: string) => number | undefined,
): { slots: CueSlot[]; dur: number } {
  const slots: CueSlot[] = [];
  let acc = REEL_LEAD;
  for (const cue of act.cues) {
    const audio = getDur?.(cue.text) ?? 0;
    const dur = Math.max(estimateDur(cue.text) + 1.2, audio > 0 ? audio + 1.6 : 0, 5);
    slots.push({ start: acc, dur });
    acc += dur;
  }
  return { slots, dur: acc + REEL_TAIL };
}

const slotMemo = new Map<string, { slots: CueSlot[]; dur: number }>();

/** Build the full story timeline; `freezeBefore` keeps earlier acts stable. */
export function buildStoryTimeline(
  story: Story,
  getDur?: (text: string) => number | undefined,
  freezeBefore = 0,
): StoryTimeline {
  const acts: ActSlot[] = [];
  let acc = 0;
  story.acts.forEach((act, i) => {
    const key = `${story.id}:${act.id}`;
    const slot = i < freezeBefore ? (slotMemo.get(key) ?? actSlots(act, getDur)) : actSlots(act, getDur);
    slotMemo.set(key, slot);
    acts.push({ start: acc, dur: slot.dur, cues: slot.slots });
    acc += slot.dur;
  });
  return { acts, total: acc };
}

/** m:ss formatting for the time readout. */
export function fmtReel(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Locate (act, local time, cue index) inside a story timeline. */
export function locateStory(
  tl: StoryTimeline,
  t: number,
): { ai: number; lt: number; cue: number; cueT: number; cueDur: number } {
  const clamped = Math.max(0, Math.min(t, tl.total - 0.001));
  let ai = 0;
  for (let i = 0; i < tl.acts.length; i++) {
    if (clamped >= tl.acts[i].start) ai = i;
  }
  const act = tl.acts[ai];
  const lt = clamped - act.start;
  let cue = -1;
  for (let i = 0; i < act.cues.length; i++) {
    if (lt >= act.cues[i].start) cue = i;
  }
  const cueT = cue >= 0 ? lt - act.cues[cue].start : lt;
  const cueDur = cue >= 0 ? act.cues[cue].dur : REEL_LEAD;
  return { ai, lt, cue, cueT, cueDur };
}

// ═════════════════════════════════════════════════════════════════════════════
// aggregation — the twenty shelves of the booth
// ═════════════════════════════════════════════════════════════════════════════

import { CORE_STORIES } from "@/lib/stories/core-stories";
import { PART_A_STORIES } from "@/lib/stories/part-a";
import { PART_B_STORIES } from "@/lib/stories/part-b";

export const STORIES: Story[] = [...CORE_STORIES, ...PART_A_STORIES, ...PART_B_STORIES].sort(
  (a, b) => a.num - b.num,
);

/** The story the clock is currently projecting (or previewing). */
export function activeStory(): Story | undefined {
  return STORIES[reelClock.film];
}

/** Rough runtime of a story before any audio is measured (for box labels). */
export function estimateStoryDur(story: Story): number {
  const words = story.acts.reduce(
    (sum, act) => sum + act.cues.reduce((s, c) => s + c.text.trim().split(/\s+/).length, 0),
    0,
  );
  return words / 2.55 + story.acts.length * 1.6 + REEL_LEAD + REEL_TAIL;
}
