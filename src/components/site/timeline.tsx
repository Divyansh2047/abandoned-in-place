"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, MapPin, Sparkles } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import type { TimelineItem } from "@/lib/types";
import { CATEGORY_META } from "@/lib/types";
import { NasaImage } from "@/components/site/nasa-image";
import { SectionHeading } from "@/components/site/section-heading";
import type { Gesture } from "@/components/site/astronaut-model";

const AstronautModel = dynamic(() => import("@/components/site/astronaut-model"), { ssr: false });

const CATEGORY_FLAVOR: Record<string, string> = {
  LUNAR: "Still up there, gathering moondust and quiet dignity.",
  ORBITAL: "Technically still falling — sideways, forever.",
  REENTRY: "It came home the hard way — as a fireball.",
  MUSEUM: "Rescued, restored, and now posing behind glass.",
  GROUND: "You can still visit the rust where it happened.",
  INTERSTELLAR: "Outliving us all, one light-year at a time.",
};

const PANEL_INTRO =
  "Suit up, groundling. I am posted at this wing — scroll the spine and I will brief you at every stop.";

/** EVA-1's two-part narration for a timeline stop. */
function narrationFor(item: TimelineItem): string[] {
  const flavor = CATEGORY_FLAVOR[item.category] ?? "A true story of leaving things behind.";
  return [
    `${item.name}, ${item.year}. ${item.summary}`,
    `${flavor} Official status: ${item.statusLabel.toLowerCase()}.`,
  ];
}

export function Timeline({
  items,
  onOpen,
}: {
  items: TimelineItem[];
  onOpen: (slug: string) => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [lineIdx, setLineIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [gesture, setGesture] = useState<Gesture>("idle");
  const [signal, setSignal] = useState(0);
  const typeTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const active = activeIdx >= 0 ? items[activeIdx] : null;
  const lines = active ? narrationFor(active) : null;
  const currentLine = lines ? lines[lineIdx] ?? lines[0] : PANEL_INTRO;

  const fire = useCallback((g: Gesture) => {
    setGesture(g);
    setSignal((s) => s + 1);
  }, []);

  const typeLine = useCallback((full: string, speed = 12) => {
    setTyped("");
    let i = 0;
    if (typeTimer.current) clearInterval(typeTimer.current);
    typeTimer.current = setInterval(() => {
      i += 1;
      setTyped(full.slice(0, i));
      if (i >= full.length && typeTimer.current) {
        clearInterval(typeTimer.current);
        typeTimer.current = null;
      }
    }, speed);
  }, []);

  // Track which stop is passing the reading line; EVA-1 briefs on each.
  useEffect(() => {
    const lis = listRef.current?.querySelectorAll<HTMLElement>("li[data-idx]") ?? [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.idx);
            setActiveIdx(idx);
            setLineIdx(0);
            typeLine(narrationFor(items[idx])[0]);
            fire("burst");
          }
        }
      },
      { rootMargin: "-38% 0px -48% 0px", threshold: 0 }
    );
    lis.forEach((li) => observer.observe(li));
    return () => {
      observer.disconnect();
      if (typeTimer.current) {
        clearInterval(typeTimer.current);
        typeTimer.current = null;
      }
    };
  }, [items, typeLine, fire]);

  const jump = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(items.length - 1, idx));
    listRef.current
      ?.querySelector<HTMLElement>(`li[data-idx="${clamped}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [items.length]);

  const moreFromEVA = useCallback(() => {
    if (!active) return;
    const next = (lineIdx + 1) % lines!.length;
    setLineIdx(next);
    typeLine(lines![next], 12);
    fire("spin");
  }, [active, lineIdx, lines, typeLine, fire]);

  return (
    <section
      id="timeline"
      aria-label="Timeline of discarded equipment"
      className="relative border-y border-border/60 bg-card/30 py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="02"
          kicker="Six Decades"
          title="1958 → today: a timeline of letting go"
          description="One spine, twenty stops. Scroll down the decades — every stop is a real object, and EVA-1 narrates as you pass."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* ── Mobile narrator strip ── */}
          <div className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 to-transparent p-3 lg:hidden">
            <div className="relative h-20 w-16 shrink-0">
              <Canvas camera={{ position: [0, 0.35, 4.4], fov: 40 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} style={{ background: "transparent" }}>
                <ambientLight intensity={0.9} />
                <directionalLight position={[3, 4, 5]} intensity={1.3} />
                <pointLight position={[-3, -2, 3]} intensity={5} color="#e9c46a" distance={12} />
                <AstronautModel gesture={gesture} signal={signal} />
              </Canvas>
            </div>
            <div className="min-w-0">
              <p className="font-label text-[9px] uppercase tracking-widest text-primary">EVA-1 · Wing narrator</p>
              <p className="mt-1 line-clamp-3 text-[12px] leading-relaxed text-foreground/85">{typed || PANEL_INTRO}</p>
            </div>
          </div>

          {/* ── Vertical spine ── */}
          <ol
            ref={listRef}
            className="relative ml-3 space-y-12 border-l-2 border-border/60 pl-6 sm:ml-6 sm:pl-10"
            role="list"
            aria-label="Chronological list of discarded equipment"
          >
            {items.map((item, i) => {
              const meta = CATEGORY_META[item.category];
              const decade = Math.floor(item.year / 10) * 10;
              const showDecade = i === 0 || Math.floor(items[i - 1].year / 10) * 10 !== decade;
              const isActive = i === activeIdx;
              const decadeCount = items.filter((x) => Math.floor(x.year / 10) * 10 === decade).length;
              return (
                <li key={item.slug} data-idx={i} className="relative scroll-mt-28">
                  {/* Spine node */}
                  <span
                    className={`absolute -left-[35px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 sm:-left-[47px] ${
                      isActive ? "border-primary bg-primary/30" : "border-border bg-secondary"
                    }`}
                    aria-hidden="true"
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                    {isActive && (
                      <span className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
                    )}
                  </span>

                  {showDecade && (
                    <div className="mb-4 flex items-center gap-2.5">
                      <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-label text-[10px] uppercase tracking-widest text-primary">
                        The {decade}s
                      </span>
                      <span className="font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                        {decadeCount} discard{decadeCount === 1 ? "" : "s"}
                      </span>
                    </div>
                  )}

                  <motion.article
                    initial={{ opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5 }}
                    className={`catalog-card group overflow-hidden rounded-xl border bg-card/80 transition-colors ${
                      isActive ? "border-primary/50 shadow-[0_0_0_1px_rgba(233,196,106,0.25)]" : "border-border/70"
                    }`}
                  >
                    <button
                      onClick={() => onOpen(item.slug)}
                      className="flex w-full flex-col text-left sm:flex-row"
                      aria-label={`Open timeline story: ${item.name}`}
                    >
                      <div className="relative h-44 w-full shrink-0 overflow-hidden sm:h-auto sm:w-52">
                        <NasaImage
                          nasaId={item.imageId}
                          alt={item.name}
                          size="medium"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, 208px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-transparent to-transparent sm:bg-gradient-to-r" />
                        <div className="absolute bottom-2 left-3 flex items-baseline gap-2 sm:bottom-3">
                          <span className="font-mono text-3xl font-bold text-primary drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                            {item.year}
                          </span>
                          {item.yearRange && (
                            <span className="font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                              → {item.yearRange.split("–")[1] ?? ""}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                            {item.catalogNo}
                          </p>
                          <span
                            className="rounded-md px-2 py-0.5 font-label text-[9px] uppercase tracking-widest"
                            style={{ backgroundColor: `${meta.color}22`, color: meta.color }}
                          >
                            {meta.short}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-base font-semibold leading-snug sm:text-lg">{item.name}</h3>
                        <p className="mt-2 line-clamp-3 flex-1 text-[13px] leading-relaxed text-muted-foreground">
                          {item.summary}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-label text-[9px] uppercase tracking-widest text-primary/90">
                            <MapPin className="h-3 w-3" aria-hidden="true" />
                            {item.statusLabel}
                          </span>
                          <span className="font-label text-[9px] uppercase tracking-widest text-muted-foreground transition-colors group-hover:text-primary">
                            Open file →
                          </span>
                        </div>
                      </div>
                    </button>
                  </motion.article>
                </li>
              );
            })}
          </ol>

          {/* ── Sticky EVA-1 narrator (desktop) ── */}
          <aside aria-label="EVA-1 timeline narrator" className="hidden lg:block">
            <div className="sticky top-24 overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-b from-primary/10 via-card/40 to-transparent">
              <div className="relative h-[180px]">
                <Canvas
                  camera={{ position: [0, 0.35, 4], fov: 40 }}
                  dpr={[1, 1.75]}
                  gl={{ alpha: true, antialias: true }}
                  style={{ background: "transparent" }}
                >
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[3, 4, 5]} intensity={1.35} />
                  <pointLight position={[-3, -2, 3]} intensity={5} color="#e9c46a" distance={12} />
                  <directionalLight position={[-2, 1, -3]} intensity={0.4} color="#b08968" />
                  <AstronautModel gesture={gesture} signal={signal} />
                </Canvas>
                <div className="pointer-events-none absolute inset-x-8 bottom-2 h-5 rounded-full bg-primary/15 blur-lg" aria-hidden="true" />
                {active && (
                  <span className="absolute right-3 top-3 rounded-full border border-border/70 bg-background/80 px-2.5 py-1 font-label text-[9px] uppercase tracking-widest text-muted-foreground backdrop-blur">
                    Stop {String(activeIdx + 1).padStart(2, "0")} / {items.length}
                  </span>
                )}
              </div>

              <div className="border-t border-border/60 p-5">
                <p className="font-label text-[9px] uppercase tracking-widest text-primary">
                  EVA-1 · Wing narrator
                  {active && (
                    <span className="ml-2 text-muted-foreground">{active.mission}</span>
                  )}
                </p>
                <p className="mt-2 min-h-[120px] text-[13px] leading-relaxed text-foreground/90">
                  {typed}
                  <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse bg-primary" aria-hidden="true" />
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    onClick={moreFromEVA}
                    className="inline-flex items-center gap-1.5 font-label text-[9px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" /> More from EVA-1
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => jump(activeIdx - 1)}
                      disabled={activeIdx <= 0}
                      className="flex h-7 w-7 items-center justify-center rounded border border-border/70 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
                      aria-label="Previous timeline stop"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => jump(activeIdx + 1)}
                      disabled={activeIdx < 0 || activeIdx >= items.length - 1}
                      className="flex h-7 w-7 items-center justify-center rounded border border-border/70 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
                      aria-label="Next timeline stop"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
