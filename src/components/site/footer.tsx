"use client";

import { Satellite } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-auto border-t border-border/60 bg-background/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/40 bg-primary/10">
              <Satellite className="h-4 w-4 text-primary" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="font-label text-[10px] uppercase tracking-widest text-foreground">
                Abandoned in Place
              </p>
              <p className="font-label text-[9px] uppercase tracking-widest text-muted-foreground">
                NASA Space Apps Challenge 2026
              </p>
            </div>
          </div>

          <p className="max-w-md text-center font-label text-[9px] uppercase leading-relaxed tracking-wider text-muted-foreground sm:text-right">
            Imagery courtesy NASA Image and Video Library · Stats from NASA/ESA public
            reporting · Built with respect for everything left behind
          </p>
        </div>
      </div>
      <div className="border-t border-border/40 pb-[env(safe-area-inset-bottom)]">
        <p className="py-3 text-center font-label text-[9px] uppercase tracking-widest text-muted-foreground/60">
          ABANDONED IN PLACE · EXHIBIT CLOSED · EARTH, 2026
        </p>
      </div>
    </footer>
  );
}
