"use client";

// ── EVA-1's chalkboard ───────────────────────────────────────────────────────
// Animated teaching diagrams for lesson mode. Each one is a small looping
// framer-motion SVG built from the museum's gold/rust palette.

import { motion } from "framer-motion";
import type { VisualKey } from "@/lib/eva-curriculum";

const GOLD = "#e9c46a";
const GOLD_LIGHT = "#f6e3b4";
const RUST = "#b08968";
const CREAM = "#f0e7d3";
const ORANGE = "#e76f51";
const GREEN = "#8ab17d";
const INK = "rgba(240,231,211,0.55)";

const LOOP = { repeat: Infinity, repeatDelay: 0.6 } as const;

// 1 · Staged rocket sheds its parts ------------------------------------------------
function RocketStack() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      {/* ground */}
      <line x1="30" y1="212" x2="370" y2="212" stroke={INK} strokeWidth="2" />
      {/* second stage falls */}
      <motion.g
        initial={{ y: 0, x: 0, opacity: 1, rotate: 0 }}
        animate={{ y: [0, 0, 120], x: [0, 0, 90], opacity: [1, 1, 0.25], rotate: [0, 0, 40] }}
        transition={{ duration: 4.2, times: [0, 0.45, 1], ease: "easeIn", ...LOOP }}
        style={{ originX: "190px", originY: "120px" }}
      >
        <rect x="160" y="86" width="60" height="46" rx="4" fill={RUST} />
        <circle cx="172" cy="96" r="4" fill={GOLD} />
        <circle cx="190" cy="96" r="4" fill={GOLD} />
      </motion.g>
      {/* booster pair falls */}
      <motion.g
        initial={{ y: 0, opacity: 1 }}
        animate={{ y: [0, 0, 110], opacity: [1, 1, 0.2] }}
        transition={{ duration: 4.2, times: [0, 0.28, 1], ease: "easeIn", ...LOOP }}
      >
        <rect x="128" y="128" width="22" height="64" rx="8" fill={RUST} />
        <rect x="230" y="128" width="22" height="64" rx="8" fill={RUST} />
      </motion.g>
      {/* core drops too */}
      <motion.g
        initial={{ y: 0, opacity: 1 }}
        animate={{ y: [0, 0, 90], opacity: [1, 1, 0.25] }}
        transition={{ duration: 4.2, times: [0, 0.62, 1], ease: "easeIn", ...LOOP }}
      >
        <rect x="164" y="132" width="52" height="60" rx="6" fill={CREAM} opacity="0.75" />
      </motion.g>
      {/* flame under the stack early */}
      <motion.path
        d="M180 192 L200 232 L220 192 Z"
        fill={ORANGE}
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: [0, 1, 1, 0], opacity: [0, 0.9, 0.9, 0], originY: "192px" }}
        transition={{ duration: 1.6, times: [0, 0.2, 0.8, 1], ...LOOP }}
      />
      {/* surviving capsule */}
      <motion.g
        initial={{ y: 0 }}
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 4.2, times: [0, 0.5, 1], ease: "easeInOut", ...LOOP }}
      >
        <path d="M176 62 L204 62 L210 86 L170 86 Z" fill={GOLD} />
        <circle cx="190" cy="74" r="5" fill="#201a12" />
      </motion.g>
      <text x="200" y="30" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        2,970 t UP · 5 t HOME
      </text>
    </svg>
  );
}

// 2 · The return fare — a balance beam ------------------------------------------------
function FuelCost() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <motion.g
        style={{ originX: "200px", originY: "80px" }}
        initial={{ rotate: -8 }}
        animate={{ rotate: [-8, 8, -8] }}
        transition={{ duration: 3.4, ease: "easeInOut", ...LOOP }}
      >
        <rect x="60" y="76" width="280" height="8" rx="4" fill={CREAM} />
        {/* left pan: 1 kg UP */}
        <line x1="90" y1="84" x2="70" y2="130" stroke={INK} strokeWidth="2" />
        <rect x="34" y="130" width="72" height="14" rx="7" fill={GOLD} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={46 + i * 16} y={116 - i * 12} width="26" height="10" rx="3" fill={GOLD_LIGHT} />
        ))}
        <text x="70" y="168" textAnchor="middle" fill={CREAM} fontSize="11" letterSpacing="2">
          1 KG UP
        </text>
        {/* right pan: 1 kg HOME */}
        <line x1="310" y1="84" x2="330" y2="130" stroke={INK} strokeWidth="2" />
        <rect x="294" y="130" width="72" height="14" rx="7" fill={RUST} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={306 + i * 16} y={116 - i * 12} width="26" height="10" rx="3" fill={GOLD_LIGHT} />
        ))}
        <text x="330" y="168" textAnchor="middle" fill={CREAM} fontSize="11" letterSpacing="2">
          1 KG HOME
        </text>
      </motion.g>
      {/* post */}
      <rect x="195" y="80" width="10" height="112" fill={RUST} />
      <rect x="160" y="192" width="80" height="12" rx="4" fill={RUST} />
      <motion.circle
        cx="200" cy="76" r="9" fill={GOLD}
        animate={{ scale: [1, 1.25, 1] }}
        transition={{ duration: 3.4, ease: "easeInOut", ...LOOP }}
      />
      <text x="200" y="34" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        EQUAL FARE, BOTH WAYS
      </text>
    </svg>
  );
}

// 3 · Abandonment checklist -----------------------------------------------------------
function AbandonChecklist() {
  const items = ["STAGE 1 · LEFT", "STAGE 2 · LEFT", "GLOVE · LOGGED", "BRING HOME · CANCELLED"];
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <rect x="70" y="34" width="260" height="176" rx="10" fill="rgba(240,231,211,0.06)" stroke={INK} />
      <text x="200" y="62" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="4">
        FLIGHT MANIFEST
      </text>
      {items.map((t, i) => (
        <g key={t}>
          <motion.rect
            x="92" y={80 + i * 30} width="14" height="14" rx="3"
            fill="transparent" stroke={CREAM} strokeWidth="1.6"
          />
          <motion.path
            d={i === 3 ? "M95 88 l4 5 l8 -9" : "M95 87 l5 5 l9 -10"}
            stroke={i === 3 ? ORANGE : GREEN}
            strokeWidth="2.6" fill="none" strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: [0, 1], opacity: [0, 1] }}
            transition={{ duration: 0.45, delay: 0.5 + i * 0.55, repeatDelay: 1.4, ...LOOP }}
          />
          <motion.text
            x="120" y={92 + i * 30} fill={CREAM} fontSize="12" letterSpacing="2"
            initial={{ opacity: 0.25 }}
            animate={{ opacity: [0.25, 1] }}
            transition={{ duration: 0.4, delay: 0.55 + i * 0.55, repeatDelay: 1.4, ...LOOP }}
          >
            {t}
          </motion.text>
        </g>
      ))}
      <motion.text
        x="200" y="230" textAnchor="middle" fill={RUST} fontSize="10" letterSpacing="3"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1] }}
        transition={{ delay: 2.9, duration: 0.6, repeatDelay: 1.2, ...LOOP }}
      >
        LOGGED · THEN LEFT
      </motion.text>
    </svg>
  );
}

// 4 · Debris population clock ---------------------------------------------------------
function DebrisClock() {
  const dots = Array.from({ length: 42 }, (_, i) => {
    const a = (i / 42) * Math.PI * 2;
    const r = 46 + ((i * 37) % 62);
    return { x: 200 + Math.cos(a) * r * 1.35, y: 128 + Math.sin(a) * r * 0.78, d: (i % 14) * 0.18 };
  });
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      {/* Earth */}
      <circle cx="200" cy="128" r="34" fill="rgba(240,231,211,0.14)" stroke={RUST} strokeWidth="1.5" />
      <path d="M182 116 q10 -8 20 -2 q10 6 18 0 M186 140 q12 6 26 0" stroke={RUST} strokeWidth="1.5" fill="none" />
      {/* orbital shell */}
      <motion.g
        style={{ originX: "200px", originY: "128px" }}
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 40, ease: "linear", repeat: Infinity }}
      >
        {dots.map((p, i) => (
          <motion.circle
            key={i} cx={p.x} cy={p.y} r={i % 5 === 0 ? 3.4 : 2.2}
            fill={i % 7 === 0 ? ORANGE : GOLD}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 0.95], scale: [0, 1] }}
            transition={{ duration: 0.5, delay: p.d, repeatDelay: 2.2, ...LOOP }}
          />
        ))}
      </motion.g>
      <text x="200" y="34" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        36,500 TRACKED
      </text>
      <motion.text
        x="200" y="226" textAnchor="middle" fill={ORANGE} fontSize="10" letterSpacing="3"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1] }}
        transition={{ delay: 2.7, duration: 0.6, repeatDelay: 2, ...LOOP }}
      >
        + 100,000,000 TOO SMALL TO SEE
      </motion.text>
    </svg>
  );
}

// 5 · Speed demo — paint fleck vs bullet ------------------------------------------------
function SpeedDemo() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <rect x="26" y="120" width="348" height="3" fill={INK} />
      {/* bullet (slow lane) */}
      <motion.g
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: [30, 330], opacity: [1, 1, 0] }}
        transition={{ duration: 2.6, times: [0, 0.85, 1], ease: "linear", repeatDelay: 1, ...LOOP }}
      >
        <rect x="0" y="104" width="26" height="7" rx="3" fill={CREAM} opacity="0.8" />
        <text x="2" y="96" fill={INK} fontSize="10" letterSpacing="1">BULLET · 2,800 km/h</text>
      </motion.g>
      {/* fleck (fast lane) */}
      <motion.g
        initial={{ x: 30 }}
        animate={{ x: [30, 356] }}
        transition={{ duration: 0.55, delay: 1.2, ease: "easeIn", repeatDelay: 1.45, ...LOOP }}
      >
        <rect x="-46" y="150" width="44" height="3" rx="1.5" fill={ORANGE} opacity="0.6" />
        <circle cx="0" cy="151" r="4" fill={ORANGE} />
        <text x="-10" y="176" fill={ORANGE} fontSize="10" letterSpacing="1">PAINT FLECK · 28,000</text>
      </motion.g>
      {/* impact */}
      <motion.g>
        <motion.circle
          cx="372" cy="151" r="5" fill="none" stroke={ORANGE} strokeWidth="3"
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: [0.2, 3.4], opacity: [0.9, 0] }}
          transition={{ duration: 0.8, delay: 1.72, repeatDelay: 1.2, ...LOOP }}
        />
        <motion.circle
          cx="372" cy="151" r="3" fill={GOLD_LIGHT}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.4, delay: 1.68, repeatDelay: 1.6, ...LOOP }}
        />
      </motion.g>
      <text x="200" y="46" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        10× FASTER THAN A BULLET
      </text>
      <motion.text
        x="200" y="226" textAnchor="middle" fill={CREAM} fontSize="10" letterSpacing="2"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.9, 0] }}
        transition={{ delay: 2.15, duration: 1, repeatDelay: 1, ...LOOP }}
      >
        A FLECK HITS LIKE A HAND GRENADE
      </motion.text>
    </svg>
  );
}

// 6 · Kessler cascade --------------------------------------------------------------------
function Kessler() {
  const frags = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    return { dx: Math.cos(a) * 120, dy: Math.sin(a) * 78, d: 0.12 + i * 0.03 };
  });
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <ellipse cx="200" cy="128" rx="150" ry="74" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="5 7" />
      <ellipse cx="200" cy="128" rx="92" ry="112" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="5 7" />
      {/* victims on the ring */}
      {[
        { x: 78, y: 90 }, { x: 320, y: 88 }, { x: 296, y: 178 },
      ].map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="6" fill={GOLD} opacity="0.9" />
          <motion.circle
            cx={p.x} cy={p.y} r="6" fill="none" stroke={ORANGE} strokeWidth="2"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.4, 2.6], opacity: [0.9, 0] }}
            transition={{ duration: 0.7, delay: 2.5 + i * 0.55, repeatDelay: 1.6, ...LOOP }}
          />
        </g>
      ))}
      {/* colliders */}
      <motion.circle
        r="7" fill={ORANGE}
        initial={{ cx: 60, cy: 150 }}
        animate={{ cx: [60, 196], cy: [150, 128] }}
        transition={{ duration: 1.5, ease: "easeIn", ...LOOP }}
      />
      <motion.circle
        r="6" fill={GOLD_LIGHT}
        initial={{ cx: 332, cy: 118 }}
        animate={{ cx: [332, 204], cy: [118, 128] }}
        transition={{ duration: 1.5, ease: "easeIn", ...LOOP }}
      />
      {/* collision flash */}
      <motion.g initial={{ opacity: 0 }}>
        <motion.circle
          cx="200" cy="128" r="9" fill={GOLD_LIGHT}
          animate={{ opacity: [0, 1, 0], scale: [0.5, 2.2] }}
          transition={{ duration: 0.55, delay: 1.5, repeatDelay: 2.2, ...LOOP }}
        />
        {/* fragments */}
        {frags.map((f, i) => (
          <motion.circle
            key={i} cx="200" cy="128" r={2.6} fill={i % 2 ? GOLD : ORANGE}
            initial={{ opacity: 0 }}
            animate={{ x: [0, f.dx], y: [0, f.dy], opacity: [0, 1, 0.15], scale: [0.4, 1.1, 0.7] }}
            transition={{ duration: 1.5, delay: 1.62 + f.d * 0.3, ease: "easeOut", repeatDelay: 1.35, ...LOOP }}
          />
        ))}
      </motion.g>
      <text x="200" y="36" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        KESSLER SYNDROME
      </text>
      <motion.text
        x="200" y="228" textAnchor="middle" fill={ORANGE} fontSize="10" letterSpacing="2"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.9] }}
        transition={{ delay: 3.3, duration: 0.6, repeatDelay: 1.4, ...LOOP }}
      >
        DEBRIS BEGETS DEBRIS
      </motion.text>
    </svg>
  );
}

// 7 · Graveyard orbit transfer -------------------------------------------------------------
function GraveyardOrbit() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <circle cx="200" cy="168" r="30" fill="rgba(240,231,211,0.12)" stroke={RUST} strokeWidth="1.4" />
      {/* GEO busy ring */}
      <ellipse cx="200" cy="168" rx="86" ry="30" fill="none" stroke={GOLD} strokeWidth="1.6" />
      {[0, 72, 144, 216, 288].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x = 200 + Math.cos(rad) * 86;
        const y = 168 + Math.sin(rad) * 30;
        return <circle key={deg} cx={x} cy={y} r="4" fill={GOLD} />;
      })}
      <text x="290" y="140" fill={CREAM} fontSize="10" letterSpacing="2">GEO · LIVE LANE</text>
      {/* graveyard dashed ring */}
      <ellipse cx="200" cy="168" rx="150" ry="54" fill="none" stroke={RUST} strokeWidth="1.4" strokeDasharray="4 6" />
      <text x="268" y="98" fill={RUST} fontSize="10" letterSpacing="2">GRAVEYARD · +300 KM</text>
      {/* transfer arc + satellite */}
      <motion.g
        initial={{ x: 286, y: 146, opacity: 1 }}
        animate={{ x: [286, 240, 200], y: [146, 120, 110], opacity: [1, 1, 0.85] }}
        transition={{ duration: 3.6, times: [0, 0.55, 1], ease: "easeInOut", repeatDelay: 1.4, ...LOOP }}
      >
        <rect x="-7" y="-5" width="14" height="10" rx="2" fill={CREAM} />
        <rect x="-14" y="-3" width="6" height="6" fill={GOLD} />
        <rect x="8" y="-3" width="6" height="6" fill={GOLD} />
        <motion.path
          d="M0 6 l-3 8 M0 6 l3 8"
          stroke={ORANGE} strokeWidth="2" strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: 3.6, times: [0, 0.1, 0.4, 0.55], repeatDelay: 1.4, ...LOOP }}
        />
      </motion.g>
      {/* dotted path */}
      <path d="M286 146 Q 235 112 202 110" fill="none" stroke={INK} strokeDasharray="2 6" />
      <text x="200" y="36" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        RETIRE UPWARD
      </text>
    </svg>
  );
}

// 8 · Point Nemo sinking --------------------------------------------------------------------
function PointNemo() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <rect x="0" y="70" width="400" height="150" fill="rgba(176,137,104,0.08)" />
      <line x1="0" y1="70" x2="400" y2="70" stroke={GOLD} strokeWidth="1.6" />
      <motion.path
        d="M40 70 q10 -7 20 0 q10 7 20 0 q10 -7 20 0"
        stroke={GOLD} fill="none" strokeWidth="2"
        animate={{ x: [0, 40, 0] }}
        transition={{ duration: 3, ease: "easeInOut", repeat: Infinity }}
      />
      {/* seafloor */}
      <path d="M0 212 q60 -12 120 -4 q80 10 160 -2 q60 -8 120 4 L400 240 L0 240 Z" fill="rgba(176,137,104,0.28)" />
      {/* sunken hardware */}
      {[
        { x: 90, y: 204, r: -18 }, { x: 210, y: 208, r: 10 }, { x: 320, y: 200, r: -6 },
      ].map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.r})`}>
          <rect x="-12" y="-6" width="24" height="10" rx="3" fill={RUST} />
          <rect x="-18" y="-4" width="6" height="6" fill={GOLD} />
          <rect x="12" y="-4" width="6" height="6" fill={GOLD} />
        </g>
      ))}
      {/* sinking capsule */}
      <motion.g
        initial={{ x: 200, y: 78, opacity: 1 }}
        animate={{ x: [200, 206, 210], y: [78, 150, 202], rotate: [0, 14, 24], opacity: [1, 1, 0.75] }}
        transition={{ duration: 4.4, ease: "easeIn", repeatDelay: 1.6, ...LOOP }}
      >
        <rect x="-9" y="-6" width="18" height="12" rx="4" fill={CREAM} />
        <circle cx="0" cy="-1" r="2.6" fill="#201a12" />
      </motion.g>
      {/* bubbles */}
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i} cx={206 + i * 7} r={2.4}
          fill="none" stroke={CREAM} strokeWidth="1.2" opacity="0.7"
          initial={{ cy: 196 }}
          animate={{ cy: [196, 84], opacity: [0.7, 0] }}
          transition={{ duration: 2.4, delay: i * 0.8, ease: "easeOut", repeat: Infinity }}
        />
      ))}
      <text x="200" y="40" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        POINT NEMO · SPACECRAFT CEMETERY
      </text>
      <text x="200" y="58" textAnchor="middle" fill={CREAM} fontSize="10" letterSpacing="2">
        260+ RESTING ON THE SEAFLOOR
      </text>
    </svg>
  );
}

// 9 · Museum retirement home ------------------------------------------------------------------
function MuseumHall() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      {/* hall */}
      <path d="M60 96 L200 40 L340 96 Z" fill="rgba(233,196,106,0.14)" stroke={GOLD} strokeWidth="1.6" />
      <rect x="72" y="96" width="256" height="104" fill="rgba(240,231,211,0.05)" stroke={INK} />
      {[110, 160, 240, 290].map((x) => (
        <rect key={x} x={x} y="106" width="10" height="94" fill={RUST} opacity="0.85" />
      ))}
      <text x="200" y="222" textAnchor="middle" fill={CREAM} fontSize="10" letterSpacing="4">
        MUSEUM WING
      </text>
      {/* shuttle glides in */}
      <motion.g
        initial={{ x: 380, y: 148 }}
        animate={{ x: [380, 196] }}
        transition={{ duration: 3.2, ease: "easeInOut", repeatDelay: 1.8, ...LOOP }}
      >
        <path d="M-34 0 q10 -14 30 -14 q26 0 40 14 q-8 6 -24 6 l-36 0 q-6 -2 -10 -6 Z" fill={CREAM} />
        <rect x="-6" y="-16" width="14" height="4" rx="2" fill={GOLD} />
        <path d="M-24 -6 l-10 -12 l6 -2 l12 10 Z" fill={RUST} />
        <circle cx="26" cy="-2" r="3" fill="#201a12" />
      </motion.g>
      {/* rope barrier */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1] }}
        transition={{ duration: 0.5, delay: 3.2, repeatDelay: 1.6, ...LOOP }}
      >
        <circle cx="140" cy="188" r="4" fill={GOLD} />
        <circle cx="262" cy="188" r="4" fill={GOLD} />
        <path d="M144 186 q28 10 54 0 q26 -10 60 0" stroke={GOLD} strokeWidth="2" fill="none" />
      </motion.g>
      <text x="200" y="32" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        RETIREMENT, NOT A GRAVE
      </text>
    </svg>
  );
}

// 10 · Drag sail deploy -------------------------------------------------------------------------
function DragSail() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      {/* atmosphere band */}
      <motion.path
        d="M0 232 q100 -18 200 -14 q120 4 200 12 L400 240 L0 240 Z"
        fill={ORANGE} opacity="0.35"
        animate={{ opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <text x="330" y="222" fill={ORANGE} fontSize="9" letterSpacing="2">ATMOSPHERE</text>
      {/* satellite + sail */}
      <motion.g
        initial={{ x: 200, y: 96 }}
        animate={{ x: [200, 214, 232], y: [96, 140, 196] }}
        transition={{ duration: 4.6, times: [0, 0.5, 1], ease: "easeIn", repeatDelay: 1.6, ...LOOP }}
      >
        <rect x="-9" y="-7" width="18" height="14" rx="3" fill={CREAM} />
        <rect x="-16" y="-4" width="7" height="8" fill={GOLD} />
        <rect x="9" y="-4" width="7" height="8" fill={GOLD} />
        {/* mast */}
        <line x1="0" y1="-7" x2="0" y2="-26" stroke={RUST} strokeWidth="2.4" />
        {/* sail unfurls */}
        <motion.path
          d="M0 -26 L58 -46 L58 6 L0 -26 Z"
          fill={GOLD} opacity="0.85"
          initial={{ scaleX: 0, originX: "0px" }}
          animate={{ scaleX: [0, 1.06, 1] }}
          transition={{ duration: 0.9, delay: 0.5, ease: "easeOut", repeatDelay: 4.2, ...LOOP }}
        />
        <motion.path
          d="M0 -26 L58 -46 M0 -26 L58 -14 M0 -26 L58 6"
          stroke="#201a12" strokeWidth="1" opacity="0.5"
          initial={{ scaleX: 0, originX: "0px" }}
          animate={{ scaleX: [0, 1] }}
          transition={{ duration: 0.9, delay: 0.5, ease: "easeOut", repeatDelay: 4.2, ...LOOP }}
        />
        {/* re-entry glow */}
        <motion.circle
          cx="0" cy="10" r="12" fill={ORANGE}
          animate={{ opacity: [0, 0, 0.85], scale: [0.6, 0.6, 1.5] }}
          transition={{ duration: 4.6, times: [0, 0.78, 1], repeatDelay: 1.4, ...LOOP }}
        />
      </motion.g>
      <text x="200" y="38" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        DRAG SAIL · THE GENTLE FIX
      </text>
    </svg>
  );
}

// 11 · Robotic janitor capture --------------------------------------------------------------------
function ClawCapture() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <circle cx="200" cy="120" r="96" fill="none" stroke={INK} strokeDasharray="4 8" />
      {/* derelict tumbles */}
      <motion.g
        style={{ originX: "200px", originY: "120px" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 9, ease: "linear", repeat: Infinity }}
      >
        <rect x="184" y="108" width="32" height="24" rx="4" fill={RUST} />
        <rect x="176" y="112" width="8" height="16" fill={CREAM} opacity="0.6" />
        <rect x="216" y="112" width="8" height="16" fill={CREAM} opacity="0.6" />
        <circle cx="200" cy="120" r="3" fill={GOLD} />
      </motion.g>
      {/* chaser */}
      <motion.g
        initial={{ x: 392, y: 120 }}
        animate={{ x: [392, 268, 252, 252], y: [120, 120, 120, 120] }}
        transition={{ duration: 3.4, times: [0, 0.42, 0.62, 1], ease: "easeInOut", repeatDelay: 1.8, ...LOOP }}
      >
        <rect x="-12" y="-9" width="20" height="18" rx="4" fill={GOLD} />
        <circle cx="-2" cy="0" r="3.4" fill="#201a12" />
        {/* four arms close */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 1] }}
          transition={{ duration: 3.4, times: [0, 0.45, 0.7], repeatDelay: 1.8, ...LOOP }}
        >
          {[
            "M8 -8 L-26 -34 L-52 -26",
            "M8 8 L-26 34 L-52 26",
            "M8 -3 L-44 -10",
            "M8 3 L-44 10",
          ].map((d, i) => (
            <motion.path
              key={i} d={d} stroke={GOLD_LIGHT} strokeWidth="2.4" fill="none" strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: [0, 1] }}
              transition={{ duration: 0.5, delay: 1.55, repeatDelay: 2.6, ...LOOP }}
            />
          ))}
        </motion.g>
        {/* capture flash */}
        <motion.circle
          cx="-30" cy="0" r="8" fill="none" stroke={GREEN} strokeWidth="2.4"
          animate={{ opacity: [0, 0, 1, 0], scale: [0.5, 0.5, 1.6, 2] }}
          transition={{ duration: 1, delay: 2.35, repeatDelay: 2.2, ...LOOP }}
        />
        {/* descent together */}
        <motion.circle
          cx="200" cy="120" r="0"
          animate={{ opacity: 0 }}
        />
      </motion.g>
      {/* pair drifts down after capture */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0, 1, 0.4], y: [0, 0, 0, 46] }}
        transition={{ duration: 4.4, times: [0, 0.68, 0.72, 0.8, 1], repeatDelay: 1.2, ...LOOP }}
      >
        <path d="M196 158 q4 30 8 56" stroke={ORANGE} strokeWidth="2.4" strokeDasharray="3 5" fill="none" />
      </motion.g>
      <text x="200" y="36" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        ORBITAL JANITOR · FOUR ARMS
      </text>
    </svg>
  );
}

// 12 · Design for demise ---------------------------------------------------------------------------
function DesignDemise() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <path d="M0 176 q100 -14 200 -12 q120 2 200 10 L400 240 L0 240 Z" fill={ORANGE} opacity="0.3" />
      <path d="M0 196 q120 -10 220 -8 q100 2 180 8 L400 240 L0 240 Z" fill={ORANGE} opacity="0.45" />
      <text x="318" y="216" fill={GOLD_LIGHT} fontSize="9" letterSpacing="2">RE-ENTRY</text>
      {/* satellite descends */}
      <motion.g
        initial={{ x: 132, y: 60, opacity: 1 }}
        animate={{ x: [132, 210, 246], y: [60, 128, 178] }}
        transition={{ duration: 3, ease: "easeIn", repeatDelay: 1.4, ...LOOP }}
      >
        <rect x="-11" y="-8" width="22" height="16" rx="3" fill={CREAM} />
        <rect x="-18" y="-5" width="7" height="10" fill={GOLD} />
        <rect x="11" y="-5" width="7" height="10" fill={GOLD} />
        <motion.circle
          cx="0" cy="14" r="15" fill={ORANGE}
          animate={{ opacity: [0, 0.4, 0.95] }}
          transition={{ duration: 3, repeatDelay: 1.4, ...LOOP }}
        />
      </motion.g>
      {/* breakup pieces */}
      {[0, 1, 2, 3].map((i) => (
        <motion.rect
          key={i} x="246" y="172" width="8" height="5" rx="1" fill={CREAM}
          initial={{ opacity: 0 }}
          animate={{
            x: [246, 268 + i * 16],
            y: [172, 196 + i * 6],
            opacity: [0, 0.9, 0],
            rotate: [0, 120 + i * 60],
          }}
          transition={{ duration: 1.2, delay: 2.55 + i * 0.08, repeatDelay: 1.35, ...LOOP }}
        />
      ))}
      {/* full burn flash */}
      <motion.circle
        cx="262" cy="196" r="6" fill={GOLD_LIGHT}
        animate={{ opacity: [0, 0, 1, 0], scale: [0.4, 0.4, 2.6, 3.2] }}
        transition={{ duration: 1, delay: 2.75, repeatDelay: 1.6, ...LOOP }}
      />
      <text x="200" y="38" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        DESIGN FOR DEMISE
      </text>
      <motion.text
        x="200" y="60" textAnchor="middle" fill={GREEN} fontSize="10" letterSpacing="3"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 0] }}
        transition={{ duration: 1.4, delay: 2.9, repeatDelay: 1.3, ...LOOP }}
      >
        NOTHING SURVIVES · NOBODY HURT
      </motion.text>
    </svg>
  );
}

// 13 · Micrometeorite pitting ------------------------------------------------------------------------
function Pitting() {
  const pits = [
    { x: 120, y: 108, d: 0.4 }, { x: 196, y: 92, d: 0.9 }, { x: 262, y: 126, d: 1.3 },
    { x: 156, y: 152, d: 1.7 }, { x: 236, y: 160, d: 2.1 }, { x: 300, y: 96, d: 2.5 },
    { x: 96, y: 140, d: 2.9 }, { x: 210, y: 124, d: 3.3 },
  ];
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <rect x="60" y="76" width="280" height="110" rx="8" fill="rgba(207,196,174,0.22)" stroke={INK} />
      <rect x="60" y="76" width="280" height="14" rx="8" fill="rgba(240,231,211,0.1)" />
      <text x="78" y="98" fill={CREAM} fontSize="10" letterSpacing="3">LDEF · PANEL B-3</text>
      {pits.map((p, i) => (
        <g key={i}>
          <motion.circle
            cx={p.x} cy={p.y} r={2.5 + (i % 3) * 0.9} fill="#201a12"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.7, 1], opacity: [0, 1, 0.85] }}
            transition={{ duration: 0.4, delay: p.d, repeatDelay: 2.4, ...LOOP }}
          />
          <motion.circle
            cx={p.x} cy={p.y} r={5} fill="none" stroke={ORANGE} strokeWidth="1.4"
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: [0, 0.8, 0], scale: [0.3, 2] }}
            transition={{ duration: 0.5, delay: p.d, repeatDelay: 2.4, ...LOOP }}
          />
        </g>
      ))}
      {/* caliper measuring the biggest pit */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 0] }}
        transition={{ duration: 2, delay: 3.6, repeatDelay: 1.6, ...LOOP }}
      >
        <line x1="262" y1="180" x2="262" y2="204" stroke={GOLD} strokeWidth="1.6" />
        <line x1="278" y1="180" x2="278" y2="204" stroke={GOLD} strokeWidth="1.6" />
        <line x1="262" y1="196" x2="278" y2="196" stroke={GOLD} strokeWidth="1.6" />
        <text x="240" y="214" textAnchor="middle" fill={GOLD} fontSize="9">0.4 mm</text>
      </motion.g>
      <text x="200" y="44" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        EVERY PIT IS A TIMESTAMP
      </text>
    </svg>
  );
}

// 14 · Gold foil shield -------------------------------------------------------------------------------
function GoldFoil() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      {/* sun */}
      <circle cx="330" cy="56" r="20" fill={GOLD} />
      {[0, 45, 90, 135].map((deg) => (
        <line
          key={deg}
          x1="330" y1="56"
          x2={330 + Math.cos((deg * Math.PI) / 180) * 30}
          y2={56 + Math.sin((deg * Math.PI) / 180) * 30}
          stroke={GOLD} strokeWidth="2" strokeLinecap="round"
        />
      ))}
      {/* rays toward lander */}
      {[0, 1, 2].map((i) => (
        <motion.line
          key={i}
          x1="312" y1="72" x2="150" y2="150"
          stroke={GOLD_LIGHT} strokeWidth="2"
          animate={{ opacity: [0.15, 0.8, 0.15] }}
          transition={{ duration: 2, delay: i * 0.5, repeat: Infinity }}
        />
      ))}
      {/* lander leg wrapped in foil */}
      <g transform="translate(150 150)">
        <path d="M0 0 L34 -6 L44 22 L-6 26 Z" fill={GOLD} stroke="#201a12" strokeWidth="1" />
        <path d="M2 0 L12 10 L6 24 M20 -4 L28 8 L22 22" stroke="#201a12" strokeWidth="0.8" fill="none" opacity="0.55" />
        <rect x="-4" y="24" width="46" height="7" rx="3" fill={RUST} />
        <path d="M36 18 L74 44" stroke={RUST} strokeWidth="7" strokeLinecap="round" />
        <path d="M70 44 L86 58 M74 40 L92 50" stroke={RUST} strokeWidth="5" strokeLinecap="round" />
        {/* shielded sensor behind foil */}
        <circle cx="24" cy="8" r="7" fill="#201a12" stroke={GOLD_LIGHT} strokeWidth="1.4" />
        <motion.circle
          cx="24" cy="8" r="10" fill="none" stroke={GREEN} strokeWidth="1.4"
          animate={{ opacity: [0.2, 0.9, 0.2] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        />
      </g>
      <text x="200" y="40" textAnchor="middle" fill={GOLD} fontSize="12" letterSpacing="3">
        GOLD FOIL · ARMOR AGAINST THE SUN
      </text>
      <text x="200" y="228" textAnchor="middle" fill={CREAM} fontSize="10" letterSpacing="2">
        NOT LUXURY · PHYSICS
      </text>
    </svg>
  );
}

// 15 · Plaque & pulsar map ------------------------------------------------------------------------------
function PlaqueViz() {
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" aria-hidden="true">
      <rect x="96" y="30" width="208" height="182" rx="8" fill="rgba(233,196,106,0.14)" stroke={GOLD} strokeWidth="1.6" />
      {/* pulsar map */}
      <g transform="translate(146 92)">
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const len = 30 + (i % 3) * 12;
          return (
            <motion.line
              key={i}
              x1={Math.cos(a) * 6} y1={Math.sin(a) * 6}
              x2={Math.cos(a) * len} y2={Math.sin(a) * len}
              stroke={GOLD_LIGHT} strokeWidth="1.4" strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: [0, 1], opacity: [0, 0.9] }}
              transition={{ duration: 0.7, delay: 0.3 + i * 0.14, repeatDelay: 2.6, ...LOOP }}
            />
          );
        })}
        <circle r="4" fill={GOLD} />
        <circle cx="30" cy="-52" r="3.4" fill={CREAM} />
        <circle cx="34" cy="-44" r="2.2" fill={CREAM} />
      </g>
      {/* figures */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1] }}
        transition={{ delay: 1.6, duration: 0.8, repeatDelay: 2, ...LOOP }}
      >
        <g transform="translate(214 108)">
          <circle cx="0" cy="-16" r="6" fill={CREAM} />
          <path d="M-6 -8 L6 -8 L8 18 L-8 18 Z" fill={CREAM} />
          <line x1="6" y1="-4" x2="16" y2="4" stroke={CREAM} strokeWidth="3.4" strokeLinecap="round" />
        </g>
        <g transform="translate(244 110)">
          <path d="M0 -22 q5 4 4 10 l-2 6 l-4 0 l-2 -6 q-1 -6 4 -10 Z" fill={CREAM} />
          <path d="M-5 -4 L5 -4 L7 18 L-7 18 Z" fill={CREAM} />
          <line x1="-5" y1="-2" x2="-15" y2="6" stroke={CREAM} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      </motion.g>
      {/* hydrogen key */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.9] }}
        transition={{ delay: 2.3, duration: 0.7, repeatDelay: 2.1, ...LOOP }}
      >
        <circle cx="268" cy="70" r="6" fill="none" stroke={GOLD} strokeWidth="1.6" />
        <circle cx="274" cy="70" r="2.6" fill="none" stroke={GOLD} strokeWidth="1.4" />
        <text x="268" y="90" textAnchor="middle" fill={GOLD} fontSize="8">H</text>
      </motion.g>
      <text x="200" y="226" textAnchor="middle" fill={GOLD} fontSize="10" letterSpacing="3">
        A MESSAGE FOR WHOEVER FINDS US
      </text>
    </svg>
  );
}

const VISUALS: Record<VisualKey, () => React.ReactElement> = {
  rocketStack: RocketStack,
  fuelCost: FuelCost,
  abandonChecklist: AbandonChecklist,
  debrisClock: DebrisClock,
  speedDemo: SpeedDemo,
  kessler: Kessler,
  graveyardOrbit: GraveyardOrbit,
  pointNemo: PointNemo,
  museumHall: MuseumHall,
  dragSail: DragSail,
  clawCapture: ClawCapture,
  designDemise: DesignDemise,
  pitting: Pitting,
  goldFoil: GoldFoil,
  plaqueViz: PlaqueViz,
};

export function SlideVisual({ visual }: { visual: VisualKey }) {
  const Cmp = VISUALS[visual] ?? RocketStack;
  return (
    <div className="rounded-xl border border-primary/25 bg-background/60 p-3">
      <Cmp />
    </div>
  );
}
