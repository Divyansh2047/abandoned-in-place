"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { OrbitParams } from "@/lib/types";
import { SectionHeading } from "@/components/site/section-heading";

type OrbitingObject = OrbitParams & {
  slug: string;
  name: string;
  year: number;
  status: string;
  note: string;
};

/**
 * Orbit Theater — a stylized 2-D visualization of NASA's discarded equipment
 * still circling Earth (and the Sun). Objects marked `dead` decayed years ago
 * and appear as fading ghosts; live objects orbit forever, like the real ones.
 */
export function OrbitTheater({
  objects,
  onOpen,
}: {
  objects: OrbitingObject[];
  onOpen: (slug: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<OrbitingObject | null>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const pausedRef = useRef(false);
  const speedRef = useRef(1);
  const hoverRef = useRef<string | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    hoverRef.current = hovered;
  }, [hovered]);

  const liveObjects = useMemo(() => objects.filter((o) => !o.dead), [objects]);
  const ghostObjects = useMemo(() => objects.filter((o) => o.dead), [objects]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let t = 0;

    // pointer state in canvas coords (CSS pixels)
    const pointer = { x: -1, y: -1 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const cx = () => width / 2;
    const cy = () => height / 2;
    const baseR = () => Math.min(width, height) * 0.46;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      pointer.x = -1;
      pointer.y = -1;
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    // Map params: o.r in [0.6..1.05] of baseR
    const drawOrbitPath = (o: OrbitingObject, alpha: number) => {
      const R = baseR() * o.r;
      ctx.save();
      ctx.translate(cx(), cy());
      ctx.rotate(o.tilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, R, R * (0.35 + 0.12 * (o.r % 0.5)), 0, 0, Math.PI * 2);
      if (o.dead) {
        ctx.setLineDash([4, 6]);
      }
      ctx.strokeStyle =
        o.dead
          ? `rgba(160, 150, 140, ${alpha * 0.5})`
          : `rgba(251, 191, 36, ${alpha * 0.35})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    };

    const objectPos = (o: OrbitingObject, tOffset = 0) => {
      const R = baseR() * o.r;
      const ry = R * (0.35 + 0.12 * (o.r % 0.5));
      const angle = (t - tOffset) * o.speed * 0.35 + o.r * 9.7;
      const x = Math.cos(angle) * R;
      const y = Math.sin(angle) * ry;
      // rotate by tilt
      const xr = x * Math.cos(o.tilt) - y * Math.sin(o.tilt);
      const yr = x * Math.sin(o.tilt) + y * Math.cos(o.tilt);
      return { x: cx() + xr, y: cy() + yr };
    };

    const draw = () => {
      if (!pausedRef.current && !reduced) t += 0.016 * speedRef.current;
      ctx.clearRect(0, 0, width, height);

      // Deep-space vignette
      const bgGrad = ctx.createRadialGradient(cx(), cy(), 10, cx(), cy(), baseR() * 1.35);
      bgGrad.addColorStop(0, "rgba(28, 22, 16, 0.9)");
      bgGrad.addColorStop(1, "rgba(10, 8, 6, 0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Earth
      const earthR = baseR() * 0.16;
      const earthGrad = ctx.createRadialGradient(
        cx() - earthR * 0.4,
        cy() - earthR * 0.4,
        earthR * 0.2,
        cx(),
        cy(),
        earthR
      );
      earthGrad.addColorStop(0, "#8a6a3f");
      earthGrad.addColorStop(0.55, "#5f4a2c");
      earthGrad.addColorStop(1, "#241c11");
      ctx.beginPath();
      ctx.arc(cx(), cy(), earthR, 0, Math.PI * 2);
      ctx.fillStyle = earthGrad;
      ctx.fill();
      // atmosphere rim
      ctx.beginPath();
      ctx.arc(cx(), cy(), earthR + 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // label
      ctx.font = "10px ui-monospace, monospace";
      ctx.fillStyle = "rgba(235, 225, 205, 0.75)";
      ctx.textAlign = "center";
      ctx.fillText("EARTH", cx(), cy() + earthR + 18);

      // orbits + objects
      for (const o of [...liveObjects, ...ghostObjects]) {
        const isHover = hoverRef.current === o.slug;
        const isSelected = selected?.slug === o.slug;
        drawOrbitPath(o, isHover || isSelected ? 1 : 0.7);

        const pos = objectPos(o);

        // ghost decay trail
        if (o.dead) {
          for (let g = 1; g <= 6; g++) {
            const gp = objectPos(o, g * 0.12);
            const fade = (1 - g / 7) * 0.25;
            ctx.beginPath();
            ctx.arc(gp.x, gp.y, 2.2 - g * 0.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(200, 190, 180, ${fade})`;
            ctx.fill();
          }
        }

        // object dot
        const dotR = isHover || isSelected ? 6 : 4.2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, dotR, 0, Math.PI * 2);
        ctx.fillStyle = o.color;
        ctx.shadowColor = o.color;
        ctx.shadowBlur = isHover || isSelected ? 18 : 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        if (o.dead) {
          ctx.globalAlpha = 0.55;
        }

        // hover label
        if (isHover || isSelected) {
          ctx.font = "600 11px ui-monospace, monospace";
          const label = o.name;
          const tw = ctx.measureText(label).width;
          const lx = Math.min(Math.max(pos.x, tw / 2 + 14), width - tw / 2 - 14);
          const ly = Math.max(pos.y - 18, 16);
          ctx.beginPath();
          ctx.roundRect(lx - tw / 2 - 8, ly - 11, tw + 16, 20, 6);
          ctx.fillStyle = "rgba(20, 16, 12, 0.92)";
          ctx.fill();
          ctx.strokeStyle = o.color;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = "#f5ead8";
          ctx.textAlign = "center";
          ctx.fillText(label, lx, ly + 3.5);
        }
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(draw);
    };

    // Hit testing for hover/click
    const hitTest = () => {
      for (const o of [...liveObjects, ...ghostObjects]) {
        const pos = objectPos(o);
        const dx = pointer.x - pos.x;
        const dy = pointer.y - pos.y;
        if (dx * dx + dy * dy < 14 * 14) return o;
      }
      return null;
    };

    const interval = setInterval(() => {
      const hit = pointer.x >= 0 ? hitTest() : null;
      setHovered(hit ? hit.slug : null);
      canvas.style.cursor = hit ? "pointer" : "default";
    }, 90);

    const onClick = () => {
      const hit = hitTest();
      if (hit) setSelected(hit);
    };
    canvas.addEventListener("click", onClick);

    draw();
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, [liveObjects, ghostObjects, selected]);

  return (
    <section id="orbit" aria-label="Orbit theater visualization" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="03"
          kicker="Orbit Theater"
          title="The junkyard above your head, right now"
          description="A live simulation of NASA's discarded equipment still circling Earth — and the ghosts that already burned up. Hover an object to identify it; click to open its full story."
        />

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Canvas */}
          <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-[#0d0a07]">
            <canvas
              ref={canvasRef}
              className="h-[420px] w-full sm:h-[520px]"
              aria-label="Interactive orbital map of discarded NASA equipment"
              role="img"
            />
            <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-border/60 bg-background/70 px-3 py-2 backdrop-blur">
              <p className="font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                Stylized view · not to scale
              </p>
            </div>
            <div className="absolute bottom-4 right-4 flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label={paused ? "Resume animation" : "Pause animation"}
                onClick={() => setPaused((p) => !p)}
                className="h-9 w-9 border-border/60 bg-background/70 backdrop-blur"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Reset speed"
                onClick={() => {
                  speedRef.current = 1;
                  setPaused(false);
                }}
                className="h-9 w-9 border-border/60 bg-background/70 backdrop-blur"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 flex flex-wrap gap-2">
              <Badge
                variant="outline"
                className="border-e9c46a/40 bg-background/70 font-label text-[9px] uppercase tracking-widest text-[#f2d68a] backdrop-blur"
              >
                ● Still orbiting
              </Badge>
              <Badge
                variant="outline"
                className="border-border/60 bg-background/70 font-label text-[9px] uppercase tracking-widest text-muted-foreground backdrop-blur"
              >
                ◌ Decayed / recovered
              </Badge>
            </div>
          </div>

          {/* Side panel */}
          <div className="flex flex-col gap-4">
            {selected ? (
              <motion.div
                key={selected.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="catalog-card rounded-2xl border border-primary/30 bg-card/70 p-6"
              >
                <p className="font-label text-[9px] uppercase tracking-widest text-primary">
                  Selected object
                </p>
                <h3 className="mt-2 text-lg font-semibold leading-snug">{selected.name}</h3>
                <p className="mt-1 font-label text-[10px] uppercase tracking-wider text-muted-foreground">
                  {selected.status} · {selected.year}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{selected.note}</p>
                <Button
                  onClick={() => onOpen(selected.slug)}
                  className="mt-5 bg-primary font-label text-[10px] uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                >
                  Read the full story
                </Button>
              </motion.div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border/70 p-6">
                <p className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                  Click any orbiting object
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  The amber dots are real NASA equipment still in orbit decades after being
                  abandoned. The faded ghosts burned up in the atmosphere — hover to see
                  when.
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-border/70 bg-card/50 p-5">
              <h3 className="mb-3 font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                Objects on the map
              </h3>
              <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-2">
                {objects.map((o) => (
                  <li key={o.slug}>
                    <button
                      onClick={() => setSelected(o)}
                      onMouseEnter={() => setHovered(o.slug)}
                      onMouseLeave={() => setHovered(null)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        selected?.slug === o.slug ? "bg-accent" : "hover:bg-accent/60"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${o.dead ? "opacity-50" : ""}`}
                        style={{ backgroundColor: o.color, boxShadow: `0 0 8px ${o.color}` }}
                        aria-hidden="true"
                      />
                      <span className="flex-1 truncate text-[13px] text-foreground">{o.label}</span>
                      <span className="font-label text-[9px] uppercase tracking-wider text-muted-foreground">
                        {o.dead ? "GONE" : "LIVE"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
