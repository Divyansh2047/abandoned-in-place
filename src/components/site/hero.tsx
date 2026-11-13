"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowRight, GraduationCap } from "lucide-react";
import { Starfield } from "@/components/site/starfield";

// The Entrance Hall backdrop: a full-bleed 3D Martian colony — rovers
// crossing the regolith, aliens wandering between the domes. Client-only.
const MarsColonyScene = dynamic(() => import("@/components/site/mars-colony"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#1a0f0b]" />,
});

export function Hero() {
  // Parallax: the colony recedes slower than the content while descending.
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 900], [0, 150]);
  const contentY = useTransform(scrollY, [0, 560], [0, -70]);
  const contentOpacity = useTransform(scrollY, [0, 560], [1, 0]);

  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden text-center"
    >
      {/* ── Living backdrop: the 3D Mars colony IS the background ── */}
      <motion.div style={{ y: bgY }} className="absolute inset-0" aria-hidden="true">
        <div
          role="img"
          aria-label="Animated Martian colony at dusk: habitat domes glowing, a rocket garden of retired fleet, rovers and a cargo hauler crossing the regolith, a patrol drone overhead, small aliens wandering between modules"
          className="absolute inset-0"
        >
          <MarsColonyScene />
        </div>
        {/* Centered stage spotlight — darkens the middle band for the headline,
            leaves the colony flanks and the highway fully visible. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_64%_56%_at_50%_50%,oklch(0.10_0.008_75/0.66)_0%,oklch(0.10_0.008_75/0.42)_44%,transparent_76%)]" />
        {/* Legibility veils — bottom fade into the next wing, soft top */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-transparent to-background" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background/80 to-transparent" />
      </motion.div>
      <Starfield className="z-[1] opacity-50" />

      {/* ── Content — dead centre of the composition ── */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-20 sm:px-6"
      >
        {/* The wordmark: museum-sign reveal + amber neon flicker */}
        <h1 className="text-[clamp(3.4rem,13.5vw,9.5rem)] font-bold leading-[0.94] tracking-[-0.015em] [text-shadow:0_2px_32px_rgba(8,4,2,0.9),0_1px_8px_rgba(8,4,2,0.95)]">
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={{ y: "112%" }}
              animate={{ y: 0 }}
              transition={{ delay: 0.3, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="block uppercase text-[#f4ecdb]"
            >
              Abandoned
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-2">
            <motion.span
              initial={{ y: "112%" }}
              animate={{ y: 0 }}
              transition={{ delay: 0.45, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="neon-sign text-glow-amber block uppercase text-primary"
            >
              in Place
            </motion.span>
          </span>
        </h1>

        {/* Intro */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-2xl text-balance text-[15px] leading-relaxed text-[#e8dcc4]/90 [text-shadow:0_1px_12px_rgba(8,4,2,0.95),0_0_28px_rgba(8,4,2,0.6)] sm:text-lg"
        >
          NASA has spent seven decades leaving things behind — on the Moon, in orbit, in
          museums, and beyond the stars. This is a museum for everything it never brought
          home: the discarded landers, lost gloves, falling stations, and golden messages
          that tell humanity&rsquo;s real space story.
        </motion.p>

        {/* CTAs — one way into the archive, one straight into Flight School */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href="#exhibits"
            className="sheen relative inline-flex items-center gap-2 overflow-hidden rounded-md bg-primary px-6 py-3.5 font-label text-xs uppercase tracking-wider text-primary-foreground shadow-[0_10px_36px_-10px] shadow-primary/60 transition-transform duration-300 hover:-translate-y-0.5"
          >
            Explore the Archive
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("eva:flight-school"))}
            className="inline-flex items-center gap-2 rounded-md border border-border/80 bg-background/40 px-6 py-3.5 font-label text-xs uppercase tracking-wider text-foreground backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/10 hover:text-primary"
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Flight School
          </button>
        </motion.div>
      </motion.div>

      {/* Scroll cue — pinned to the bottom edge so the wordmark owns the centre */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="absolute inset-x-0 bottom-6 z-10 flex justify-center"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="flex flex-col items-center gap-3"
        >
          <span className="relative block h-10 w-px overflow-hidden bg-border" aria-hidden="true">
            <span className="cue-dot absolute left-0 top-0 block h-4 w-px bg-primary" />
          </span>
          <a
            href="#scale"
            className="inline-flex items-center gap-2 font-label text-[10px] uppercase tracking-[0.24em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
            Descend into the museum
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
