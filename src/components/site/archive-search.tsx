"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ExternalLink, DatabaseZap, ArrowRight } from "lucide-react";
import type { NasaSearchItem } from "@/lib/types";
import { SectionHeading } from "@/components/site/section-heading";

const SUGGESTIONS = ["tool bag", "skylab debris", "lunar rover", "vanguard", "golden record", "external tank"];

export function ArchiveSearch() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<NasaSearchItem[]>([]);
  const [total, setTotal] = useState(0);
  const [relaxed, setRelaxed] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [lightbox, setLightbox] = useState<NasaSearchItem | null>(null);

  const runSearch = async (q: string) => {
    const term = q.trim();
    if (!term) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    setRelaxed(null);
    try {
      const res = await fetch(`/api/nasa-search?q=${encodeURIComponent(term)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Search failed");
      setItems(json.items ?? []);
      setTotal(json.total ?? 0);
      setRelaxed(json.relaxedFrom ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="archive" aria-label="Live NASA archive search" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="05"
          kicker="Live Data"
          title="Search NASA's own image library — live"
          description="This archive is powered by the real NASA Image and Video Library API. Every search below queries images.nasa.gov in real time: millions of agency photos, one request away."
        />

        <motion.form
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="mx-auto flex max-w-2xl items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
          role="search"
          aria-label="Search the NASA image library"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “tool bag”, “tranquility base”, “columbia debris”…"
              aria-label="Search query"
              className="h-12 border-border/70 bg-card/70 pl-10 text-sm"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={loading}
            className="h-12 bg-primary font-label text-[11px] uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            {loading ? "Searching…" : "Search"}
          </Button>
        </motion.form>

        <div className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center gap-2">
          <span className="font-label text-[9px] uppercase tracking-widest text-muted-foreground">
            Try:
          </span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => {
                setQuery(s);
                runSearch(s);
              }}
              className="rounded-full border border-border/70 bg-card/60 px-3 py-1.5 font-label text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>

        {error && (
          <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-center text-sm text-foreground">
            {error} — the NASA API may be busy. Try again in a moment.
          </div>
        )}

        {/* Results */}
        {searched && (
          <div className="mt-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-label text-[11px] uppercase tracking-widest text-muted-foreground">
                {loading
                  ? "Querying images.nasa.gov…"
                  : total === 0
                    ? "No results even after relaxing the search — try another term"
                    : `${total.toLocaleString()} results · showing ${items.length}`}
              </p>
              {!loading && relaxed && (
                <Badge variant="outline" className="border-primary/40 font-label text-[9px] uppercase tracking-widest text-primary">
                  Auto-relaxed: {relaxed}
                </Badge>
              )}
              <a
                href={`https://images.nasa.gov/search?q=${encodeURIComponent(query)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-label text-[10px] uppercase tracking-wider text-primary hover:underline"
              >
                Open in NASA library <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {loading
                ? [...Array(8)].map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="aspect-[4/3] w-full rounded-lg" />
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                  ))
                : items.map((it, i) => (
                    <motion.button
                      key={it.nasa_id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.35 }}
                      onClick={() => setLightbox(it)}
                      className="catalog-card group overflow-hidden rounded-xl border border-border/70 bg-card/70 text-left"
                      aria-label={`View image: ${it.title}`}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                        <img
                          src={it.thumb}
                          alt={it.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                        />
                      </div>
                      <div className="p-3">
                        <p className="line-clamp-2 text-[12px] font-medium leading-snug text-foreground">
                          {it.title}
                        </p>
                        <p className="mt-1 font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                          {it.center} · {it.date_created?.slice(0, 10)}
                        </p>
                      </div>
                    </motion.button>
                  ))}
            </div>
          </div>
        )}

        {!searched && (
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: DatabaseZap,
                title: "Real API, real time",
                body: "Requests are proxied through this site's own backend with caching — no keys, no rate-limit surprises.",
              },
              {
                icon: Search,
                title: "Millions of assets",
                body: "The library spans 100+ years: from early rocket tests to yesterday's spacewalk photographs.",
              },
              {
                icon: ArrowRight,
                title: "Provenance built-in",
                body: "Every result keeps its NASA center, date, and catalog ID — story research starts with receipts.",
              },
            ].map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="rounded-xl border border-border/70 bg-card/50 p-5"
              >
                <c.icon className="mb-3 h-5 w-5 text-primary" aria-hidden="true" />
                <h3 className="text-sm font-semibold">{c.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{c.body}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-background/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Image: ${lightbox.title}`}
          onClick={() => setLightbox(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-h-[90vh] max-w-4xl overflow-hidden rounded-xl border border-border bg-popover"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-h-[60vh] overflow-hidden bg-secondary">
              <img
                src={lightbox.medium}
                alt={lightbox.title}
                className="max-h-[60vh] w-full object-contain"
              />
            </div>
            <div className="max-h-[22vh] overflow-y-auto p-5">
              <Badge variant="outline" className="mb-2 border-primary/40 font-label text-[9px] uppercase tracking-widest text-primary">
                {lightbox.nasa_id}
              </Badge>
              <h3 className="text-sm font-semibold leading-snug">{lightbox.title}</h3>
              <p className="mt-2 line-clamp-4 text-[13px] leading-relaxed text-muted-foreground">
                {lightbox.description}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
