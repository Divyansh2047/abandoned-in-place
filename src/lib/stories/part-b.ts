// ── The Story Vault — shelves 11, 12, 13, 14, 15, 16, 18 ────────────────────
// Written by the night-shift curators. Old Triple-Feature narration lines are
// reused verbatim where mapped, so their audio is already synthesized and
// disk-cached — instant replays. New lines are EVA-1, in person.

import type { Story } from "@/lib/story-vault";

export const PART_B_STORIES: Story[] = [
  // ── 11 · NINETY DAYS ────────────────────────────────────────────────────────
  {
    id: "ninety-days",
    num: 11,
    scene: "rovers",
    title: "Ninety Days, Fourteen Years",
    tagline: "Two rovers that refused to close the exhibit",
    years: "1997–18",
    place: "mars",
    accent: "#c9a227",
    acts: [
      {
        id: "ninety-day-warranty",
        title: "The Marathon Twins",
        years: "1997–2004",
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
        astro: { from: [2.3, 1.05, 2.2], to: [0.1, 1.15, 1.9], mode: "hop" },
        cues: [
          { text: "1997: Pathfinder bounces onto Mars inside a cocoon of airbags, and out rolls Sojourner — a rover the size of a microwave oven.", g: "wave" },
          { text: "In 2004, two golf-cart laboratories land on opposite sides of the planet: Spirit and Opportunity, both built for ninety days." },
          { text: "Ninety days of warranty. I have coffee mugs older than that — and these two just kept driving." },
        ],
      },
      {
        id: "getting-dark",
        title: "My Battery Is Low",
        years: "2010–18",
        cam: { from: [0.7, 2.23, 8.72], to: [5.86, 1.47, 3.29], look: [0.6, 0.4, 0] },
        facts: [
          ["SPIRIT · LAST CONTACT", "Mar 22, 2010"],
          ["OPPORTUNITY · LAST CALL", "Jun 10, 2018"],
          ["TWINS COMBINED", "52.9 km driven"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "SPIRIT · DIES STANDING" },
          { cue: 1, x: 62, y: 30, label: "LAST MESSAGE · \"GETTING DARK\"" },
          { cue: 2, x: 58, y: 58, label: "45.16 KM · ONE ROVER" },
        ],
        astro: { from: [-0.7, 1.05, 2.4], to: [1.8, 1.35, 2.1], mode: "hop" },
        cues: [
          { text: "Spirit buries a wheel in sand and dies standing up, six years in. Opportunity drives forty-five kilometers and talks for fourteen years." },
          { text: "Its last message, roughly translated: my battery is low, and it's getting dark. A marathon, twice over." },
          { text: "We framed that last transmission in the booth. Silence, machine-style, still counts as an exhibit." },
        ],
      },
      {
        id: "the-long-yard",
        title: "The Long Yard",
        years: "2018 →",
        cam: { from: [-2.62, 1.67, 4.34], to: [1.96, 1.11, 3.6], look: [0.6, 0.4, 0] },
        facts: [
          ["OPPORTUNITY SITE", "Endeavour Crater · silent"],
          ["DUST STORM · 2018", "planet-wide · ended the run"],
          ["EXHIBIT STATUS", "abandoned in place"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 38, label: "ENDEAVOUR CRATER · REST" },
          { cue: 1, x: 62, y: 48, label: "DUST · FINAL FADE" },
          { cue: 2, x: 58, y: 58, label: "ABANDONED IN PLACE" },
        ],
        astro: { from: [1.5, 1.05, 1.6], to: [0.1, 1.05, 1.5], mode: "hop" },
        cues: [
          { text: "Both twins are parked out there now — exhibits on a planet with no visitors yet." },
          { text: "The dust took their solar panels; the cold took their clocks. Every show needs a closing night." },
          { text: "Stand here a moment. Fourteen years of tire tracks — the longest opening run this museum ever staged.", g: "nod" },
        ],
      },
    ],
  },

  // ── 12 · SEVEN MINUTES ──────────────────────────────────────────────────────
  {
    id: "seven-minutes",
    num: 12,
    scene: "skycrane",
    title: "Seven Minutes",
    tagline: "Twenty meters up, three cables, one clean drop",
    years: "2012",
    place: "mars",
    accent: "#cf8b4e",
    acts: [
      {
        id: "seven-minutes-down",
        title: "The Sky Crane",
        years: "Aug 2012",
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
        astro: { from: [1.7, 2.7, 2.2], to: [-0.5, 2.8, 1.9], mode: "drift" },
        cues: [
          { text: "August 2012. A one-ton laboratory the size of a car needs a new kind of landing, so NASA invents the sky crane." },
          { text: "A rocket hoverpack slows to a stop twenty meters up, then lowers Curiosity on three nylon cables — a bungee drop for a nuclear robot." },
          { text: "I hang exhibits from wires all day. Trust me: nobody has ever done it from twenty meters up." },
        ],
      },
      {
        id: "wheels-touch",
        title: "Wheels Touch",
        years: "Aug 6, 2012",
        cam: { from: [1.69, 2.86, 7.51], to: [5.18, 1.84, 2.85], look: [0, 1.2, 0] },
        facts: [
          ["TOUCHDOWN", "Aug 6, 2012 · Gale Crater"],
          ["SKYCRANE", "20 m/s to 0.75 m/s"],
          ["CRANE WRECK", "~650 m from the rover"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 42, label: "SKYCRANE · 20 m/s TO 0.75 m/s" },
          { cue: 1, x: 62, y: 30, label: "TOUCHDOWN · DUST RING" },
          { cue: 2, x: 58, y: 58, label: "TETHERS CUT · CRANE FLIES" },
        ],
        astro: { from: [-1.3, 2.7, 2.4], to: [1.2, 3.0, 2.1], mode: "drift" },
        cues: [
          { text: "Wheels touch. The tethers are cut, and the crane flies away to crash on purpose, a safe distance from its cargo.", g: "burst" },
          { text: "Curiosity switches on mid-descent, already taking pictures before its wheels finish settling. Seven minutes of terror, survived." },
          { text: "The crane's wreck is a registered exhibit too — cratered, crumpled, six hundred meters out. Deliberate damage, catalogued." },
        ],
      },
      {
        id: "no-second-takes",
        title: "No Second Takes",
        years: "2012 →",
        cam: { from: [-1.98, 2.34, 4.34], to: [1.49, 1.6, 3.35], look: [0, 1.2, 0] },
        facts: [
          ["CURIOSITY TODAY", "climbing Mt Sharp"],
          ["ODOMETER", "30+ km · and counting"],
          ["PLANNED MISSION", "23 months · 13+ years live"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 38, label: "CRANE WRECK · 650 M OUT" },
          { cue: 1, x: 62, y: 48, label: "GALE CRATER · MT SHARP" },
          { cue: 2, x: 58, y: 58, label: "STILL ROAMING" },
        ],
        astro: { from: [0.9, 2.7, 1.6], to: [-0.5, 2.7, 1.5], mode: "drift" },
        cues: [
          { text: "Seven minutes from atmosphere to wheels — no command possible, no rescue, one automated performance." },
          { text: "I call it the vault's tightest solo: every step rehearsed, executed by a machine with no audience.", g: "nod" },
          { text: "Curiosity still roams Gale Crater tonight, climbing a mountain one wheel-width at a time. Rare live exhibit." },
        ],
      },
    ],
  },

  // ── 13 · THE SAMPLE VAULT ───────────────────────────────────────────────────
  {
    id: "sample-vault",
    num: 13,
    scene: "percy",
    title: "The Sample Vault",
    tagline: "A helicopter dare and thirty sealed tubes",
    years: "2021–",
    place: "mars",
    accent: "#b08968",
    acts: [
      {
        id: "stowaway-dare",
        title: "Copter Over Rust",
        years: "Feb 2021",
        cam: { from: [-3.8, 2.2, 7.2], to: [2.8, 1.4, 5.8], look: [0.8, 0.5, 0] },
        facts: [
          ["PERSEVERANCE LANDING", "Feb 18, 2021 · Jezero"],
          ["PERCY SAMPLE TUBES", "30+ · sealed"],
          ["ROVER MASS", "1,025 kg"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "PERSEVERANCE · JEZERO CRATER" },
          { cue: 1, x: 28, y: 42, label: "INGENUITY · 1.8 KG" },
          { cue: 2, x: 58, y: 56, label: "DELTA · ANCIENT RIVER" },
        ],
        astro: { from: [2.5, 1.05, 2.2], to: [0.3, 1.15, 1.9], mode: "hop" },
        cues: [
          { text: "February 2021. Perseverance lands in Jezero — an ancient river delta — carrying the ambition of ten future missions in its sample tubes.", g: "wave" },
          { text: "In its belly rides Ingenuity, a helicopter with no mission at all, just a dare: five flights, ninety seconds each." },
          { text: "A museum respects a good dare. We built a whole wing once on one, though ours stayed grounded." },
        ],
      },
      {
        id: "seventy-two-flights",
        title: "A Dare Rewritten",
        years: "2021–24",
        cam: { from: [1.5, 2.25, 8.52], to: [5.9, 1.57, 3.41], look: [0.8, 0.5, 0] },
        facts: [
          ["INGENUITY FLIGHTS", "72 · 17 km flown"],
          ["FIRST FLIGHT", "Apr 19, 2021 · 39 s"],
          ["INGENUITY MASS", "1.8 kg · rotor 1.2 m"],
        ],
        callouts: [
          { cue: 0, x: 28, y: 42, label: "FIRST FLIGHT · 39 S" },
          { cue: 1, x: 62, y: 30, label: "72 FLIGHTS · 17 KM" },
          { cue: 2, x: 58, y: 58, label: "DARE · REWRITTEN" },
        ],
        astro: { from: [-0.5, 1.05, 2.4], to: [2.0, 1.35, 2.1], mode: "hop" },
        cues: [
          { text: "It flies seventy-two times in three years — the first powered, controlled flight on any world beyond Earth." },
          { text: "Made by something lighter than its own batteries, flying air one percent as thick as ours. A dare that rewrote the rules." },
          { text: "Its last flight broke a rotor and landed anyway. Even our accidents go in the catalogue with pride." },
        ],
      },
      {
        id: "branch-deposit",
        title: "The Branch Deposit",
        years: "2022 →",
        cam: { from: [-2.05, 1.7, 4.46], to: [2.04, 1.21, 3.6], look: [0.8, 0.5, 0] },
        facts: [
          ["BACKUP DEPOT", "10 tubes · Three Forks"],
          ["TUBES ABOARD", "30+ · titanium"],
          ["RETURN TARGET", "2030s · pending"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "THREE FORKS · 10 TUBES" },
          { cue: 1, x: 62, y: 30, label: "TITANIUM · SEALED" },
          { cue: 2, x: 58, y: 58, label: "PICKUP PENDING" },
        ],
        astro: { from: [1.7, 1.05, 1.6], to: [0.3, 1.05, 1.5], mode: "hop" },
        cues: [
          { text: "Percy spends its days drilling, sealing, and caching — a curator working the far wing of my collection." },
          { text: "Ten titanium tubes were laid down on the delta floor — the museum's first off-world branch deposit.", g: "nod" },
          { text: "Someday a ship will collect them, and the vault will hold a piece of another world's history." },
        ],
      },
    ],
  },

  // ── 14 · THE KEEPERS ────────────────────────────────────────────────────────
  {
    id: "the-keepers",
    num: 14,
    scene: "keepers",
    title: "The Long Loan",
    tagline: "Thirty tubes waiting for a ride home",
    years: "2026–",
    place: "mars",
    accent: "#d9a066",
    acts: [
      {
        id: "sealed-tubes",
        title: "The Keepers",
        years: "2026–",
        cam: { from: [-2.4, 2.6, 9.4], to: [2.8, 1.6, 7.6], look: [0.4, 0.8, 0] },
        facts: [
          ["SAMPLE TUBES", "30 · sealed in Jezero"],
          ["MAV LIFTOFF", "first from another planet"],
          ["JEZERO CACHE", "Three Forks · backup set"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 30, label: "MAV · ASCENT VEHICLE" },
          { cue: 1, x: 28, y: 44, label: "THIRTY VIALS · SEALED" },
          { cue: 2, x: 60, y: 58, label: "FIRST LIFTOFF · CARGO ABOARD" },
        ],
        astro: { from: [2.1, 1.05, 2.2], to: [-0.1, 1.15, 1.9], mode: "hop" },
        cues: [
          { text: "Perseverance seals its sample tubes — thirty vials of rock that may finally answer whether Mars was ever alive.", g: "wave" },
          { text: "A small rocket will launch them off the surface — the first liftoff from another planet with cargo aboard, tossed to an orbiter.", g: "burst" },
          { text: "Imagine the paperwork for that launch. I complain about loan forms; someone must file a planetary exit slip." },
        ],
      },
      {
        id: "the-falling-moon",
        title: "The Falling Moon",
        years: "2030s",
        cam: { from: [3.86, 2.63, 9.18], to: [6.91, 1.78, 4.6], look: [0.4, 0.8, 0] },
        facts: [
          ["PHOBOS ORBIT", "7.6 h · rises in the west"],
          ["PHOBOS SIZE", "27 × 22 × 18 km"],
          ["PHOBOS FATE", "a ring · ~50 million years"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 42, label: "PHOBOS · RISES IN THE WEST" },
          { cue: 1, x: 62, y: 30, label: "TWICE A DAY · RETROGRADE" },
          { cue: 2, x: 58, y: 58, label: "A RING · IN 50 MILLION YEARS" },
        ],
        astro: { from: [-0.9, 1.05, 2.4], to: [1.6, 1.35, 2.1], mode: "hop" },
        cues: [
          { text: "Overhead, Phobos circles so low and so fast it rises in the west, twice a day — and it is falling. A ring, in fifty million years." },
          { text: "Until the footprints come, the robots keep the place tidy. The museum of Mars is open, and everything in it stays." },
          { text: "Phobos is my favorite ruin-in-progress. Even moons end up on the deaccession list eventually." },
        ],
      },
      {
        id: "loan-pending",
        title: "Loan Pending",
        years: "2030s →",
        cam: { from: [-1.34, 2.07, 5.83], to: [1.89, 1.45, 4.71], look: [0.4, 0.8, 0] },
        facts: [
          ["ORBITER CATCH", "rendezvous in Mars orbit"],
          ["SAMPLES TO EARTH", "2030s · pending"],
          ["KEEPERS ON DUTY", "rovers · landers · orbiters"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "ORBITER RENDEZVOUS · CATCH" },
          { cue: 1, x: 62, y: 30, label: "SEALED HAND-OFF · ORBIT" },
          { cue: 2, x: 58, y: 58, label: "THE MUSEUM OF MARS · OPEN" },
        ],
        astro: { from: [1.3, 1.05, 1.6], to: [-0.1, 1.05, 1.5], mode: "hop" },
        cues: [
          { text: "Lander, ascent rocket, orbital catch — the most complicated museum loan ever arranged." },
          { text: "If the vials ever reach our shelves, they will be the first exhibits shipped home from Mars." },
          { text: "Until then the keepers stand watch: rovers, landers, orbiters — staff who never once asked for a day off." },
        ],
      },
    ],
  },

  // ── 15 · TRUCK & EYE ────────────────────────────────────────────────────────
  {
    id: "truck-and-eye",
    num: 15,
    scene: "shuttle",
    title: "Thirty Years of Hauling Light",
    tagline: "A pickup truck with a runway, a mirror with a flaw",
    years: "1981–2011",
    place: "deep space",
    accent: "#c05a2e",
    acts: [
      {
        id: "pickup-truck",
        title: "The Truck & The Eye",
        years: "1981–90",
        cam: { from: [1.2, 2.6, 11.2], to: [-2.6, 1.2, 8.6], look: [0, 1.6, 0] },
        facts: [
          ["SHUTTLE FLIGHTS", "135 · 1981–2011"],
          ["HUBBLE MIRROR ERROR", "2.2 µm · 1/50 hair"],
          ["FIRST FLIGHT", "Apr 12, 1981 · Columbia"],
        ],
        callouts: [
          { cue: 0, x: 62, y: 30, label: "EXTERNAL TANK · SRBs" },
          { cue: 1, x: 30, y: 38, label: "HUBBLE · 2.4 M MIRROR" },
          { cue: 2, x: 62, y: 52, label: "HAIR-WIDTH ERROR · 1990" },
        ],
        astro: { from: [1.7, 2.5, 2.2], to: [-0.5, 2.6, 1.9], mode: "drift" },
        cues: [
          { text: "The Space Shuttle: part rocket, part glider, part pickup truck. Thirty years, one hundred thirty-five flights, and it lands on a runway.", g: "wave" },
          { text: "In 1990 it lifts Hubble into orbit — carrying a mirror ground wrong by a hair's width. The universe arrives slightly blurred." },
          { text: "My lenses arrived worse than that. Still, an optic this expensive deserves a second opinion — and got five." },
        ],
      },
      {
        id: "glasses-for-a-satellite",
        title: "Glasses for a Satellite",
        years: "1993–2009",
        cam: { from: [7.73, 2.75, 8.19], to: [3.13, 1.56, 8.42], look: [0, 1.6, 0] },
        facts: [
          ["SERVICING MISSIONS", "5 · SM1–SM4"],
          ["SM1 · DEC 1993", "corrective optics installed"],
          ["SM4 · 2009", "final overhaul"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 40, label: "SM1 · 1993 · FOCUS FIXED" },
          { cue: 1, x: 62, y: 30, label: "5 SERVICING MISSIONS" },
          { cue: 2, x: 58, y: 58, label: "DEEP FIELD · 10,000 GALAXIES" },
        ],
        astro: { from: [-1.3, 2.5, 2.4], to: [1.2, 2.8, 2.1], mode: "drift" },
        cues: [
          { text: "So astronauts climb up and fix it — five servicing missions, like changing the glasses on a satellite." },
          { text: "The result is the deep field: ten thousand galaxies in a patch of sky that looked like nothing at all." },
          { text: "Nothing at all, it turns out, is the vault's richest aisle. I could stock a wing with it." },
        ],
      },
      {
        id: "the-night-shift",
        title: "The Night Shift",
        years: "2011 →",
        cam: { from: [0.74, 2.37, 6.94], to: [-1.61, 1.5, 5.33], look: [0, 1.6, 0] },
        facts: [
          ["FLEET RETIRED", "2011 · 30 years"],
          ["DISCOVERY", "Smithsonian · since 2012"],
          ["HUBBLE TODAY", "still observing · 35+ yrs"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 38, label: "RETIREMENT · 2011" },
          { cue: 1, x: 62, y: 48, label: "ORBITERS · UNDER GLASS" },
          { cue: 2, x: 58, y: 58, label: "HUBBLE · NIGHT SHIFT" },
        ],
        astro: { from: [0.9, 2.5, 1.6], to: [-0.5, 2.5, 1.5], mode: "drift" },
        cues: [
          { text: "The last truck rolled home in 2011. Its hangar is a museum now — our kind of afterlife." },
          { text: "Hubble still opens its eye every night — three decades on the job, gathering light we haven't imagined yet.", g: "nod" },
          { text: "Truck and eye, retired and reborn: one parked under glass, one forever on the night shift." },
        ],
      },
    ],
  },

  // ── 16 · HOUSE IN ORBIT ─────────────────────────────────────────────────────
  {
    id: "house-in-orbit",
    num: 16,
    scene: "iss",
    title: "The Address in Orbit",
    tagline: "Fifteen nations, one kitchen, sixteen sunrises a day",
    years: "1998–",
    place: "deep space",
    accent: "#dba94e",
    acts: [
      {
        id: "one-address",
        title: "The House in Orbit",
        years: "1998–2000",
        cam: { from: [-0.8, 2.2, 10.4], to: [3.4, 1, 8.4], look: [0, 0, 0] },
        facts: [
          ["CREWED SINCE", "Nov 2, 2000"],
          ["ORBITS PER DAY", "~15.5 · 90 min each"],
          ["MASS", "~420 tonnes"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "INTEGRATED TRUSS · 109 M" },
          { cue: 1, x: 28, y: 44, label: "CREWED · SINCE NOV 2000" },
          { cue: 2, x: 58, y: 58, label: "15 NATIONS · 1 HOUSE" },
        ],
        astro: { from: [1.7, 0.9, 2.2], to: [-0.5, 1.0, 1.9], mode: "drift" },
        cues: [
          { text: "The International Space Station: fifteen nations, forty-one assembly flights, and a truss longer than a football field.", g: "wave" },
          { text: "Humans have lived aboard without interruption since November 2000 — a quarter century of permanent presence off Earth." },
          { text: "No house has held a tenant that long without repainting. In orbit, even the paint is a science experiment." },
        ],
      },
      {
        id: "sixteen-sunrises",
        title: "Sixteen Sunrises a Day",
        years: "2000 →",
        cam: { from: [5.66, 2.17, 8.76], to: [7.79, 1.15, 4.63], look: [0, 0, 0] },
        facts: [
          ["TRUSS SPAN", "109 m end to end"],
          ["SOLAR WINGS", "8 · 31 kW"],
          ["DEORBIT PLAN", "~2030 · Point Nemo"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 42, label: "16 SUNRISES · EVERY DAY" },
          { cue: 1, x: 62, y: 30, label: "8 SOLAR WINGS · 31 kW" },
          { cue: 2, x: 58, y: 58, label: "POINT NEMO · FINAL BERTH" },
        ],
        astro: { from: [-1.3, 0.9, 2.4], to: [1.2, 1.2, 2.1], mode: "drift" },
        cues: [
          { text: "Sixteen sunrises a day, three thousand experiments, eight solar wings chasing the terminator line around the planet." },
          { text: "One address: low Earth orbit. When it finally deorbits, it will come down on purpose — the biggest controlled demolition in history." },
          { text: "Every collection needs a deaccession plan. This one ends over Point Nemo, the ocean's loneliest exhibit hall." },
        ],
      },
      {
        id: "house-rules",
        title: "House Rules",
        years: "2026 · still crewed",
        cam: { from: [-0.5, 1.51, 6.45], to: [2.11, 0.77, 5.21], look: [0, 0, 0] },
        facts: [
          ["ASSEMBLY FLIGHTS", "41 · 1998–2011"],
          ["SPEED", "7.66 km/s · never lands"],
          ["VISITORS", "270+ people · 20+ nations"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 38, label: "SOYUZ + CREW DRAGON" },
          { cue: 1, x: 62, y: 48, label: "7.66 KM/S · NEVER LANDS" },
          { cue: 2, x: 58, y: 58, label: "EXHIBITS OUTLIVE TENANTS" },
        ],
        astro: { from: [0.9, 0.9, 1.6], to: [-0.5, 0.9, 1.5], mode: "drift" },
        cues: [
          { text: "I keep a key to every gallery, but this one opens with a rocket and a handshake.", g: "nod" },
          { text: "Nations sharing one kitchen for decades now. Try that in any museum staff room and report back." },
          { text: "When the lights go out up there, the address stays. Exhibits outlive their tenants — house rules." },
        ],
      },
    ],
  },

  // ── 18 · NEXT EYES ──────────────────────────────────────────────────────────
  {
    id: "next-eyes",
    num: 18,
    scene: "jwst",
    title: "The Coldest Eye",
    tagline: "A gold mirror parked in the dark, no appointment needed",
    years: "2021–",
    place: "deep space",
    accent: "#e6cf9f",
    acts: [
      {
        id: "opening-night-unfolds",
        title: "The Next Eyes",
        years: "Dec 2021",
        cam: { from: [-0.6, 1.8, 9.6], to: [2.8, 1.2, 7.4], look: [0.2, 0.4, 0] },
        facts: [
          ["MIRROR", "6.5 m · 18 gold segments"],
          ["ORBIT", "Sun–Earth L2 · 1.5M km"],
          ["LAUNCHED", "Dec 25, 2021 · Ariane 5"],
        ],
        callouts: [
          { cue: 0, x: 58, y: 28, label: "18 HEXAGONS · GOLD PLATED" },
          { cue: 1, x: 28, y: 46, label: "SUNSHIELD · 5 LAYERS" },
          { cue: 2, x: 58, y: 58, label: "UNFOLDED · FLAWLESS" },
        ],
        astro: { from: [1.9, 0.9, 2.2], to: [-0.3, 1.0, 1.9], mode: "drift" },
        cues: [
          { text: "Christmas 2021. Webb unfolds a tennis-court-sized sunshield and a mirror of eighteen golden hexagons — three hundred failure points.", g: "wave" },
          { text: "It parks at L2, a million miles from Earth, tilted so its back faces the Sun forever. There is no repair mission. There is no second chance." },
          { text: "An origami exhibit that must unfold perfectly on opening night, four times farther than the Moon. It did." },
        ],
      },
      {
        id: "no-repair-mission",
        title: "No Repair Mission",
        years: "Jan 2022 · L2",
        cam: { from: [5.37, 1.89, 8.13], to: [6.75, 1.38, 4.32], look: [0.2, 0.4, 0] },
        facts: [
          ["FIRST LIGHT", "13.1 billion years"],
          ["SUNSHIELD", "5 layers · tennis-court sized"],
          ["REPAIR MISSIONS", "none · by design"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 44, label: "L2 · BACK TO THE SUN" },
          { cue: 1, x: 62, y: 30, label: "1.5M KM · NO REPAIR" },
          { cue: 2, x: 58, y: 58, label: "INFANT LIGHT · ON TIME" },
        ],
        astro: { from: [-1.1, 0.9, 2.4], to: [1.4, 1.2, 2.1], mode: "drift" },
        cues: [
          { text: "Its first deep fields catch galaxies as they were thirteen billion years ago — infant light, arriving on time.", g: "nod" },
          { text: "The oldest light there is. The museum keeps acquiring new wings — and every wing, sooner or later, is abandoned in place." },
          { text: "I filed Webb under 'permanent loan to the dark.' The paperwork took a month; the view lasts forever." },
        ],
      },
      {
        id: "the-forever-wing",
        title: "The Forever Wing",
        years: "2022 →",
        cam: { from: [-0.3, 1.42, 5.95], to: [1.81, 1.05, 4.59], look: [0.2, 0.4, 0] },
        facts: [
          ["COST", "~$10 billion · 25 years"],
          ["FUEL MARGIN", "20+ years of station-keeping"],
          ["STATUS", "observing · the forever wing"],
        ],
        callouts: [
          { cue: 0, x: 30, y: 38, label: "DEEPEST FIELDS · NEW WINGS" },
          { cue: 1, x: 62, y: 48, label: "GOLD MIRROR · COLD EYE" },
          { cue: 2, x: 58, y: 58, label: "EVERY WING GOES QUIET" },
        ],
        astro: { from: [1.1, 0.9, 1.6], to: [-0.3, 0.9, 1.5], mode: "drift" },
        cues: [
          { text: "No astronaut will ever visit this one. Its display case is the cold, and the case is sealed." },
          { text: "Gold-plated, sun-shaded, aimed at the first dawn of the universe. Our most distant viewing room." },
          { text: "Every mirror we have ever launched eventually goes quiet. Tonight, this one is still listening. Enjoy it." },
        ],
      },
    ],
  },
];
