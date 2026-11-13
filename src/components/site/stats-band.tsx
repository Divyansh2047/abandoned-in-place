"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Landmark, Moon, Satellite, Timer, Trash2, Waves } from "lucide-react";
import type { StatsDTO } from "@/lib/types";
import { AnimatedCounter } from "@/components/site/animated-counter";

// One lucide dial icon per FIG plate — museum-specimen style.
const FACT_ICONS = [Timer, Satellite, Waves, Trash2, Moon, Landmark];

function parseNumeric(value: string): number {
  const n = parseFloat(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function StatsBand({ stats }: { stats: StatsDTO | null }) {
  const facts = stats?.bigFacts ?? [];

  // Relative-magnitude meters (log scale) — otherwise the 1.2M fragments row
  // would flatten every other number into invisibility.
  const meters = useMemo(() => {
    const nums = facts.map((f) => parseNumeric(f.value));
    const maxLog = Math.max(...nums.map((n) => Math.log10(n + 1)), 1);
    return nums.map((n) => Math.max(7, Math.round((Math.log10(n + 1) / maxLog) * 100)));
  }, [facts]);

  return (
    <section
      id="scale"
      aria-label="The scale of the discard"
      className="relative border-y border-border/60 bg-card/40"
    >
      <div className="blueprint-grid absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col items-center text-center"
        >
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 font-label text-[10px] uppercase tracking-widest text-primary"
          >
            The Scale
          </Badge>
          <h2 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Before the stories,{" "}
            <span className="text-glow-amber text-primary">the numbers.</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Six plates, one habit: humanity arrives, unpacks, and lets the packing
            materials drift.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(facts.length ? facts : Array.from({ length: 6 }, () => null)).map((f, i) =>
            f ? (
              <motion.article
                key={i}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className="catalog-card group relative overflow-hidden rounded-xl border border-border/70 bg-background/70 p-6 backdrop-blur-sm"
              >
                {/* plate corner index */}
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-primary/10 transition-colors group-hover:border-primary/60">
                    {(() => {
                      const Icon = FACT_ICONS[i % FACT_ICONS.length];
                      return <Icon className="h-4 w-4 text-primary" strokeWidth={1.6} aria-hidden="true" />;
                    })()}
                  </span>
                  <span className="font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                    FIG. {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <p className="text-4xl font-bold tracking-tight text-primary sm:text-[2.6rem] sm:leading-tight">
                  {typeof f.value === "string" && /[a-zA-Z~]/.test(f.value) ? (
                    f.value
                  ) : (
                    <AnimatedCounter value={Number(f.value.replace(/,/g, ""))} compact />
                  )}
                  {f.suffix && (
                    <span className="ml-1.5 text-lg font-medium text-muted-foreground">{f.suffix}</span>
                  )}
                </p>
                <p className="mt-2 min-h-[40px] text-sm leading-relaxed text-muted-foreground">{f.label}</p>

                {/* log-scale magnitude meter */}
                <div className="mt-5">
                  <div
                    className="relative h-1.5 overflow-hidden rounded-full bg-secondary"
                    role="img"
                    aria-label={`Relative magnitude meter, ${meters[i] ?? 7} percent`}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${meters[i] ?? 7}%` }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 1.1, delay: 0.25 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-primary/35 via-primary/80 to-primary shadow-[0_0_12px_0] shadow-primary/50"
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="font-label text-[8px] uppercase tracking-[0.22em] text-muted-foreground/70">
                      Relative magnitude · log scale
                    </span>
                    <span className="font-label text-[8px] tracking-widest text-primary/60">
                      {meters[i] ?? 7}%
                    </span>
                  </div>
                </div>
              </motion.article>
            ) : (
              <div key={i} className="h-48 animate-pulse rounded-xl border border-border/50 bg-secondary/40" />
            )
          )}
        </div>

        <p className="mt-8 text-center font-label text-[9px] uppercase tracking-[0.22em] text-muted-foreground/70">
          Estimates from NASA / ESA public orbital-debris reporting
        </p>
      </div>
    </section>
  );
}
