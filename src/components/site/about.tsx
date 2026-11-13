"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Satellite, Database, Camera, BrainCircuit } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";

const DATA_SOURCES = [
  {
    icon: Camera,
    name: "NASA Image and Video Library",
    detail: "images.nasa.gov / images-api.nasa.gov — every artifact photograph in the archive is a real cataloged asset, fetched live with its NASA ID.",
  },
  {
    icon: Database,
    name: "NASA Open Data & Reports",
    detail: "Orbital debris environment figures from NASA Orbital Debris Program Office and ESA public reporting, simplified for storytelling.",
  },
  {
    icon: BrainCircuit,
    name: "AI-assisted curation",
    detail: "Story drafts and hero artwork were AI-assisted, then hand-edited for historical accuracy. AI illustrations are used only where photography does not exist.",
  },
];

export function About() {
  return (
    <section id="about" aria-label="About the project" className="border-y border-border/60 bg-card/30 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="08"
          kicker="About the Project"
          title="Built for NASA Space Apps 2026"
          description="This archive answers the 'NASA's Discarded Equipment Storytelling' challenge: use NASA's open data to tell the stories of hardware humanity left behind — and what those discards say about us."
        />

        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-2xl border border-border/70"
          >
            <img
              src="/generated/about-vault.jpg"
              alt="Illustration: a dark museum vault displaying discarded spacecraft hardware under amber spotlights"
              className="h-full min-h-64 w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <h3 className="font-label text-[10px] uppercase tracking-widest text-primary">
                The pitch
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-foreground/90">
                Space history is usually told through what came back — the capsules in
                museums, the crews on stamps. But the fullest story is in what stayed
                behind: the landers on the Moon, the gloves in orbit, the stations that
                fell as fireballs. Discarded equipment is the raw, unglamorous diary of
                spaceflight. We built it a museum.
              </p>
            </div>
          </motion.div>

          <div className="flex flex-col gap-4">
            {DATA_SOURCES.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="rounded-2xl border border-border/70 bg-background/60 p-5"
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                    <s.icon className="h-4 w-4 text-primary" aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-semibold">{s.name}</h3>
                </div>
                <p className="text-[13px] leading-relaxed text-muted-foreground">{s.detail}</p>
              </motion.div>
            ))}

            <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                  <Satellite className="h-4 w-4 text-primary" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-semibold">Team & build</h3>
              </div>
              <Separator className="mb-3 opacity-60" />
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                Built during the 2026 NASA Space Apps Challenge. Next.js 16 + TypeScript +
                Tailwind + Prisma; orbital art, live NASA data, and a lot of respect for
                the people who left things behind on purpose.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Storytelling", "Data Visualization", "Space Heritage", "Open Science"].map((t) => (
                  <Badge key={t} variant="outline" className="border-border/70 font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
