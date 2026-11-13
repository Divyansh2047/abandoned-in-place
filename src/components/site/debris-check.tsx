"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Archive,
  AlertTriangle,
  Layers,
  Moon,
  NotebookPen,
  Rocket,
  Satellite,
  Sparkles,
  Timer,
  Trash2,
  Waves,
} from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { AnimatedCounter } from "@/components/site/animated-counter";
import type { StatsDTO } from "@/lib/types";

// Approximate growth of the tracked orbital catalog (>10 cm), compiled from
// public NASA Orbital Debris Program Office / ESA environment reports.
const CATALOG = [
  { year: "1960", objects: 50, note: "Sputnik & Explorer era" },
  { year: "1970", objects: 2300, note: "Fragments from ASAT tests & breakups" },
  { year: "1980", objects: 4700, note: "Steady launch traffic" },
  { year: "1990", objects: 7000, note: "Post-Challenger, LEO crowded" },
  { year: "2000", objects: 8900, note: "End of the Cold War launch surge" },
  { year: "2010", objects: 15500, note: "+2007 ASAT test, +2009 Iridium–Cosmos collision" },
  { year: "2020", objects: 21000, note: "Megaconstellation era begins" },
  { year: "2025", objects: 36860, note: "Breakups of 2021–2024 push the catalog" },
];

// The ledger — every line is a real, citable figure with its own footnote.
type LedgerRow = {
  no: string;
  label: string;
  note: string;
  value: number;
  prefix?: string;
  unit: string;
  icon: typeof Satellite;
};

const LEDGER: LedgerRow[] = [
  {
    no: "01",
    label: "Tracked objects over 10 cm",
    note: "Every one is cataloged and followed by radar — and none of them can be steered.",
    value: 36860,
    prefix: "",
    unit: "objects",
    icon: Satellite,
  },
  {
    no: "02",
    label: "Lethal fragments, 1–10 cm",
    note: "Too small to track, big enough to end a mission on impact.",
    value: 1200000,
    unit: "fragments",
    icon: Sparkles,
  },
  {
    no: "03",
    label: "Untraceable flecks, 1 mm–1 cm",
    note: "More than 100 million of them — a paint fleck at orbital speed hits like a grenade.",
    value: 130000000,
    unit: "fragments",
    icon: Waves,
  },
  {
    no: "04",
    label: "Human hardware mass in orbit",
    note: "The combined weight of roughly 90 school buses circling overhead.",
    value: 13000,
    prefix: "~",
    unit: "tonnes",
    icon: Rocket,
  },
  {
    no: "05",
    label: "Fragmentation events since 1957",
    note: "Breakups, explosions and anomalies — the engine that feeds the cascade.",
    value: 650,
    prefix: "",
    unit: "events",
    icon: Timer,
  },
  {
    no: "06",
    label: "Satellites that stopped answering",
    note: "Dead payloads still holding their lanes, with nobody at the wheel.",
    value: 2700,
    prefix: "~",
    unit: "satellites",
    icon: Trash2,
  },
];

// Where the catalog actually lives, by altitude band (approx. share).
const BANDS = [
  {
    name: "Low Earth Orbit",
    alt: "below 2,000 km",
    share: 91,
    value: "≈ 33,000",
    note: "Where the ISS and the megaconstellations live — 9 in 10 tracked objects.",
  },
  {
    name: "Geostationary ring",
    alt: "35,786 km",
    share: 7,
    value: "≈ 2,600",
    note: "Retired satellites parked forever in the graveyard orbit above the equator.",
  },
  {
    name: "GNSS shells (MEO)",
    alt: "≈ 20,200 km",
    share: 2,
    value: "≈ 1,200",
    note: "Navigation constellations fly through this dust twice a day.",
  },
];

const MOON_LEDGER: [string, string][] = [
  ["Trash bags left by Apollo crews", "≈ 96 bags"],
  ["Human hardware on the surface", "≈ 200 tonnes"],
  ["Flags, rovers and plaques", "6 flags · 3 rovers · 1 plaque"],
  ["Natural cleanup mechanism", "none — no wind, no rain, no decay"],
];

const SPEED_FACTS: [string, string][] = [
  ["Impact speed in orbit", "36,000 km/h — closing speed on a collision course"],
  ["Deorbit wait at 400 km", "a few years — drag does the cleaning"],
  ["Deorbit wait at 800 km", "centuries — the crowded shells never self-clean"],
  ["ISS avoidance maneuvers since 1999", "30+ and counting"],
  ["2007 ASAT test fragments", "≈ 3,500 tracked pieces, still up"],
];

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { payload?: { objects: number; note: string } }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-border bg-popover px-3.5 py-2.5 shadow-xl">
      <p className="font-mono text-sm font-semibold text-primary">{label}</p>
      <p className="font-label text-[11px] uppercase tracking-wider text-foreground">
        {p?.objects.toLocaleString()} tracked objects
      </p>
      <p className="mt-1 max-w-[220px] text-[11px] leading-snug text-muted-foreground">{p?.note}</p>
    </div>
  );
}

export function DebrisCheck({ stats }: { stats: StatsDTO | null }) {
  // Log-scale magnitude meters so 130,000,000 doesn't flatten the other rows.
  const meters = useMemo(() => {
    const maxLog = Math.max(...LEDGER.map((r) => Math.log10(r.value + 1)), 1);
    return LEDGER.map((r) => Math.max(8, Math.round((Math.log10(r.value + 1) / maxLog) * 100)));
  }, []);

  return (
    <section
      id="debris"
      aria-label="Debris reality check"
      className="relative border-y border-border/60 bg-card/30 py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="04"
          kicker="Reality Check"
          title="Discards add up. This is the ledger."
          description="Sixty-seven years of arrivals, unpackings and breakups — weighed, cataloged and entered below. Nothing has ever been subtracted from this ledger, and the registry only grows."
        />

        {/* Row 1 — the registry + the curve */}
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          {/* THE LEDGER */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
            className="overflow-hidden rounded-2xl border border-primary/25 bg-background/70"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/25 bg-primary/[0.06] px-4 py-3 sm:px-5">
              <h3 className="flex items-center gap-2 font-label text-[10px] uppercase tracking-widest text-primary">
                <NotebookPen className="h-4 w-4" aria-hidden="true" />
                The ledger · orbital discards
              </h3>
              <Badge variant="outline" className="border-primary/40 font-label text-[9px] uppercase tracking-widest text-primary/80">
                Registry · est. 1957 · NASA ODPO / ESA
              </Badge>
            </div>

            <div className="divide-y divide-border/60">
              {LEDGER.map((row, i) => (
                <motion.div
                  key={row.no}
                  initial={{ opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="group px-4 py-3.5 transition-colors hover:bg-primary/[0.05] sm:px-5"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-secondary/50 transition-colors group-hover:border-primary/50">
                      <row.icon className="h-4 w-4 text-primary/80" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-label text-[9px] uppercase tracking-[0.22em] text-primary/60">
                          ENTRY {row.no}
                        </span>
                        <span className="text-[13.5px] font-semibold leading-tight text-foreground">
                          {row.label}
                        </span>
                      </p>
                      <p className="mt-1 max-w-md text-[11.5px] leading-snug text-muted-foreground">
                        {row.note}
                      </p>
                      <div className="mt-2.5 max-w-md">
                        <div
                          className="relative h-1.5 overflow-hidden rounded-full bg-secondary"
                          role="img"
                          aria-label={`${row.label} relative magnitude meter, ${meters[i]} percent`}
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${meters[i]}%` }}
                            viewport={{ once: true, margin: "-30px" }}
                            transition={{ duration: 1, delay: 0.3 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-gradient-to-r from-primary/35 via-primary/80 to-primary shadow-[0_0_12px_0] shadow-primary/40"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="whitespace-nowrap font-mono text-xl font-bold leading-none text-primary sm:text-2xl">
                        <AnimatedCounter value={row.value} prefix={row.prefix} />
                      </p>
                      <p className="mt-1 font-label text-[9px] uppercase tracking-widest text-muted-foreground/80">
                        {row.unit}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <p className="border-t border-primary/20 bg-primary/[0.04] px-4 py-2.5 text-center font-label text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70 sm:px-5">
              6 entries · figures are approximations · no line has ever been removed
            </p>
          </motion.div>

          {/* THE CURVE + KESSLER */}
          <div className="flex flex-col gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="rounded-2xl border border-border/70 bg-background/60 p-4 sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                  The curve · tracked objects by decade
                </h3>
                <Badge variant="outline" className="border-primary/40 font-label text-[9px] uppercase tracking-widest text-primary">
                  50 → 36,860
                </Badge>
              </div>
              <div className="h-56" role="img" aria-label="Area chart of tracked orbital objects growing from 50 in 1960 to about 37,000 in 2025">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={CATALOG}
                  >
                    <defs>
                      <linearGradient id="amberFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="#fbbf24" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 6" stroke="rgba(235,225,205,0.08)" />
                    <XAxis
                      dataKey="year"
                      tick={{ fill: "rgba(235,225,205,0.55)", fontSize: 11, fontFamily: "ui-monospace" }}
                      axisLine={{ stroke: "rgba(235,225,205,0.15)" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "rgba(235,225,205,0.55)", fontSize: 11, fontFamily: "ui-monospace" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : `${v}`)}
                    />
                    <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#fbbf24", strokeDasharray: "4 4" }} />
                    <Area
                      type="monotone"
                      dataKey="objects"
                      stroke="#fbbf24"
                      strokeWidth={2.5}
                      fill="url(#amberFill)"
                      dot={(props) => {
                        const { cx, cy, index } = props as { cx?: number; cy?: number; index?: number };
                        return (
                          <circle
                            key={index}
                            cx={cx}
                            cy={cy}
                            r={3}
                            fill="#fbbf24"
                            stroke="#fbbf24"
                            strokeWidth={1.5}
                          />
                        );
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-center font-label text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
                hover the curve for what happened each decade — the line has only ever bent up
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="flex-1 rounded-2xl border border-destructive/30 bg-destructive/10 p-5"
            >
              <div className="mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4.5 w-4.5 text-destructive" aria-hidden="true" />
                <h3 className="font-label text-[10px] uppercase tracking-widest text-destructive">
                  Kessler syndrome — the ledger&rsquo;s nightmare
                </h3>
              </div>
              <p className="text-[13px] leading-relaxed text-foreground/85">
                In 1978, NASA scientist Donald Kessler warned that debris collisions could
                cascade — each crash creating fragments that cause more crashes. In 2009,
                Iridium 33 met Cosmos 2251 at 42,000 km/h: one collision, ~2,300 tracked
                fragments. The scenario is no longer science fiction.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-destructive/25 bg-background/50 px-3 py-2">
                  <p className="font-mono text-base font-bold text-destructive">+3,500</p>
                  <p className="font-label text-[8.5px] uppercase tracking-wider text-muted-foreground">
                    fragments from the 2007 ASAT test
                  </p>
                </div>
                <div className="rounded-lg border border-destructive/25 bg-background/50 px-3 py-2">
                  <p className="font-mono text-base font-bold text-destructive">+2,300</p>
                  <p className="font-label text-[8.5px] uppercase tracking-wider text-muted-foreground">
                    fragments from the 2009 Iridium–Cosmos crash
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Row 2 — where it sits, the physics, the Moon, and the museum's own entries */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {/* WHERE IT SITS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-border/70 bg-background/60 p-5"
          >
            <div className="mb-3 flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                Where it sits
              </h3>
            </div>
            <div className="space-y-3.5">
              {BANDS.map((b, i) => (
                <div key={b.name}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[12.5px] font-semibold text-foreground/90">
                      {b.name}
                      <span className="ml-1.5 font-label text-[9px] tracking-wider text-muted-foreground/70">
                        {b.alt}
                      </span>
                    </p>
                    <p className="shrink-0 font-mono text-[12px] font-bold text-primary">{b.value}</p>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${b.share}%` }}
                      viewport={{ once: true, margin: "-30px" }}
                      transition={{ duration: 0.9, delay: 0.2 + i * 0.1 }}
                      className="h-full rounded-full bg-primary/80"
                    />
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{b.note}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 border-t border-border/50 pt-2 font-label text-[8.5px] uppercase tracking-wider text-muted-foreground/70">
              share of the tracked catalog · approx.
            </p>
          </motion.div>

          {/* THE PHYSICS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="rounded-2xl border border-border/70 bg-background/60 p-5"
          >
            <div className="mb-3 flex items-center gap-2">
              <Timer className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                The physics of the problem
              </h3>
            </div>
            <dl className="space-y-2.5">
              {SPEED_FACTS.map(([k, v]) => (
                <div key={k} className="border-b border-border/50 pb-2.5 last:border-0 last:pb-0">
                  <dt className="font-label text-[9.5px] uppercase tracking-wider text-muted-foreground">
                    {k}
                  </dt>
                  <dd className="mt-0.5 text-[12.5px] font-medium leading-snug text-foreground/90">{v}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          {/* THE MOON LEDGER */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="rounded-2xl border border-border/70 bg-background/60 p-5"
          >
            <div className="mb-3 flex items-center gap-2">
              <Moon className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                The Moon&rsquo;s page
              </h3>
            </div>
            <dl className="space-y-2.5">
              {MOON_LEDGER.map(([k, v]) => (
                <div key={k} className="border-b border-border/50 pb-2.5 last:border-0 last:pb-0">
                  <dt className="font-label text-[9.5px] uppercase tracking-wider text-muted-foreground">
                    {k}
                  </dt>
                  <dd className="mt-0.5 text-[12.5px] font-medium leading-snug text-foreground/90">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 rounded-lg border border-primary/25 bg-primary/[0.06] px-3 py-2 text-[11px] leading-snug text-foreground/80">
              Everything ever landed there is still exactly where it was set down — the
              Moon is a museum with no curator and no broom.
            </p>
          </motion.div>

          {/* THIS ARCHIVE — live entries */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="rounded-2xl border border-primary/30 bg-gradient-to-b from-primary/[0.08] to-transparent p-5"
          >
            <div className="mb-3 flex items-center gap-2">
              <Archive className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                This archive&rsquo;s own entries
              </h3>
            </div>
            {stats ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-border/60 bg-background/50 px-3 py-2.5 text-center">
                    <p className="font-mono text-2xl font-bold text-primary">
                      <AnimatedCounter value={stats.artifactCount} />
                    </p>
                    <p className="font-label text-[8.5px] uppercase tracking-wider text-muted-foreground">
                      artifacts cataloged
                    </p>
                  </div>
                  <div className="rounded-lg border border-border/60 bg-background/50 px-3 py-2.5 text-center">
                    <p className="font-mono text-2xl font-bold text-primary">
                      <AnimatedCounter value={stats.noteCount} />
                    </p>
                    <p className="font-label text-[8.5px] uppercase tracking-wider text-muted-foreground">
                      visitor notes pinned
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[12px] leading-snug text-muted-foreground">
                  Documenting the era <span className="font-semibold text-foreground/90">{stats.eraSpan.from}–{stats.eraSpan.to}</span> —
                  real discarded objects with their stories, orbits and fates, plus
                  your messages for the archaeologists who come next.
                </p>
              </>
            ) : (
              <div className="space-y-2">
                <div className="h-14 animate-pulse rounded-lg bg-secondary/50" />
                <div className="h-14 animate-pulse rounded-lg bg-secondary/50" />
                <div className="h-10 animate-pulse rounded-lg bg-secondary/50" />
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
