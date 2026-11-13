// ── EVA-1's curriculum ───────────────────────────────────────────────────────
// ORIGINAL teaching content for the astronaut docent. Everything here is
// deliberately NOT printed on the exhibit cards — these are the insider
// stories, cross-references and numbers EVA-1 adds when he teaches.

export type VisualKey =
  | "rocketStack"
  | "fuelCost"
  | "abandonChecklist"
  | "debrisClock"
  | "speedDemo"
  | "kessler"
  | "graveyardOrbit"
  | "pointNemo"
  | "museumHall"
  | "dragSail"
  | "clawCapture"
  | "designDemise"
  | "pitting"
  | "goldFoil"
  | "plaqueViz";

export type Slide = {
  title: string;
  narration: string; // spoken by TTS
  caption: string; // small caption under the visual
  visual: VisualKey;
};

export type Lesson = {
  id: string;
  title: string;
  tagline: string;
  minutes: string;
  slides: Slide[];
};

export const LESSONS: Lesson[] = [
  {
    id: "why-we-leave",
    title: "Why We Leave Things Up There",
    tagline: "The economics of letting go",
    minutes: "3 min",
    slides: [
      {
        title: "The cruelest equation",
        narration:
          "Here is the cruelest equation in spaceflight. Most of a rocket is just fuel containers, thrown away on the way up. The Saturn V weighed nearly three thousand tons at liftoff, and only a small capsule came home. Every kilogram you try to bring back costs more fuel, so engineers leave things behind.",
        caption: "Saturn V: ~2,970 tons launched · only the cone came home",
        visual: "rocketStack",
      },
      {
        title: "The return fare",
        narration:
          "Bringing junk home is the most expensive errand imaginable. A kilogram delivered to orbit costs a fortune, and hauling it back down costs about the same again. In 1969 no accountant could justify flying a used lander home from the Moon.",
        caption: "Every kilogram home costs as much as a kilogram up",
        visual: "fuelCost",
      },
      {
        title: "Abandonment by design",
        narration:
          "So abandonment became a design decision. Stages, gloves, cameras, golf balls: all logged, all left. What you are touring is not neglect. It is the receipt of seventy years of trade-offs, signed at twenty-eight thousand kilometers per hour.",
        caption: "Logged, then left — the receipt of spaceflight",
        visual: "abandonChecklist",
      },
    ],
  },
  {
    id: "junkyard",
    title: "The Junkyard Above",
    tagline: "Debris, speed and chain reactions",
    minutes: "3 min",
    slides: [
      {
        title: "A landfill with a view",
        narration:
          "Space agencies now track around thirty-six thousand objects bigger than a fist. Add the fragments too small to see, over a hundred million of them, and orbit has become a landfill with the best view in the solar system. I live here, so trust me: the neighborhood is getting crowded.",
        caption: "≈36,500 tracked objects · 100,000,000+ fragments",
        visual: "debrisClock",
      },
      {
        title: "The speed problem",
        narration:
          "The real menace is speed. Everything up here moves at twenty-eight thousand kilometers per hour, ten times faster than a rifle bullet. At that speed a paint fleck hits like a hand grenade, and a dead screw can crack a window.",
        caption: "28,000 km/h — 10× faster than a bullet",
        visual: "speedDemo",
      },
      {
        title: "The chain reaction",
        narration:
          "And it can cascade. When two pieces collide, they make hundreds of new pieces, which cause more collisions. That runaway chain reaction is called Kessler syndrome. One bad collision could fence off whole orbits for generations, which is why cleanup matters so much.",
        caption: "Kessler syndrome: debris begets debris",
        visual: "kessler",
      },
    ],
  },
  {
    id: "graveyards",
    title: "Graveyards of the Sky",
    tagline: "Where retired hardware goes to rest",
    minutes: "3 min",
    slides: [
      {
        title: "The parking lot for the dead",
        narration:
          "When geostationary satellites retire, controllers nudge them about three hundred kilometers upward into the graveyard orbit. A parking lot for the dead, deliberately kept away from the living traffic lanes below.",
        caption: "Graveyard orbit: ~300 km above the GEO ring",
        visual: "graveyardOrbit",
      },
      {
        title: "The cemetery under water",
        narration:
          "The biggest graveyard is underwater. Point Nemo, in the South Pacific, is farther from land than anywhere on Earth, so we aim dying space stations there. Over two hundred and sixty spacecraft rest on that seafloor, including the Mir station.",
        caption: "Point Nemo: 260+ spacecraft buried at sea",
        visual: "pointNemo",
      },
      {
        title: "The retirement home",
        narration:
          "And some come home. Discovery flew thirty-nine missions and now rests in a museum hall, the only part of its fleet that got a retirement instead of a grave. Museums are where abandoned equipment becomes heritage.",
        caption: "Discovery: 39 flights, now a museum elder",
        visual: "museumHall",
      },
    ],
  },
  {
    id: "cleanup",
    title: "The Cleanup Crews",
    tagline: "Sails, janitors and self-destruct plans",
    minutes: "3 min",
    slides: [
      {
        title: "The gentle fix",
        narration:
          "The gentle fix is the drag sail. Deploy a thin square of foil from a dying satellite, and the whisper of the upper atmosphere drags it to a fiery but safe re-entry within years instead of decades. Drag turns from enemy into tool.",
        caption: "Drag sails: turning drag from enemy to tool",
        visual: "dragSail",
      },
      {
        title: "Orbital janitors",
        narration:
          "The hands-on fix is the orbital janitor. Japan demonstrated magnetic capture in orbit in 2021, and Europe is building ClearSpace One, a craft with four robotic arms made to hug a real derelict down to its doom. Nets, harpoons, arms: all being tested.",
        caption: "ELSA-d 2021 · ClearSpace-1: the first cleanup contracts",
        visual: "clawCapture",
      },
      {
        title: "Design for demise",
        narration:
          "And the smart fix: design for demise. New satellites are built so they burn up completely on re-entry, leaving no surviving parts to endanger anyone. The best cleanup is the one you never need.",
        caption: "Design for demise: satellites that self-destruct safely",
        visual: "designDemise",
      },
    ],
  },
  {
    id: "read-artifact",
    title: "How to Read a Spacecraft",
    tagline: "Become a space archaeologist",
    minutes: "3 min",
    slides: [
      {
        title: "Scars are timestamps",
        narration:
          "Archaeology in orbit starts with scars. Micrometeorite pits record how long something flew and what it endured. The LDEF satellite spent almost six years as a deliberate target and came home with a whole library of dents for scientists to read.",
        caption: "Every pit is a timestamp",
        visual: "pitting",
      },
      {
        title: "Materials are motives",
        narration:
          "Materials tell motives. The gold foil wrapping the lunar landers was not luxury. Gold is the best radiation shield that folds like paper. When you see gold on a spacecraft, someone was fighting the Sun.",
        caption: "Gold foil: armor against the Sun",
        visual: "goldFoil",
      },
      {
        title: "Symbols are hopes",
        narration:
          "And symbols tell hopes. The Pioneer plaque and the Golden Record are messages to whoever finds this stuff next. Take the quiz in the exam room afterward, and earn your certificate. Every curator here started exactly there.",
        caption: "Messages in a bottle, cosmic size",
        visual: "plaqueViz",
      },
    ],
  },
];

// ── Per-artifact curator commentary (behind-the-scenes, adds beyond the card) ─
export type CuratorStep = { label: string; text: string };

export const CURATOR_NOTES: Record<string, CuratorStep[]> = {
  "vanguard-1": [
    { label: "STILL FINDABLE", text: "If you want to wave at it: Vanguard One is catalog entry number five, radio designation 1958 Alpha Two. It completes a lap every hundred and thirty-two minutes, exactly as it has since Eisenhower was president." },
    { label: "THE NICKNAME", text: "Soviet Premier Khrushchev mocked it as the grapefruit satellite. Small joke, long afterlife: that grapefruit has now outlived the entire country that named it." },
    { label: "CROSS-REFERENCE", text: "Of the first four satellites ever launched, Sputnik One, Sputnik Two, Explorer One and this one, only Vanguard is still up there. The other three burned home decades ago. Survivorship is its own exhibit." },
  ],
  "ed-whites-glove": [
    { label: "IT WAS A SPACECRAFT", text: "For two weeks that glove was officially logged as an orbiting object, tracking teams and all. The smallest crewed-adjacent spacecraft in history: a one-person satellite with no person and no mission." },
    { label: "THE LAST FLIGHT", text: "Its final act was the first uncontrolled re-entry of human hardware. It burned over the Pacific in mid June 1965, and with it went the innocence of spacewalking: every EVA sheds something." },
    { label: "CROSS-REFERENCE", text: "Forty-three years later an entire tool bag floated away from the space station, and you will find it in this same catalog. Tether protocols exist because the glove started the problem." },
  ],
  "launch-complex-34": [
    { label: "THE STENCIL", text: "Abandoned in Place is a real phrase, painted in official NASA stencils on deactivated pads across the Cape. This website took its name from that paint, and its most solemn canvas stands right here on Pad Thirty-Four." },
    { label: "THE MEMORIAL", text: "A granite memorial carries the names Grissom, White and Chaffee, and the line they never got to speak: for those ideals for which they lived. The pad never launched another crewed mission." },
    { label: "STILL THERE", text: "You can actually visit. The pedestal stands in restored scrub land, rusting gently, with scrub jays nesting nearby. The ruin outlasted the Space Race that built it." },
  ],
  "eagle-descent-stage": [
    { label: "TWENTY-FIVE SECONDS", text: "When Eagle settled into the Sea of Tranquility, the tanks held about twenty-five seconds of hover fuel. Armstrong had manually flown it past a boulder field the size of football stadiums. Then the lower half became a porch, forever." },
    { label: "THE ABANDONED PART THAT STILL WORKS", text: "Here is the twist: not everything left behind is dead. The laser reflector beside the descent stage is still used by observatories tonight. We bounce lasers off it to measure the Moon drifting away about four centimeters a year." },
    { label: "SHADOW DETECTIVE", text: "Orbital cameras photograph the site from fifty kilometers up, and the length of Eagle's shadow tells archaeologists the exact time of day of every picture. A two thousand year old hardware story, still being written." },
  ],
  "tranquility-landfill": [
    { label: "LIGHTENING THE LOAD", text: "Before liftoff the crew tossed out the television camera, cabin armrests, empty food bags and more. Weight is money on the Moon, and the Moon does not charge for littering. The Hasselblad camera bodies stayed too; only the film came home." },
    { label: "PROTECTED LITTER", text: "That junk is now considered heritage. NASA advises future visitors to keep seventy-five meters away from Tranquility Base artifacts, the only landfill on any world with a preservation perimeter." },
    { label: "CROSS-REFERENCE", text: "Every Apollo crew after them did the same, and the museum tracks six landing sites' worth. Human history's most valuable garbage dump is on another world, and it is curated." },
  ],
  "lunar-seismometer-impacts": [
    { label: "THE MOON RINGS", text: "When Apollo Twelve's ascent stage was deliberately crashed forty miles away, the seismometer recorded the Moon ringing like a bell for almost an hour. A dry, rigid world holds a note; Earth's soggy crust just thuds." },
    { label: "PLANNED CRASHES", text: "The spent third stages were aimed at the Moon on purpose, timed impacts as calibration energy sources. Some of the most scientifically valuable lunar equipment was abandoned at terminal velocity." },
    { label: "UNTIL 1977", text: "The network listened until budget, not hardware, ended it. The instruments were never confirmed broken, just switched off. Somewhere up there, machines that still work are waiting for the switch to be flipped." },
  ],
  "shepards-golf-balls": [
    { label: "THE SIX-IRON", text: "Shepard smuggled up a six-iron head and taped it to a contingency sample tool, the official excuse being a geology implement. He topped the first ball. Mission control giggled on an open loop." },
    { label: "MILES AND MILES", text: "The second swing, he announced, went miles and miles. In truth, maybe two hundred meters, in one-sixth gravity, wearing a suit that barely bent. Still, the longest drive in golf history stands contested only by himself." },
    { label: "STILL IN THE BUNKER", text: "The balls likely sit within a stone's throw of where they landed, down in a small crater bunker. Golf's most remote water hazard is a vacuum." },
  ],
  "lunar-roving-vehicles": [
    { label: "PARKED WITH A JOB", text: "The last rover was not just abandoned, it was parked. Commander Cernan aimed its television camera at the lunar module so it could film the launch home. That abandoned car shot the most important launch footage of 1972." },
    { label: "FIELD REPAIRS", text: "Apollo Seventeen broke a fender on day one and fixed it with four lunar maps and grey tape. The repaired fender is still there, held on by the most remote duct tape repair in history." },
    { label: "THREE LEFT", text: "One rover each at Hadley, Descartes and Taurus-Littrow. Dust has cemented their tracks into the regolith, and the tire prints will outlast every road we have ever built on Earth." },
  ],
  "ALSEP-stations": [
    { label: "NUCLEAR POWERED", text: "Each station ran on a plutonium powered radioisotope generator, heat from decaying atoms turned straight into electricity. They measured moonquakes, tides, atmosphere and dust for nearly a decade." },
    { label: "SWITCHED OFF, NOT WORN OUT", text: "In 1977 the stations were commanded off for budget reasons, not failures. Five scientific outposts, alive and silenced in one afternoon. The most expensive sleep mode ever purchased." },
    { label: "CROSS-REFERENCE", text: "The seismometers in this wing rang when stages were crashed on purpose. Go see that exhibit after this one: the crash and the listener were partners." },
  ],
  "snoopy-apollo-10": [
    { label: "THE LOST STAGE", text: "After ferrying the crew home, the ascent stage called Snoopy was sent into orbit around the Sun and vanished for fifty years. A 2019 search project finally picked out one candidate dot among ten thousand asteroids." },
    { label: "CHARLIE BROWN CAME HOME", text: "The crew named the command module Charlie Brown, and it survived: today it sits in the Science Museum in London, while its other half drifts somewhere past Mars. One spacecraft, two fates, fifty million kilometers apart." },
    { label: "LOW FLYBY", text: "Snoopy dipped to fifteen kilometers above the lunar surface, scouting the landing site for Apollo Eleven, close enough to see ripples in the regolith, then pulled away. The rehearsal nobody was allowed to finish." },
  ],
  "skylab": [
    { label: "THE FOUR HUNDRED DOLLAR TICKET", text: "When Skylab fell on Australia, the shire of Esperance fined NASA four hundred dollars for littering. NASA never paid. In 2009 a California radio DJ finally collected the fine from listeners and delivered it in person." },
    { label: "ABANDONED ON PURPOSE, ALMOST", text: "The last crew left in 1974 expecting the Space Shuttle to boost it higher. The Shuttle flew years late, solar storms pushed Skylab down early, and the most advanced station of its age became a very precise meteor." },
    { label: "THE DEBRIS TRAIL", text: "Fragments rained from the Indian Ocean across Western Australia. A pub in Balladonia mailed NASA a joke rubbish ticket. The sky had officially started returning our mail." },
  ],
  ldef: [
    { label: "THE OVERDUE LIBRARY BOOK", text: "LDEF was a bus-sized rack of experiments left in orbit for one year. The Challenger accident grounded the retrieval shuttles, and the library book sat checked out for five years and nine months instead." },
    { label: "FIFTY-SEVEN TENANTS", text: "It carried fifty-seven experiments: spores, seeds, coatings, detectors. Some microbes survived years of vacuum and radiation, a result that quietly reshaped how we think about life traveling between worlds." },
    { label: "THE FORENSICS BONUS", text: "Those extra years turned LDEF into a time capsule of micrometeorite strikes. Its dents still set the standards for the shielding that protects the space station today." },
  ],
  "compton-deorbit": [
    { label: "TOO BIG TO FALL", text: "Compton was a seventeen ton gamma ray observatory. When gyroscopes began failing in 2000, letting it fall uncontrolled risked debris casualties, so NASA flew it into a controlled dive over the Pacific instead. A four ton charred fuel tank was aimed safely into the sea." },
    { label: "THE SAVE CAMPAIGN", text: "Astronomers petitioned the White House to save it. Teams even sketched rescue missions. The petition failed, and the greatest gamma ray eye of its generation came home as a planned fireball." },
    { label: "CROSS-REFERENCE", text: "It discovered hundreds of gamma ray bursts, some from the edge of the universe. Its successors still watch that sky. Go downstairs to Orbit Theater and find it listed among the fallen." },
  ],
  "columbia-reconstruction": [
    { label: "EIGHTY-FOUR THOUSAND PIECES", text: "Recovery teams collected about eighty-four thousand pieces across Texas and Louisiana, and laid them out on a hangar floor in a giant grid. Every piece got a barcode. It is the largest aircraft accident reconstruction ever attempted." },
    { label: "THE SIXTEENTH FLOOR", text: "The rebuilt fuselage now lives on the sixteenth floor of the Vehicle Assembly Building, available to engineers studying hypersonic damage. A wreck kept as a working laboratory, not a memorial statue." },
    { label: "STILL POLICED", text: "Every fragment remains United States government property. There was an amnesty window for pieces taken as souvenirs, and the rest were hunted. Ownership of tragedy is a strange legal orbit." },
  ],
  "lost-tool-bag": [
    { label: "VISIBLE FROM EARTH", text: "That bag reached about magnitude nine, bright enough for amateur astronomers on Earth to track it with backyard telescopes. It had its own catalog entry: a purse, formally registered as space debris." },
    { label: "WHAT WAS INSIDE", text: "It held a grease gun and a scraper needed to repair a torn solar array. One astronaut was cleaning her camera tether when the bag drifted off mid-spacewalk. Ten billion dollar station, undone by a dropped purse." },
    { label: "CROSS-REFERENCE", text: "It burned up over the Atlantic nine months later. Compare it with Ed White's glove from 1965 in this same wing: forty-three years apart, same human habit." },
  ],
  "iss-jettisons": [
    { label: "TRASH DAY IS BURN DAY", text: "The station's garbage truck is a cargo ship. Progress and Cygnus freighters are packed with trash, undocked, and deliberately burned over the Pacific. The most routine abandonment in history happens every few months." },
    { label: "THE BIG TOSS", text: "Oversized items go out the airlock by hand: old ammonia tanks, dead pump modules, spent cameras. Each is aimed at a decay corridor far from anything inhabited. Curbside collection, four hundred kilometers up." },
    { label: "WHY IT FALLS", text: "At the station's altitude, drag is patient but inevitable: anything jettisoned comes down within months to a few years. The orbit itself is the garbage disposal." },
  ],
  "shuttle-orbiters": [
    { label: "SIX BUILT, TWO LOST", text: "Six orbiters were built. Challenger and Columbia never came home. Enterprise, which never flew to space at all, did the drop tests that made the others possible, and now lives in New York." },
    { label: "THIRTY-NINE FLIGHTS", text: "Discovery flew thirty-nine missions, more than any other spacecraft in history: it launched Hubble, and it flew both of the grief-marked return-to-flight missions. Retirement in a museum was earned, twice over." },
    { label: "NO TWO TILES ALIKE", text: "Each orbiter wore over twenty-four thousand thermal tiles, every one shaped for its exact spot, every one serial-numbered. Maintenance crews described the fleet as a patchwork quilt with delusions of flight." },
  ],
  "external-tank-et94": [
    { label: "THE TANK THAT NEVER FLEW", text: "ET Ninety-Four was the last lightweight tank, fully built, tested, and never launched. It is the twin of the tank that flew with Columbia on her final mission, which makes it a surrogate survivor." },
    { label: "THE CANAL VOYAGE", text: "In 2016 it sailed from New Orleans to California by barge, through the Panama Canal, taller than the ship around it. Whales surfaced alongside; mariners radioed jokes about the world's largest thermos." },
    { label: "STACKED FOREVER", text: "Today it stands bolted upright with the Endeavour orbiter between two boosters, arranged for display as if ready for launch. The most patient piece of ground support equipment ever cast." },
  ],
  "golden-record": [
    { label: "WHAT IS ON IT", text: "One hundred fifteen images encoded as sounds, ninety minutes of music from Bach to Chuck Berry, greetings in fifty-five languages, whale song, and the recorded brainwaves of a woman in love. Committee design at its strangest." },
    { label: "THE PLAYBOOK", text: "The cover is engraved with a diagram showing how to build the player, written in the language of pulsars and hydrogen. If anyone finds it, we assumed they can read stars better than English." },
    { label: "OUTLASTING EARTH", text: "Voyager One passes a star about every forty thousand years. The record should outlast the pyramids, the oceans, possibly the planet. Our landfill has a guestbook, and it is interstellar." },
  ],
  "pioneer-plaques": [
    { label: "THREE WEEKS OF DESIGN", text: "Carl Sagan, Frank Drake and Linda Salzman designed the plaque in about three weeks, on top of day jobs. The line drawing of the man and woman drew more protest mail than any spacecraft image before or since." },
    { label: "A MAP MADE OF STARS", text: "The radial pattern is a map: fourteen pulsars, each labeled with its unique spin period, plus the hydrogen atom as a measuring stick. Even in a million years, the fading spin rates timestamp when we mailed it." },
    { label: "THE FIRST AND LAST", text: "It is the first and the last time NASA etched humans onto a spacecraft. Every messenger after it carried sounds instead. Somewhere between plaque and record, we stopped showing ourselves and started singing." },
  ],
};

// ── Section wing briefs (corner tour, kept original & brief) ─────────────────
// Every wing: line 1 = arrival brief, then follow-ups. The LAST line of each
// bank always hands the visitor off to the next wing — EVA-1 guides the whole
// tour, not just the room he is standing in.
export const SECTION_BRIEF: Record<string, string[]> = {
  top: [
    "Greetings, groundling. EVA-1 here, Extravehicular Archivist — left in orbit in 1971, promoted to docent. You are standing in the Entrance Hall, and the whole window behind me is a live Martian colony: habitat domes glowing at dusk, a rocket garden of retired fleet, a six-wheel surveyor grinding down the highway, a hauler on the supply loop, a drone on patrol, and five small locals pretending they are not following the rovers. Exhibit Zero starts just below. Click me for lessons, drag me anywhere.",
    "A quick map before we drift on: five wings of hardware, one live archive, and an exam with your name on it. NASA kept leaving things behind out there — the colony beyond the glass is what finally showed up instead. The ticker up top is streaming real pieces from the collection right now.",
    "Ready? Scroll down and I will meet you at Exhibit Zero, where the numbers do the talking.",
  ],
  scale: [
    "Exhibit Zero, the Scale — before the stories, the numbers. Sixty-seven years of leaving things behind: thirty-six thousand tracked objects in orbit, a million fragments too small to track, and two hundred tons of hardware still parked on the Moon.",
    "Study the meters — they are logarithmic, or the millions would flatten every other figure. Even the four museum survivors look lonely against that wall of numbers.",
    "Numbers absorbed? Good. The Exhibit Catalog is just below — twenty artifacts, and I will fly to whichever card you open.",
  ],
  reel: [
    "The Triple Feature — three five-minute pictures, drawn live as they play: the Moon, Mars, and deep space. Every sentence is narrated end to end; the projector refuses to cut a line mid-breath. Press play and I will keep quiet — the film has the microphone.",
    "Curator's tip: the chapter strip under the screen jumps between eras, and the narration always lands with the picture. Nothing here is a video file — it is all rendered, right now.",
    "When the lights come up, the Story Vault is next: twenty reels, and I walk the set in every single one.",
  ],
  stories: [
    "The Story Vault — twenty boxes in the projection booth. Rest a finger on one for a second and it starts playing right there; open it and I narrate in person, walking the set.",
    "Every reel has three acts and nine lines. Watch my boots: I drift in zero-g, hop on the surface, and gesture with each sentence — mouth synced to the actual audio.",
    "Toured them all? The Exhibit Catalog is just below — twenty artifacts, and I will fly to whichever card you open.",
  ],
  exhibits: [
    "Welcome to the Exhibit Catalog — twenty real artifacts, photographed by NASA's own cameras. The cards hold the official story; click one and I will add what the curators whisper.",
    "Curator's tip: the oldest relic here is older than most countries, and one of them is a single glove. Take your time — I hover beside every card you open.",
    "When you have picked your favorites, the Timeline Wing is just below. Seventy years of receipts on one spine — I will meet you there.",
  ],
  timeline: [
    "This is the Timeline Wing. Watch the pattern as you descend: every era's cutting edge becomes the next era's abandoned equipment. Six decades, one habit.",
    "Read the years like a heartbeat — glow at launch, rust at retirement. My favorite entry is 1971: a bad year for budgets, a great year for me.",
    "Next stop, just below: the Orbit Theater. Live tracking of real retired hardware — mine included.",
  ],
  orbit: [
    "Welcome to the Orbit Theater. Every dot up there is a real tracked object; the faded ones stopped answering years ago. I can see most of them from my drifting spot, on clear orbits.",
    "Try pausing the sky and picking a dot — I recognize several personally. Some of my old neighbors are in that crowd.",
    "Brace yourself before you scroll: the next wing, Debris Reality, is the honest one. Numbers get uncomfortable down there.",
  ],
  debris: [
    "This is the Debris Reality wing — the honest one. A paint fleck at orbital velocity hits like a hand grenade. Move the altitude slider gently; each band has its own junk census.",
    "Whatever number the counter shows you, remember it is only the tracked ones. The untracked fragments outnumber it a thousand to one.",
    "When you are done wincing, the Live Archive is next — a console that talks to NASA's real image library. I recommend searching glove.",
  ],
  archive: [
    "The Live Archive. This console talks to NASA's real image library — whatever you search, the actual archive answers. I recommend starting with glove.",
    "Everything you find here is a primary source: real scans, real frames, real paperwork of letting go.",
    "Fed up something fierce? Good. Next door is the Graveyard Shift — the museum hands you a salvage net and lets you fish junk right out of the sky.",
  ],
  finalcall: [
    "The Graveyard Shift, groundling. Slide the salvage tug along the glowing atmosphere — one control, no manual. Even groundlings of ten summers master it in a minute.",
    "Everything falling past your claw is real: lost gloves, tool bags, even Vanguard 1, the oldest piece of junk up there. Catch it and I will tell you its story. But mind the gold ones — those satellites still work.",
  ],
  quiz: [
    "The Exam Room. Answer with your full name and score well, and the Guild prints your certificate. Perfect scores get confetti — I checked the code personally.",
    "Every answer hides in a wing you already toured. Stuck? I narrate for free, and the exhibits never lock their doors.",
    "After the exam, leave your mark in the Relic Wall below — the future deserves our commentary.",
  ],
  wall: [
    "The Relic Wall collects messages for whoever finds this hardware next. Leave one; the future deserves our commentary.",
    "Some of the older notes are surprisingly moving. Humans knew this stuff was staying up here, and wrote to it anyway.",
    "One wing left after this: the Staff Office, where the paperwork confesses everything.",
  ],
  about: [
    "The Staff Office. Built for the NASA Space Apps Challenge — real data, real artifacts, one volunteer astronaut. You have met him.",
    "Every number, image and orbit in this museum traces back to a public NASA source. Even my Biography is declassified.",
    "That is the full tour. The exit, as always, is in orbit — or just below, in the Museum Exit.",
  ],
  footer: [
    "The Museum Exit, groundling. The archive stays open forever — scroll back up any time and I will retrace the tour with you.",
  ],
  default: ["Drifting. Observing. Keep scrolling and I will keep narrating."],
};

// The wing the guide points to from each wing — powers the NOW/NEXT chip.
export const NEXT_UP: Record<string, string> = {
  top: "Exhibit Zero — The Scale",
  scale: "the Triple Feature",
  reel: "the Story Vault",
  stories: "the Exhibit Catalog",
  exhibits: "Timeline Wing",
  timeline: "Orbit Theater",
  orbit: "Debris Reality",
  debris: "Live Archive",
  archive: "the Graveyard Shift",
  finalcall: "Exam Room",
  quiz: "Relic Wall",
  wall: "Staff Office",
  about: "Museum Exit",
  footer: "Entrance Hall",
  default: "the next wing",
};

// ── Flight-school course flow ────────────────────────────────────────────────
// completedIdx = zero-based index of the module just finished.
export function moduleBridgeLine(completedIdx: number, nextTitle: string): string {
  const done = completedIdx + 1;
  const next = completedIdx + 2;
  const lines = [
    `Module ${done} logged and filed. Do not get comfortable — we are rolling straight into module ${next}: ${nextTitle}. Stay seated.`,
    `Good work. While it is fresh, we march on to module ${next}: ${nextTitle}. The course does not wait, and neither does orbit.`,
    `Another module in the log. Next up, module ${next}: ${nextTitle}. Keep up, groundling — the syllabus is patient but I am not.`,
  ];
  return lines[completedIdx % lines.length];
}

export const GRADUATION_LINES = [
  "Course complete — all five modules! The Guild hereby rates you a certified space archaeologist. Now go take the exam in the Exam Room and make the certificate official. I will pretend I am not proud.",
  "That is the whole syllabus, finished. Five modules, zero casualties. The Exam Room is expecting you, and between us: you are ready.",
];

// ── Interaction lines ────────────────────────────────────────────────────────
export const HOVER_LINES = [
  "Careful, you almost poked the docent.",
  "Yes? I was admiring your cursor. It has excellent Delta-V.",
  "Click me for a lesson, drag me anywhere, or just wave back.",
  "I have been floating since 1971. Your cursor moves faster.",
];

export const IDLE_LINES = [
  "Still there? The exhibits do not read themselves.",
  "Take your time. I have nothing but orbit.",
  "Tip: click me and I will teach you something the cards do not say.",
];

export const GREETING_FIRST =
  "Welcome, visitor. I am EVA-1, Extravehicular Archivist. Left in orbit in 1971, promoted to docent. Click me for a lesson, drag me anywhere, and I will teach you what the labels leave out.";

export const GREETING_RETURN =
  "Back again? Good. The archive dusts itself, but lessons need an audience. Click me when you are ready.";

// Fired by the hero's "Meet your guide EVA-1" button — the visitor calls, EVA-1 answers.
export const MEET_LINE =
  "You called? EVA-1, Extravehicular Archivist, reporting for duty. I was left up here in 1971 and the museum made me your guide. Click me for flight lessons, drag me anywhere, and I will show you the pieces NASA never brought home.";

export const QUIZ_LINES = {
  perfect: [
    "Full marks! The Guild will engrave your certificate, and I will pretend I am not jealous of the gold leaf.",
    "A perfect score. Between us, you now know this museum better than the volunteer. Do not tell the volunteer.",
  ],
  good: [
    "Strong score. The junkyard yielded most of its secrets to you. The certificate machine is warmed up.",
  ],
  meh: [
    "A respectable first survey. Wander the exhibits again, the answers hide in plain sight, and I narrate for free.",
  ],
};

export const GEAR_TOAST: Record<number, { name: string; desc: string }> = {
  1: { name: "Archive Patch sewn on", desc: "Two wings toured. The suit has a story now." },
  2: { name: "Telemetry Beacon online", desc: "Four wings toured. My antenna says hello to your cursor." },
  3: { name: "MMU Jetpack acquired", desc: "Six wings toured. Orbital maneuvers unlocked." },
  4: { name: "Holo-Tablet issued", desc: "One lesson taught. Field research kit granted." },
  5: { name: "Curator's Laurel awarded", desc: "Three lessons taught. Full docent honours." },
};
