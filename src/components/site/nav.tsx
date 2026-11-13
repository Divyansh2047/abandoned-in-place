"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Dices, Menu, Satellite, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PRIMARY_LINKS = [
  { href: "#reel", label: "Reel" },
  { href: "#exhibits", label: "Exhibits" },
  { href: "#timeline", label: "Timeline" },
  { href: "#orbit", label: "Orbit Theater" },
  { href: "#quiz", label: "Quiz" },
];

const MORE_LINKS = [
  { href: "#stories", label: "Story Vault" },
  { href: "#debris", label: "Debris Reality" },
  { href: "#archive", label: "Live Archive" },
  { href: "#finalcall", label: "Graveyard Shift" },
  { href: "#wall", label: "Relic Wall" },
  { href: "#about", label: "About" },
];

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="whitespace-nowrap rounded-md px-2.5 py-2 font-label text-[11px] uppercase tracking-wider text-muted-foreground transition-colors hover:bg-accent hover:text-foreground xl:px-3"
    >
      {label}
    </a>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const surprise = () => {
    window.dispatchEvent(new CustomEvent("archive:surprise"));
    setOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border/60 bg-background/85 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      {/* Scroll progress beam */}
      <div
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-primary/20 via-primary to-[#e76f51] transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />

      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6"
      >
        <a href="#top" className="flex shrink-0 items-center gap-2.5" aria-label="Abandoned in Place — home">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-primary/40 bg-primary/10">
            <Satellite className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
          </span>
          <span className="hidden flex-col leading-tight md:flex">
            <span className="whitespace-nowrap font-label text-[11px] font-semibold uppercase tracking-widest text-foreground">
              Abandoned in Place
            </span>
            <span className="whitespace-nowrap font-label text-[9px] uppercase tracking-widest text-muted-foreground">
              NASA&rsquo;s Discarded Equipment
            </span>
          </span>
        </a>

        {/* Compact desktop menu: 4 primary links + More dropdown */}
        <div className="hidden items-center gap-0.5 lg:flex">
          {PRIMARY_LINKS.map((l) => (
            <NavLink key={l.href} {...l} />
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="ml-0.5 inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 font-label text-[11px] uppercase tracking-wider text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="More sections"
              >
                More <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="border-border/70 bg-popover/95 backdrop-blur">
              {MORE_LINKS.map((l) => (
                <DropdownMenuItem key={l.href} asChild>
                  <a
                    href={l.href}
                    className="font-label text-[11px] uppercase tracking-wider"
                  >
                    {l.label}
                  </a>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            onClick={surprise}
            size="sm"
            variant="outline"
            aria-label="Open a random exhibit"
            title="Open a random exhibit"
            className="border-border/80 bg-background/40 font-label text-[11px] uppercase tracking-wider backdrop-blur hover:bg-accent"
          >
            <Dices className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="hidden md:inline">Surprise me</span>
          </Button>
          <Button
            asChild
            size="sm"
            className="hidden bg-primary font-label text-[11px] uppercase tracking-wider text-primary-foreground hover:bg-primary/90 sm:inline-flex"
          >
            <a href="#exhibits">Enter the Archive</a>
          </Button>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-md border border-border lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-b border-border bg-background/95 backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-1 px-4 py-4">
            {[...PRIMARY_LINKS, ...MORE_LINKS].map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-3 font-label text-xs uppercase tracking-wider text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                {l.label}
              </a>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
}
