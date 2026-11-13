"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { X, Lightbulb, Compass, Hourglass, Landmark } from "lucide-react";
import type { ArtifactDTO } from "@/lib/types";
import { CATEGORY_META, nasaImageUrl } from "@/lib/types";
import { useImageFallback } from "@/components/site/nasa-image";

function ArtifactDialogContent({
  artifact,
  onClose,
}: {
  artifact: ArtifactDTO;
  onClose: () => void;
}) {
  const [activeImage, setActiveImage] = useState(0);
  const activeImageId = artifact.imageIds[activeImage] ?? "";
  const heroChain = useImageFallback("large", activeImageId);
  const [story, setStory] = useState<string | null>(null);
  const [storyLoading, setStoryLoading] = useState(true);
  const meta = CATEGORY_META[artifact.category];

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/artifacts/${artifact.slug}`)
      .then((r) => r.json())
      .then((j) => {
        if (cancelled) return;
        setStory(j.artifact?.story ?? null);
        setStoryLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setStory(null);
        setStoryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [artifact.slug]);

  // Ask EVA-1 to fly over and present this artifact while the dialog is open.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("eva:present", { detail: artifact }));
    return () => {
      window.dispatchEvent(new CustomEvent("eva:dismiss"));
    };
  }, [artifact]);

  return (
    <DialogContent
      className="max-w-[calc(100%-2rem)] gap-0 overflow-hidden border-border/80 bg-popover p-0 sm:max-w-4xl sm:rounded-xl"
      aria-describedby={`artifact-desc-${artifact.slug}`}
      onInteractOutside={(e) => {
        // Clicks on EVA-1 (the floating presenter) must not close the exhibit.
        const target = e.target as Element | null;
        if (target?.closest?.("[data-eva-root]")) {
          e.preventDefault();
        }
      }}
    >
      <DialogHeader className="sr-only">
        <DialogTitle>{artifact.name}</DialogTitle>
        <DialogDescription id={`artifact-desc-${artifact.slug}`}>
          {artifact.summary}
        </DialogDescription>
      </DialogHeader>

      <ScrollArea className="max-h-[85vh]">
        <div className="relative">
          {/* Hero image */}
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-secondary">
            {artifact.imageIds[activeImage] && (
              <Image
                key={activeImageId}
                src={nasaImageUrl(activeImageId, heroChain.stage)}
                alt={`${artifact.name} — NASA archive image ${activeImage + 1}`}
                fill
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover"
                priority
                onError={heroChain.onError}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-popover via-popover/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge className="border-primary/40 bg-primary/15 font-label text-[9px] uppercase tracking-widest text-primary">
                  {artifact.catalogNo}
                </Badge>
                <Badge
                  variant="outline"
                  className="font-label text-[9px] uppercase tracking-widest"
                  style={{ borderColor: `${meta.color}66`, color: meta.color }}
                >
                  {meta.short}
                </Badge>
              </div>
              <DialogTitle asChild>
                <h2 className="max-w-2xl text-xl font-bold leading-tight text-foreground sm:text-3xl">
                  {artifact.name}
                </h2>
              </DialogTitle>
            </div>
          </div>

          {/* Gallery thumbnails */}
          {artifact.imageIds.length > 1 && (
            <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-border/60 bg-card/40 px-5 py-3 sm:px-7">
              {artifact.imageIds.map((id, i) => (
                <button
                  key={id}
                  onClick={() => setActiveImage(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-current={i === activeImage}
                  className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md border transition-all ${
                    i === activeImage
                      ? "border-primary ring-1 ring-primary/50"
                      : "border-border/60 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={nasaImageUrl(id, "thumb")}
                    alt={`Thumbnail ${i + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="grid gap-8 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_240px] lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10">
            {/* Story column */}
            <div className="min-w-0 max-w-[68ch]">
              <p className="mb-6 max-w-[62ch] text-[15px] font-medium leading-relaxed text-foreground/90">
                {artifact.summary}
              </p>

              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                {storyLoading && (
                  <div className="space-y-2.5" aria-label="Loading story">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="h-3.5 animate-pulse rounded bg-secondary"
                        style={{ width: `${90 - (i % 3) * 12}%` }}
                      />
                    ))}
                  </div>
                )}
                {!storyLoading &&
                  (story ?? "").split("\n\n").map((para, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.4 }}
                    >
                      {para}
                    </motion.p>
                  ))}
                {!storyLoading && !story && (
                  <p className="italic">Story unavailable — but the facts below are still true.</p>
                )}
              </div>

              {/* Detail blocks */}
              <div className="mt-8 space-y-4">
                {[
                  { icon: Hourglass, title: "Why it was left", body: artifact.whyAbandoned },
                  { icon: Compass, title: "Where it is now", body: artifact.whereNow },
                  { icon: Landmark, title: "Its legacy", body: artifact.legacy },
                ].map((blk, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-border/60 bg-card/50 p-4 sm:p-5"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <blk.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <h3 className="font-label text-[10px] uppercase tracking-widest text-foreground">
                        {blk.title}
                      </h3>
                    </div>
                    <p className="max-w-[64ch] text-[13px] leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{blk.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Fact sheet column */}
            <aside aria-label="Fact sheet" className="min-w-0 border-t border-border/60 pt-6 md:border-l md:border-t-0 md:pl-6">
              <h3 className="mb-3 font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                Fact sheet
              </h3>
              <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 md:grid-cols-1">
                {artifact.facts.map((f, i) => (
                  <div key={i}>
                    <div className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="font-label text-[10px] uppercase tracking-wider text-muted-foreground">
                        {f.label}
                      </dt>
                      <dd className="text-right text-[13px] font-semibold text-foreground">
                        {f.value}
                      </dd>
                    </div>
                    {i < artifact.facts.length - 1 && <Separator className="opacity-60" />}
                  </div>
                ))}
              </dl>

              <div className="mt-6 rounded-xl border border-primary/25 bg-primary/10 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h3 className="font-label text-[10px] uppercase tracking-widest text-primary">
                    Curator&rsquo;s note
                  </h3>
                </div>
                <p className="text-[13px] leading-relaxed text-foreground/85">
                  {artifact.funFact}
                </p>
              </div>

              <p className="mt-6 font-label text-[9px] uppercase leading-relaxed tracking-wider text-muted-foreground">
                Imagery courtesy NASA Image and Video Library ·
                images.nasa.gov
              </p>
            </aside>
          </div>
        </div>
      </ScrollArea>

      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur transition-colors hover:bg-accent"
        aria-label="Close exhibit"
      >
        <X className="h-4 w-4" />
      </button>
    </DialogContent>
  );
}

export function ArtifactDialog({
  artifact,
  onClose,
}: {
  artifact: ArtifactDTO | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!artifact} onOpenChange={(o) => !o && onClose()}>
      {artifact && <ArtifactDialogContent key={artifact.slug} artifact={artifact} onClose={onClose} />}
    </Dialog>
  );
}
