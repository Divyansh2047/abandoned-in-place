"use client";

// Mission-control targeting reticle cursor.
// - Amber core dot (snappy) + lagging rotating reticle ring
// - Grows over interactive elements, snaps on press
// - Clicking fires a star burst + expanding pulse ring
// - Only activates on precise pointers (mouse/trackpad); touch keeps the OS cursor.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Burst = { id: number; x: number; y: number };
type Spark = { dx: number; dy: number; size: number; delay: number; color: string };

const SPARK_COLORS = ["#e9c46a", "#f2cc8f", "#f6e3b4", "#e76f51", "#d4a373"];
const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, summary, [data-cursor]';

function makeSparks(): Spark[] {
  return Array.from({ length: 9 }, (_, i) => {
    const angle = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 24 + Math.random() * 26;
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      size: 4 + Math.random() * 5,
      delay: Math.random() * 0.06,
      color: SPARK_COLORS[i % SPARK_COLORS.length],
    };
  });
}

const noopSubscribe = () => () => {};

/** True unless the device is touch-only (phones/tablets) or the user prefers reduced motion. */
function cursorSupported(): boolean {
  const anyFine = window.matchMedia("(any-pointer: fine)").matches;
  const anyCoarse = window.matchMedia("(any-pointer: coarse)").matches;
  const touchOnly = anyCoarse && !anyFine && "ontouchstart" in window;
  return !touchOnly && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SpaceCursor() {
  // Capability check as an external store so SSR and hydration agree,
  // then the client re-renders with the real value after mount.
  const enabled = useSyncExternalStore(noopSubscribe, cursorSupported, () => false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [sparks, setSparks] = useState<Spark[]>(() => makeSparks());
  const [visible, setVisible] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const dotPos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const burstId = useRef(0);

  const spawnBurst = useCallback((x: number, y: number) => {
    const id = ++burstId.current;
    setSparks(makeSparks());
    setBursts((b) => [...b.slice(-3), { id, x, y }]);
    setTimeout(() => setBursts((b) => b.filter((s) => s.id !== id)), 800);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("custom-cursor");

    const onMove = (e: PointerEvent) => {
      target.current = { x: e.clientX, y: e.clientY };
      if (!visible) setVisible(true);
      const el = e.target as Element | null;
      setHovering(!!el?.closest?.(INTERACTIVE));
    };
    const onDown = (e: PointerEvent) => {
      setPressed(true);
      spawnBurst(e.clientX, e.clientY);
    };
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    let raf = 0;
    const loop = () => {
      dotPos.current.x += (target.current.x - dotPos.current.x) * 0.6;
      dotPos.current.y += (target.current.y - dotPos.current.y) * 0.6;
      ringPos.current.x += (target.current.x - ringPos.current.x) * 0.18;
      ringPos.current.y += (target.current.y - ringPos.current.y) * 0.18;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      document.documentElement.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      cancelAnimationFrame(raf);
    };
  }, [enabled, spawnBurst, visible]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]" aria-hidden="true">
      {/* Lagging reticle ring */}
      <div ref={ringRef} className={`absolute left-0 top-0 transition-opacity duration-200 ${visible ? "opacity-100" : "opacity-0"}`}>
        <div
          className={`reticle-ring relative flex items-center justify-center rounded-full border transition-[width,height,border-color,background-color] duration-200 ${
            hovering ? "h-11 w-11 border-primary bg-primary/10" : "h-8 w-8 border-primary/60"
          } ${pressed ? "scale-75" : ""}`}
        >
          {/* Reticle ticks */}
          <span className="absolute h-[7px] w-[1.5px] bg-primary/80" style={{ top: -2 }} />
          <span className="absolute h-[7px] w-[1.5px] bg-primary/80" style={{ bottom: -2 }} />
          <span className="absolute h-[1.5px] w-[7px] bg-primary/80" style={{ left: -2 }} />
          <span className="absolute h-[1.5px] w-[7px] bg-primary/80" style={{ right: -2 }} />
          {hovering && <span className="h-1 w-1 rounded-full bg-primary" />}
        </div>
      </div>

      {/* Core dot */}
      <div
        ref={dotRef}
        className={`absolute left-0 top-0 transition-[opacity,width,height] duration-150 ${visible ? "opacity-100" : "opacity-0"} ${
          pressed ? "h-2 w-2" : "h-1.5 w-1.5"
        }`}
      >
        <div className="h-full w-full rounded-full bg-primary shadow-[0_0_10px_2px_rgba(233,196,106,0.55)]" />
      </div>

      {/* Click star bursts */}
      <AnimatePresence>
        {bursts.map((burst) => (
          <div key={burst.id} className="absolute" style={{ left: burst.x, top: burst.y }}>
            {/* Expanding pulse ring */}
            <motion.span
              initial={{ scale: 0.2, opacity: 0.8 }}
              animate={{ scale: 2.4, opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/70"
            />
            {/* Star sparks */}
            {sparks.map((s, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
                animate={{ x: s.dx, y: s.dy, scale: 0.15, opacity: 0, rotate: 120 }}
                transition={{ duration: 0.6, delay: s.delay, ease: "easeOut" }}
                className="absolute"
                style={{
                  width: s.size,
                  height: s.size,
                  backgroundColor: s.color,
                  clipPath: "polygon(50% 0, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0 50%, 37% 37%)",
                  boxShadow: `0 0 8px ${s.color}`,
                }}
              />
            ))}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
