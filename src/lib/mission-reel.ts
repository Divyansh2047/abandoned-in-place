// ── The Mission Reel — film script ───────────────────────────────────────────
// Eleven chapters, five minutes, seventy years of NASA missions. Every chapter
// is a live WebGL scene (see components/site/mission-reel.tsx) driven by a
// deterministic clock — this file is the timeline: durations, camera moves,
// and the narration cues (subtitles first, voice follows when available).

export type SceneKey =
  | "sputnik"
  | "mercury"
  | "gemini"
  | "apollo"
  | "skylab"
  | "voyager"
  | "shuttle"
  | "hubble"
  | "iss"
  | "mars"
  | "artemis";

export type ReelCue = { t: number; text: string };

export type ReelChapter = {
  id: SceneKey;
  title: string;
  years: string;
  dur: number; // seconds
  cam: {
    from: [number, number, number];
    to: [number, number, number];
    look: [number, number, number];
  };
  cues: ReelCue[];
};

export const REEL_CHAPTERS: ReelChapter[] = [
  {
    id: "sputnik",
    title: "A Beeping Sphere",
    years: "1957–58",
    dur: 24,
    cam: { from: [0, 0.7, 7.6], to: [1.2, 1, 6.2], look: [0, 0.2, 0] },
    cues: [
      { t: 0, text: "October 1957. A polished metal sphere crosses the sky, beeping on every radio band on Earth. Sputnik." },
      { t: 8, text: "One year later the United States answers — a civilian agency for space: NASA, born July 1958." },
      { t: 16, text: "What follows is seventy years of missions. Five minutes. Watch the hardware." },
    ],
  },
  {
    id: "mercury",
    title: "One Pilot, One Capsule",
    years: "1961–63",
    dur: 26,
    cam: { from: [0, -2.6, 6.6], to: [0, -0.4, 5.6], look: [0, 1.4, 0] },
    cues: [
      { t: 0, text: "Project Mercury. One pilot, one capsule, and a rocket that only occasionally agreed to fly." },
      { t: 9, text: "Alan Shepard rides a fifteen-minute arc in May 1961. John Glenn orbits Earth three times in '62." },
      { t: 17, text: "The goal here is simply survival. Everything after this is ambition." },
    ],
  },
  {
    id: "gemini",
    title: "Learning to Work",
    years: "1965–66",
    dur: 25,
    cam: { from: [0, 0.9, 7.2], to: [0, 0.2, 5.8], look: [0, 0.1, 0] },
    cues: [
      { t: 0, text: "Gemini: two men, ten flights, and every skill the Moon landing will require." },
      { t: 8, text: "Spacewalks. Orbital rendezvous. Docking — practiced here first, in a capsule crews joked was the flying coffin." },
      { t: 16, text: "By 1966 two spacecraft meet in orbit on purpose. Nobody had ever done that before." },
    ],
  },
  {
    id: "apollo",
    title: "The Landing",
    years: "1969–72",
    dur: 30,
    cam: { from: [3.2, 2.5, 7], to: [1.6, 1.5, 5.6], look: [0, 1, 0] },
    cues: [
      { t: 0, text: "Apollo 11. July 20th, 1969. The Eagle lands with roughly twenty-five seconds of fuel to spare." },
      { t: 10, text: "Six landing crews. Twelve people walk the Moon. Two golf balls." },
      { t: 20, text: "And when they leave, they leave nearly everything — the descent stage still sits there. Abandoned in place." },
    ],
  },
  {
    id: "skylab",
    title: "The Workshop",
    years: "1973–74",
    dur: 24,
    cam: { from: [4.6, 1.1, 4.6], to: [2.6, 0.6, 6.4], look: [0, 0, 0] },
    cues: [
      { t: 0, text: "Skylab: a spent rocket stage converted into America's first space station." },
      { t: 8, text: "The first crew repairs it on the way up, then stays eighty-four days — working, exercising, watching the Sun." },
      { t: 16, text: "In 1979 it falls back to Earth and scatters itself across Australia. The museum's first grand return." },
    ],
  },
  {
    id: "voyager",
    title: "The Grand Tour",
    years: "1977–",
    dur: 27,
    cam: { from: [-4.6, 0.9, 6], to: [3.6, 0.6, 5.4], look: [0.6, 0, 0] },
    cues: [
      { t: 0, text: "Voyager 1 and 2. Two spacecraft, four giant planets, one golden record." },
      { t: 9, text: "They carry Bach, Chuck Berry, and greetings in fifty-five languages — hardware outliving its senders." },
      { t: 18, text: "Both are still transmitting from interstellar space. The farthest machines humanity has ever thrown." },
    ],
  },
  {
    id: "shuttle",
    title: "The Truck",
    years: "1981–2011",
    dur: 27,
    cam: { from: [0, 0.5, 8.8], to: [1.6, 1.3, 7], look: [0, 0.7, 0] },
    cues: [
      { t: 0, text: "The Space Shuttle: part rocket, part glider, part pickup truck. One hundred thirty-five flights in thirty years." },
      { t: 9, text: "It builds stations, launches telescopes, catches satellites — and lands on a runway like a plane." },
      { t: 18, text: "Two crews are lost along the way. The fleet retires in 2011, and orbit gets a little quieter for nine years." },
    ],
  },
  {
    id: "hubble",
    title: "The Eye",
    years: "1990–",
    dur: 25,
    cam: { from: [3.5, 1.5, 5.2], to: [-3.2, 0.7, 5], look: [0, 0, 0] },
    cues: [
      { t: 0, text: "Hubble launches in 1990 with a flaw — a mirror ground wrong by the width of a human hair." },
      { t: 8, text: "Astronauts repair it in orbit in 1993. Then the eye opens: a million and a half observations and counting." },
      { t: 16, text: "Thirty-four years on, it is still photographing the universe from a very patient parking spot." },
    ],
  },
  {
    id: "iss",
    title: "Together",
    years: "1998–",
    dur: 27,
    cam: { from: [0, 1.3, 8.2], to: [2, 0.8, 7], look: [0, 0, 0] },
    cues: [
      { t: 0, text: "The International Space Station. Fifteen nations, forty-one assembly flights, the size of a football field." },
      { t: 9, text: "Humans have lived up there continuously since November 2000 — twenty-four years of permanent presence." },
      { t: 18, text: "It circles Earth every ninety minutes. The crews see sixteen sunrises a day." },
    ],
  },
  {
    id: "mars",
    title: "The Robots",
    years: "1997–",
    dur: 27,
    cam: { from: [-3.5, 1.9, 6.6], to: [2.7, 1.3, 5.8], look: [0.8, 0.3, 0] },
    cues: [
      { t: 0, text: "While crews hold to low orbit, the robots go farther. Sojourner. Spirit. Opportunity. Curiosity. Perseverance." },
      { t: 9, text: "Five rovers — from microwave-sized to car-sized laboratories. Plus a small helicopter that was never supposed to fly." },
      { t: 18, text: "Their tracks on Mars will outlast every museum ever built on Earth." },
    ],
  },
  {
    id: "artemis",
    title: "Return",
    years: "2022–",
    dur: 28,
    cam: { from: [0, -2.3, 7.6], to: [0.6, -0.3, 6.4], look: [0, 1.2, 0] },
    cues: [
      { t: 0, text: "Artemis. SLS and Orion carry crews back toward the Moon — and this time, to stay." },
      { t: 9, text: "And here is what the highlight reel skips: everything still up there. Dead satellites, spent stages, one grapefruit-sized sphere from 1958." },
      { t: 19, text: "Seventy years of missions, and the discards are the collection. Keep scrolling — the museum is open." },
    ],
  },
];

/** Cumulative start time of each chapter (seconds). */
export const REEL_STARTS: number[] = REEL_CHAPTERS.reduce<number[]>((acc, ch, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + REEL_CHAPTERS[i - 1].dur);
  return acc;
}, []);

/** Total runtime of the film (seconds). */
export const REEL_TOTAL: number = REEL_CHAPTERS.reduce((s, ch) => s + ch.dur, 0);

/** Derive (chapter index, local time, cue index) from a global time. */
export function locate(t: number): { ci: number; lt: number; cue: number } {
  const clamped = Math.max(0, Math.min(t, REEL_TOTAL - 0.001));
  let ci = 0;
  for (let i = 0; i < REEL_CHAPTERS.length; i++) {
    if (clamped >= REEL_STARTS[i]) ci = i;
  }
  const ch = REEL_CHAPTERS[ci];
  const lt = clamped - REEL_STARTS[ci];
  let cue = 0;
  for (let i = 0; i < ch.cues.length; i++) {
    if (lt >= ch.cues[i].t) cue = i;
  }
  return { ci, lt, cue };
}

/** m:ss formatting for the time readout. */
export function fmtReel(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
