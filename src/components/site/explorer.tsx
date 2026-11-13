"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ChevronDown, Search, MapPin, ArrowUpRight } from "lucide-react";
import type { ArtifactDTO } from "@/lib/types";
import { CATEGORY_META } from "@/lib/types";
import { NasaImage } from "@/components/site/nasa-image";
import { ArtifactDialog } from "@/components/site/artifact-dialog";
import { SectionHeading } from "@/components/site/section-heading";

const FILTERS = [
  { key: "ALL", label: "All Exhibits" },
  ...Object.keys(CATEGORY_META).map((k) => ({
    key: k,
    label: CATEGORY_META[k].label,
  })),
];

function StatusChip({ tone, label }: { tone: string; label: string }) {
  const tones: Record<string, string> = {
    lunar: "border-d4a373/50 bg-[#d4a373]/10 text-[#e8c39e]",
    orbital: "border-e9c46a/50 bg-[#e9c46a]/10 text-[#f2d68a]",
    gone: "border-e76f51/50 bg-[#e76f51]/10 text-[#f1a08b]",
    museum: "border-8ab17d/50 bg-[#8ab17d]/10 text-[#b5d0a9]",
    ground: "border-b08968/50 bg-[#b08968]/10 text-[#d3b493]",
    eternal: "border-f2cc8f/50 bg-[#f2cc8f]/10 text-[#f8e3b5]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-label text-[9px] uppercase tracking-widest ${
        tones[tone] ?? tones.orbital
      }`}
    >
      <MapPin className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}

export function Explorer({ artifacts }: { artifacts: ArtifactDTO[] }) {
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ArtifactDTO | null>(null);
  // The catalog is shelved eight cards at a time — Show More brings out the
  // next eight, and the click after that unshelves everything left.
  const [visibleCount, setVisibleCount] = useState(8);

  // A fresh filter or search always starts from the first shelf of eight —
  // reset right in the handlers that cause the change, no effect needed.
  const applyFilter = (f: string) => {
    setFilter(f);
    setVisibleCount(8);
  };
  const applyQuery = (q: string) => {
    setQuery(q);
    setVisibleCount(8);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return artifacts.filter((a) => {
      const matchCat = filter === "ALL" || a.category === filter;
      const matchQ =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.mission.toLowerCase().includes(q) ||
        a.era.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [artifacts, filter, query]);

  const shown = filtered.slice(0, visibleCount);
  const remaining = filtered.length - shown.length;

  // The deep-space backdrop measures the wing anchors from the real DOM —
  // after the grid grows, nudge it to re-measure so the journey stays true.
  const revealMore = () => {
    setVisibleCount((v) => (filtered.length - v > 8 ? v + 8 : filtered.length));
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
      window.setTimeout(() => window.dispatchEvent(new Event("resize")), 350);
    });
  };

  return (
    <section id="exhibits" aria-label="Exhibit explorer" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="01"
          kicker="The Catalog"
          title="Twenty stories of what we left behind"
          description="Filter the archive by where the equipment ended up. Every card is a real artifact, illustrated with imagery from NASA's own library."
        />

        {/* Controls */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter exhibits by category"
            className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
          >
            {FILTERS.map((f) => {
              const count =
                f.key === "ALL"
                  ? artifacts.length
                  : artifacts.filter((a) => a.category === f.key).length;
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => applyFilter(f.key)}
                  className={`whitespace-nowrap rounded-full border px-4 py-2 font-label text-[10px] uppercase tracking-wider transition-all sm:text-[11px] ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {f.label}
                  <span className={`ml-1.5 ${active ? "text-primary-foreground/70" : "text-primary/60"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => applyQuery(e.target.value)}
              placeholder="Search exhibits…"
              aria-label="Search exhibits"
              className="border-border/70 bg-card/60 pl-9"
            />
          </div>
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((a, i) => {
            const meta = CATEGORY_META[a.category];
            return (
              <motion.article
                layout
                key={a.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.45, delay: Math.min(i % 8, 4) * 0.05 }}
              >
                <button
                  onClick={() => setSelected(a)}
                  className="catalog-card group flex h-full w-full flex-col overflow-hidden rounded-xl border border-border/70 bg-card/70 text-left"
                  aria-label={`Open exhibit: ${a.name}`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <NasaImage
                      nasaId={a.imageIds[0]}
                      alt={a.name}
                      size="medium"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-md bg-background/85 px-2 py-1 font-label text-[9px] uppercase tracking-widest text-foreground backdrop-blur">
                      {a.catalogNo}
                    </span>
                    <span
                      className="absolute right-3 top-3 rounded-md px-2 py-1 font-label text-[9px] uppercase tracking-widest backdrop-blur"
                      style={{ backgroundColor: `${meta.color}22`, color: meta.color }}
                    >
                      {meta.short}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                      {a.mission} · {a.yearRange ?? a.year}
                    </p>
                    <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-foreground">
                      {a.name}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-[13px] leading-relaxed text-muted-foreground">
                      {a.summary}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <StatusChip tone={a.statusTone} label={a.statusLabel} />
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </motion.div>

        {remaining > 0 && (
          <div className="mt-9 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={revealMore}
              className="group inline-flex items-center gap-2.5 rounded-full border-2 border-primary/70 bg-card/60 px-7 py-3 font-label text-[11px] uppercase tracking-[0.22em] text-foreground backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary/15 hover:text-primary"
              aria-label={`Show more exhibits, ${remaining} still in the archive`}
            >
              Show More
              <ChevronDown
                className="h-4 w-4 text-primary/80 transition-transform duration-300 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>
            <p className="font-label text-[9px] uppercase tracking-[0.24em] text-muted-foreground/70">
              showing {shown.length} of {filtered.length}
            </p>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-border p-12 text-center">
            <p className="font-label text-xs uppercase tracking-widest text-muted-foreground">
              No exhibits match that search — try &ldquo;glove&rdquo;, &ldquo;skylab&rdquo; or
              &ldquo;moon&rdquo;.
            </p>
          </div>
        )}
      </div>

      <ArtifactDialog artifact={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
