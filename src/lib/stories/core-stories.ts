// ── The Story Vault — core shelves (01, 05, 06, 17, 19, 20) ─────────────────
// Written by the head curator; part-a/part-b complete the twenty.
// Old Triple-Feature narration lines are reused verbatim where mapped, so
// their audio is already synthesized and disk-cached — instant replays.

import type { Story } from "@/lib/story-vault";

export const CORE_STORIES: Story[] = [
  // ── 01 · THE FIRST BEEP ────────────────────────────────────────────────────
  {
    id: "first-beep",
    num: 1,
    scene: "sputnik",
    title: "The First Beep",
    tagline: "A beach-ball satellite rearranges the world",
    years: "1957–58",
    place: "the road to the moon",
    accent: "#e9c46a",
    acts: [
      {
        id: "beeping-sphere",
        title: "A Beeping Sphere",
        years: "Oct 1957",
        cam: { from: [0.6, 1.6, 8.8], to: [-2.6, 0.9, 7], look: [0, 0.2, 0] },
        facts: [
          ["SPUTNIK MASS", "83.6 kg · polished alloy"],
          ["ORBITS", "1,440 in 21 days"],
          ["RADIO", "20.005 MHz · 0.3 s beep"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "SPUTNIK 1 · 58 CM SPHERE" },
          { cue: 1, x: 28, y: 46, label: "EVERY ANTENNA ON EARTH" },
          { cue: 2, x: 62, y: 58, label: "RADIO · 20.005 MHz BEEP" },
        ],
        astro: { from: [1.7, 1.5, 2.7], to: [-0.5, 1.1, 2.3], mode: "drift" },
        cues: [
          { text: "October 1957. Sputnik crosses the sky beeping — a polished metal sphere, the size of a beach ball, that rearranges the world.", g: "wave" },
          { text: "Every radio antenna on Earth points up. America answers in two months with Explorer 1 — and its Geiger counter discovers the radiation belts." },
          { text: "I was built to catalogue what we leave up here, and all of it starts with this beep. Stay close." },
        ],
      },
      {
        id: "spheres-and-cylinders",
        title: "Spheres & Cylinders",
        years: "1958",
        cam: { from: [2.7, 0.7, 7.6], to: [-1.0, 1.7, 8.3], look: [0, 0.2, 0] },
        facts: [
          ["FIRST US SATELLITE", "Explorer 1 · Jan 31, 1958"],
          ["VAN ALLEN BELTS", "found on orbit one"],
          ["NACA BECOMES NASA", "July 29, 1958"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 42, label: "VAN ALLEN BELTS · FOUND" },
          { cue: 1, x: 62, y: 30, label: "EXPLORER 1 · 14 KG" },
          { cue: 2, x: 58, y: 56, label: "NO WAY HOME" },
        ],
        astro: { from: [-1.3, 0.7, 2.5], to: [1.3, 1.4, 2.1], mode: "drift" },
        cues: [
          { text: "The first machines are simple: spheres and cylinders with batteries, radios, and no way home." },
          { text: "No way home — that is my favorite part. Everything that reaches orbit becomes a permanent exhibit." },
          { text: "Explorer 1 still holds the record for the most consequential Geiger counter ever flown." },
        ],
      },
      {
        id: "contest-to-museum",
        title: "The Contest Becomes a Museum",
        years: "Oct 4, 1957 →",
        cam: { from: [1.3, 1.0, 5.7], to: [-1.5, 1.2, 5.3], look: [0, 0.4, 0] },
        facts: [
          ["SPACE AGE BEGINS", "Oct 4, 1957 · 22:28 MSK"],
          ["SPUTNIK REENTRY", "Jan 4, 1958 · burned"],
          ["ARCHIVE ENTRY 0001", "the beep, on tape"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 34, label: "NASA · JULY 29, 1958" },
          { cue: 1, x: 62, y: 44, label: "SIGNAL LOST · JAN '58" },
          { cue: 2, x: 58, y: 58, label: "ENTRY 0001 · THE BEEP" },
        ],
        astro: { from: [0.9, 0.8, 1.9], to: [-0.5, 1.0, 1.7], mode: "drift" },
        cues: [
          { text: "Four months after Sputnik, NASA itself is born — an archive with a launch pad." },
          { text: "The satellite burns up in January '58. Its beep survives on tape — catalogue entry number one." },
          { text: "The space age begins as a contest. It becomes, slowly, a museum." },
        ],
      },
    ],
  },

  // ── 05 · LEARNING TO FLY ───────────────────────────────────────────────────
  {
    id: "learning-to-fly",
    num: 5,
    scene: "gemini",
    title: "Learning to Fly",
    tagline: "Metal balls, flying coffins, and the art of parking in orbit",
    years: "1961–66",
    place: "the road to the moon",
    accent: "#d9d2c4",
    acts: [
      {
        id: "one-pilot",
        title: "One Pilot, One Capsule",
        years: "1961–63",
        cam: { from: [-1.4, 1.2, 8.6], to: [2.8, 0.8, 6.4], look: [0.4, 0, 0] },
        facts: [
          ["MERCURY FLIGHTS", "6 crewed · 1961–63"],
          ["FIRST AMERICAN", "A. Shepard · 15 minutes"],
          ["GEMINI NICKNAME", "the flying coffin"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 30, label: "MERCURY · ONE PILOT" },
          { cue: 1, x: 28, y: 44, label: "GEMINI RENDEZVOUS · 30 CM" },
          { cue: 2, x: 58, y: 58, label: "NO SECOND CHANCES" },
        ],
        astro: { from: [-1.3, 1.1, 2.9], to: [0.7, 0.8, 2.5], mode: "drift" },
        cues: [
          { text: "Mercury teaches survival: one pilot, one capsule, one window, no second chances. The first humans ride metal balls into history." },
          { text: "Gemini teaches everything else — spacewalks, rendezvous, docking — in a capsule crews nicknamed the flying coffin." },
          { text: "Before anyone walks on the Moon, someone has to learn to park in orbit. Watch this." },
        ],
      },
      {
        id: "rendezvous",
        title: "Rendezvous",
        years: "Mar 1966",
        cam: { from: [3.2, 0.6, 7.1], to: [-1.0, 1.4, 7.9], look: [0.4, 0, 0] },
        facts: [
          ["FIRST DOCKING", "Gemini 8 · Mar 16, 1966"],
          ["SPIN RATE", "1 rev/sec · thruster stuck"],
          ["SAVE", "reentry engines · 75% fuel"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "AGENA TARGET VEHICLE" },
          { cue: 1, x: 62, y: 30, label: "SPIN · THRUSTER STUCK" },
          { cue: 2, x: 58, y: 58, label: "30 CM TO SPARE" },
        ],
        astro: { from: [1.5, 0.6, 2.3], to: [-0.9, 1.3, 2.7], mode: "drift" },
        cues: [
          { text: "In March 1966, Neil Armstrong parks his Gemini against an Agena target with thirty centimeters to spare, after a thruster failure." },
          { text: "A stuck thruster spins the pair faster and faster — Armstrong fires the reentry engines early and stops the spin." },
          { text: "First rule of the archive: calm hands are reusable technology." },
        ],
      },
      {
        id: "skills-banked",
        title: "The Skills Are Banked",
        years: "1966",
        cam: { from: [0.3, 2.2, 5.5], to: [-2.2, 1.0, 5.1], look: [0.4, 0.4, 0] },
        facts: [
          ["FIRST EVA", "E. White · Jun 3, 1965"],
          ["TETHER", "7.6 m · museum string"],
          ["APOLLO USES", "every Gemini trick"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 36, label: "ED WHITE · FIRST EVA" },
          { cue: 1, x: 62, y: 46, label: "SKILLS · BANKED" },
          { cue: 2, x: 58, y: 58, label: "THE MOON IS NEXT" },
        ],
        astro: { from: [-0.7, 1.1, 1.8], to: [0.9, 0.9, 1.7], mode: "drift" },
        cues: [
          { text: "By the end, two ships meet in orbit on purpose. The skills are banked. The Moon is next." },
          { text: "Ed White's spacewalk — twenty minutes outside, floating on a tether like a museum piece on a string." },
          { text: "Everything Apollo needed, Gemini rehearsed. I keep their flight plans framed, back in the vault." },
        ],
      },
    ],
  },

  // ── 06 · FIRST STEPS ───────────────────────────────────────────────────────
  {
    id: "first-steps",
    num: 6,
    scene: "apollo",
    title: "First Steps",
    tagline: "Twenty-five seconds of fuel, then everything stays",
    years: "1969–72",
    place: "the road to the moon",
    accent: "#e6d5b0",
    acts: [
      {
        id: "twenty-five-seconds",
        title: "Twenty-Five Seconds of Fuel",
        years: "Jul 20, 1969",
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
        astro: { from: [2.0, 1.1, 3.0], to: [-0.2, 1.15, 2.7], mode: "hop" },
        cues: [
          { text: "July 20th, 1969. The Eagle lands with roughly twenty-five seconds of fuel to spare, and a television camera watches the ladder." },
          { text: "Twelve people walk the Moon across six landings. They collect 382 kilograms of it, hit two golf balls, and plant six flags." },
          { text: "I dust the ladder every night — curator's habit. Nobody has climbed it since December 1972." },
        ],
      },
      {
        id: "what-they-left",
        title: "What They Left",
        years: "1969–72",
        cam: { from: [2.9, 1.6, 6.7], to: [-1.6, 1.8, 6.1], look: [0.4, 0.8, 0] },
        facts: [
          ["LEFT BEHIND", "~5,000 lb · per site"],
          ["GOLF BALLS", "2 · still rolling nowhere"],
          ["HAMMER & FEATHER", "fell together · Apollo 15"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "EXPERIMENT PACKAGE · ALSEP" },
          { cue: 1, x: 62, y: 30, label: "BOOTS · PLAQUE · CAMERA" },
          { cue: 2, x: 58, y: 58, label: "NO WIND · NO RUST" },
        ],
        astro: { from: [-1.1, 1.05, 2.9], to: [1.3, 1.05, 2.5], mode: "hop" },
        cues: [
          { text: "And when they leave, they leave almost everything: the descent stage, the camera, the plaque, the boots." },
          { text: "Descent stages, cameras, boots, hammers, feathers — the Gallery of the Deliberately Left." },
          { text: "Galileo was right, by the way. The hammer and the feather landed together." },
        ],
      },
      {
        id: "still-there-tonight",
        title: "Still There Tonight",
        years: "2026 · and counting",
        cam: { from: [0.7, 1.4, 4.7], to: [-1.8, 1.2, 4.5], look: [0.2, 0.9, 0] },
        facts: [
          ["EAGLE DESCENT STAGE", "intact · Mare Tranquillitatis"],
          ["PROTECTED SITES", "by treaty · 2011"],
          ["DISTANCE", "384,400 km from the vault"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 38, label: "INTACT · 1969" },
          { cue: 1, x: 62, y: 48, label: "FOOTPRINTS · UNCHANGED" },
          { cue: 2, x: 58, y: 58, label: "NOBODY HAS VISITED" },
        ],
        astro: { from: [0.9, 1.05, 1.9], to: [-0.4, 1.05, 1.8], mode: "hop" },
        cues: [
          { text: "The Eagle's descent stage is still there tonight. Abandoned in place — the museum's most visited exhibit, and nobody has visited." },
          { text: "No wind, no rain, no rust. The Moon is the perfect display case." },
          { text: "Put your hand on the glass. Those footprints are older than your grandparents." },
        ],
      },
    ],
  },

  // ── 17 · THE FARTHEST MACHINES ─────────────────────────────────────────────
  {
    id: "farthest-machines",
    num: 17,
    scene: "voyager",
    title: "The Farthest Machines",
    tagline: "One golden record, four planets, forever",
    years: "1977–",
    place: "deep space",
    accent: "#e9c46a",
    acts: [
      {
        id: "golden-record",
        title: "The Golden Record",
        years: "1977",
        cam: { from: [5.2, 1.4, 7], to: [-3.4, 0.8, 6], look: [0.4, 0, 0] },
        facts: [
          ["DISTANCE · V1", "24.7 billion km"],
          ["LAUNCHED", "1977 · still calling"],
          ["RECORD", "90 minutes of Earth"],
        ],
        callouts: [
          { cue: 0, x: 62, y: 36, label: "GOLDEN RECORD · 90 MIN" },
          { cue: 1, x: 28, y: 44, label: "ETCHED MAP · HOME" },
          { cue: 2, x: 62, y: 58, label: "GREETINGS · 55 LANGUAGES" },
        ],
        astro: { from: [2.5, 1.3, 2.7], to: [0.2, 1.0, 2.3], mode: "drift" },
        cues: [
          { text: "Voyager 1 and 2: two spacecraft, four giant planets, and one golden record carrying Bach, Chuck Berry, and greetings in fifty-five languages." },
          { text: "Bach, Chuck Berry, greetings in fifty-five languages — the vault's first mixtape, machine-etched in gold." },
          { text: "If something finds it, the map home is engraved on the cover. Polite of us." },
        ],
      },
      {
        id: "grand-tour",
        title: "The Grand Tour",
        years: "1979–89",
        cam: { from: [-3.8, 0.6, 7.5], to: [2.6, 1.6, 6.7], look: [0.4, 0, 0] },
        facts: [
          ["GRAND TOUR", "4 planets · 1 launch window"],
          ["JUPITER FLYBY", "Mar 5, 1979 · V1"],
          ["ONLY VISITOR", "Voyager 2 · Uranus, Neptune"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "GREAT RED SPOT · 2× EARTH" },
          { cue: 1, x: 62, y: 30, label: "176-YEAR ALIGNMENT" },
          { cue: 2, x: 58, y: 58, label: "NEPTUNE · AUG 1989" },
        ],
        astro: { from: [-1.3, 0.9, 2.5], to: [1.3, 1.3, 2.1], mode: "drift" },
        cues: [
          { text: "They thread Jupiter's storms, Saturn's rings, then Uranus and Neptune — a grand tour no mission has ever repeated." },
          { text: "A once-in-176-years planetary alignment made it possible. The probes have been flying the route ever since." },
          { text: "Voyager 2 remains the only visitor Uranus and Neptune have ever received." },
        ],
      },
      {
        id: "interstellar",
        title: "Interstellar",
        years: "2012 · the crossing",
        cam: { from: [1.5, 1.2, 5.1], to: [-1.6, 0.8, 4.9], look: [0.2, 0.2, 0] },
        facts: [
          ["HELIOPAUSE CROSSED", "Aug 25, 2012 · V1"],
          ["POWER LEFT", "less than a fridge bulb"],
          ["SIGNAL FADES", "~2030 · estimated"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "FIRST OBJECT OUT" },
          { cue: 1, x: 62, y: 30, label: "STILL TRANSMITTING" },
          { cue: 2, x: 58, y: 58, label: "THE RECORD KEEPS PLAYING" },
        ],
        astro: { from: [0.9, 1.0, 1.8], to: [-0.6, 1.1, 1.7], mode: "drift" },
        cues: [
          { text: "In 2012 Voyager 1 crosses the heliopause into interstellar space — the first human object to leave the Sun's domain." },
          { text: "Both still transmit from the dark, with less power than a refrigerator bulb. The farthest machines we have ever thrown." },
          { text: "When the signal finally fades, the record keeps playing — for no one, forever. Every archivist's dream." },
        ],
      },
    ],
  },

  // ── 19 · THE GRAND FINALE ──────────────────────────────────────────────────
  {
    id: "grand-finale",
    num: 19,
    scene: "cassini",
    title: "The Grand Finale",
    tagline: "Twenty-two dives between the rings and the sky",
    years: "1997–2017",
    place: "deep space",
    accent: "#e0b070",
    acts: [
      {
        id: "seven-years-out",
        title: "Seven Years to Saturn",
        years: "1997–2004",
        cam: { from: [4.8, 2.0, 8.6], to: [-2.2, 1.2, 7.2], look: [0, -0.2, 0] },
        facts: [
          ["LAUNCHED", "Oct 15, 1997"],
          ["CRUISE", "VVEJ assists · 6.7 yrs"],
          ["ORBIT AT SATURN", "13 years · 294 loops"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "CASSINI · 5.7 TONNES" },
          { cue: 1, x: 28, y: 40, label: "HUYGENS · RIDING SHOTGUN" },
          { cue: 2, x: 60, y: 56, label: "RINGS · 99% WATER ICE" },
        ],
        astro: { from: [2.1, 1.5, 3.1], to: [0, 1.1, 2.7], mode: "drift" },
        cues: [
          { text: "Cassini spent seven years crossing to Saturn — four gravity assists, two planetary flybys, 3.5 billion kilometers." },
          { text: "It carried a passenger: Huygens, the probe that would land on Titan and listen to that moon's first rain." },
          { text: "Then thirteen years in orbit — long enough to watch the seasons change on another world." },
        ],
      },
      {
        id: "between-the-rings",
        title: "Between the Rings",
        years: "Apr–Sep 2017",
        cam: { from: [-4.2, 0.8, 6.9], to: [2.4, 2.0, 6.5], look: [0, -0.4, 0] },
        facts: [
          ["RING GAP", "~2,000 km wide"],
          ["FINALE DIVES", "22 · Apr–Sep 2017"],
          ["PLUNGE SPEED", "~77,000 km/h"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "GAP · NEVER FLOWN" },
          { cue: 1, x: 62, y: 30, label: "DIVE 1 OF 22" },
          { cue: 2, x: 58, y: 58, label: "RINGS WEIGHED · FIRST TIME" },
        ],
        astro: { from: [-1.5, 0.9, 2.5], to: [1.1, 1.5, 2.3], mode: "drift" },
        cues: [
          { text: "For the finale, Cassini threaded the gap between the planet and the rings — twenty-two times, at full speed." },
          { text: "Nobody had ever flown there. The rings would shred anything that touched them." },
          { text: "It measured Saturn's gravity to the bone and weighed the rings for the first time in history." },
        ],
      },
      {
        id: "final-signal",
        title: "The Final Signal",
        years: "Sep 15, 2017",
        cam: { from: [0.9, 0.6, 5.3], to: [-1.8, 1.4, 4.9], look: [0, -0.6, 0] },
        facts: [
          ["FINAL PLUNGE", "Sep 15, 2017 · 11:55 UTC"],
          ["LAST IMAGE", "Titan · Sep 14"],
          ["WHY CRASH IT", "protect Enceladus & Titan"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 38, label: "ATMOSPHERE ENTRY · 90 s" },
          { cue: 1, x: 62, y: 48, label: "ANTENNA · HELD TO EARTH" },
          { cue: 2, x: 58, y: 58, label: "SIGNAL ENDS · 2017" },
        ],
        astro: { from: [0.9, 0.9, 1.9], to: [-0.6, 1.1, 1.8], mode: "drift" },
        cues: [
          { text: "On September 15th, 2017, Cassini dove into Saturn itself, transmitting until the atmosphere tore it apart." },
          { text: "Why crash it on purpose? To keep our microbes out of the wet moons where life might be waiting." },
          { text: "A museum understands: sometimes the only way to protect a collection is to surrender the key." },
        ],
      },
    ],
  },

  // ── 20 · THE LAST PORTRAIT ─────────────────────────────────────────────────
  {
    id: "last-portrait",
    num: 20,
    scene: "pluto",
    title: "The Last Portrait",
    tagline: "Fourteen minutes that finished the family album",
    years: "2006–2015",
    place: "deep space",
    accent: "#d8c9b8",
    acts: [
      {
        id: "fastest-launch",
        title: "The Fastest Launch",
        years: "Jan 19, 2006",
        cam: { from: [4.4, 1.6, 8.3], to: [-2.4, 1.0, 7.1], look: [0, 0, 0] },
        facts: [
          ["LAUNCH SPEED", "16.3 km/s · fastest ever"],
          ["VOYAGE", "9.5 years · 5 billion km"],
          ["STOWAWAY", "Tombaugh's thumbprint"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "NEW HORIZONS · GRAND PIANO SIZE" },
          { cue: 1, x: 28, y: 44, label: "PLUTO · 4.5 LIGHT-HOURS" },
          { cue: 2, x: 60, y: 58, label: "DUST COUNTER · 2006" },
        ],
        astro: { from: [1.9, 1.3, 2.9], to: [-0.2, 1.0, 2.5], mode: "drift" },
        cues: [
          { text: "New Horizons left Earth faster than anything before it — and Pluto still took nine and a half years to reach." },
          { text: "Pluto was a planet when the probe launched, and a dwarf planet by the time it arrived. Awkward timing." },
          { text: "On board, a thumbprint of Clyde Tombaugh — the man who discovered this place — riding the dust counter." },
        ],
      },
      {
        id: "fourteen-minutes",
        title: "Fourteen Minutes of Data",
        years: "Jul 14, 2015",
        cam: { from: [-3.6, 0.8, 7.1], to: [2.2, 1.8, 6.3], look: [0, 0, 0] },
        facts: [
          ["CLOSEST APPROACH", "11:49 UTC · Jul 14, 2015"],
          ["FLYBY GAP", "12,500 km"],
          ["DOWNLINK", "15 months · all data"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "12,500 KM · SKIM PASS" },
          { cue: 1, x: 62, y: 30, label: "BLUE SKIES · FOUND" },
          { cue: 2, x: 58, y: 58, label: "SPUTNIK PLANITIA · N₂ ICE" },
        ],
        astro: { from: [-1.3, 1.0, 2.5], to: [1.1, 1.4, 2.1], mode: "drift" },
        cues: [
          { text: "The flyby window lasted fourteen minutes. The photographs took fifteen months to phone home." },
          { text: "Behind Pluto, the Sun backlit the atmosphere — and revealed blue skies and nitrogen glaciers." },
          { text: "Sputnik Planitia — the bright heart — is a sea of nitrogen ice that churns and renews itself." },
        ],
      },
      {
        id: "portrait-complete",
        title: "Portrait Complete",
        years: "2015 →",
        cam: { from: [0.7, 1.0, 5.1], to: [-1.8, 1.2, 4.7], look: [0, 0.2, 0] },
        facts: [
          ["LAST MAPPED WORLD", "of the classic nine"],
          ["NEXT TARGETS", "Kuiper Belt · Arrokoth 2019"],
          ["STATUS", "still exploring · still calling"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 38, label: "ALBUM COMPLETE" },
          { cue: 1, x: 62, y: 48, label: "KUIPER BELT · NEXT" },
          { cue: 2, x: 58, y: 58, label: "STILL CALLING HOME" },
        ],
        astro: { from: [0.9, 1.1, 1.9], to: [-0.5, 1.0, 1.7], mode: "drift" },
        cues: [
          { text: "This was the last portrait. After Pluto, every classical world of the nine-planet sky had been seen up close." },
          { text: "The telescope era gave us points of light. The probe era gave them back as places." },
          { text: "New Horizons keeps going, deeper into the Kuiper Belt — a good exhibit always outlives its opening night." },
        ],
      },
    ],
  },
];
