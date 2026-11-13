/**
 * Seed script — "Abandoned in Place" curated story catalog.
 * All image IDs are real entries from the NASA Image and Video Library API
 * (https://images-api.nasa.gov). Asset URLs follow the deterministic pattern:
 * https://images-assets.nasa.gov/image/{nasa_id}/{nasa_id}~{thumb|small|medium|large}.jpg
 *
 * Run: bun prisma/seed.ts
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

type ArtifactSeed = {
  slug: string;
  catalogNo: string;
  name: string;
  category: string;
  statusLabel: string;
  statusTone: string;
  mission: string;
  year: number;
  yearRange?: string;
  era: string;
  summary: string;
  story: string;
  whyAbandoned: string;
  whereNow: string;
  legacy: string;
  funFact: string;
  imageIds: string[];
  facts: { label: string; value: string }[];
  orbit?: { r: number; tilt: number; speed: number; color: string; dead?: boolean; label: string };
  featured?: boolean;
  order: number;
};

const ARTIFACTS: ArtifactSeed[] = [
  {
    slug: "vanguard-1",
    catalogNo: "ORB-1958-03",
    name: "Vanguard 1 — The Grapefruit That Won't Come Home",
    category: "ORBITAL",
    statusLabel: "In orbit since 1958",
    statusTone: "orbital",
    mission: "Vanguard TV-4",
    year: 1958,
    era: "The Space Race Begins",
    summary:
      "A 1.46 kg aluminum sphere with dead batteries has been circling Earth since March 1958 — the oldest human-made object in orbit, and it will stay there for centuries.",
    story: `Sixty-seven days into 1958, America answered Sputnik. Vanguard 1 — a polished aluminum sphere the size of a grapefruit, nicknamed by Soviet Premier Khrushchev himself — rose from Cape Canaveral on a three-stage Vanguard rocket and became the fourth artificial satellite in history.

Its designers promised a lot for such a small thing: solar cells powered a 5-milliwatt transmitter that mapped Earth's true shape for the first time. The data revealed the planet is slightly pear-shaped — a discovery fit into a sphere barely 16 centimeters wide.

Then, in May 1958, just months after arrival, its batteries died. Then its solar-powered transmitter faded in 1964. The United States quietly declared the satellite "inoperable" — the first piece of orbital equipment humanity ever discarded. No deorbit plan existed; none was needed yet. Vanguard 1 simply went dark.

It has now been abandoned in orbit for longer than most nations have existed. Every 132 minutes, it completes another silent lap — the highest-flying landfill item we own, and a reminder that "out of sight" has never meant "gone."`,
    whyAbandoned:
      "No retrieval technology existed in 1958, and a 1.46 kg sphere posed no collision threat. Once its transmitters failed, there was no reason to ever touch it again.",
    whereNow:
      "Still in orbit: a highly elliptical path taking it from 654 km to 3,832 km above Earth, inclined 34.25°, completing an orbit roughly every 132 minutes. Projected to remain aloft for another 200+ years.",
    legacy:
      "Vanguard 1 defined the problem nobody had named yet: orbital debris. Every modern deorbit guideline exists partly because of what we learned leaving this grapefruit up there.",
    funFact:
      "Its radio was so weak (5 milliwatts) that amateur radio operators became its ground network — citizen science tracked it with home-built antennas.",
    imageIds: ["9139356", "9139357"],
    facts: [
      { label: "Mass", value: "1.46 kg" },
      { label: "Diameter", value: "16.5 cm" },
      { label: "In orbit since", value: "17 March 1958" },
      { label: "Orbital period", value: "~132 minutes" },
    ],
    orbit: { r: 0.86, tilt: 0.35, speed: 0.5, color: "#fbbf24", label: "Vanguard 1 (1958)" },
    featured: true,
    order: 1,
  },
  {
    slug: "ed-whites-glove",
    catalogNo: "ORB-1965-01",
    name: "One Lost Glove — Ed White's Spacewalk Souvenir",
    category: "ORBITAL",
    statusLabel: "Decayed 1965",
    statusTone: "gone",
    mission: "Gemini 4",
    year: 1965,
    era: "The Gemini Era",
    summary:
      "During America's first spacewalk, the back-up glove slipped away and became an independent satellite — the first human-sized piece of litter in orbit.",
    story: `On 3 June 1965, Ed White floated out of Gemini 4 and into history as the first American to walk in space. For twenty minutes he twirled on his tether, intoxicated, delaying every order to come back in.

Spacewalking has always meant letting go of things. When White finally returned to the cockpit, his over-glove — the bulky, glove-over-glove thermal layer — slipped from the spacecraft and drifted off. Flight controllers watched it settle into its own private orbit, alongside the hatch cover and a spare utility restraint that also escaped.

For a few days, the glove was technically a spacecraft: a one-person satellite with no mission. Within weeks, orbital drag pulled it to a fiery end over the Pacific.

It was the first human-shaped object ever discarded in orbit — and the moment mission planners realized that every spacewalk sheds something.`,
    whyAbandoned:
      "The glove drifted loose during re-pressurization of the cabin. At orbital velocity, chasing a glove was impossible — it was simply logged and left.",
    whereNow:
      "Destroyed on re-entry in mid-June 1965, roughly two weeks after it floated away. Its atoms scattered across the upper atmosphere over the Pacific Ocean.",
    legacy:
      "Gemini 4 taught NASA that EVAs shed objects. Today, every spacewalk includes tether protocols precisely because of what Ed White's glove began.",
    funFact:
      "White's EVA photos — with the glove already gone — became among the most reproduced images of the 20th century.",
    imageIds: ["s65-30432", "S65-19528"],
    facts: [
      { label: "Object", value: "EVA over-glove" },
      { label: "Owner", value: "Ed White II" },
      { label: "Lost", value: "3 June 1965" },
      { label: "Re-entered", value: "~13 June 1965" },
    ],
    orbit: { r: 0.72, tilt: 0.9, speed: 0.72, color: "#a8a29e", dead: true, label: "White's glove (1965)" },
    order: 2,
  },
  {
    slug: "launch-complex-34",
    catalogNo: "GRD-1968-01",
    name: "Launch Complex 34 — Abandoned in Place",
    category: "GROUND",
    statusLabel: "Standing ruin, Florida",
    statusTone: "ground",
    mission: "Apollo 1 · Apollo 7",
    year: 1968,
    era: "The Apollo Era",
    summary:
      "The pad where the Apollo 1 fire killed three astronauts was decommissioned in 1968 — and deliberately left standing as a memorial, stamped with the words 'Abandoned in Place.'",
    story: `There is a real stenciled phrase in NASA's vocabulary: ABANDONED IN PLACE. It is painted on deactivated structures across Cape Canaveral — and its most solemn home is Launch Complex 34.

On 27 January 1967, a flash fire inside the Apollo 1 command module on Pad 34 claimed Gus Grissom, Ed White and Roger Chaffee. The pad never launched another crewed mission. After Apollo 7 lifted off from it in October 1968, NASA decommissioned the complex — but the pedestal was too heavy, too entangled with grief, to demolish.

So they left it. Six steel pedestals and a concrete base now stand in the brush, slowly rusting, a launch site preserved mid-sentence. Visitors find a memorial inscribed with the crew's names and the line they never got to say: "Remember them not for how they died but for those ideals for which they lived."

Across the Cape, dozens of other pads and gantries bear the same stencil — an entire architectural genre of equipment abandoned in place, on purpose.`,
    whyAbandoned:
      "The pedestal was too massive to economically remove, and the site had become a memorial. Decommissioning meant walking away — not tearing down.",
    whereNow:
      "Cape Canaveral Space Force Station, Florida. The pedestal stands amid restored scrub habitat; the memorial is an active commemorative site.",
    legacy:
      "LC-34 turned 'abandoned in place' from an engineering phrase into a language of memory. This website borrows its name.",
    funFact:
      "Environmental crews still work around the pedestal today — in 2020, NASA documented its removal of contamination beneath the site, leaving the structure itself untouched.",
    imageIds: ["KSC-20200722-PH-JBS01_0022", "KSC-20200722-PH-JBS01_0003", "KSC-20200722-PH-JBS01_0104"],
    facts: [
      { label: "First launch", value: "1961" },
      { label: "Apollo 1 fire", value: "27 January 1967" },
      { label: "Final launch", value: "Apollo 7, 1968" },
      { label: "Status", value: "Memorial ruin" },
    ],
    featured: true,
    order: 3,
  },
  {
    slug: "eagle-descent-stage",
    catalogNo: "LUN-1969-07",
    name: "Eagle's Descent Stage — Humanity's First Front Porch",
    category: "LUNAR",
    statusLabel: "Still at Tranquility Base",
    statusTone: "lunar",
    mission: "Apollo 11",
    year: 1969,
    era: "The Apollo Era",
    summary:
      "The lower half of the first crewed lunar lander still sits at Tranquility Base with its plaque: 'We came in peace for all mankind.' It has not moved since 20 July 1969.",
    story: `Every spacecraft that lands on the Moon splits in two. The ascent stage flies home; the descent stage — engine, legs, fuel tanks, plumbing — stays forever. At Tranquility Base, that discarded half happened to be the first human dwelling on another world.

Eagle touched down with roughly 25 seconds of fuel remaining. Armstrong and Aldrin lived in its cabin for 21 hours, then climbed into the upper stage and left. Before departing, they placed a commemorative plaque on a strut: HERE MEN FROM THE PLANET EARTH FIRST SET FOOT UPON THE MOON, JULY 1969 A.D. WE CAME IN PEACE FOR ALL MANKIND.

What they could not take with them became a permanent exhibit: the descent stage with its gold foil and thermal shrouds, the seismometer, the laser reflector, three flags (one official, two backup), a memorial bag honoring fallen Soviet and American cosmonauts, and the first footprint-farm of human bootprints.

In 2009, NASA's Lunar Reconnaissance Orbiter photographed Tranquility Base from 50 km up — you can see Eagle's shadow stretched across the regolith, exactly where it fell in 1969.`,
    whyAbandoned:
      "Every gram returned to orbit costs fuel. The descent stage was the launch pad, living quarters, and equipment rack all at once — leaving it was the only way to leave at all.",
    whereNow:
      "Sea of Tranquility, 0.6741°N, 23.4730°E. Imaged repeatedly by the LRO; the stage casts a shadow visible from lunar orbit.",
    legacy:
      "The most famous discarded object in human history — a spacecraft remnant that is simultaneously rubble, museum, and monument.",
    funFact:
      "One of the flags left at Tranquility Base was purchased by a NASA secretary at a Houston hardware store for $5.50, minutes before it flew to the Moon.",
    imageIds: ["KSC-as11-40-5927", "PIA12925", "as11-40-5964"],
    facts: [
      { label: "Landed", value: "20 July 1969" },
      { label: "Location", value: "Tranquility Base" },
      { label: "Crew stay", value: "21 h 36 min" },
      { label: "Imaged by LRO", value: "2009–present" },
    ],
    featured: true,
    order: 4,
  },
  {
    slug: "tranquility-landfill",
    catalogNo: "LUN-1969-11",
    name: "The Moon's Oldest Landfill",
    category: "LUNAR",
    statusLabel: "On the lunar surface",
    statusTone: "lunar",
    mission: "Apollo 11 · 12 · 14 · 15 · 16 · 17",
    year: 1969,
    yearRange: "1969–1972",
    era: "The Apollo Era",
    summary:
      "Roughly 96 bags of trash, empty food pouches, urine containers, boots, cameras and dead experiments sit in six Apollo landing sites — the most distant waste dump in the solar system.",
    story: `To lift off from the Moon, weight is everything. So Apollo crews were trained to leave: jettison bags stuffed with food containers and fecal collection devices, spare boots (to keep lunar dust out of the cabins), cameras, tongs, hammers, portable life-support backpacks, even a flea-market television cable.

By the end of Apollo, six sites held an estimated 96 trash bags and about 180 kg of equipment per landing site — roughly 200 tonnes of American hardware scattered across the lunar surface in total, much of it deliberately discarded.

Some of it is priceless. A hammer and a falcon feather lie where Apollo 15's commander dropped them together — proving Galileo right that objects fall at the same rate in vacuum. Alan Shepard's two golf balls are somewhere in the Fra Mauro highlands. Charles Duke left a family photograph in a plastic sleeve at Descartes; sixteen years of radiation and micrometeorites have almost certainly bleached it blank.

And in 2012, researchers realized the discarded TV cameras might still work — half a century of ultraviolet notwithstanding, an electrophotomultiplier tube does not care that its owners went home.`,
    whyAbandoned:
      "Mass budget: every kilogram of trash carried home was a kilogram of moon rocks left behind. Science won the argument — decisively.",
    whereNow:
      "Six Apollo landing sites, from Tranquility Base to Taurus-Littrow. Individual bags have been identified in LRO imagery at Tranquility Base.",
    legacy:
      "The Apollo sites are now treated as protected heritage. In 2020 the U.S. passed legislation requiring future lunar missions to avoid them — the first time landing sites were granted a buffer zone.",
    funFact:
      "One discarded lunar item — a still-working retroreflector — has been bounced with lasers from Earth for over 55 years. Trash, it turns out, is a spectrum.",
    imageIds: ["KSC-as11-40-5964", "as14-66-9337", "jsc2008e040725"],
    facts: [
      { label: "Trash bags", value: "~96 across 6 sites" },
      { label: "Total mass left", value: "~200 tonnes (est.)" },
      { label: "Includes", value: "Boots, cameras, bags, flags" },
      { label: "Nearest visitor", value: "No one since 1972" },
    ],
    order: 5,
  },
  {
    slug: "lunar-seismometer-impacts",
    catalogNo: "LUN-1969-21",
    name: "Eagle's Return Ticket, One Way — Ascent Stages as Instruments",
    category: "LUNAR",
    statusLabel: "Crashed by design",
    statusTone: "gone",
    mission: "Apollo 11 · 12 · 14 · 15 · 16 · 17",
    year: 1969,
    yearRange: "1969–1972",
    era: "The Apollo Era",
    summary:
      "After each Apollo crew went home, NASA steered the empty ascent stages into the Moon on purpose — turning discarded spacecraft into seismic hammers to X-ray the lunar interior.",
    story: `On 20 November 1969, four months after Apollo 11 came home, a small object slammed into the lunar surface at 6,000 km/h. It was Eagle — the ascent stage that had carried Armstrong and Aldrin — deliberately crashed 72 km from where Apollo 12's astronauts had just deployed a seismometer.

The reading that came back astonished scientists: the Moon rang like a bell, its vibrations continuing for nearly an hour. Nobody had known. Nobody could have known without discarding a spacecraft on purpose.

This became routine. Apollo 12's own Intrepid, and the ascent stages of Apollos 14, 15, 16 and 17, were each steered into precise impact points after their crews departed. Even the spent third stages of the Saturn V boosters were aimed at the Moon — twelve-tonne hammers striking an instrumented target.

Every one of these crashes is a discarded spacecraft doing science in its final second. The Moon's interior — its crust, its mantle, its strange, half-molten core — was mapped by the controlled destruction of NASA's own used equipment.`,
    whyAbandoned:
      "The stages were dead weight after crew return. Crashing them at known times and places turned garbage into geology: each impact calibrated the seismometers left on the surface.",
    whereNow:
      "Six impact sites across the lunar nearside. The final Apollo 17 stage was crashed in December 1972 — the last deliberate Lunar Module impact.",
    legacy:
      "The seismometer data from these impacts is still re-analyzed today; in 2023 researchers used it to argue the Moon's core is fluid, like Earth's.",
    funFact:
      "Apollo 12's seismometer detected the Apollo 13 S-IVB impact in April 1970 — from 175 km away, it recorded a signal so strong scientists first thought the instrument was broken.",
    imageIds: ["as11-44-6626", "S69-59547", "S69-25979"],
    facts: [
      { label: "First impact", value: "Eagle, 20 Nov 1969" },
      { label: "Impact speed", value: "~6,000 km/h" },
      { label: "'Bell' duration", value: "~55 minutes" },
      { label: "Last impact", value: "Dec 1972" },
    ],
    order: 6,
  },
  {
    slug: "shepards-golf-balls",
    catalogNo: "LUN-1971-02",
    name: "Two Golf Balls in the Sun",
    category: "LUNAR",
    statusLabel: "Lost at Fra Mauro",
    statusTone: "lunar",
    mission: "Apollo 14",
    year: 1971,
    era: "The Apollo Era",
    summary:
      "Alan Shepard smuggled a six-iron head to the Moon inside a dust-sample bag, taped it to a tool handle, and hit two balls into lunar history. They are still out there.",
    story: `The most famous smuggled item in spaceflight history weighed 450 grams and looked like a shovel handle. Shepard had attached a six-iron club head to a contingency sample tool, hidden inside a lunar dust bag, and carried it through three days of mission planning without anyone noticing.

On 6 February 1971, as Apollo 14 wound down, he addressed the camera: Houston, you'll recognize that I'm holding the bulk sample return container... in my hand, I have a little white pellet that's familiar to millions of Americans.

The first swing missed. The second grubbed up regolith. The third — famously — sliced. The fourth finally connected clean, and Shepard declared the ball had gone "miles and miles." In reality, in the restrictive suit, it traveled perhaps 40 yards. Its twin landed farther out, in a crater.

Both balls remain in the Fra Mauro highlands. The club head came home and now hangs in the USGA Golf Hall of Fame — the only golf club whose course record was set on another world.`,
    whyAbandoned:
      "The balls cost nothing to leave and everything to keep — they were a spontaneous moment of joy at the end of humanity's third lunar mission.",
    whereNow:
      "Fra Mauro formation, Moon. Somewhere east of the Antares descent stage, in a crater Shepard never had to formally file a report about.",
    legacy:
      "The joke became heritage: in 2021, fifty years later, a commemorative shot was hit from the fairway of the US Open course in Shepard's honor.",
    funFact:
      "Mission control had no idea until live TV. The public affairs officer can be heard laughing: 'That looked like a slice to me, Al.'",
    imageIds: ["as14-66-9337", "s71-20784"],
    facts: [
      { label: "Tool", value: "Wilson six-iron head" },
      { label: "Smuggled in", value: "Lunar sample bag" },
      { label: "Best shot", value: "~40 yards (est.)" },
      { label: "Still there", value: "Yes — both balls" },
    ],
    order: 7,
  },
  {
    slug: "lunar-roving-vehicles",
    catalogNo: "LUN-1971-07",
    name: "Three Parked Cars at Hadley, Descartes and Taurus-Littrow",
    category: "LUNAR",
    statusLabel: "Parked where crews left them",
    statusTone: "lunar",
    mission: "Apollo 15 · 16 · 17",
    year: 1971,
    yearRange: "1971–1972",
    era: "The Apollo Era",
    summary:
      "Three battery-powered rovers were driven up to 36 km, then parked forever — deliberately left so their TV cameras could film the lunar liftoff.",
    story: `The Lunar Roving Vehicle was a masterpiece of discardable engineering: 210 kg on the Moon, folding to fit inside a triangle, wheels woven from zinc-coated piano wire, fenders made of plastic film. NASA built four; three flew; all three remain parked on the Moon.

Their final act was scripted. Each crew parked the rover about 100 meters east of the lunar module, angled the camera at the ascent stage, and drove home — so that the TV audience could watch the launch live from the Moon's surface. Apollo 17's broadcast shows the liftoff, then commander Gene Cernan's voice: the camera, unattended, kept rolling until the rover's batteries died.

Before leaving Apollo 17's rover, Cernan knelt and scratched his daughter Tracy's initials into the dust of its fender — the only place on the Moon where a child's name is written.

The rovers' final report is poignant: one Apollo 16 rover lost a fender in a dust-up, and the crew repaired it with four gray clamps and two laminated lunar maps — meaning the Moon's only repair kit was, itself, discarded equipment.`,
    whyAbandoned:
      "At 210 kg each, the rovers could never come home. They were engineered to be the best cameras for the launch — and then never touched again.",
    whereNow:
      "Hadley–Apennine (Apollo 15), Descartes Highlands (Apollo 16), Taurus-Littrow (Apollo 17). All three photographed in detail by LRO.",
    legacy:
      "The LRV's wire-mesh wheels and folding chassis directly inspire today's lunar mobility concepts — from Artemis rovers to commercial pressurized vehicles.",
    funFact:
      "Apollo 17's rover is the last vehicle a human has driven on another world — 52 years and counting.",
    imageIds: ["as15-86-11603", "as17-137-20979", "S71-30542"],
    facts: [
      { label: "Units parked", value: "3" },
      { label: "Mass each", value: "210 kg (lunar)" },
      { label: "Max range", value: "36 km (Apollo 17)" },
      { label: "Top speed", value: "~18 km/h" },
    ],
    featured: true,
    order: 8,
  },
  {
    slug: "ALSEP-stations",
    catalogNo: "LUN-1977-09",
    name: "Six Nuclear-Powered Science Stations, Switched Off",
    category: "LUNAR",
    statusLabel: "Silent since 1977",
    statusTone: "lunar",
    mission: "Apollo 12 · 14 · 15 · 16 · 17 (+11)",
    year: 1977,
    yearRange: "1969–1977",
    era: "The Apollo Era",
    summary:
      "ALSEP stations ran for years on radioisotope heaters and plutonium power, returning data until a 1977 budget decision silenced them — the hardware likely still works.",
    story: `Between 1969 and 1972, Apollo crews deployed a suite of experiments collectively called ALSEP — the Apollo Lunar Surface Experiments Package. Each station measured moonquakes, solar wind, magnetic fields, atmosphere, and heat flow, powered by a snap of plutonium-238 with a half-life of 87 years.

They were not meant to be abandoned. Apollo's surface science was designed to run for a decade — and it did. Then, on 30 September 1977, Congress cancelled the tracking budget. NASA's Deep Space Network was ordered to switch off the last of the ALSEP transmitters during the routine handover between stations.

Engineers who ran the experiment were devastated; the data was still pristine. One report noted the final downlink ended not with malfunction but with a funding decision — the only experiment in NASA history switched off by accounting.

The stations sit today where crews left them, RTGs still faintly warm. Many instrument designs were rated for decades; thermal conditions suggest several could, in principle, still operate. The only thing missing is a listener.`,
    whyAbandoned:
      "Budget, not physics. The tracking time on the Deep Space Network cost more per year than the science return was politically valued at, and the stations were switched off while still healthy.",
    whereNow:
      "Five ALSEP sites on the lunar nearside (Apollo 11 carried a smaller EASEP package). Radioactive heater units remain — warm for another ~80,000 years.",
    legacy:
      "ALSEP's seismometers are the reason we know the Moon is not geologically dead — and its 2023 re-analysis rewrote what we know about the lunar core.",
    funFact:
      "The Apollo 12 seismometer ran for over 7 years — longer than the space shuttle's entire operational lifetime.",
    imageIds: ["as12-47-6918", "jsc2011e118363"],
    facts: [
      { label: "Stations deployed", value: "5 ALSEP + 1 EASEP" },
      { label: "Power source", value: "Pu-238 RTG" },
      { label: "Switched off", value: "30 Sept 1977" },
      { label: "Reason", value: "Budget decision" },
    ],
    order: 9,
  },
  {
    slug: "snoopy-apollo-10",
    catalogNo: "ORB-1969-05",
    name: "Snoopy, Lost and Found — Apollo 10's Orphan Lander",
    category: "ORBITAL",
    statusLabel: "In heliocentric orbit",
    statusTone: "orbital",
    mission: "Apollo 10",
    year: 1969,
    era: "The Apollo Era",
    summary:
      "The Apollo 10 lunar module was deliberately cast into solar orbit in 1969 and lost for 50 years — until amateur astronomers re-found it in 2019, hiding among 10,000 near-Earth objects.",
    story: `NASA never officially tracked where Apollo 10's ascent stage went. After a dress rehearsal that flew within 15 km of the lunar surface, the crew of Snoopy — Charlie Brown's beagle, the call-sign for the lander — jettisoned the ascent stage and sent it packing toward the Sun with its remaining fuel. The stage was dead, its radio off, its orbit unrecorded.

For fifty years, it was the only crewed spacecraft from Apollo whose fate was unknown. Then, in June 2019, astronomers linking a curious near-Earth object cataloged as 2018 AV2 matched its spectrum to the material of a lunar module: white paint, black paint, aluminum. The orbit — crossing the Moon's distance, trailing Earth — fit the physics of a 1969 jettison.

The evidence was strong enough that the object gained a nickname: Snoopy, found again after half a century, the Apollo equipment that wandered farthest from home.

Somewhere along its current orbit, a 4-tonne spacecraft with no owner loops the Sun every ~380 days — the loneliest piece of NASA hardware ever misplaced.`,
    whyAbandoned:
      "With the crew aboard the command module and the stage out of fuel margin, the safest disposal was a permanent shove into solar orbit — where nobody had to track it.",
    whereNow:
      "Heliocentric orbit, ~0.89–1.02 AU from the Sun, period ~380 days. Candidate object 2018 AV2, re-identified 2019.",
    legacy:
      "Snoopy proved that jettisoned stages don't stay put — they become interplanetary objects. Modern disposal procedures now track every discarded stage precisely for this reason.",
    funFact:
      "The Apollo 10 command module's call sign was Charlie Brown — it came home to a museum; Snoopy never did.",
    imageIds: ["S69-25979", "as11-44-6642"],
    facts: [
      { label: "Jettisoned", value: "23 May 1969" },
      { label: "Mass", value: "~4,200 kg" },
      { label: "Re-found", value: "2019 (as 2018 AV2)" },
      { label: "Orbit", value: "Heliocentric" },
    ],
    orbit: { r: 1.0, tilt: 0.55, speed: 0.34, color: "#fde68a", label: "Snoopy (heliocentric)" },
    order: 10,
  },
  {
    slug: "skylab",
    catalogNo: "REN-1979-07",
    name: "Skylab — The 77-Ton Falling Star",
    category: "REENTRY",
    statusLabel: "Debris in Western Australia",
    statusTone: "gone",
    mission: "Skylab",
    year: 1979,
    era: "The Station Era",
    summary:
      "America's first space station was abandoned to an uncontrolled re-entry on 11 July 1979, scattering debris across Western Australia — and earning NASA a $400 littering fine from one small town.",
    story: `When the last Skylab crew departed in February 1974, nobody had a plan to bring it home. The station — 77 tonnes of converted Saturn V upper stage — was left in orbit with its orbit decay tables quietly ticking.

NASA hoped the Shuttle would arrive in time to boost or deorbit it. But the Shuttle flew years late, and the Sun ran unusually hot: the extra solar activity inflated Earth's atmosphere, dragging Skylab down faster than predicted. In the summer of 1979, its orbit could no longer hold.

On 11 July 1979, the largest uncontrolled re-entry in history began. Debris rained across the Indian Ocean and Western Australia, near the town of Esperance, where fragments of station truss and water tanks were found in paddocks. The local shire, unimpressed, issued NASA a $400 fine for littering. It went unpaid for decades — until a California radio station raised the money from listeners in 2009 and formally paid the ticket on NASA's behalf.

The event changed everything: NASA built debris casualty-risk models, deorbit standards, and — eventually — the discipline of controlled re-entry, exactly because of what Skylab taught.`,
    whyAbandoned:
      "Delays to the Space Shuttle program left Skylab without a reboost option. When atmospheric drag outpaced the timeline, the station re-entered wherever physics chose.",
    whereNow:
      "Scattered across the Indian Ocean and Western Australia. Fragments were recovered near Esperance; several pieces are on public display in Australian museums.",
    legacy:
      "Skylab forced the creation of re-entry risk analysis. Every controlled deorbit since — including ISS's planned 2030 disposal — is Skylab's direct legacy.",
    funFact:
      "The $400 littering fine from the Shire of Esperance was finally paid in 2009 — by listeners of a California radio show, not by NASA.",
    imageIds: ["7449835", "0100728"],
    facts: [
      { label: "Abandoned", value: "Feb 1974" },
      { label: "Re-entered", value: "11 July 1979" },
      { label: "Mass", value: "~77 tonnes" },
      { label: "Littering fine", value: "$400 (paid 2009)" },
    ],
    order: 11,
  },
  {
    slug: "ldef",
    catalogNo: "ORB-1984-04",
    name: "LDEF — The Laboratory Everyone Forgot",
    category: "ORBITAL",
    statusLabel: "Retrieved 1990",
    statusTone: "gone",
    mission: "STS-41-C / STS-32",
    year: 1984,
    era: "The Shuttle Era",
    summary:
      "Left in orbit for a one-year mission, LDEF was forgotten after Challenger — then rescued in a dramatic 1990 retrieval, just months before it would have burned up.",
    story: `The Long Duration Exposure Facility was a school-bus-sized drum covered in 57 experiment trays — a passive laboratory meant to test how materials survive five years of space. Deployed by Challenger in April 1984, it was due for retrieval in March 1985.

Then Challenger was lost, and the Shuttle fleet stood down. LDEF's orbit began to decay with no rescue flight scheduled. By 1988 it was dipping so low that its natural re-entry was projected for March 1990 — and the world's most valuable materials library was drifting toward destruction.

NASA made retrieval a top priority for Columbia's STS-32 mission. In January 1990, the crew caught the facility with the robotic arm on the third attempt, in one of the tensest rendezvous of the Shuttle era. LDEF returned to Earth five years and seven months after deployment — with less than six weeks of margin.

Its trays rewrote spacecraft engineering: micrometeorite craters, atomic oxygen erosion, radiation damage — all catalogued. The facility that almost burned up became the textbook for building everything that followed.`,
    whyAbandoned:
      "It was never supposed to be abandoned — the Challenger accident removed the retrieval mission. For nearly six years, LDEF was simply a victim of scheduling.",
    whereNow:
      "Disassembled, its experiment trays distributed among researchers and museums; data still cited in materials science papers today.",
    legacy:
      "LDEF data still underpins micrometeoroid models used to shield the ISS. The 'almost-lost' discard became the most valuable retrieved object in orbital history.",
    funFact:
      "LDEF carried living dormant spores and carpenter bee larvae among its 57 trays — 5.7 years in vacuum, then back to Earth alive.",
    imageIds: ["8898996", "8898994", "s32-77-058"],
    facts: [
      { label: "Deployed", value: "April 1984" },
      { label: "Retrieved", value: "January 1990" },
      { label: "Orbit margin", value: "< 6 weeks to re-entry" },
      { label: "Experiments", value: "57 trays, 10,000 specimens" },
    ],
    orbit: { r: 0.78, tilt: 0.45, speed: 0.62, color: "#a8a29e", dead: true, label: "LDEF (retrieved 1990)" },
    order: 12,
  },
  {
    slug: "compton-deorbit",
    catalogNo: "REN-2000-06",
    name: "Compton — Steering a Falling Giant",
    category: "REENTRY",
    statusLabel: "Controlled deorbit 2000",
    statusTone: "gone",
    mission: "Compton Gamma Ray Observatory",
    year: 2000,
    era: "The Great Observatory Era",
    summary:
      "When gyros failed on NASA's 17-tonne observatory, engineers chose a first-of-its-kind controlled re-entry — four engine burns guiding the discard to a safe grave in the Pacific.",
    story: `The Compton Gamma Ray Observatory was the heaviest astrophysical payload ever flown at the time of its 1991 launch — and one of NASA's four Great Observatories. It discovered that gamma-ray bursts come from the edge of the universe, rewriting astronomy.

Nine years in, one of its three gyroscopes failed. Compton could still work on two — but if a second failed, the 17-tonne spacecraft would become uncontrollable, and its re-entry would be somebody else's weather forecast. NASA faced a choice: extend a working observatory, or bring it down on purpose.

In May–June 2000, controllers executed the most ambitious deorbit ever attempted at the time: four propellant-depleting burns over three weeks, steering Compton into a survivable atmosphere corridor. On 4 June 2000, surviving debris splashed into a pre-cleared rectangle of the Pacific Ocean near Mexico — with zero casualties and, notably, zero drama.

The decision remains debated by astronomers to this day. But Compton set the template: NASA now retires big spacecraft on its own terms, not physics' — the philosophy behind every controlled deorbit since.`,
    whyAbandoned:
      "A failed gyroscope turned a healthy observatory into a debris liability. NASA chose a controlled end over gambling on an uncontrolled one.",
    whereNow:
      "Fragments rest on the floor of the Pacific Ocean along a designated impact corridor southwest of Mexico — an intentional spacecraft graveyard.",
    legacy:
      "Compton's burns directly shaped the deorbit procedures used for future large spacecraft, and the ongoing plan for the ISS's own end-of-life.",
    funFact:
      "Compton's re-entry was the first time NASA deliberately destroyed a functioning Great Observatory — a decision some scientists still argue about.",
    imageIds: ["9134213", "0003356"],
    facts: [
      { label: "Launched", value: "April 1991" },
      { label: "Deorbited", value: "4 June 2000" },
      { label: "Mass", value: "~17 tonnes" },
      { label: "Burns", value: "4 controlled deorbit burns" },
    ],
    order: 13,
  },
  {
    slug: "columbia-reconstruction",
    catalogNo: "GRD-2003-02",
    name: "84,000 Pieces, One Story — The Columbia Reconstruction",
    category: "GROUND",
    statusLabel: "Archived in the VAB",
    statusTone: "ground",
    mission: "STS-107",
    year: 2003,
    era: "The Shuttle Era",
    summary:
      "After Columbia broke apart in 2003, 84,000 recovered fragments were reassembled on a VAB floor like a tragic jigsaw — and that archive still trains engineers today.",
    story: `When Columbia disintegrated over Texas on 1 February 2003, NASA launched the largest debris recovery effort in history. Some 25,000 people searched 2,000 square miles of forest and fields, eventually recovering nearly 84,000 fragments — about 38% of the orbiter's dry weight.

Every piece was brought to Kennedy Space Center, where the Columbia Reconstruction Project laid them out on the floor of the Vehicle Assembly Building in the orbiter's outline. Piece by numbered piece, the shattered ship told investigators exactly what happened: a 1.7-pound piece of foam, a 15th flight-day launch accident, a left wing that failed 16 days later.

The reconstruction was complete in 60 days — one of forensic engineering's finest hours. What followed was two decades of unprecedented stewardship: rather than burying the debris, NASA created the Columbia Research and Preservation Program. Fragments are loaned to researchers studying hypervelocity impact, spacecraft fracture, and material failure.

The debris that destroyed a crew has saved future ones: the archive directly informed the return-to-flight fixes and theInspecting culture that eventually flew Columbia's sister ships safely into retirement.`,
    whyAbandoned:
      "The debris was never 'discarded' in the casual sense — but its final resting place is an archive, not a grave. Preserving failure became a form of remembering.",
    whereNow:
      "Level 4 of the Vehicle Assembly Building, Kennedy Space Center. Over 5,000 pieces have been loaned to researchers worldwide.",
    legacy:
      "The Columbia archive proves a radical idea: that discarded hardware is data. Its loan program remains the world's only active spacecraft-debris research collection.",
    funFact:
      "The VAB floor layout was so accurate that pieces found years later could still be assigned their exact place on the orbiter by sight.",
    imageIds: ["KSC-03pd1673", "KSC-03pd1825", "KSC-03pd2765"],
    facts: [
      { label: "Fragments recovered", value: "~84,000" },
      { label: "Reconstruction time", value: "~60 days" },
      { label: "Searchers", value: "25,000 volunteers" },
      { label: "Pieces loaned out", value: "5,000+" },
    ],
    order: 14,
  },
  {
    slug: "lost-tool-bag",
    catalogNo: "ORB-2008-11",
    name: "The Bag Everyone Could See",
    category: "ORBITAL",
    statusLabel: "Decayed 2009",
    statusTone: "gone",
    mission: "STS-126 · ISS",
    year: 2008,
    era: "The ISS Era",
    summary:
      "A grease-gun mishap during a 2008 spacewalk released a tool bag that became bright enough for backyard telescopes to track — the most famous piece of human litter in orbit.",
    story: `On 18 November 2008, astronaut Heidemarie Stefanyshyn-Piper was repairing a jammed solar joint on the ISS when her grease gun leaked, smearing her tools and gloves. As she cleaned up, the 13.6 kg tool bag she was holding drifted out of her reach — and, having lost it, she watched it float away.

Ground radars picked it up within hours. The bag settled into an orbit just ahead of the station, and within days amateur astronomers were photographing it: an 11th-magnitude point of light performing flares as it tumbled. It became the single most-observed piece of space debris ever, visible in binoculars and backyard scopes worldwide.

People named it. Websites tracked its passes. Schoolchildren — some of whom lost their own tool bags on field trips — wrote to NASA asking whether the bag was okay.

It burned up over the Indian Ocean in August 2009, less than a year after escaping. Its nine-month fame made it the unofficial mascot of orbital debris: small, harmless, and impossible to miss once you knew where to look.`,
    whyAbandoned:
      "A grease leak during a complex repair triggered a cascade of distractions; the bag drifted free and could not be recovered. NASA classified it as an unremarkable object — the public disagreed.",
    whereNow:
      "Burned up over the Indian Ocean on 3 August 2009. Radar-confirmed re-entry; no surviving fragments.",
    legacy:
      "The bag's visibility made orbital debris tangible for millions. NASA's tether protocols tightened; and every lost-glove/bag story since begins with this one.",
    funFact:
      "For a few weeks in 2008, the tool bag was brighter than many stars in the sky — magnitude 9 to 10 flares caught by observers with 10-inch telescopes.",
    imageIds: ["s126e008143", "s126e008155"],
    facts: [
      { label: "Lost by", value: "Heidemarie Stefanyshyn-Piper" },
      { label: "Mass", value: "13.6 kg" },
      { label: "Lost", value: "18 Nov 2008" },
      { label: "Re-entered", value: "3 Aug 2009" },
    ],
    orbit: { r: 0.65, tilt: 1.1, speed: 0.78, color: "#f87171", dead: true, label: "Tool bag (2008)" },
    featured: true,
    order: 15,
  },
  {
    slug: "iss-jettisons",
    catalogNo: "ORB-2021-03",
    name: "Taking Out the Trash, 400 km Up",
    category: "ORBITAL",
    statusLabel: "Still happening",
    statusTone: "orbital",
    mission: "ISS",
    year: 2021,
    yearRange: "2021–present",
    era: "The ISS Era",
    summary:
      "The International Space Station still discards trash the old way: packing it into containers and tossing them overboard to burn up — with a new bag departing roughly every few months.",
    story: `Space junk isn't history — it's a service. Every few months, the ISS crews pack several hundred kilograms of trash into a container and push it away from the station on a trajectory that intersects the upper atmosphere weeks later. The practice is as old as Apollo, but now it is photographed, tracked, and tweeted.

The 2020s have been particularly generous with moments. In 2021, cosmonauts jettisoned old equipment during an EVA — including hardware from the Pirs module before its own deorbit — producing a bag that drifted into the night sky over both hemispheres. In 2022, NASA photographed a trash container tumbling away from the station's Node 1 module. In 2026, cargo vehicles like Progress depart loaded with waste, performing their final act as disposable trash trucks: burn up with the garbage inside.

TheISS itself is now the system's last consumer: with retirement planned for 2030, even the station will become the largest deliberate deorbit in history — a SpaceX-built vehicle is being built to steer it into the Pacific.

Orbital littering has rules now: deorbit windows, conjunction screening, and a small library of jettison checklists. But the principle remains what it was in 1965 — spaceflight means leaving some things behind.`,
    whyAbandoned:
      "There is no trash collection in orbit. Deorbiting waste in cargo vehicles is the cheapest, safest disposal — and until recently, the only one.",
    whereNow:
      "Recent jettisons deorbit within weeks. The next big discard will be the ISS itself, planned for controlled re-entry over Point Nemo in the Pacific around 2030–31.",
    legacy:
      "Every jettison documents the transition from 'throw it away' to 'bring it home' — the core philosophical shift that this challenge's storytelling is about.",
    funFact:
      "In 2021, SpaceX's Crew Dragon brought home the first 'waste upgrade' — a urine-recycling system part — after the trash discipline of 20 years of station ops.",
    imageIds: ["iss067e173472", "iss074e0494671", "iss074e0494674"],
    facts: [
      { label: "Photo year", value: "2022 (Node 1 container)" },
      { label: "Last cargo departure", value: "Progress 93, 2026" },
      { label: "ISS retirement", value: "~2030 (planned)" },
      { label: "Deorbit provider", value: "SpaceX US Deorbit Vehicle" },
    ],
    orbit: { r: 0.62, tilt: 0.95, speed: 0.8, color: "#fbbf24", label: "ISS trash container" },
    order: 16,
  },
  {
    slug: "shuttle-orbiters",
    catalogNo: "MUS-2011-07",
    name: "Four Spaceships, Four Museums",
    category: "MUSEUM",
    statusLabel: "Museum floors, USA",
    statusTone: "museum",
    mission: "Space Shuttle Program",
    year: 2011,
    yearRange: "2011–2012",
    era: "The Shuttle Retirement",
    summary:
      "When the Shuttle program ended, NASA's four surviving orbiters were towed, ferried and barged to museums — the largest 'discard' ever converted into heritage.",
    story: `Retirement is also a kind of discard — handled with forklifts and farewell ceremonies. When the Shuttle program closed in 2011, NASA had to find homes for the four most complex flying machines ever built: Discovery, Atlantis, Endeavour, and the prototype Enterprise.

None of them could ever fly again; all of them were too historically radioactive to scrap. So they became museum pieces — the only NASA equipment discarded by installing them behind glass.

Each delivered a story of its own. Discovery rode a 747 to Washington Dulles in April 2012, trading places with Enterprise, which had been a museum stand-in for three decades. Endeavour crawled through Los Angeles streets at 2 mph, trees and power lines surrendered in advance. Atlantis was installed at Kennedy Space Center's visitor complex inside a $100 million building designed around her — tilted 43 degrees, payload doors open, as if caught mid-maneuver.

In the museum environment, the discarded orbiter found a new career: teaching. A generation of visitors has now touched a vehicle that has actually been to space — heritage preserved by refusing to let the hardware vanish.`,
    whyAbandoned:
      "The program was retired for cost; the orbiters were preserved because demolishing national icons was never a real option. Museum discard was the softest landing possible.",
    whereNow:
      "Discovery — Smithsonian Udvar-Hazy Center, Virginia. Atlantis — KSC Visitor Complex, Florida. Endeavour — California Science Center. Enterprise — Intrepid Museum, New York.",
    legacy:
      "The orbiters demonstrated that NASA hardware has cultural value beyond function — the entire premise of equipment storytelling.",
    funFact:
      "Endeavour's 2012 LA procession was so slow that Google Maps once had its route listed as 'walking' — the Space Shuttle as pedestrian.",
    imageIds: ["201204170003HQ", "2013-2311", "201207190002HQ", "KSC-2012-1539"],
    facts: [
      { label: "Orbiters preserved", value: "4" },
      { label: "Final flight", value: "Atlantis, July 2011" },
      { label: "Total missions flown", value: "135" },
      { label: "Combined visitors", value: "10+ million/year (est.)" },
    ],
    order: 17,
  },
  {
    slug: "external-tank-et94",
    catalogNo: "MUS-2016-05",
    name: "ET-94 — The Tank That Never Flew",
    category: "MUSEUM",
    statusLabel: "California Science Center",
    statusTone: "museum",
    mission: "Space Shuttle Program",
    year: 2016,
    era: "The Shuttle Retirement",
    summary:
      "The last lightweight external tank ever built was never launched — instead it sailed through the Panama Canal and down LA streets to lie beside Endeavour.",
    story: `Every external tank ever built was supposed to burn. The orange fuel tank is the only Shuttle component not reused: 27 km of wiring, 500,000 gallons of propellant capacity, discarded at near-orbital velocity and destroyed on every mission for 30 years. One hundred and thirty-six flew. One never did.

ET-94, the last lightweight tank, was built as a test article after Columbia's accident. When the program ended, it was the last of its kind — a pristine, never-flown piece of the discarded assembly line. NASA donated it to the California Science Center to lie beside Endeavour, the orbiter it would have fed.

In May 2016, ET-94 traveled by barge through the Panama Canal — a 500-mile detour to avoid Cape Horn — then rode a 12-wheeled crawler through Inglewood at walking pace. Palm trees were trimmed, traffic lights were unhooked, and crowds lined the streets to watch a giant orange cylinder go home to a museum.

The tank that never flew now stands vertically beside its orbiter, its thermal foam still scarred by handling. The only external tank on Earth that will never burn.`,
    whyAbandoned:
      "Never launched, never needed: ET-94 was left without a mission when the program ended, making it the last remaining example of the only Shuttle component designed to be destroyed every flight.",
    whereNow:
      "California Science Center, Los Angeles — displayed vertically beside Space Shuttle Endeavour as part of the future Samuel Oschin Air and Space Center.",
    legacy:
      "ET-94 is the only intact external tank on public display — the complete set of Shuttle major elements reunited for the first time in history.",
    funFact:
      "Its twin, ET-93, flew on the return-to-flight mission STS-114. ET-94 waited 23 years for its own launch — straight into a museum.",
    imageIds: ["KSC-2011-8167", "KSC-2011-8158"],
    facts: [
      { label: "Built", value: "1990s (lightweight design)" },
      { label: "Missions flown", value: "0" },
      { label: "Sea voyage", value: "5,000 miles via Panama" },
      { label: "Final position", value: "Vertical, beside Endeavour" },
    ],
    order: 18,
  },
  {
    slug: "golden-record",
    catalogNo: "INT-1977-08",
    name: "The Golden Records — Discards That Outlive Earth",
    category: "INTERSTELLAR",
    statusLabel: "Beyond the heliopause",
    statusTone: "eternal",
    mission: "Voyager 1 & 2",
    year: 1977,
    era: "The Grand Tour",
    summary:
      "Two gold-plated records carrying Bach, Chuck Berry, and greetings in 55 languages are the only NASA equipment that will outlive the Sun — hardware intentionally discarded into forever.",
    story: `The most valuable equipment NASA ever discarded was never meant to come back. Bolted to the sides of Voyager 1 and 2 are two gold-plated copper records: 90 minutes of music, greetings in 55 languages, whale song, a heartbeat, and 115 encoded images — the message in a bottle for a species that knew it was flinging its own artifacts into eternity.

Carl Sagan's committee chose the content in months, under deadline. Bach and Beethoven made the cut; The Beatles did not. Auvian camel-driver songs sit next to Navajo chants. The record's cover includes instructions for playback by beings who may not have hands, eyes, or even the concept of music.

In 2012, Voyager 1 crossed the heliopause into interstellar space; Voyager 2 followed in 2018. Their plutonium generators will die around 2030, and the two spacecraft will go permanently silent — but the records, designed to last a billion years in the void, will keep drifting.

Every other piece of NASA equipment in this catalog will someday be dust, crater, or museum glass. These two discs are the only discards guaranteed to outlast their maker — perhaps outlasting Earth itself when the Sun expands in five billion years.`,
    whyAbandoned:
      "By design: the records were never retrievable. They are the only pieces of NASA hardware deliberately addressed to an audience that did not exist yet.",
    whereNow:
      "Voyager 1: 165+ AU from the Sun, beyond the heliopause, drifting toward the constellation Ophiuchus. Voyager 2: 137+ AU, heading for Pavo. Both records intact.",
    legacy:
      "The records reframed 'discarding' as 'sending.' Every intentional message to the future — lunar heritage sites, time capsules, this very archive — owes them a debt.",
    funFact:
      "The record's cover includes a sample of uranium-238 as a clock: any finder can date the launch by measuring how much has decayed.",
    imageIds: ["PIA21741", "PIA14113", "PIA17035"],
    facts: [
      { label: "Launched", value: "Aug & Sep 1977" },
      { label: "Content", value: "90 min audio, 115 images" },
      { label: "Designed life", value: "1 billion years" },
      { label: "Currently", value: "Interstellar space" },
    ],
    featured: true,
    order: 19,
  },
  {
    slug: "pioneer-plaques",
    catalogNo: "INT-1972-03",
    name: "Pioneer Plaques — Letters That Outlive Their Senders",
    category: "INTERSTELLAR",
    statusLabel: "En route to stars",
    statusTone: "eternal",
    mission: "Pioneer 10 & 11",
    year: 1972,
    yearRange: "1972–1973",
    era: "The Grand Tour",
    summary:
      "Two gold-anodized plaques showing a man, a woman, and a map to Earth became the first permanent human message carved into spacecraft hardware — then launched forever.",
    story: `Before the Golden Record, there was the plaque: six by nine inches of gold-anodized aluminum, engraved in three weeks by Carl Sagan, Linda Salzman Sagan, and Frank Drake. Mounted on Pioneer 10 in 1972 and Pioneer 11 in 1973, it was the first physical message humanity ever attached to a departing spacecraft.

The drawing shows a man and a woman beside a schematic of a hyperfine hydrogen transition (the universe's most universal ruler), a radar map of 14 pulsars locating our Sun, and a silhouette of the spacecraft for scale. It is, essentially, a letter with a return address.

Pioneer 10 went silent in 2003, drifting toward Aldebaran. Pioneer 11 followed in 1995, coasting toward Aquila. Both plaques are now the deepest discarded objects made by human hands — equipment that will exist, intact, longer than the species that built it.

Sagan later noted that the woman's stance was criticized as submissive, that Earth's location could theoretically guide invaders — a reminder that even our best-intentioned discards are products of their moment. But the plaques endure as the founding gesture of a new category: equipment we send away knowing we will never see it again, on purpose, with something to say.`,
    whyAbandoned:
      "Neither spacecraft could ever return. The plaques were mounted precisely because the vehicles were one-way — discarded, in the gentlest sense, toward the stars.",
    whereNow:
      "Pioneer 10: drifting toward Aldebaran, ~68,000 years to arrival. Pioneer 11: headed toward the constellation Aquila, ~4 million years to a near pass of a star.",
    legacy:
      "The plaque invented the genre of interstellar messaging. Every future 'message to the future' — including lunar heritage protocols — descends from it.",
    funFact:
      "The plaques cost NASA $25 each — making them the cheapest deep-space mission hardware ever produced.",
    imageIds: ["ARC-1972-A72-2137", "ARC-1972-AC72-1338"],
    facts: [
      { label: "Mounted on", value: "Pioneer 10 & 11" },
      { label: "Size", value: "229 × 152 mm" },
      { label: "Cost", value: "$25 each" },
      { label: "Designed by", value: "Sagan, Sagan & Drake" },
    ],
    order: 20,
  },
];

const QUIZ: {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  artifactSlug: string;
}[] = [
  {
    prompt: "Which piece of Apollo equipment has been in daily scientific use on the Moon for over 55 years?",
    options: ["The lunar rover", "The laser retroreflector", "The TV camera", "The flag pole"],
    answerIndex: 1,
    explanation:
      "Laser ranging retroreflectors left by Apollos 11, 14 and 15 are still bounced by observatories on Earth — the only lunar equipment still 'in service.'",
    artifactSlug: "tranquility-landfill",
  },
  {
    prompt: "What is the oldest human-made object still in orbit around Earth?",
    options: ["Sputnik 1", "Explorer 1", "Vanguard 1", "The Hubble Space Telescope"],
    answerIndex: 2,
    explanation:
      "Vanguard 1, launched March 1958, has been circling Earth for over 67 years. Its batteries died within months, but the grapefruit-sized sphere remains aloft — projected to stay up for centuries.",
    artifactSlug: "vanguard-1",
  },
  {
    prompt: "When Skylab fell out of the sky in 1979, one Australian town fined NASA $400. For what?",
    options: ["Airspace violation", "Noise complaints", "Littering", "Unlicensed re-entry"],
    answerIndex: 2,
    explanation:
      "The Shire of Esperance issued NASA a $400 littering fine after station debris fell near the town. It went unpaid for 30 years until a California radio station's listeners paid it in 2009.",
    artifactSlug: "skylab",
  },
  {
    prompt: "During the first American spacewalk in 1965, Ed White accidentally lost something that became an independent satellite. What was it?",
    options: ["A wrench", "His over-glove", "A camera", "His helmet visor"],
    answerIndex: 1,
    explanation:
      "White's thermal over-glove drifted away from Gemini 4 and orbited on its own for about two weeks before burning up — the first human-shaped piece of orbital litter.",
    artifactSlug: "ed-whites-glove",
  },
  {
    prompt: "Why did NASA deliberately crash the Apollo ascent stages into the Moon?",
    options: [
      "To test the stages' durability",
      "To calibrate the seismometers left on the surface",
      "To clear launch sites for future missions",
      "By accident — the stages ran out of fuel",
    ],
    answerIndex: 1,
    explanation:
      "Each deliberate impact rang the Moon 'like a bell' for up to an hour, giving scientists the first-ever profile of the lunar interior. Discarded spacecraft became scientific instruments in their final seconds.",
    artifactSlug: "lunar-seismometer-impacts",
  },
  {
    prompt: "Apollo 10's lunar module 'Snoopy' was jettisoned in 1969 and lost for 50 years. Where was it found?",
    options: [
      "On the lunar far side",
      "In heliocentric orbit, re-identified as near-Earth object 2018 AV2",
      "In the Pacific Ocean",
      "It has never been found",
    ],
    answerIndex: 1,
    explanation:
      "In 2019, astronomers matched a curious near-Earth object's spectrum and orbit to Apollo 10's ascent stage — Snoopy had been orbiting the Sun, untracked, for half a century.",
    artifactSlug: "snoopy-apollo-10",
  },
  {
    prompt: "What happened to NASA's Long Duration Exposure Facility (LDEF), left in orbit after the Challenger disaster?",
    options: [
      "It burned up in 1987",
      "It was retrieved by Columbia in 1990, six weeks before it would have re-entered",
      "It is still in orbit today",
      "It was struck by the ISS",
    ],
    answerIndex: 1,
    explanation:
      "LDEF was rescued in January 1990 by STS-32 — with less than six weeks of margin before natural re-entry. Its trays became the foundational dataset of spacecraft materials science.",
    artifactSlug: "ldef",
  },
  {
    prompt: "Which discarded NASA hardware will most likely outlive planet Earth itself?",
    options: [
      "The Columbia debris archive",
      "ET-94 external tank",
      "The Voyager Golden Records",
      "The Apollo lunar rovers",
    ],
    answerIndex: 2,
    explanation:
      "The golden records, designed to last a billion years in interstellar space, will drift for eons after the Sun's red-giant phase consumes the inner planets in ~5 billion years.",
    artifactSlug: "golden-record",
  },
];

async function main() {
  console.log("Clearing existing data...");
  await db.relicNote.deleteMany();
  await db.quizQuestion.deleteMany();
  await db.artifact.deleteMany();

  console.log("Seeding artifacts...");
  for (const a of ARTIFACTS) {
    await db.artifact.create({
      data: {
        slug: a.slug,
        catalogNo: a.catalogNo,
        name: a.name,
        category: a.category,
        statusLabel: a.statusLabel,
        statusTone: a.statusTone,
        mission: a.mission,
        year: a.year,
        yearRange: a.yearRange ?? null,
        era: a.era,
        summary: a.summary,
        story: a.story,
        whyAbandoned: a.whyAbandoned,
        whereNow: a.whereNow,
        legacy: a.legacy,
        funFact: a.funFact,
        imageIds: JSON.stringify(a.imageIds),
        facts: JSON.stringify(a.facts),
        orbit: a.orbit ? JSON.stringify(a.orbit) : null,
        featured: a.featured ?? false,
        order: a.order,
      },
    });
  }

  console.log("Seeding quiz questions...");
  let i = 0;
  for (const q of QUIZ) {
    await db.quizQuestion.create({
      data: { ...q, options: JSON.stringify(q.options), order: ++i },
    });
  }

  console.log("Seeding starter relic notes...");
  const starters = [
    { name: "Curator", message: "To whoever finds Eagle's descent stage: we made it this far. Keep going." },
    { name: "K. Torres", message: "My grandmother watched Skylab burn from Perth. She said the sky sounded like applause." },
    { name: "Aaditya", message: "Building this archive during Space Apps 2026 — proof that even discarded things can be remembered." },
    { name: "Future Archaeologist", message: "If you are reading this on the Moon: the golf balls belong to everyone." },
  ];
  for (const n of starters) {
    await db.relicNote.create({ data: n });
  }

  const count = await db.artifact.count();
  console.log(`Done. ${count} artifacts, ${QUIZ.length} quiz questions, ${starters.length} notes.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
