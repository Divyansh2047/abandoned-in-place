// ── The Triple Feature — three 3D films, three destinies ────────────────────
// THE MOON · MARS · DEEP SPACE. Six chapters each, four narration cues per
// chapter — a tight, information-dense cut focused on quality over quantity.
// Cue slots are sized from the REAL duration of the narrated audio (see
// chapterSlots), so a sentence is never cut mid-breath. Scenes live in
// components/site/reel-scenes.tsx and are pure functions of the film clock.

export type SceneKey =
  // the moon
  | "luna"
  | "ranger"
  | "surveyor"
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
  | "sputnik"
  | "gemini"
  | "shuttle"
  | "iss"
  | "voyager"
  | "jwst"
  // dormant Story Vault sets (reel-scenes keeps them built)
  | "cassini"
  | "pluto";

export type ReelCue = { t: number; text: string };

/** A screen-space annotation anchored to the 3D set: shows from cue `cue` on. */
export type ReelCallout = {
  cue: 0 | 1 | 2 | 3;
  x: number; // % of theater width (center of the label anchor)
  y: number; // % of theater height
  label: string;
};

export type ReelChapter = {
  id: string;
  title: string;
  years: string;
  scene: SceneKey;
  cam: {
    from: [number, number, number];
    to: [number, number, number];
    look: [number, number, number];
  };
  /** HUD data pairs shown in the theater corner. */
  facts: [string, string][];
  callouts?: ReelCallout[];
  cues: ReelCue[]; // t is relative to chapter start; slots are rebuilt from audio
};

export type ReelFilm = {
  id: "moon" | "mars" | "deep";
  title: string;
  tagline: string;
  subtitle: string;
  accent: string;
  chapters: ReelChapter[];
};

// ═════════════════════════════════════════════════════════════════════════════
// shared chapters
// ═════════════════════════════════════════════════════════════════════════════

const artemisCh: ReelChapter = {
  id: "back-to-stay",
  title: "Back to Stay",
  years: "2022–",
  scene: "artemis",
  cam: { from: [-5.4, 1.6, 9.6], to: [-1.2, 2.1, 8.2], look: [0, 3.4, 0] },
  facts: [
    ["ARTEMIS II", "4 crew · lunar flyby"],
    ["GATEWAY", "HALO + PPE · NRHO"],
    ["FLAGS · 1969–72", "6 sites · UV-bleached"],
  ],
  callouts: [
    { cue: 0, x: 66, y: 34, label: "SLS · 98 m Block 1" },
    { cue: 1, x: 26, y: 40, label: "ORION CREW MODULE" },
    { cue: 2, x: 70, y: 58, label: "GATEWAY STATION · NRHO" },
  ],
  cues: [
    { t: 0, text: "Artemis sends crews back around the Moon on SLS and Orion — the tallest rocket NASA has ever built, this time with a plan to stay." },
    { t: 1, text: "A station called Gateway will circle overhead. Ice at the lunar south pole will become drinking water, oxygen, and rocket fuel." },
    { t: 2, text: "Meanwhile the old sites keep their vigil — flags bleached white by fifty years of ultraviolet light, footprints untouched by weather." },
    { t: 3, text: "Protected monuments, by international treaty. Abandoned in place, and now, finally, about to receive visitors." },
  ],
};

const shuttleCh: ReelChapter = {
  id: "truck-and-eye",
  title: "The Truck & The Eye",
  years: "1981–2011",
  scene: "shuttle",
  cam: { from: [1.2, 2.6, 11.2], to: [-2.6, 1.2, 8.6], look: [0, 1.6, 0] },
  facts: [
    ["SHUTTLE FLIGHTS", "135 · 1981–2011"],
    ["HUBBLE MIRROR ERROR", "2.2 µm · 1/50 hair"],
    ["SERVICING MISSIONS", "5 · SM1–SM4"],
  ],
  callouts: [
    { cue: 0, x: 62, y: 30, label: "EXTERNAL TANK · SRBs" },
    { cue: 1, x: 30, y: 38, label: "HUBBLE · 2.4 m MIRROR" },
    { cue: 2, x: 64, y: 52, label: "SOLAR ARRAYS · UNFURL" },
  ],
  cues: [
    { t: 0, text: "The Space Shuttle: part rocket, part glider, part pickup truck. Thirty years, one hundred thirty-five flights, and it lands on a runway." },
    { t: 1, text: "In 1990 it lifts Hubble into orbit — carrying a mirror ground wrong by a hair's width. The universe arrives slightly blurred." },
    { t: 2, text: "So astronauts climb up and fix it — five servicing missions, like changing the glasses on a satellite." },
    { t: 3, text: "The result is the deep field: ten thousand galaxies in a patch of sky that looked like nothing at all." },
  ],
};

const voyagerCh: ReelChapter = {
  id: "farthest",
  title: "The Farthest Machines",
  years: "1977–",
  scene: "voyager",
  cam: { from: [5.2, 1.4, 7], to: [-3.4, 0.8, 6], look: [0.4, 0, 0] },
  facts: [
    ["DISTANCE · V1", "24.7 billion km"],
    ["LAUNCHED", "1977 · still calling"],
    ["SIGNAL DELAY", "22.5 hours one-way"],
  ],
  callouts: [
    { cue: 0, x: 62, y: 36, label: "GOLDEN RECORD · 90 MIN" },
    { cue: 1, x: 28, y: 44, label: "10.7 m MAGNETOMETER BOOM" },
    { cue: 2, x: 62, y: 58, label: "INTERSTELLAR SPACE · 2012" },
  ],
  cues: [
    { t: 0, text: "Voyager 1 and 2: two spacecraft, four giant planets, and one golden record carrying Bach, Chuck Berry, and greetings in fifty-five languages." },
    { t: 1, text: "They thread Jupiter's storms, Saturn's rings, then Uranus and Neptune — a grand tour no mission has ever repeated." },
    { t: 2, text: "In 2012 Voyager 1 crosses the heliopause into interstellar space — the first human object to leave the Sun's domain." },
    { t: 3, text: "Both still transmit from the dark, with less power than a refrigerator bulb. The farthest machines we have ever thrown." },
  ],
};

// ═════════════════════════════════════════════════════════════════════════════
// the films
// ═════════════════════════════════════════════════════════════════════════════

export const FILMS: ReelFilm[] = [
  {
    id: "moon",
    title: "The Moon",
    tagline: "Crash cameras, twelve walkers, everything they left",
    subtitle: "a film in six chapters",
    accent: "#d9d2c4",
    chapters: [
      {
        id: "machines-die-first",
        title: "Machines Die First",
        years: "1959",
        scene: "luna",
        cam: { from: [-5.2, 1.8, 8.6], to: [-0.8, 0.9, 6.8], look: [0.6, -0.2, 0] },
        facts: [
          ["FIRST IMPACT", "Luna 2 · Sep 14, 1959"],
          ["FAR-SIDE PHOTOS", "Luna 3 · 29 frames"],
          ["IMPACT SPEED", "3.3 km/s"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 30, label: "LUNA 2 · IMPACTOR" },
          { cue: 1, x: 30, y: 52, label: "FAR SIDE · NEVER SEEN" },
          { cue: 2, x: 62, y: 56, label: "IMPACT · WEST OF ARISTARCHUS" },
        ],
        cues: [
          { t: 0, text: "The Moon is the only other world humans have walked on. Before anyone could walk here, machines had to die here first." },
          { t: 1, text: "September 1959: Luna 2 becomes the first human object to reach another world — by hitting it, on purpose, at three kilometers per second." },
          { t: 2, text: "One month later, Luna 3 swings around the far side and radios home twenty-nine photographs no human eye had ever seen." },
          { t: 3, text: "The graveyard opens for business. From this moment, the Moon keeps everything it is given." },
        ],
      },
      {
        id: "crash-cameras",
        title: "Crash Cameras",
        years: "1964–65",
        scene: "ranger",
        cam: { from: [2.2, 3.2, 8.4], to: [0.9, 1.4, 5.6], look: [0, 0.8, 0] },
        facts: [
          ["IMAGES RETURNED", "4,308 · 13 minutes"],
          ["FINAL RESOLUTION", "~0.5 m per pixel"],
          ["RECORD", "6 failures · then 3 hits"],
        ],
        callouts: [
          { cue: 0, x: 60, y: 26, label: "RANGER 7 · VIDICON TV" },
          { cue: 1, x: 32, y: 46, label: "TRANSMIT · 1 FRAME / 0.5 s" },
          { cue: 2, x: 58, y: 62, label: "IMPACT · SEA OF CLOUDS" },
        ],
        cues: [
          { t: 0, text: "Project Ranger fails six straight times. Then, in July 1964, Ranger 7 dives at the Moon with a television camera for a soul." },
          { t: 1, text: "For thirteen minutes it transmits — one frame every half second, 4,308 pictures, each sharper than the last as the surface rushes up." },
          { t: 2, text: "The plan was always the same: crash on purpose, and photograph craters just meters wide on the way down." },
          { t: 3, text: "Ranger 8 and 9 follow. The crash sites become the map that Apollo will land by." },
        ],
      },
      {
        id: "soft-landing",
        title: "Soft Landing",
        years: "1966–68",
        scene: "surveyor",
        cam: { from: [3.4, 1.9, 6], to: [1.6, 1.1, 4.6], look: [0, 0.6, 0] },
        facts: [
          ["LANDINGS", "7 Surveyors · 1966–68"],
          ["SOIL DIG DEPTH", "up to 1.8 m"],
          ["APOLLO 12 RANGE", "163 m walk to Surveyor 3"],
        ],
        callouts: [
          { cue: 0, x: 62, y: 32, label: "SURVEYOR 1 · 3 LEGS" },
          { cue: 1, x: 30, y: 48, label: "ROBOT ARM · 1.8 m SCOOP" },
          { cue: 2, x: 58, y: 58, label: "SURVEYOR 3 · VISITED 1969" },
        ],
        cues: [
          { t: 0, text: "June 1966. Surveyor 1 does what the crash cameras could not: it lands softly on the Ocean of Storms, and it survives." },
          { t: 1, text: "Seven Surveyors dig, scoop, and photograph the soil — proving the ground can hold the weight of a spacecraft, and of a person." },
          { t: 2, text: "Surveyor 3 waits two years for company. Apollo 12 lands within walking distance and takes its camera home for study." },
          { t: 3, text: "Every soft landing here is a rehearsal. The audience is on their way." },
        ],
      },
      {
        id: "first-steps",
        title: "First Steps",
        years: "1969–72",
        scene: "apollo",
        cam: { from: [-3.6, 2.2, 7.4], to: [1.8, 1.4, 5.8], look: [0.4, 0.8, 0] },
        facts: [
          ["EAGLE FUEL REMAINING", "~25 seconds"],
          ["WALKERS", "12 · six landings"],
          ["SAMPLES RETURNED", "382 kg"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "EAGLE · DESCENT STAGE" },
          { cue: 1, x: 28, y: 44, label: "EVA TV CAMERA · TRIPOD" },
          { cue: 2, x: 58, y: 58, label: "LEFT BEHIND · ~5,000 LB" },
        ],
        cues: [
          { t: 0, text: "July 20th, 1969. The Eagle lands with roughly twenty-five seconds of fuel to spare, and a television camera watches the ladder." },
          { t: 1, text: "Twelve people walk the Moon across six landings. They collect 382 kilograms of it, hit two golf balls, and plant six flags." },
          { t: 2, text: "And when they leave, they leave almost everything: the descent stage, the camera, the plaque, the boots." },
          { t: 3, text: "The Eagle's descent stage is still there tonight. Abandoned in place — the museum's most visited exhibit, and nobody has visited." },
        ],
      },
      {
        id: "wheels",
        title: "Wheels & What Stayed",
        years: "1971–72",
        scene: "lrv",
        cam: { from: [-4.4, 2, 7], to: [2.6, 1.3, 5.6], look: [0.6, 0.5, 0] },
        facts: [
          ["TOP SPEED", "13 km/h · battery"],
          ["ODOMETER · LRV-3", "27.8 km final park"],
          ["BUILT BY", "Boeing · 210 kg unfolded"],
        ],
        callouts: [
          { cue: 0, x: 56, y: 28, label: "LRV · WIRE-MESH WHEELS" },
          { cue: 1, x: 30, y: 46, label: "TRACKS · OUTLAST EARTH ROADS" },
          { cue: 2, x: 58, y: 54, label: "PARKED · ENGINES OFF" },
        ],
        cues: [
          { t: 0, text: "Apollo 15, 1971. The Lunar Roving Vehicle unfolds like origami — battery powered, wire-mesh wheels, assembled by a bicycle mechanic." },
          { t: 1, text: "Three crews drive thirty kilometers through valleys and mountains, leaving tracks that will outlast every road on Earth." },
          { t: 2, text: "The last driver parks a careful distance from the lander, so dust kicked up won't settle on its instruments." },
          { t: 3, text: "He promises the camera: come back and give it to a prudent guy. Nobody has. The wheels still turn, in vacuum, to this day." },
        ],
      },
      artemisCh,
    ],
  },
  {
    id: "mars",
    title: "Mars",
    tagline: "Twenty seconds of signal, then a fleet of robots",
    subtitle: "a film in six chapters",
    accent: "#e07a4a",
    chapters: [
      {
        id: "red-point",
        title: "A Red Point",
        years: "1965–71",
        scene: "mariner",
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
        cues: [
          { t: 0, text: "For all of human history, Mars is a red wandering point. In 1965, Mariner 4 flies past and takes twenty-two photographs." },
          { t: 1, text: "The pictures disappoint: craters, craters, a dead and Moon-like place. A century of canal-drawing optimism takes the hit." },
          { t: 2, text: "In 1971 the Soviet Mars 3 touches down anyway — and transmits for exactly twenty seconds before going silent forever." },
          { t: 3, text: "The first touch, and the first loss. Mars does not give up its secrets politely." },
        ],
      },
      {
        id: "viking",
        title: "First Footprints by Robot",
        years: "1976",
        scene: "viking",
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
        cues: [
          { t: 0, text: "July 1976. Viking 1 lands on Chryse Planitia and sends home the first clear photograph ever taken from the surface of Mars." },
          { t: 1, text: "Two orbiters, two landers, a full laboratory of life experiments. The results stay ambiguous — chemistry, or biology pretending." },
          { t: 2, text: "Overhead, the orbiter maps the whole planet from pole to pole, photographing every landing site that will follow for fifty years." },
          { t: 3, text: "The Vikings keep answering long past their warranties. One of their experiments still looks prescient today." },
        ],
      },
      {
        id: "marathon",
        title: "The Marathon Twins",
        years: "1997–2004",
        scene: "rovers",
        cam: { from: [-4.6, 2.2, 7], to: [2.8, 1.3, 5.8], look: [0.6, 0.4, 0] },
        facts: [
          ["OPPORTUNITY ODOMETER", "45.16 km"],
          ["PLANNED vs ACTUAL", "90 days → 14.5 years"],
          ["SOJOURNER", "10.5 kg · microwave size"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "SOJOURNER · 1997" },
          { cue: 1, x: 28, y: 44, label: "SPIRIT & OPPORTUNITY · 2004" },
          { cue: 2, x: 58, y: 58, label: "BUILT FOR 90 DAYS" },
        ],
        cues: [
          { t: 0, text: "1997: Pathfinder bounces onto Mars inside a cocoon of airbags, and out rolls Sojourner — a rover the size of a microwave oven." },
          { t: 1, text: "In 2004, two golf-cart laboratories land on opposite sides of the planet: Spirit and Opportunity, both built for ninety days." },
          { t: 2, text: "Spirit buries a wheel in sand and dies standing up, six years in. Opportunity drives forty-five kilometers and talks for fourteen years." },
          { t: 3, text: "Its last message, roughly translated: my battery is low, and it's getting dark. A marathon, twice over." },
        ],
      },
      {
        id: "skycrane",
        title: "The Sky Crane",
        years: "Aug 2012",
        scene: "skycrane",
        cam: { from: [-3.2, 2.8, 7], to: [2.4, 1.6, 5.4], look: [0, 1.2, 0] },
        facts: [
          ["EDL DURATION", "7 minutes · 1,250 °C plume"],
          ["ROVER MASS", "899 kg · Curiosity"],
          ["CABLE DROP", "7.5 m · 3 nylon tethers"],
        ],
        callouts: [
          { cue: 0, x: 60, y: 26, label: "AEROSHELL · 1,250 °C" },
          { cue: 1, x: 30, y: 44, label: "SKY CRANE · 3 TETHERS" },
          { cue: 2, x: 58, y: 58, label: "HOVER · 20 M UP" },
        ],
        cues: [
          { t: 0, text: "August 2012. A one-ton laboratory the size of a car needs a new kind of landing, so NASA invents the sky crane." },
          { t: 1, text: "A rocket hoverpack slows to a stop twenty meters up, then lowers Curiosity on three nylon cables — a bungee drop for a nuclear robot." },
          { t: 2, text: "Wheels touch. The tethers are cut, and the crane flies away to crash on purpose, a safe distance from its cargo." },
          { t: 3, text: "Curiosity switches on mid-descent, already taking pictures before its wheels finish settling. Seven minutes of terror, survived." },
        ],
      },
      {
        id: "copter",
        title: "Copter Over Rust",
        years: "Feb 2021",
        scene: "percy",
        cam: { from: [-3.8, 2.2, 7.2], to: [2.8, 1.4, 5.8], look: [0.8, 0.5, 0] },
        facts: [
          ["PERSEVERANCE LANDING", "Feb 18, 2021 · Jezero"],
          ["INGENUITY FLIGHTS", "72 · 17 km flown"],
          ["PERCY SAMPLE TUBES", "30+ · sealed"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "PERSEVERANCE · JEZERO CRATER" },
          { cue: 1, x: 28, y: 42, label: "INGENUITY · 1.8 KG" },
          { cue: 2, x: 58, y: 56, label: "SAMPLE DEPOT · FIRST FALLBACK" },
        ],
        cues: [
          { t: 0, text: "February 2021. Perseverance lands in Jezero — an ancient river delta — carrying the ambition of ten future missions in its sample tubes." },
          { t: 1, text: "In its belly rides Ingenuity, a helicopter with no mission at all, just a dare: five flights, ninety seconds each." },
          { t: 2, text: "It flies seventy-two times in three years — the first powered, controlled flight on any world beyond Earth." },
          { t: 3, text: "Made by something lighter than its own batteries, flying air one percent as thick as ours. A dare that rewrote the rules." },
        ],
      },
      {
        id: "keepers",
        title: "The Keepers",
        years: "2026–",
        scene: "keepers",
        cam: { from: [-2.4, 2.6, 9.4], to: [2.8, 1.6, 7.6], look: [0.4, 0.8, 0] },
        facts: [
          ["SAMPLE TUBES", "30 · sealed in Jezero"],
          ["MAV LIFTOFF", "first from another planet"],
          ["PHOBOS ORBIT", "7.6 h · rises in the west"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 30, label: "MAV · ASCENT VEHICLE" },
          { cue: 1, x: 28, y: 44, label: "ORBITER RENDEZVOUS · CATCH" },
          { cue: 2, x: 60, y: 58, label: "PHOBOS · FALLING INWARD" },
        ],
        cues: [
          { t: 0, text: "Perseverance seals its sample tubes — thirty vials of rock that may finally answer whether Mars was ever alive." },
          { t: 1, text: "A small rocket will launch them off the surface — the first liftoff from another planet with cargo aboard, tossed to an orbiter." },
          { t: 2, text: "Overhead, Phobos circles so low and so fast it rises in the west, twice a day — and it is falling. A ring, in fifty million years." },
          { t: 3, text: "Until the footprints come, the robots keep the place tidy. The museum of Mars is open, and everything in it stays." },
        ],
      },
    ],
  },
  {
    id: "deep",
    title: "Deep Space",
    tagline: "From a beeping sphere to the oldest light there is",
    subtitle: "a film in six chapters",
    accent: "#e9c46a",
    chapters: [
      {
        id: "first-machines",
        title: "The First Machines",
        years: "1957–58",
        scene: "sputnik",
        cam: { from: [0.6, 1.6, 8.8], to: [-2.6, 0.9, 7], look: [0, 0.2, 0] },
        facts: [
          ["SPUTNIK MASS", "83.6 kg · polished alloy"],
          ["ORBITS", "1,440 in 21 days"],
          ["DISCOVERY", "Van Allen belts · 1958"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "SPUTNIK 1 · 58 CM SPHERE" },
          { cue: 1, x: 28, y: 46, label: "EXPLORER 1 · GEIGER COUNTER" },
          { cue: 2, x: 58, y: 58, label: "RADIO · 20.005 MHz BEEP" },
        ],
        cues: [
          { t: 0, text: "October 1957. Sputnik crosses the sky beeping — a polished metal sphere, the size of a beach ball, that rearranges the world." },
          { t: 1, text: "Every radio antenna on Earth points up. America answers in two months with Explorer 1 — and its Geiger counter discovers the radiation belts." },
          { t: 2, text: "The first machines are simple: spheres and cylinders with batteries, radios, and no way home." },
          { t: 3, text: "The space age begins as a contest. It becomes, slowly, a museum." },
        ],
      },
      {
        id: "learning-to-fly",
        title: "Learning to Fly",
        years: "1961–66",
        scene: "gemini",
        cam: { from: [-1.4, 1.2, 8.6], to: [2.8, 0.8, 6.4], look: [0.4, 0, 0] },
        facts: [
          ["FIRST DOCKING", "Gemini 8 · Mar 1966"],
          ["EVA RECORD", "2h 08m · E. White"],
          ["MERCURY FLIGHTS", "6 crewed · 1961–63"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 30, label: "MERCURY · ONE PILOT" },
          { cue: 1, x: 28, y: 44, label: "GEMINI RENDEZVOUS · 30 CM" },
          { cue: 2, x: 58, y: 58, label: "DOCKED · HARD CAPTURE" },
        ],
        cues: [
          { t: 0, text: "Mercury teaches survival: one pilot, one capsule, one window, no second chances. The first humans ride metal balls into history." },
          { t: 1, text: "Gemini teaches everything else — spacewalks, rendezvous, docking — in a capsule crews nicknamed the flying coffin." },
          { t: 2, text: "In March 1966, Neil Armstrong parks his Gemini against an Agena target with thirty centimeters to spare, after a thruster failure." },
          { t: 3, text: "By the end, two ships meet in orbit on purpose. The skills are banked. The Moon is next." },
        ],
      },
      shuttleCh,
      {
        id: "house-in-orbit",
        title: "The House in Orbit",
        years: "1998–",
        scene: "iss",
        cam: { from: [-0.8, 2.2, 10.4], to: [3.4, 1, 8.4], look: [0, 0, 0] },
        facts: [
          ["CREWED SINCE", "Nov 2, 2000"],
          ["ORBITS PER DAY", "~15.5 · 90 min each"],
          ["MASS", "~420 tonnes"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "INTEGRATED TRUSS · 109 m" },
          { cue: 1, x: 28, y: 44, label: "8 SOLAR WINGS · 31 kW" },
          { cue: 2, x: 58, y: 58, label: "SOYUZ + CREW DRAGON" },
        ],
        cues: [
          { t: 0, text: "The International Space Station: fifteen nations, forty-one assembly flights, and a truss longer than a football field." },
          { t: 1, text: "Humans have lived aboard without interruption since November 2000 — a quarter century of permanent presence off Earth." },
          { t: 2, text: "Sixteen sunrises a day, three thousand experiments, eight solar wings chasing the terminator line around the planet." },
          { t: 3, text: "One address: low Earth orbit. When it finally deorbits, it will come down on purpose — the biggest controlled demolition in history." },
        ],
      },
      voyagerCh,
      {
        id: "next-eyes",
        title: "The Next Eyes",
        years: "2021–",
        scene: "jwst",
        cam: { from: [-0.6, 1.8, 9.6], to: [2.8, 1.2, 7.4], look: [0.2, 0.4, 0] },
        facts: [
          ["MIRROR", "6.5 m · 18 gold segments"],
          ["ORBIT", "Sun–Earth L2 · 1.5M km"],
          ["FIRST LIGHT", "13.1 billion years"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "18 HEXAGONS · GOLD PLATED" },
          { cue: 1, x: 28, y: 46, label: "SUNSHIELD · 5 LAYERS" },
          { cue: 2, x: 58, y: 58, label: "L2 · BACK TO THE SUN" },
        ],
        cues: [
          { t: 0, text: "Christmas 2021. Webb unfolds a tennis-court-sized sunshield and a mirror of eighteen golden hexagons — three hundred failure points." },
          { t: 1, text: "It parks at L2, a million miles from Earth, tilted so its back faces the Sun forever. There is no repair mission. There is no second chance." },
          { t: 2, text: "Its first deep fields catch galaxies as they were thirteen billion years ago — infant light, arriving on time." },
          { t: 3, text: "The oldest light there is. The museum keeps acquiring new wings — and every wing, sooner or later, is abandoned in place." },
        ],
      },
    ],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// timeline — cue slots sized from REAL narration audio duration
// ═════════════════════════════════════════════════════════════════════════════

export const REEL_LEAD = 2.2; // scene-only beat before the first cue
export const REEL_TAIL = 2.2; // breathing room after the last cue

/** Estimated spoken seconds for a caption (≈2.55 words/s at speed 1.0). */
export function estimateDur(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.min(13, Math.max(4.5, words / 2.55 + 0.7));
}

export type CueSlot = { start: number; dur: number };
export type ChapterSlot = {
  start: number;
  dur: number;
  cues: CueSlot[];
};

export type ReelTimeline = {
  chapters: ChapterSlot[];
  total: number;
};

/**
 * Build one chapter's cue layout. Each cue's slot is the REAL audio duration
 * (when known) plus a 1.3s gap — never shorter than the estimate + 1.0s — so
 * a sentence always finishes before the next one begins.
 */
export function chapterSlots(
  ch: ReelChapter,
  getDur?: (text: string) => number | undefined,
): { lead: number; slots: CueSlot[]; dur: number } {
  const slots: CueSlot[] = [];
  let acc = REEL_LEAD;
  for (const cue of ch.cues) {
    const audio = getDur?.(cue.text) ?? 0;
    const dur = Math.max(estimateDur(cue.text) + 1.2, audio > 0 ? audio + 1.6 : 0, 5);
    slots.push({ start: acc, dur });
    acc += dur;
  }
  return { lead: REEL_LEAD, slots, dur: acc + REEL_TAIL };
}

/** Build the full film timeline; `freezeBefore` keeps earlier chapters stable. */
const slotMemo = new Map<string, { lead: number; slots: CueSlot[]; dur: number }>();

export function buildTimeline(
  film: ReelFilm,
  getDur?: (text: string) => number | undefined,
  freezeBefore = 0,
): ReelTimeline {
  const chapters: ChapterSlot[] = [];
  let acc = 0;
  film.chapters.forEach((ch, i) => {
    const key = `${film.id}:${ch.id}`;
    const slot =
      i < freezeBefore ? (slotMemo.get(key) ?? chapterSlots(ch, getDur)) : chapterSlots(ch, getDur);
    slotMemo.set(key, slot);
    chapters.push({ start: acc, dur: slot.dur, cues: slot.slots });
    acc += slot.dur;
  });
  return { chapters, total: acc };
}

/** m:ss formatting for the time readout. */
export function fmtReel(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// The film clock — one shared mutable source of truth, read by every scene.
// cue === -1 means we are inside the chapter's opening beat (title card up).
// cueT/cueDur let scenes lock story events (impacts, liftoffs, unfoldings)
// exactly onto the narration beat that describes them. The act/mode/previewT
// fields are spare headroom used by the dormant Story Vault sets.
export const reelClock = {
  t: 0,
  chapter: 0,
  lt: 0,
  cue: -1,
  cueT: 0,
  cueDur: 1,
  film: 0,
  act: 0,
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

export function reelSetTime(t: number, ci: number, lt: number, cue: number, cueT = 0, cueDur = 1) {
  reelClock.t = t;
  reelClock.chapter = ci;
  reelClock.lt = lt;
  reelClock.cue = cue;
  reelClock.cueT = cueT;
  reelClock.cueDur = cueDur;
}

/** Locate (chapter, local time, cue index) inside a timeline. */
export function locateTimeline(
  tl: ReelTimeline,
  t: number,
): { ci: number; lt: number; cue: number; cueT: number; cueDur: number } {
  const clamped = Math.max(0, Math.min(t, tl.total - 0.001));
  let ci = 0;
  for (let i = 0; i < tl.chapters.length; i++) {
    if (clamped >= tl.chapters[i].start) ci = i;
  }
  const ch = tl.chapters[ci];
  const lt = clamped - ch.start;
  let cue = -1;
  for (let i = 0; i < ch.cues.length; i++) {
    if (lt >= ch.cues[i].start) cue = i;
  }
  const cueT = cue >= 0 ? lt - ch.cues[cue].start : lt;
  const cueDur = cue >= 0 ? ch.cues[cue].dur : REEL_LEAD;
  return { ci, lt, cue, cueT, cueDur };
}
