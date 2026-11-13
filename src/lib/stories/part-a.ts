// ── The Story Vault — shelves 02, 03, 04, 07, 08, 09, 10 ────────────────────
// Written by the night-shift curators. Old Triple-Feature narration lines are
// reused verbatim where mapped, so their audio is already synthesized and
// disk-cached — instant replays. New lines are EVA-1, in person.

import type { Story } from "@/lib/story-vault";

export const PART_A_STORIES: Story[] = [
  // ── 02 · THE CAMERA THAT CRASHED ──────────────────────────────────────────
  {
    id: "crash-cameras",
    num: 2,
    scene: "ranger",
    title: "The Camera That Crashed",
    tagline: "Six failures, then the Moon sits for its portrait",
    years: "1964–65",
    place: "the road to the moon",
    accent: "#c9a227",
    acts: [
      {
        id: "crash-cameras",
        title: "Crash Cameras",
        years: "1964–65",
        cam: { from: [2.2, 3.2, 8.4], to: [0.9, 1.4, 5.6], look: [0, 0.8, 0] },
        facts: [
          ["IMAGES RETURNED", "4,308 · 13 minutes"],
          ["FINAL RESOLUTION", "~0.5 m per pixel"],
          ["RECORD", "6 failures · then 3 hits"],
        ],
        callouts: [
          { cue: 0, x: 60, y: 26, label: "RANGER 7 · VIDICON TV" },
          { cue: 1, x: 32, y: 44, label: "TRANSMIT · 1 FRAME / 0.5 S" },
          { cue: 2, x: 58, y: 56, label: "IMPACT · SEA OF CLOUDS" },
        ],
        astro: { from: [1.7, 1.05, 2.2], to: [-0.5, 1.15, 1.9], mode: "hop" },
        cues: [
          { text: "Project Ranger fails six straight times. Then, in July 1964, Ranger 7 dives at the Moon with a television camera for a soul.", g: "wave" },
          { text: "For thirteen minutes it transmits — one frame every half second, 4,308 pictures, each sharper than the last as the surface rushes up." },
          { text: "I keep Ranger 7's last frame in my chest pocket — the sharpest photograph ever taken while falling." },
        ],
      },
      {
        id: "thirteen-minutes-falling",
        title: "Thirteen Minutes of Falling",
        years: "Jul 1964",
        cam: { from: [-3.33, 3.14, 8.02], to: [-2.67, 1.61, 5.0], look: [0, 0.8, 0] },
        facts: [
          ["RANGER 7 IMPACT", "Jul 31, 1964 · Mare Cognitum"],
          ["IMPACT SPEED", "~2.7 km/s"],
          ["BUS MASS", "362 kg · solar powered"],
        ],
        callouts: [
          { cue: 0, x: 34, y: 30, label: "RANGER 7 · JUL 31, 1964" },
          { cue: 1, x: 60, y: 52, label: "362 KG · SOLAR POWERED" },
          { cue: 2, x: 30, y: 56, label: "IMPACT SPEED · 2.7 KM/S" },
        ],
        astro: { from: [-1.3, 1.05, 2.4], to: [1.2, 1.35, 2.1], mode: "hop" },
        cues: [
          { text: "The plan was always the same: crash on purpose, and photograph craters just meters wide on the way down.", g: "burst" },
          { text: "Ranger 8 and 9 follow. The crash sites become the map that Apollo will land by." },
          { text: "Museum rule three: an exhibit that arrives on impact still counts as a donation." },
        ],
      },
      {
        id: "map-apollo-landed-by",
        title: "The Map Apollo Landed By",
        years: "1965",
        cam: { from: [1.36, 2.44, 5.21], to: [0.56, 1.32, 3.47], look: [0, 0.8, 0] },
        facts: [
          ["RANGER 8", "Feb 20, 1965 · 7,137 images"],
          ["RANGER 9", "Mar 24, 1965 · broadcast live"],
          ["MAP FOR", "Apollo landing-site picks"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 34, label: "RANGER 8 · SEA OF TRANQUILITY" },
          { cue: 1, x: 62, y: 46, label: "RANGER 9 · ALPHONSUS · LIVE TV" },
          { cue: 2, x: 56, y: 56, label: "MAP · APOLLO LANDING SITES" },
        ],
        astro: { from: [0.9, 1.05, 1.6], to: [-0.5, 1.05, 1.5], mode: "hop" },
        cues: [
          { text: "Six wrecks before one success — my favorite acquisition ratio in the whole vault." },
          { text: "Apollo's pilots memorized these craters from photographs bought with six crashes. I call that tuition.", g: "nod" },
          { text: "Stand closer. Every crater on this wall was catalogued by something that did not survive the shot." },
        ],
      },
    ],
  },

  // ── 03 · A HANDSHAKE WITH THE GROUND ──────────────────────────────────────
  {
    id: "soft-landing",
    num: 3,
    scene: "surveyor",
    title: "A Handshake With the Ground",
    tagline: "Seven robots test whether the Moon can bear a visitor",
    years: "1966–68",
    place: "the road to the moon",
    accent: "#b08968",
    acts: [
      {
        id: "soft-landing",
        title: "Soft Landing",
        years: "1966–68",
        cam: { from: [3.4, 1.9, 6], to: [1.6, 1.1, 4.6], look: [0, 0.6, 0] },
        facts: [
          ["LANDINGS", "7 Surveyors · 1966–68"],
          ["SOIL DIG DEPTH", "up to 1.8 m"],
          ["APOLLO 12 RANGE", "163 m walk to Surveyor 3"],
        ],
        callouts: [
          { cue: 0, x: 62, y: 30, label: "SURVEYOR 1 · 3 LEGS" },
          { cue: 1, x: 30, y: 46, label: "ROBOT ARM · 1.8 M SCOOP" },
          { cue: 2, x: 58, y: 56, label: "SURVEYOR 3 · VISITED 1969" },
        ],
        astro: { from: [1.7, 1.05, 2.2], to: [-0.5, 1.15, 1.9], mode: "hop" },
        cues: [
          { text: "June 1966. Surveyor 1 does what the crash cameras could not: it lands softly on the Ocean of Storms, and it survives.", g: "wave" },
          { text: "Seven Surveyors dig, scoop, and photograph the soil — proving the ground can hold the weight of a spacecraft, and of a person." },
          { text: "Soft landings make poor fireworks but excellent museum pieces — everything stays exactly where you set it down." },
        ],
      },
      {
        id: "proof-of-bearing",
        title: "Proof of Bearing",
        years: "Jun 1966",
        cam: { from: [-0.92, 2.01, 6.83], to: [-1.51, 1.33, 4.63], look: [0, 0.6, 0] },
        facts: [
          ["SURVEYOR 1 DOWN", "Jun 2, 1966 · Ocean of Storms"],
          ["IMAGES HOME", "11,240 · Surveyor 1 alone"],
          ["BEARINGS PROVEN", "soil holds a lander · a boot"],
        ],
        callouts: [
          { cue: 0, x: 34, y: 32, label: "LANDED JUN 2, 1966" },
          { cue: 1, x: 60, y: 44, label: "11,240 PICTURES HOME" },
          { cue: 2, x: 56, y: 56, label: "SOIL · BEARING PROVEN" },
        ],
        astro: { from: [-1.3, 1.05, 2.4], to: [1.2, 1.35, 2.1], mode: "hop" },
        cues: [
          { text: "Surveyor 3 waits two years for company. Apollo 12 lands within walking distance and takes its camera home for study.", g: "nod" },
          { text: "Every soft landing here is a rehearsal. The audience is on their way." },
          { text: "Five of seven stuck the landing — and the ground, examined politely, agreed to hold them." },
        ],
      },
      {
        id: "the-borrowed-camera",
        title: "The Borrowed Camera",
        years: "1967–69",
        cam: { from: [2.11, 1.56, 3.72], to: [0.99, 1.06, 2.85], look: [0, 0.6, 0] },
        facts: [
          ["SURVEYOR 6 HOP", "Nov 17, 1967 · first liftoff"],
          ["SURVEYOR 7 SITE", "Tycho rim · Jan 1968"],
          ["LOAN RETURNED", "Surveyor 3 camera · Nov 1969"],
        ],
        callouts: [
          { cue: 0, x: 32, y: 34, label: "SURVEYOR 6 · FIRST HOP" },
          { cue: 1, x: 60, y: 48, label: "APOLLO 12 · 163 M WALK" },
          { cue: 2, x: 56, y: 56, label: "CAMERA · RETURNED TO EARTH" },
        ],
        astro: { from: [0.9, 1.05, 1.6], to: [-0.5, 1.05, 1.5], mode: "hop" },
        cues: [
          { text: "The other two Surveyors became small meteors. Also catalogued — the vault does not discriminate." },
          { text: "Apollo 12's crew walked 163 meters to borrow a camera. The museum's first interplanetary loan." },
          { text: "Every rehearsed landing needs a stagehand. Tonight that is me, down here checking the legs for stress cracks." },
        ],
      },
    ],
  },

  // ── 04 · THE GRAVEYARD OPENS ──────────────────────────────────────────────
  {
    id: "graveyard-opens",
    num: 4,
    scene: "luna",
    title: "The Graveyard Opens",
    tagline: "The Moon starts keeping everything it is given",
    years: "1959",
    place: "the road to the moon",
    accent: "#cf8b4e",
    acts: [
      {
        id: "machines-die-first",
        title: "Machines Die First",
        years: "1959",
        cam: { from: [-5.2, 1.8, 8.6], to: [-0.8, 0.9, 6.8], look: [0.6, -0.2, 0] },
        facts: [
          ["FIRST IMPACT", "Luna 2 · Sep 14, 1959"],
          ["FAR-SIDE PHOTOS", "Luna 3 · 29 frames"],
          ["IMPACT SPEED", "3.3 km/s"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "LUNA 2 · IMPACTOR" },
          { cue: 1, x: 30, y: 50, label: "FAR SIDE · NEVER SEEN" },
          { cue: 2, x: 60, y: 54, label: "IMPACT · 3.3 KM/S" },
        ],
        astro: { from: [2.1, 1.78, -0.5], to: [1.7, 1.58, -0.4], mode: "hop" },
        cues: [
          { text: "The Moon is the only other world humans have walked on. Before anyone could walk here, machines had to die here first.", g: "wave" },
          { text: "September 1959: Luna 2 becomes the first human object to reach another world — by hitting it, on purpose, at three kilometers per second." },
          { text: "Every museum needs a first donor. Ours arrived at speed and kept the appointment exactly." },
        ],
      },
      {
        id: "first-contact-by-impact",
        title: "First Contact, by Impact",
        years: "Sep 1959",
        cam: { from: [-7.68, 1.53, 2.81], to: [-3.81, 0.89, 3.85], look: [0.6, -0.2, 0] },
        facts: [
          ["LUNA 2 LAUNCH", "Sep 12, 1959 · Baikonur"],
          ["MASS", "390 kg · pennants aboard"],
          ["BONUS FINDING", "no lunar magnetic field"],
        ],
        callouts: [
          { cue: 0, x: 34, y: 28, label: "SEPT 1959 · FIRST REACH" },
          { cue: 1, x: 60, y: 44, label: "PENNANTS · LEFT ON PURPOSE" },
          { cue: 2, x: 32, y: 54, label: "NO MAGNETIC FIELD FOUND" },
        ],
        astro: { from: [1.2, 1.34, -0.7], to: [2.0, 1.8, -0.7], mode: "hop" },
        cues: [
          { text: "One month later, Luna 3 swings around the far side and radios home twenty-nine photographs no human eye had ever seen." },
          { text: "The graveyard opens for business. From this moment, the Moon keeps everything it is given." },
          { text: "I logged the flare as accession number one. The Moon never returns anything, which simplifies the loans." },
        ],
      },
      {
        id: "the-hidden-hemisphere",
        title: "The Hidden Hemisphere",
        years: "Oct 1959",
        cam: { from: [-3.0, 1.19, 5.33], to: [-0.27, 0.63, 4.22], look: [0.6, -0.2, 0] },
        facts: [
          ["LUNA 3 LAUNCH", "Oct 4, 1959 · Sputnik +2 years"],
          ["HIDDEN SIDE", "~70% photographed"],
          ["FILM", "developed onboard · beamed home"],
        ],
        callouts: [
          { cue: 0, x: 34, y: 28, label: "LUNA 3 · OCT 4, 1959" },
          { cue: 1, x: 60, y: 46, label: "29 FRAMES · DEVELOPED ONBOARD" },
          { cue: 2, x: 56, y: 56, label: "GRAVEYARD · OPEN SINCE 1959" },
        ],
        astro: { from: [1.4, 1.43, -0.5], to: [2.2, 1.86, -0.7], mode: "hop" },
        cues: [
          { text: "Twenty-nine photographs of the hidden hemisphere — still the vault's most valuable blind purchase." },
          { text: "Luna 3 developed its own film out there. My kind of archivist: thorough, automatic, alone.", g: "nod" },
          { text: "The graveyard opened in 1959 and has accepted every donation since. No deaccessions. Ever." },
        ],
      },
    ],
  },

  // ── 07 · THE ROVING YEARS ─────────────────────────────────────────────────
  {
    id: "roving-years",
    num: 7,
    scene: "lrv",
    title: "The Roving Years",
    tagline: "Three battery buggies and thirty kilometers of permanent track",
    years: "1971–72",
    place: "the road to the moon",
    accent: "#d9a066",
    acts: [
      {
        id: "wheels",
        title: "Wheels & What Stayed",
        years: "1971–72",
        cam: { from: [-4.4, 2, 7], to: [2.6, 1.3, 5.6], look: [0.6, 0.5, 0] },
        facts: [
          ["TOP SPEED", "13 km/h · battery"],
          ["ODOMETER · LRV-3", "27.8 km final park"],
          ["LEFT BEHIND", "3 rovers · 6 descent stages"],
        ],
        callouts: [
          { cue: 0, x: 56, y: 28, label: "LRV · WIRE-MESH WHEELS" },
          { cue: 1, x: 30, y: 46, label: "TRACKS · OUTLAST EARTH ROADS" },
          { cue: 2, x: 58, y: 54, label: "PARKED · ENGINES OFF" },
        ],
        astro: { from: [2.3, 1.05, 2.2], to: [0.1, 1.15, 1.9], mode: "hop" },
        cues: [
          { text: "Apollo 15, 1971. The Lunar Roving Vehicle unfolds like origami — battery powered, wire-mesh wheels, assembled by a bicycle mechanic.", g: "wave" },
          { text: "Three crews drive thirty kilometers through valleys and mountains, leaving tracks that will outlast every road on Earth." },
          { text: "I waxed the fenders this morning. In vacuum, dust is the only visitor that never leaves." },
        ],
      },
      {
        id: "origami-at-hadley",
        title: "Origami at Hadley",
        years: "Jul 1971",
        cam: { from: [-7.62, 2.08, 2.55], to: [-1.2, 1.48, 5.67], look: [0.6, 0.5, 0] },
        facts: [
          ["BUILT BY", "Boeing · 210 kg unfolded"],
          ["STOWED", "folded in the LM quadrant bay"],
          ["DESIGNED RANGE", "92 km on batteries"],
        ],
        callouts: [
          { cue: 0, x: 34, y: 30, label: "FOLDED · LM QUADRANT BAY" },
          { cue: 1, x: 60, y: 44, label: "210 KG · BOEING BUILT" },
          { cue: 2, x: 32, y: 54, label: "13 KM/H · DOWNHILL BRAVE" },
        ],
        astro: { from: [-0.7, 1.05, 2.4], to: [1.8, 1.35, 2.1], mode: "hop" },
        cues: [
          { text: "The last driver parks a careful distance from the lander, so dust kicked up won't settle on its instruments." },
          { text: "He promises the camera: come back and give it to a prudent guy. Nobody has. The wheels still turn, in vacuum, to this day." },
          { text: "Thirty kilometers of permanent track and not one pothole. Municipal crews should take notes." },
        ],
      },
      {
        id: "the-long-park",
        title: "The Long Park",
        years: "1972 →",
        cam: { from: [-2.5, 1.58, 4.34], to: [1.84, 1.15, 3.47], look: [0.6, 0.5, 0] },
        facts: [
          ["ROVERS LEFT", "3 · one per final crew"],
          ["TV CAMERA", "left running · filmed the liftoffs"],
          ["FENDER REPAIR", "duct tape and maps · Apollo 17"],
        ],
        callouts: [
          { cue: 0, x: 32, y: 32, label: "FINAL PARK · ~120 M OUT" },
          { cue: 1, x: 60, y: 46, label: "ODOMETERS · FROZEN FOREVER" },
          { cue: 2, x: 56, y: 56, label: "KEYS · UNDER THE SEAT" },
        ],
        astro: { from: [1.5, 1.05, 1.6], to: [0.1, 1.05, 1.5], mode: "hop" },
        cues: [
          { text: "The parking brake is set, the seatbelt unbuckled, the television eye left running for the departure." },
          { text: "Odometer frozen, keys in the ignition, battery long asleep. My favorite kind of parking job.", g: "nod" },
          { text: "Someday a restoration crew will turn those wheels again, and I intend to watch from the front row." },
        ],
      },
    ],
  },

  // ── 08 · THE RETURN TICKET ────────────────────────────────────────────────
  {
    id: "back-to-stay",
    num: 8,
    scene: "artemis",
    title: "The Return Ticket",
    tagline: "The tall rocket, the waiting station, the old exhibits expecting company",
    years: "2022–",
    place: "the road to the moon",
    accent: "#c05a2e",
    acts: [
      {
        id: "back-to-stay",
        title: "Back to Stay",
        years: "2022–",
        cam: { from: [-5.4, 1.6, 9.6], to: [-1.2, 2.1, 8.2], look: [0, 3.4, 0] },
        facts: [
          ["ARTEMIS II", "4 crew · lunar flyby"],
          ["GATEWAY", "HALO + PPE · NRHO"],
          ["FLAGS · 1969–72", "6 sites · UV-bleached"],
        ],
        callouts: [
          { cue: 0, x: 62, y: 30, label: "SLS · 98 M BLOCK 1" },
          { cue: 1, x: 28, y: 40, label: "ORION CREW MODULE" },
          { cue: 2, x: 60, y: 54, label: "GATEWAY · NRHO" },
        ],
        astro: { from: [1.7, 1.05, 2.2], to: [-0.5, 1.15, 1.9], mode: "hop" },
        cues: [
          { text: "Artemis sends crews back around the Moon on SLS and Orion — the tallest rocket NASA has ever built, this time with a plan to stay.", g: "wave" },
          { text: "A station called Gateway will circle overhead. Ice at the lunar south pole will become drinking water, oxygen, and rocket fuel." },
          { text: "Six flags are already out there, sun-pale and patient. The new rocket tips its hat on the way past." },
        ],
      },
      {
        id: "gateway-overhead",
        title: "Gateway Overhead",
        years: "2022 →",
        cam: { from: [-8.15, 2.47, 3.53], to: [-4.77, 2.81, 4.68], look: [0, 3.4, 0] },
        facts: [
          ["ARTEMIS I", "Nov–Dec 2022 · uncrewed Orion"],
          ["SLS LIFTOFF THRUST", "8.8 million lb"],
          ["GATEWAY ORBIT", "NRHO · 6.5-day loop"],
        ],
        callouts: [
          { cue: 0, x: 32, y: 30, label: "ARTEMIS I · NOV 2022" },
          { cue: 1, x: 60, y: 44, label: "8.8 MILLION LB THRUST" },
          { cue: 2, x: 34, y: 54, label: "ICE · SOUTH POLE" },
        ],
        astro: { from: [-1.3, 1.05, 2.4], to: [1.2, 1.35, 2.1], mode: "hop" },
        cues: [
          { text: "Meanwhile the old sites keep their vigil — flags bleached white by fifty years of ultraviolet light, footprints untouched by weather.", g: "nod" },
          { text: "Protected monuments, by international treaty. Abandoned in place, and now, finally, about to receive visitors." },
          { text: "A station overhead as waiting room, and the Moon's own ice as housewarming supplies. Efficient housekeeping." },
        ],
      },
      {
        id: "visitors-finally",
        title: "Visitors, Finally",
        years: "2026 →",
        cam: { from: [-3.35, 2.43, 5.95], to: [-0.74, 2.74, 5.08], look: [0, 3.4, 0] },
        facts: [
          ["FLAGS STANDING", "5 of 6 · per LRO"],
          ["PROTECTION", "Artemis Accords · 2020"],
          ["ARTEMIS III", "crewed landing · south pole"],
        ],
        callouts: [
          { cue: 0, x: 32, y: 32, label: "FLAGS STANDING · 5 OF 6" },
          { cue: 1, x: 60, y: 46, label: "SITES · PROTECTED 2011" },
          { cue: 2, x: 56, y: 56, label: "VISITORS · FINALLY" },
        ],
        astro: { from: [0.9, 1.05, 1.6], to: [-0.5, 1.05, 1.5], mode: "hop" },
        cues: [
          { text: "I have swept the approaches every night. The next crews will find the old sites spotless." },
          { text: "A tall rocket on the pad, a station overhead, ice underfoot. The neighborhood is coming back." },
          { text: "When new boots arrive, I intend to be first in line — archivist's privilege. I do not queue." },
        ],
      },
    ],
  },

  // ── 09 · FIRST ENCOUNTER ──────────────────────────────────────────────────
  {
    id: "first-encounter",
    num: 9,
    scene: "mariner",
    title: "First Encounter",
    tagline: "Twenty-two photographs that ended a century of daydreams",
    years: "1965–71",
    place: "mars",
    accent: "#dba94e",
    acts: [
      {
        id: "red-point",
        title: "A Red Point",
        years: "1965–71",
        cam: { from: [-4.8, 1.4, 7.6], to: [3, 0.7, 6.4], look: [0.8, 0, 0] },
        facts: [
          ["FIRST FLYBY", "Mariner 4 · Jul 1965"],
          ["PHOTOS", "22 · 5h 13m to send"],
          ["MARS 3 SIGNAL", "20.0 seconds"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "MARINER 4 · TAPE RECORDER" },
          { cue: 1, x: 30, y: 46, label: "CRATERED · MOON-LIKE" },
          { cue: 2, x: 58, y: 56, label: "22 FRAMES · 5 H 13 M TO SEND" },
        ],
        astro: { from: [2.5, 0.9, 2.2], to: [0.3, 1.0, 1.9], mode: "drift" },
        cues: [
          { text: "For all of human history, Mars is a red wandering point. In 1965, Mariner 4 flies past and takes twenty-two photographs.", g: "wave" },
          { text: "The pictures disappoint: craters, craters, a dead and Moon-like place. A century of canal-drawing optimism takes the hit." },
          { text: "Ten thousand years of human eyes saw only a dot. I find that compression of mystery almost rude." },
        ],
      },
      {
        id: "twenty-seconds-of-signal",
        title: "Twenty Seconds of Signal",
        years: "Dec 1971",
        cam: { from: [-7.53, 1.4, 2.45], to: [-1.15, 0.85, 5.91], look: [0.8, 0, 0] },
        facts: [
          ["MARS 3 DOWN", "Dec 2, 1971 · first soft landing"],
          ["CAUSE OF SILENCE", "never confirmed · storm suspected"],
          ["MARS 2 SIBLING", "orbiter ok · lander crashed"],
        ],
        callouts: [
          { cue: 0, x: 34, y: 28, label: "MARS 3 · DEC 2, 1971" },
          { cue: 1, x: 60, y: 44, label: "SIGNAL · 20.0 SECONDS" },
          { cue: 2, x: 32, y: 54, label: "CAUSE · NEVER CONFIRMED" },
        ],
        astro: { from: [-0.5, 0.9, 2.4], to: [2.0, 1.2, 2.1], mode: "drift" },
        cues: [
          { text: "In 1971 the Soviet Mars 3 touches down anyway — and transmits for exactly twenty seconds before going silent forever.", g: "burst" },
          { text: "The first touch, and the first loss. Mars does not give up its secrets politely." },
          { text: "The shortest transmission in the collection. I keep it under glass anyway — firsts are firsts." },
        ],
      },
      {
        id: "the-myth-corrected",
        title: "The Myth, Corrected",
        years: "Jul 1965",
        cam: { from: [-2.67, 1.02, 4.71], to: [2.16, 0.58, 3.97], look: [0.8, 0, 0] },
        facts: [
          ["FLYBY ALTITUDE", "9,846 km · Jul 15, 1965"],
          ["COVERAGE", "~1% of the planet · 22 frames"],
          ["STATUS · MARINER 4", "still in solar orbit"],
        ],
        callouts: [
          { cue: 0, x: 32, y: 30, label: "CANALS · OPTICAL ILLUSION" },
          { cue: 1, x: 60, y: 44, label: "FLYBY · 9,846 KM" },
          { cue: 2, x: 56, y: 56, label: "MARINER 4 · STILL IN ORBIT" },
        ],
        astro: { from: [1.7, 0.9, 1.6], to: [0.3, 0.9, 1.5], mode: "drift" },
        cues: [
          { text: "The truth curates harsher than I do. I kept the canal maps anyway — beautiful, wrong, irreplaceable." },
          { text: "Mariner 4 itself still circles the Sun somewhere out there, still — the ultimate abandoned-in-place exhibit." },
          { text: "One flew past, one touched, one went quiet. The archive calls that a promising opening night." },
        ],
      },
    ],
  },

  // ── 10 · TEN THOUSAND LAKES ───────────────────────────────────────────────
  {
    id: "ten-thousand-lakes",
    num: 10,
    scene: "viking",
    title: "Ten Thousand Lakes",
    tagline: "Two laboratories dig into the rust and badly overstay their warranty",
    years: "1976–82",
    place: "mars",
    accent: "#e6cf9f",
    acts: [
      {
        id: "first-robot",
        title: "First Footprints by Robot",
        years: "1976",
        cam: { from: [3.6, 2, 6.2], to: [1.5, 1.1, 4.8], look: [0, 0.6, 0] },
        facts: [
          ["LANDERS", "Viking 1 & 2 · 1976"],
          ["PLANNED LIFE", "90 days"],
          ["ACTUAL LIFE", "4–6 years each"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "VIKING 1 · CHRYSE PLANITIA" },
          { cue: 1, x: 30, y: 46, label: "BIOLOGY LAB · 3 TESTS" },
          { cue: 2, x: 58, y: 56, label: "ORBITER · AERIAL RECON" },
        ],
        astro: { from: [1.7, 1.05, 2.2], to: [-0.5, 1.15, 1.9], mode: "hop" },
        cues: [
          { text: "July 1976. Viking 1 lands on Chryse Planitia and sends home the first clear photograph ever taken from the surface of Mars.", g: "wave" },
          { text: "Two orbiters, two landers, a full laboratory of life experiments. The results stay ambiguous — chemistry, or biology pretending." },
          { text: "It arrived on the seventh anniversary of the footprints. Good dates attract good news — file that." },
        ],
      },
      {
        id: "chryse-at-last",
        title: "Chryse, at Last",
        years: "Jul–Sep 1976",
        cam: { from: [-0.89, 2.09, 7.11], to: [-1.71, 1.33, 4.73], look: [0, 0.6, 0] },
        facts: [
          ["VIKING 1 DOWN", "Jul 20, 1976 · Chryse Planitia"],
          ["VIKING 2 DOWN", "Sep 3, 1976 · Utopia Planitia"],
          ["MOMENT CHOSEN", "7 years to the day · Apollo 11"],
        ],
        callouts: [
          { cue: 0, x: 34, y: 30, label: "JUL 20, 1976 · CHRYSE" },
          { cue: 1, x: 60, y: 44, label: "SEP 3, 1976 · UTOPIA" },
          { cue: 2, x: 32, y: 54, label: "FIRST PHOTO · NO CANALS" },
        ],
        astro: { from: [-1.3, 1.05, 2.4], to: [1.2, 1.35, 2.1], mode: "hop" },
        cues: [
          { text: "Overhead, the orbiter maps the whole planet from pole to pole, photographing every landing site that will follow for fifty years." },
          { text: "The Vikings keep answering long past their warranties. One of their experiments still looks prescient today." },
          { text: "Two laboratories, three biology tests, and an argument that has outlived every engineer involved. I enjoy the company." },
        ],
      },
      {
        id: "the-overstayed-warranty",
        title: "The Overstayed Warranty",
        years: "1976–82",
        cam: { from: [2.23, 1.62, 3.84], to: [0.93, 1.06, 2.98], look: [0, 0.6, 0] },
        facts: [
          ["ORBITER MAP", "~97% of the planet"],
          ["LAST SIGNAL · V1", "Nov 13, 1982"],
          ["EXHIBITS", "both landers · still in place"],
        ],
        callouts: [
          { cue: 0, x: 32, y: 32, label: "MAPPED · ~97% OF MARS" },
          { cue: 1, x: 60, y: 46, label: "LAST CALL · NOV 1982" },
          { cue: 2, x: 56, y: 56, label: "STILL THERE · SILENT" },
        ],
        astro: { from: [0.9, 1.05, 1.6], to: [-0.5, 1.05, 1.5], mode: "hop" },
        cues: [
          { text: "They were built for ninety days and answered for years. My kind of tenants: quiet, durable, overdue." },
          { text: "One lander kept calling until 1982, then forgot its own address. Even exhibits get tired.", g: "nod" },
          { text: "And yes — Vikings, ten thousand lakes. The naming committee had a sense of humor. I approve." },
        ],
      },
    ],
  },
];
