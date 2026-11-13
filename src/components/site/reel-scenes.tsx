"use client";

// ── The Triple Feature — scene library ─────────────────────────────────────
// Every chapter of THE MOON / MARS / DEEP SPACE is a cinematic set piece here,
// animated as a pure function of the film clock (reelClock) so pause, resume
// and seek are frame-exact. Discrete story events — impacts, liftoffs,
// separations, unfoldings — are locked to the narration cue that describes
// them (reelClock.cue / cueT), so the visuals hit their beat with the voice.
// (Two dormant Story Vault sets — cassini, pluto — also live here.)

import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { FILMS, reelClock, type SceneKey } from "@/lib/reel-films";

const HULL = "#d8cfbd";
const GOLD = "#e9c46a";
const RUST = "#c05a2e";
const DARK = "#2a2620";
const FLAME = "#ffb45e";

type V3 = [number, number, number];

// ── tiny math ────────────────────────────────────────────────────────────────
const clamp01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};

function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// ── cached procedural textures ───────────────────────────────────────────────
const texCache = new Map<string, THREE.CanvasTexture>();

function makeTex(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

/** Cratered world: base tone, speckle noise, rim-lit craters. */
function craterTex(key: string, base: string, shade: string, rim: string, seed: number, count: number) {
  return makeTex(key, 512, (ctx, s) => {
    const rng = makeRng(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rng() > 0.5 ? "rgba(255,255,255,0.028)" : "rgba(0,0,0,0.05)";
      const r = 1 + rng() * 3;
      ctx.fillRect(rng() * s, rng() * s, r, r);
    }
    for (let i = 0; i < count; i++) {
      const x = rng() * s;
      const y = rng() * s;
      const r = 4 + rng() * rng() * 34;
      const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
      g.addColorStop(0, shade);
      g.addColorStop(0.72, shade);
      g.addColorStop(0.86, rim);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

const moonTex = () => craterTex("moon", "#9d968a", "rgba(58,54,48,0.5)", "rgba(226,220,206,0.34)", 41, 90);
const phobosTex = () => craterTex("phobos", "#7d6a58", "rgba(40,32,26,0.6)", "rgba(160,140,116,0.3)", 77, 40);

function marsTex() {
  return makeTex("mars", 512, (ctx, s) => {
    const rng = makeRng(9);
    ctx.fillStyle = "#b3552f";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = rng() > 0.5 ? "rgba(120,52,28,0.22)" : "rgba(214,120,70,0.16)";
      ctx.beginPath();
      ctx.ellipse(rng() * s, rng() * s, 20 + rng() * 90, 14 + rng() * 50, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 1300; i++) {
      ctx.fillStyle = "rgba(0,0,0,0.05)";
      ctx.fillRect(rng() * s, rng() * s, 2, 2);
    }
    // Valles Marineris scar
    ctx.strokeStyle = "rgba(70,30,16,0.55)";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.58);
    ctx.quadraticCurveTo(s * 0.55, s * 0.62, s * 0.75, s * 0.55);
    ctx.stroke();
    // polar caps
    ctx.fillStyle = "rgba(240,236,228,0.92)";
    ctx.beginPath();
    ctx.ellipse(s * 0.5, s * 0.04, s * 0.3, s * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.5, s * 0.97, s * 0.24, s * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    // a few craters
    const ct = craterTex("mars-cr", "#000", "rgba(0,0,0,0.3)", "rgba(230,170,130,0.25)", 12, 26);
    ctx.globalAlpha = 0.5;
    ctx.drawImage(ct.image as CanvasImageSource, 0, 0, s, s);
    ctx.globalAlpha = 1;
  });
}

function earthTex() {
  return makeTex("earth", 512, (ctx, s) => {
    const rng = makeRng(23);
    ctx.fillStyle = "#16324e";
    ctx.fillRect(0, 0, s, s);
    // continents
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = i % 3 === 0 ? "#5b6b3f" : "#7a6f4d";
      ctx.beginPath();
      const cx = rng() * s;
      const cy = s * 0.2 + rng() * s * 0.6;
      ctx.ellipse(cx, cy, 24 + rng() * 74, 16 + rng() * 44, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // clouds
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = "rgba(240,244,248,0.16)";
      ctx.beginPath();
      ctx.ellipse(rng() * s, rng() * s, 12 + rng() * 46, 5 + rng() * 12, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // poles
    ctx.fillStyle = "rgba(236,242,246,0.9)";
    ctx.fillRect(0, 0, s, s * 0.045);
    ctx.fillRect(0, s * 0.96, s, s * 0.045);
  });
}

function bandedTex(key: string, bands: string[], seed: number, spot?: string) {
  return makeTex(key, 512, (ctx, s) => {
    const rng = makeRng(seed);
    const n = bands.length;
    for (let y = 0; y < s; y++) {
      const wobble = Math.sin((y / s) * Math.PI * 6 + seed) * 8;
      const idx = Math.min(n - 1, Math.floor(((y + wobble) / s) * n));
      ctx.fillStyle = bands[idx];
      ctx.fillRect(0, y, s, 1);
    }
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = "rgba(255,255,255,0.045)";
      ctx.fillRect(rng() * s, rng() * s, 10 + rng() * 60, 2);
    }
    if (spot) {
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.ellipse(s * 0.62, s * 0.63, 44, 26, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.ellipse(s * 0.62, s * 0.64, 30, 16, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

const jupiterTex = () =>
  bandedTex("jupiter", ["#c9a678", "#a8764a", "#e2c9a2", "#8f5f3d", "#d9b98c", "#b5875a", "#e8d5b0", "#a8764a", "#c9a678"], 3, "#b4552f");
const saturnTex = () =>
  bandedTex("saturn", ["#d9c9a3", "#e6d9b4", "#cfc094", "#e2d5ac", "#d5c69a", "#e8dcbb", "#d0c194"], 6);
const neptuneTex = () =>
  bandedTex("neptune", ["#2c5a6e", "#376e84", "#2a5468", "#407c94", "#2c5a6e", "#356b80"], 8);

let glowTex: THREE.CanvasTexture | null = null;
function getGlowTexture(): THREE.CanvasTexture {
  if (glowTex) return glowTex;
  glowTex = makeTex("glow", 128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.3, "rgba(255,255,255,0.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  return glowTex;
}

let softTex: THREE.CanvasTexture | null = null;
function getSoftTexture(): THREE.CanvasTexture {
  if (softTex) return softTex;
  softTex = makeTex("soft", 64, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  return softTex;
}

// ── shared primitives ────────────────────────────────────────────────────────

/** Exhaust plume: layered cones + core light, flicker is a pure function of t. */
function Flame({
  s = 1,
  len = 1.6,
  color = FLAME,
  inner = "#fff3d8",
}: {
  s?: number;
  len?: number;
  color?: string;
  inner?: string;
}) {
  const outer = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const t = reelClock.lt * 22;
    const f = 0.82 + 0.18 * Math.sin(t) * Math.sin(t * 1.7 + 1.3);
    if (outer.current) {
      outer.current.scale.set(s * f, s * len * (0.9 + 0.2 * f), s * f);
      const m = outer.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.5 + 0.14 * f;
    }
    if (core.current) {
      core.current.scale.set(s * 0.55 * f, s * len * 0.72 * (0.9 + 0.25 * f), s * 0.55 * f);
      const m = core.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.85;
    }
  });
  return (
    <group>
      <mesh ref={outer} position={[0, -len * 0.5, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.34, 1, 12, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={core} position={[0, -len * 0.34, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.34, 1, 10, 1, true]} />
        <meshBasicMaterial color={inner} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color={color} intensity={2.4} distance={6 * s} />
    </group>
  );
}

/** Deterministic rising puffs (smoke / dust) — pure function of clock t. */
function Puffs({
  count = 14,
  x = 0,
  y = 0,
  z = 0,
  spread = 2.2,
  rise = 2.6,
  speed = 0.16,
  size = 1.4,
  tint = "rgba(180,160,130,0.16)",
  active = true,
}: {
  count?: number;
  x?: number;
  y?: number;
  z?: number;
  spread?: number;
  rise?: number;
  speed?: number;
  size?: number;
  tint?: string;
  active?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const rng = useMemo(() => makeRng(count * 977 + 13), [count]);
  const seeds = useMemo(
    () => Array.from({ length: count }, () => ({ a: rng(), b: rng(), c: rng() })),
    [count, rng],
  );
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    g.visible = active;
    if (!active) return;
    const t = reelClock.lt;
    g.children.forEach((child, i) => {
      const s = seeds[i];
      const phase = (t * speed + s.a) % 1;
      const m = child as THREE.Sprite;
      m.position.set(x + (s.b - 0.5) * spread * (0.4 + phase), y + phase * rise, z + (s.c - 0.5) * spread * (0.4 + phase));
      const sc = size * (0.5 + phase * 1.9);
      m.scale.set(sc, sc, 1);
      const mat = m.material as THREE.SpriteMaterial;
      mat.opacity = active ? Math.sin(phase * Math.PI) * 0.5 : 0;
    });
  });
  return (
    <group ref={group}>
      {seeds.map((_, i) => (
        <sprite key={i}>
          <spriteMaterial map={getSoftTexture()} color={tint} transparent opacity={0} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

/** Expanding radio / sonar rings around a point. */
function RadioRings({
  y = 0,
  count = 4,
  speed = 0.5,
  maxR = 3.2,
  color = GOLD,
  opacity = 0.4,
}: {
  y?: number;
  count?: number;
  speed?: number;
  maxR?: number;
  color?: string;
  opacity?: number;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const t = reelClock.lt;
    g.children.forEach((child, i) => {
      const phase = (t * speed + i / count) % 1;
      const m = child as THREE.Mesh;
      const r = 0.25 + phase * maxR;
      m.scale.set(r, r, r);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = opacity * (1 - phase) * (1 - phase);
    });
  });
  return (
    <group ref={group} position={[0, y, 0]}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1, 0.012, 6, 48]} />
          <meshBasicMaterial color={color} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Rover wheel: dark tire + spokes that visibly rotate. */
function Wheel({ r = 0.16 }: { r?: number }) {
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[r, r, r * 0.8, 14]} />
        <meshStandardMaterial color="#4a4238" roughness={0.9} />
      </mesh>
      {[1, 2, 3, 4].map((i) => (
        <mesh key={i} rotation={[(i * Math.PI) / 4, 0, 0]}>
          <boxGeometry args={[0.016, r * 1.72, 0.022]} />
          <meshStandardMaterial color="#8a8070" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

/** Parabolic dish with feed struts. */
function Dish({ r = 0.3, color = "#e8e2d2", tilt = -0.5 }: { r?: number; color?: string; tilt?: number }) {
  return (
    <group rotation={[tilt, 0, 0]}>
      <mesh>
        <sphereGeometry args={[r, 18, 12, 0, Math.PI * 2, 0, Math.PI / 3]} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, r * 0.42, 0]}>
        <sphereGeometry args={[r * 0.09, 8, 8]} />
        <meshStandardMaterial color="#8a8272" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, r * 0.2, 0]} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
          <boxGeometry args={[r * 0.03, r * 0.55, r * 0.03]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
      ))}
    </group>
  );
}

/** Solar / radiator panel pair with a faint cell grid. */
function Panels({
  w = 1.1,
  h = 0.42,
  color = "#1d2f4a",
  emissive = 0.12,
  gap = 0.08,
}: {
  w?: number;
  h?: number;
  color?: string;
  emissive?: number;
  gap?: number;
}) {
  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[(side * (w + gap)) / 2, 0, 0]}>
          <boxGeometry args={[w, h, 0.02]} />
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.6} emissive={color} emissiveIntensity={emissive} />
        </mesh>
      ))}
    </group>
  );
}

/** Tiny suited figure — helmet, visor, PLSS, posed limbs. */
function Astronaut({ pose = 0 }: { pose?: number }) {
  return (
    <group>
      <mesh position={[0, 0.46, 0]}>
        <capsuleGeometry args={[0.075, 0.16, 4, 10]} />
        <meshStandardMaterial color="#e6e0d2" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <sphereGeometry args={[0.093, 14, 14]} />
        <meshStandardMaterial color="#ece7da" roughness={0.4} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.665, 0.055]} rotation={[0.15, 0, 0]}>
        <sphereGeometry args={[0.062, 12, 12]} />
        <meshStandardMaterial color={GOLD} roughness={0.15} metalness={0.9} emissive="#7a5c1e" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0.5, -0.075]}>
        <boxGeometry args={[0.13, 0.2, 0.06]} />
        <meshStandardMaterial color="#cfc8b8" roughness={0.8} />
      </mesh>
      <mesh position={[0.1, 0.42, 0.03]} rotation={[0, 0, -0.9 - pose]}>
        <capsuleGeometry args={[0.026, 0.13, 3, 8]} />
        <meshStandardMaterial color="#e6e0d2" roughness={0.7} />
      </mesh>
      <mesh position={[-0.1, 0.42, -0.03]} rotation={[0, 0, 0.9 + pose]}>
        <capsuleGeometry args={[0.026, 0.13, 3, 8]} />
        <meshStandardMaterial color="#e6e0d2" roughness={0.7} />
      </mesh>
      <mesh position={[0.045, 0.16, 0.02]} rotation={[0.1, 0, 0.12]}>
        <capsuleGeometry args={[0.032, 0.16, 3, 8]} />
        <meshStandardMaterial color="#e6e0d2" roughness={0.7} />
      </mesh>
      <mesh position={[-0.045, 0.16, -0.02]} rotation={[-0.1, 0, -0.12]}>
        <capsuleGeometry args={[0.032, 0.16, 3, 8]} />
        <meshStandardMaterial color="#e6e0d2" roughness={0.7} />
      </mesh>
    </group>
  );
}

/** Displaced terrain with scattered rocks. */
function Terrain({
  seed = 1,
  rough = 0.16,
  colorA = "#6b655a",
  colorB = "#57503f",
  rockCount = 26,
  crater = true,
}: {
  seed?: number;
  rough?: number;
  colorA?: string;
  colorB?: string;
  rockCount?: number;
  crater?: boolean;
}) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(30, 30, 46, 46);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const rng = makeRng(seed);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      let h =
        Math.sin(x * 0.55 + seed) * 0.35 +
        Math.sin(y * 0.4 + seed * 2) * 0.3 +
        Math.sin(x * 1.7 + y * 1.3) * 0.12 +
        (rng() - 0.5) * rough;
      if (crater) {
        const d = Math.hypot(x - 2.4, y + 1.6);
        if (d < 2.6) h -= (1 - d / 2.6) * 0.55;
      }
      pos.setZ(i, h);
    }
    g.computeVertexNormals();
    return g;
  }, [seed, rough, crater]);

  const rocks = useMemo(() => {
    const rng = makeRng(seed * 31 + 7);
    return Array.from({ length: rockCount }, () => ({
      p: [(rng() - 0.5) * 24, 0, (rng() - 0.5) * 24] as V3,
      s: 0.04 + rng() * rng() * 0.22,
      r: rng() * Math.PI,
    }));
  }, [seed, rockCount]);

  return (
    <group>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <meshStandardMaterial color={colorA} roughness={0.95} metalness={0.02} flatShading />
      </mesh>
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.p[0], r.s * 0.35, r.p[2]]} rotation={[r.r, r.r * 2, r.r]}>
          <dodecahedronGeometry args={[r.s, 0]} />
          <meshStandardMaterial color={colorB} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/** Textured planet sphere. */
function Planet({
  r,
  tex,
  position,
  tilt = 0,
  emissive = 0.05,
}: {
  r: number;
  tex: THREE.CanvasTexture;
  position: V3;
  tilt?: number;
  emissive?: number;
}) {
  return (
    <mesh position={position} rotation={[0, 0, tilt]}>
      <sphereGeometry args={[r, 40, 28]} />
      <meshStandardMaterial map={tex} roughness={0.9} metalness={0.02} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={emissive} />
    </mesh>
  );
}

/** Cassini-division ring for gas giants. */
function RingSystem({
  r,
  position,
  tilt = 0.42,
  color = "#cfc09a",
  opacity = 0.7,
}: {
  r: number;
  position: V3;
  tilt?: number;
  color?: string;
  opacity?: number;
}) {
  return (
    <mesh position={position} rotation={[Math.PI / 2 - tilt, 0, 0]}>
      <ringGeometry args={[r * 1.25, r * 2.2, 72]} />
      <meshStandardMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} roughness={0.8} />
    </mesh>
  );
}

/** Blinking beacon light. */
function Beacon({ color = "#ff5040", rate = 1.6, intensity = 2.2 }: { color?: string; rate?: number; intensity?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const k = Math.max(0, Math.sin(reelClock.lt * rate * Math.PI));
    (m.material as THREE.MeshBasicMaterial).opacity = 0.15 + k * 0.85;
    m.scale.setScalar(0.9 + k * 0.5);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.035, 8, 8]} />
      <meshBasicMaterial color={color} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}

/** Footprint / wheel-track dots along a path, revealed by time. */
function Tracks({
  points,
  showFrom = 0,
  color = "#3f3a30",
}: {
  points: V3[];
  showFrom?: number;
  color?: string;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const lt = reelClock.lt;
    g.children.forEach((child, i) => {
      const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      m.opacity = i / points.length < clamp01((lt - showFrom) * 0.12) ? 0.55 : 0;
    });
  });
  return (
    <group ref={group}>
      {points.map((p, i) => (
        <mesh key={i} position={[p[0], 0.02, p[2]]} rotation={[-Math.PI / 2, 0, p[1]]}>
          <circleGeometry args={[0.05, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// FILM I — THE MOON
// ═════════════════════════════════════════════════════════════════════════════

function LunaScene() {
  const probe = useRef<THREE.Group>(null);
  const flash = useRef<THREE.Sprite>(null);
  const ring = useRef<THREE.Mesh>(null);
  const farSide = useRef<THREE.Group>(null);
  const strobe = useRef<THREE.Sprite>(null);

  useFrame(() => {
    const { lt, cue, cueT } = reelClock;

    if (probe.current) {
      const p = smooth(lt / 12);
      probe.current.position.set(-7.5 + p * 9.9, 2.1 - p * 2.35, -0.4);
      probe.current.rotation.z = -0.45 - p * 0.25;
      probe.current.visible = cue < 1;
    }
    if (flash.current) {
      const k = cue >= 1 ? Math.max(0, 1 - cueT / 1.1) : 0;
      flash.current.visible = k > 0;
      flash.current.position.set(2.38, -0.28, -0.4);
      flash.current.scale.setScalar(0.6 + (1 - k) * 2.6);
      (flash.current.material as THREE.SpriteMaterial).opacity = k * 0.95;
    }
    if (ring.current) {
      ring.current.visible = cue >= 1;
      const k = cue >= 1 ? Math.min(1, cueT / 2.4) : 0;
      ring.current.position.set(2.38, -0.28, -0.38);
      ring.current.scale.setScalar(0.2 + k * 2.4);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.5;
    }
    if (farSide.current) {
      farSide.current.visible = cue >= 2;
      const orbit = cue >= 2 ? (cueT * 0.5 + 2.4) % (Math.PI * 2) : 0;
      farSide.current.position.set(Math.sin(orbit) * -4.4, 0.4, -2.6 + Math.cos(orbit) * 2.2);
      farSide.current.rotation.y = orbit;
    }
    if (strobe.current && farSide.current) {
      const on = cue >= 2 && Math.sin(reelClock.lt * 9) > 0.55;
      strobe.current.visible = on;
      if (on) {
        strobe.current.position.copy(farSide.current.position);
        strobe.current.position.y += 0.5;
        strobe.current.scale.setScalar(0.5);
        (strobe.current.material as THREE.SpriteMaterial).opacity = 0.8;
      }
    }
  });

  return (
    <group>
      <directionalLight position={[-4, 5, 3]} intensity={2.6} color="#f5ead2" />
      <directionalLight position={[6, -2, -3]} intensity={0.5} color="#e9c46a" />
      <Planet r={2.7} tex={moonTex()} position={[2.9, -0.7, -1.2]} />
      {/* Luna 2 impactor */}
      <group ref={probe}>
        <mesh>
          <sphereGeometry args={[0.22, 14, 14]} />
          <meshStandardMaterial color="#c9c2b2" roughness={0.5} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.26]}>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[0, 0.06, -0.1]} rotation={[0.9, (i * Math.PI) / 3, 0]}>
            <boxGeometry args={[0.012, 0.62, 0.012]} />
            <meshStandardMaterial color="#a8a090" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        <pointLight position={[0, 0, 0.4]} color="#ffd9a0" intensity={0.8} distance={2} />
      </group>
      <sprite ref={flash}>
        <spriteMaterial map={getGlowTexture()} color="#fff1d0" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <mesh ref={ring} rotation={[Math.PI / 2.4, 0, 0.4]}>
        <torusGeometry args={[1, 0.02, 6, 40]} />
        <meshBasicMaterial color="#ffd9a0" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* Luna 3 far-side flyby + photo strobes */}
      <group ref={farSide}>
        <mesh>
          <boxGeometry args={[0.34, 0.24, 0.3]} />
          <meshStandardMaterial color="#b8b0a0" metalness={0.5} roughness={0.5} />
        </mesh>
        <group position={[0, 0.05, 0.32]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.14, 0.16, 10]} />
            <meshStandardMaterial color="#8a8272" metalness={0.6} />
          </mesh>
        </group>
      </group>
      <sprite ref={strobe}>
        <spriteMaterial map={getGlowTexture()} color="#dff0ff" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}

function RangerScene() {
  const probe = useRef<THREE.Group>(null);
  const beam = useRef<THREE.Mesh>(null);
  const flash = useRef<THREE.Sprite>(null);
  const dust = useRef<THREE.Group>(null);

  useFrame(() => {
    const { lt, cue, cueT } = reelClock;
    if (probe.current) {
      const hit = cue >= 2;
      const p = hit ? 1 : smooth((lt - 1.5) / 20);
      const y = 7.4 - p * 7.1;
      probe.current.position.set(1.6 - p * 1.4, Math.max(0.42, y), -0.6);
      probe.current.rotation.x = 0.25 + p * 0.85;
      probe.current.visible = cue < 3;
    }
    if (beam.current) {
      const m = beam.current.material as THREE.MeshBasicMaterial;
      m.opacity = cue < 2 ? 0.12 + 0.05 * Math.sin(reelClock.lt * 14) : 0;
      beam.current.visible = cue < 2;
    }
    if (flash.current) {
      const k = cue >= 2 ? Math.max(0, 1 - cueT / 1.3) : 0;
      flash.current.visible = k > 0;
      flash.current.scale.setScalar(0.8 + (1 - k) * 3);
      (flash.current.material as THREE.SpriteMaterial).opacity = k * 0.95;
    }
    if (dust.current) {
      const dc = dust.current;
      dc.visible = cue >= 2;
      dc.children.forEach((child, i) => {
        const k = clamp01(cueT / 1.8);
        const a = (i / dc.children.length) * Math.PI * 2;
        const r = 0.2 + k * 1.7;
        child.position.set(0.2 + Math.cos(a) * r, 0.45 + (1 - k) * 0.4 + Math.sin(cueT * 3 + i) * 0.05, -0.6 + Math.sin(a) * r * 0.6);
        child.scale.setScalar(0.12 + (1 - k) * 0.14);
        (child as THREE.Mesh).visible = k < 1;
      });
    }
  });

  return (
    <group>
      <directionalLight position={[-3, 6, 4]} intensity={2.4} color="#f2e8d0" />
      <Terrain seed={5} rough={0.2} colorA="#77705f" colorB="#56503f" />
      <Planet r={4.2} tex={moonTex()} position={[-7.5, 5.4, -9]} />
      {/* Ranger block: hex bus + tv + engines */}
      <group ref={probe}>
        <mesh>
          <cylinderGeometry args={[0.24, 0.24, 0.42, 6]} />
          <meshStandardMaterial color="#cdc5b4" metalness={0.55} roughness={0.45} />
        </mesh>
        <group position={[0, -0.34, 0]} rotation={[0.35, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.13, 0.24, 10]} />
            <meshStandardMaterial color="#4a4a4a" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.13, 0]}>
            <circleGeometry args={[0.085, 12]} />
            <meshStandardMaterial color="#16202c" emissive="#8fd0ff" emissiveIntensity={0.5} metalness={0.8} roughness={0.1} />
          </mesh>
        </group>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
        <Dish r={0.14} tilt={-2.2} />
        <Beacon rate={2.4} />
        <group position={[0, 0.1, -0.5]}>
          <mesh ref={beam} rotation={[Math.PI / 2.15, 0, 0]}>
            <coneGeometry args={[0.5, 3.4, 12, 1, true]} />
            <meshBasicMaterial color="#9fd8ff" transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
      <sprite ref={flash} position={[0.2, 0.5, -0.6]}>
        <spriteMaterial map={getGlowTexture()} color="#fff0cc" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <group ref={dust}>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh key={i}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#8a8069" roughness={1} flatShading />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function SurveyorScene() {
  const arm = useRef<THREE.Group>(null);
  const plume = useRef<THREE.Group>(null);

  useFrame(() => {
    const { lt, cue } = reelClock;
    if (arm.current) {
      // dig → lift → swing, then hold
      const cyc = cue >= 1 ? (Math.sin((lt - 10) * 0.55) + 1) / 2 : 0.15;
      arm.current.rotation.x = -0.5 - cyc * 0.55;
      arm.current.rotation.z = Math.sin((lt - 10) * 0.32) * 0.22;
    }
    if (plume.current) plume.current.visible = lt < 3.2;
  });

  return (
    <group>
      <directionalLight position={[4, 5, 3]} intensity={2.6} color="#f5ead2" />
      <Terrain seed={11} rough={0.14} colorA="#7a7264" colorB="#59523f" rockCount={20} crater={false} />
      <Planet r={1.1} tex={earthTex()} position={[-6.4, 6.8, -7]} emissive={0.12} />
      {/* Surveyor lander */}
      <group position={[0.6, 0.02, -0.4]}>
        <mesh>
          <cylinderGeometry args={[0.34, 0.28, 0.22, 8]} />
          <meshStandardMaterial color="#d8d2c2" metalness={0.5} roughness={0.5} />
        </mesh>
        {[
          [0.42, 0.5],
          [-0.5, 0.28],
          [0.1, -0.56],
        ].map(([x, z], i) => (
          <group key={i} position={[x * 0.6, -0.1, z * 0.6]} rotation={[z * 0.5, 0, -x * 0.5]}>
            <mesh position={[x * 0.4, -0.18, z * 0.4]}>
              <cylinderGeometry args={[0.016, 0.02, 0.62, 6]} />
              <meshStandardMaterial color="#9a9282" metalness={0.5} />
            </mesh>
            <mesh position={[x * 0.62, -0.48, z * 0.62]}>
              <cylinderGeometry args={[0.11, 0.11, 0.02, 10]} />
              <meshStandardMaterial color="#b8b0a0" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.34, -0.05]}>
          <boxGeometry args={[0.42, 0.3, 0.04]} />
          <meshStandardMaterial color="#e8e2d2" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.34, -0.052]}>
          <boxGeometry args={[0.44, 0.32, 0.005]} />
          <meshStandardMaterial color="#f5efdd" emissive="#cfc094" emissiveIntensity={0.15} />
        </mesh>
        <Dish r={0.16} tilt={-0.9} />
        {/* robot arm — scoops the soil */}
        <group ref={arm} position={[0.3, 0.12, 0.12]}>
          <mesh position={[0.3, -0.1, 0]} rotation={[0, 0, 0.4]}>
            <boxGeometry args={[0.55, 0.026, 0.026]} />
            <meshStandardMaterial color="#a8a090" metalness={0.5} />
          </mesh>
          <mesh position={[0.58, -0.24, 0]}>
            <boxGeometry args={[0.12, 0.05, 0.08]} />
            <meshStandardMaterial color="#8a8272" metalness={0.6} />
          </mesh>
        </group>
        <Beacon rate={1.1} color="#ffd080" />
        <group ref={plume} position={[0, -0.2, 0]}>
          <Flame s={0.5} len={1.1} />
          <Puffs count={8} y={-0.6} spread={1.4} rise={0.8} speed={0.5} size={0.7} tint="#8a8069" />
        </group>
      </group>
    </group>
  );
}

function ApolloScene() {
  const walker = useRef<THREE.Group>(null);
  const flag = useRef<THREE.Group>(null);
  const footprints = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i < 26; i++) {
      const t = i / 26;
      pts.push([-1.2 + t * 2.2 + Math.sin(t * 9) * 0.08, t * Math.PI, 1.9 - t * 2.6]);
    }
    return pts;
  }, []);

  useFrame(() => {
    const { lt } = reelClock;
    if (walker.current) {
      const p = clamp01((lt - 6) / 26);
      walker.current.position.set(-1.2 + p * 2.2 + Math.sin(p * 9) * 0.08, 0.02 + Math.abs(Math.sin(lt * 3.4)) * 0.012, 1.9 - p * 2.6);
      walker.current.rotation.y = Math.PI + Math.sin(p * 9) * 0.2;
    }
    if (flag.current) flag.current.rotation.y = Math.sin(lt * 2.2) * 0.03;
  });

  return (
    <group>
      <directionalLight position={[-4, 6, 4]} intensity={2.7} color="#f6ecd4" />
      <directionalLight position={[5, 2, -4]} intensity={0.6} color="#e9c46a" />
      <Terrain seed={17} rough={0.13} colorA="#7d766a" colorB="#5b5344" rockCount={18} />
      <Planet r={0.9} tex={earthTex()} position={[-5.8, 6.2, -6.4]} emissive={0.14} />
      {/* Eagle: descent + ascent stage */}
      <group position={[-1.6, 0, -1]}>
        <mesh position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.34, 8]} />
          <meshStandardMaterial color={GOLD} metalness={0.75} roughness={0.35} emissive="#7a5c1e" emissiveIntensity={0.12} />
        </mesh>
        {Array.from({ length: 4 }).map((_, i) => (
          <mesh key={i} position={[0, 0.14, 0]} rotation={[0, (i * Math.PI) / 4 + Math.PI / 4, 0]}>
            <boxGeometry args={[0.5, 0.05, 0.2]} />
            <meshStandardMaterial color="#8a8272" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        {[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([sx, sz], i) => (
          <group key={i}>
            <mesh position={[sx * 0.72, 0.16, sz * 0.72]} rotation={[0, Math.atan2(sx, sz), 0]}>
              <cylinderGeometry args={[0.02, 0.028, 0.66, 6]} />
              <meshStandardMaterial color="#b8b0a0" metalness={0.5} />
            </mesh>
            <mesh position={[sx * 0.98, -0.16, sz * 0.98]}>
              <cylinderGeometry args={[0.16, 0.16, 0.02, 10]} />
              <meshStandardMaterial color="#a8a090" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.82, 0]}>
          <cylinderGeometry args={[0.4, 0.46, 0.62, 8]} />
          <meshStandardMaterial color="#cfc8b6" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0.18, 0.86, 0.3]}>
          <boxGeometry args={[0.3, 0.26, 0.06]} />
          <meshStandardMaterial color="#2c3438" roughness={0.2} metalness={0.8} emissive="#0e141a" />
        </mesh>
        <Dish r={0.14} tilt={-1.1} />
        <Beacon rate={1.3} />
      </group>
      {/* flag — wire held, gently flexing */}
      <group ref={flag} position={[0.9, 0, -0.5]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.1, 6]} />
          <meshStandardMaterial color="#b8b0a0" metalness={0.6} />
        </mesh>
        <mesh position={[0.19, 0.86, 0]}>
          <planeGeometry args={[0.38, 0.24]} />
          <meshStandardMaterial color="#b03a2e" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.19, 0.86, 0.002]}>
          <planeGeometry args={[0.1, 0.1]} />
          <meshStandardMaterial color="#f0e7d3" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* TV camera on tripod */}
      <group position={[2.1, 0, -0.2]} rotation={[0, -0.6, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 0.24, 0]} rotation={[0.42 * Math.cos((i * Math.PI * 2) / 3), 0, 0.42 * Math.sin((i * Math.PI * 2) / 3)]}>
            <cylinderGeometry args={[0.012, 0.012, 0.5, 5]} />
            <meshStandardMaterial color="#8a8272" metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.2, 0.14, 0.14]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.56, 0.1]}>
          <circleGeometry args={[0.05, 10]} />
          <meshStandardMaterial color="#101418" emissive="#5a6a78" emissiveIntensity={0.3} metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
      <group ref={walker} position={[-1.2, 0.02, 1.9]}>
        <Astronaut />
      </group>
      <group position={[0.2, 0.02, 0.9]} rotation={[0, 2.4, 0]}>
        <Astronaut pose={0.25} />
      </group>
      <Tracks points={footprints} showFrom={6} color="#3c372e" />
    </group>
  );
}

function LrvScene() {
  const rover = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group>(null);
  const dust = useRef<THREE.Group>(null);

  const trackPts = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      pts.push([-6.4 + t * 12.2, 0, 1.5 + Math.sin(t * 5) * 0.5]);
    }
    return pts;
  }, []);

  useFrame(() => {
    const { lt } = reelClock;
    const p = clamp01((lt - 3) / 30);
    if (rover.current) {
      rover.current.position.set(-6.4 + p * 12.2, 0.06 + Math.sin(p * 22) * 0.015, 1.5 + Math.sin(p * 5) * 0.5);
      rover.current.rotation.y = -Math.PI / 2 + Math.cos(p * 5) * 0.1;
      rover.current.rotation.z = Math.sin(p * 22) * 0.02;
    }
    if (wheels.current) {
      wheels.current.children.forEach((w) => {
        w.rotation.x = lt * 3.2;
      });
    }
    if (dust.current) {
      dust.current.visible = lt > 3;
      dust.current.children.forEach((child, i) => {
        const phase = ((lt * 0.5 + i / 12) % 1);
        const m = child as THREE.Sprite;
        m.position.set(-6.4 + p * 12.2 - 0.5 - phase * 1.6, 0.1 + phase * 0.7, (i % 2 ? 0.3 : -0.3) + 1.5 + Math.sin(p * 5) * 0.5);
        const sc = 0.1 + phase * 0.5;
        m.scale.set(sc, sc, 1);
        (m.material as THREE.SpriteMaterial).opacity = Math.sin(phase * Math.PI) * 0.34;
      });
    }
  });

  return (
    <group>
      <directionalLight position={[-5, 5, 4]} intensity={2.5} color="#f5ead2" />
      <Terrain seed={29} rough={0.18} colorA="#78705f" colorB="#57503f" rockCount={30} />
      <Planet r={1.2} tex={earthTex()} position={[7.4, 5.8, -7]} emissive={0.12} />
      {/* LRV */}
      <group ref={rover} position={[-6.4, 0.06, 1.5]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[1.05, 0.12, 0.55]} />
          <meshStandardMaterial color="#d5cdba" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[-0.28, 0.36, 0]}>
          <boxGeometry args={[0.34, 0.14, 0.4]} />
          <meshStandardMaterial color="#cfc8b6" roughness={0.6} />
        </mesh>
        <mesh position={[0.42, 0.42, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.02]} />
          <meshStandardMaterial color="#2c3438" metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh position={[0.2, 0.5, 0]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
        <Dish r={0.12} tilt={-1.2} />
        <mesh position={[-0.5, 0.38, 0]} rotation={[0, 0, 0.3]}>
          <boxGeometry args={[0.16, 0.02, 0.4]} />
          <meshStandardMaterial color="#c9c2b2" metalness={0.4} roughness={0.5} />
        </mesh>
        <group ref={wheels}>
          {[
            [0.45, 0.3],
            [0.45, -0.3],
            [0, 0.3],
            [0, -0.3],
            [-0.45, 0.3],
            [-0.45, -0.3],
          ].map(([x, z], i) => (
            <group key={i} position={[x, 0.14, z]}>
              <Wheel r={0.15} />
            </group>
          ))}
        </group>
        <mesh position={[0, 0.32, 0.34]}>
          <boxGeometry args={[0.3, 0.1, 0.06]} />
          <meshStandardMaterial color="#8a8272" metalness={0.4} />
        </mesh>
      </group>
      <group ref={dust}>
        {Array.from({ length: 12 }).map((_, i) => (
          <sprite key={i}>
            <spriteMaterial map={getSoftTexture()} color="#9a917c" transparent opacity={0} depthWrite={false} />
          </sprite>
        ))}
      </group>
      <Tracks points={trackPts} showFrom={3} color="#403a2f" />
      {/* descent stage in the middle distance */}
      <group position={[-2.6, 0, -2.4]} scale={0.8}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.3, 8]} />
          <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.4} emissive="#7a5c1e" emissiveIntensity={0.1} />
        </mesh>
        {[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([sx, sz], i) => (
          <mesh key={i} position={[sx * 0.7, 0.14, sz * 0.7]} rotation={[0, Math.atan2(sx, sz), 0]}>
            <cylinderGeometry args={[0.02, 0.026, 0.6, 6]} />
            <meshStandardMaterial color="#b8b0a0" metalness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function ArtemisScene() {
  const rocket = useRef<THREE.Group>(null);
  const flameGrp = useRef<THREE.Group>(null);
  const gateway = useRef<THREE.Group>(null);
  const moon = useRef<THREE.Mesh>(null);
  const shake = useRef<THREE.Group>(null);

  useFrame(() => {
    const { lt, cue, cueT } = reelClock;
    const lift = cue >= 1 ? smooth(cueT / 6) * 7.5 + smooth(Math.max(0, cueT - 6)) * 6 : 0;
    if (rocket.current) {
      rocket.current.position.y = lift;
      rocket.current.rotation.z = cue >= 1 ? Math.sin(cueT * 2) * 0.006 : 0;
      rocket.current.visible = lift < 24;
    }
    if (flameGrp.current) {
      flameGrp.current.visible = cue >= 1 || lt > 7.4;
    }
    if (gateway.current) {
      gateway.current.visible = cue >= 1;
      gateway.current.rotation.y = cue >= 1 ? cueT * 0.3 : 0;
      gateway.current.position.set(4.6, 4.2 + Math.sin(lt * 0.4) * 0.2, -3.4);
    }
    if (moon.current) {
      moon.current.visible = cue >= 2;
      const mat = moon.current.material as THREE.MeshStandardMaterial;
      mat.transparent = true;
      mat.opacity = cue >= 2 ? Math.min(0.95, 0.3 + cueT * 0.25) : 0;
    }
    if (shake.current) {
      const sh = lt > 7.2 && lt < 10 ? (10 - lt) * 0.014 : cue >= 1 && cueT < 2 ? (2 - cueT) * 0.01 : 0;
      shake.current.position.set(Math.sin(lt * 40) * sh, Math.sin(lt * 47 + 1) * sh, 0);
    }
  });

  return (
    <group ref={shake}>
      <directionalLight position={[-6, 4, 3]} intensity={2.2} color="#ffe8c4" />
      <directionalLight position={[4, 2, 6]} intensity={0.9} color="#e9c46a" />
      <Terrain seed={43} rough={0.1} colorA="#565049" colorB="#453f36" rockCount={16} crater={false} />
      {/* mobile launcher + tower */}
      <group position={[-0.1, 0, -0.4]}>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[3.4, 0.28, 3]} />
          <meshStandardMaterial color="#5a5a5f" roughness={0.8} metalness={0.4} />
        </mesh>
        <mesh position={[-1.4, 2.6, -0.9]}>
          <boxGeometry args={[0.3, 5, 0.3]} />
          <meshStandardMaterial color="#6a6a70" roughness={0.7} metalness={0.5} />
        </mesh>
        <mesh position={[-1.4, 5.2, -0.9]}>
          <boxGeometry args={[0.6, 0.5, 0.6]} />
          <meshStandardMaterial color="#75757b" metalness={0.5} roughness={0.6} />
        </mesh>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[-1.4, 0.7 + i * 0.68, -0.62]}>
            <boxGeometry args={[0.24, 0.05, 0.06]} />
            <meshStandardMaterial color="#7d7d84" metalness={0.5} />
          </mesh>
        ))}
        {/* SLS stack */}
        <group ref={rocket} position={[0.35, 0.3, 0.2]}>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.34, 0.36, 3, 16]} />
            <meshStandardMaterial color="#e8dfc9" roughness={0.5} metalness={0.25} />
          </mesh>
          <mesh position={[0, 3.06, 0]}>
            <cylinderGeometry args={[0.34, 0.34, 0.14, 16]} />
            <meshStandardMaterial color="#b4552f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 3.4, 0]}>
            <coneGeometry args={[0.3, 0.7, 16]} />
            <meshStandardMaterial color="#d8cfbd" metalness={0.4} roughness={0.4} />
          </mesh>
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 0.52, 1.35, 0]}>
              <mesh>
                <cylinderGeometry args={[0.17, 0.18, 2.7, 12]} />
                <meshStandardMaterial color="#efe9da" roughness={0.55} />
              </mesh>
              <mesh position={[0, -1.42, 0]}>
                <coneGeometry args={[0.17, 0.3, 12]} />
                <meshStandardMaterial color="#8a8272" metalness={0.5} />
              </mesh>
            </group>
          ))}
          <group ref={flameGrp} position={[0, -0.05, 0]}>
            <Flame s={1.15} len={2.6} />
            <Flame s={0.5} len={1.8} color="#ff9a4e" />
            <Puffs count={16} y={-2.6} spread={5.5} rise={2.2} speed={0.22} size={2} tint="#b8ab96" />
          </group>
        </group>
      </group>
      {/* Gateway — ring habitat */}
      <group ref={gateway} visible={false}>
        <mesh rotation={[Math.PI / 2.4, 0, 0.3]}>
          <torusGeometry args={[0.5, 0.045, 8, 40]} />
          <meshStandardMaterial color="#d8d2c2" metalness={0.55} roughness={0.4} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.08, 0.08, 0.5, 10]} />
          <meshStandardMaterial color="#c9c2b2" metalness={0.5} />
        </mesh>
        <Panels w={0.5} h={0.16} color="#24365a" emissive={0.2} />
        <Beacon rate={2} color="#9fd8ff" />
      </group>
      <mesh ref={moon} position={[-6.8, 6.4, -8]} visible={false}>
        <sphereGeometry args={[1.5, 28, 22]} />
        <meshStandardMaterial map={moonTex()} transparent opacity={0.3} roughness={0.95} emissive="#ffffff" emissiveMap={moonTex()} emissiveIntensity={0.12} />
      </mesh>
    </group>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// FILM II — MARS
// ═════════════════════════════════════════════════════════════════════════════

function MarinerScene() {
  const probe = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Mesh>(null);
  const lander = useRef<THREE.Group>(null);
  const retro = useRef<THREE.Group>(null);

  useFrame(() => {
    const { lt, cue, cueT } = reelClock;
    if (probe.current) {
      const p = smooth((lt - 1.5) / 22);
      probe.current.position.set(-6.5 + p * 12.4, 1.5 - p * 1.1, -0.3);
      probe.current.rotation.z = 0.15;
      probe.current.visible = cue < 2;
    }
    if (scan.current) {
      const m = scan.current.material as THREE.MeshBasicMaterial;
      m.opacity = cue < 2 ? 0.09 + 0.05 * Math.sin(reelClock.lt * 10) : 0;
      scan.current.visible = cue < 2;
      scan.current.rotation.y = lt * 0.4;
    }
    if (lander.current) {
      lander.current.visible = cue >= 2;
      const d = cue >= 2 ? smooth(Math.min(1, cueT / 5)) : 0;
      lander.current.position.set(2.2, 5.4 - d * 3.1, -0.8);
      lander.current.rotation.x = 0.1 + d * 0.1;
    }
    if (retro.current) {
      retro.current.visible = cue >= 2 && cueT > 4 && cueT < 6.5;
    }
  });

  return (
    <group>
      <directionalLight position={[-5, 4, 4]} intensity={2.4} color="#ffd9b0" />
      <directionalLight position={[5, -1, -2]} intensity={0.5} color="#e07a4a" />
      <Planet r={2.5} tex={marsTex()} position={[1.4, -0.4, -1.6]} />
      {/* Mariner 4 */}
      <group ref={probe}>
        <mesh>
          <cylinderGeometry args={[0.26, 0.26, 0.3, 8]} />
          <meshStandardMaterial color="#d3ccbb" metalness={0.6} roughness={0.4} />
        </mesh>
        <group position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <Panels w={0.85} h={0.3} color="#24365a" emissive={0.15} gap={0.06} />
        </group>
        <Dish r={0.2} tilt={-1.9} />
        <Beacon rate={2} />
        <mesh ref={scan} position={[1.9, -0.5, -1.2]} rotation={[1.1, 0, -0.5]}>
          <coneGeometry args={[1.15, 3.2, 14, 1, true]} />
          <meshBasicMaterial color="#8fd0a8" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* Mars 3 descent capsule */}
      <group ref={lander}>
        <mesh>
          <sphereGeometry args={[0.26, 14, 12]} />
          <meshStandardMaterial color="#b8b0a0" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.24, 0]}>
          <cylinderGeometry args={[0.2, 0.14, 0.18, 12]} />
          <meshStandardMaterial color="#8a8272" metalness={0.4} roughness={0.6} />
        </mesh>
        <group ref={retro} position={[0, -0.4, 0]}>
          <Flame s={0.55} len={1.2} color="#ff9a4e" />
        </group>
      </group>
    </group>
  );
}

function VikingScene() {
  const arm = useRef<THREE.Group>(null);
  const orbiter = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { lt } = reelClock;
    if (arm.current) {
      const cyc = (Math.sin(lt * 0.5) + 1) / 2;
      arm.current.rotation.z = -0.2 - cyc * 0.5;
    }
    if (orbiter.current) {
      const orbit = lt * 0.42 + 1.2;
      orbiter.current.position.set(Math.cos(orbit) * 5.4, 4.6 + Math.sin(orbit * 2) * 0.3, -2.4 + Math.sin(orbit) * 2.2);
      orbiter.current.rotation.y = -orbit + Math.PI / 2;
    }
    if (sweep.current) {
      const m = sweep.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.06 + 0.04 * Math.sin(lt * 6);
    }
  });

  return (
    <group>
      <directionalLight position={[3, 5, 4]} intensity={2.5} color="#ffc9a0" />
      <Terrain seed={53} rough={0.16} colorA="#9a5230" colorB="#6e3a20" rockCount={24} />
      {/* Viking lander */}
      <group position={[0.4, 0.03, -0.3]}>
        <mesh position={[0, 0.34, 0]}>
          <boxGeometry args={[0.72, 0.42, 0.72]} />
          <meshStandardMaterial color="#d9d2c0" roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.6, -0.1]}>
          <cylinderGeometry args={[0.3, 0.34, 0.14, 12]} />
          <meshStandardMaterial color="#cfc8b6" roughness={0.6} />
        </mesh>
        <Dish r={0.19} tilt={-0.8} />
        {[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([sx, sz], i) => (
          <group key={i}>
            <mesh position={[sx * 0.52, 0.12, sz * 0.52]} rotation={[sz * 0.55, 0, -sx * 0.55]}>
              <cylinderGeometry args={[0.018, 0.024, 0.6, 6]} />
              <meshStandardMaterial color="#9a9282" metalness={0.5} />
            </mesh>
            <mesh position={[sx * 0.68, -0.14, sz * 0.68]}>
              <boxGeometry args={[0.14, 0.02, 0.14]} />
              <meshStandardMaterial color="#a8a090" />
            </mesh>
          </group>
        ))}
        {/* arm + trench */}
        <group ref={arm} position={[0.4, 0.3, 0.3]} rotation={[0, 0, -0.3]}>
          <mesh position={[0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.9, 0.03, 0.03]} />
            <meshStandardMaterial color="#8a8272" metalness={0.6} />
          </mesh>
          <mesh position={[0.92, -0.06, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#757065" metalness={0.5} />
          </mesh>
        </group>
        <mesh position={[0.98, 0.015, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.16, 12]} />
          <meshBasicMaterial color="#4a2c18" transparent opacity={0.85} depthWrite={false} />
        </mesh>
        <Beacon rate={1.4} color="#8fd0a8" />
        <mesh position={[0, 0.72, 0.1]}>
          <cylinderGeometry args={[0.014, 0.014, 0.4, 6]} />
          <meshStandardMaterial color="#9a9282" />
        </mesh>
        <Beacon rate={2.6} color="#ff5040" intensity={1.4} />
      </group>
      {/* Viking orbiter overhead */}
      <group ref={orbiter}>
        <mesh>
          <boxGeometry args={[0.3, 0.22, 0.24]} />
          <meshStandardMaterial color="#cdc5b4" metalness={0.55} roughness={0.45} />
        </mesh>
        <Panels w={0.7} h={0.24} color="#24365a" emissive={0.15} />
        <Dish r={0.16} tilt={-1.7} />
        <mesh ref={sweep} position={[0, -1.3, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.7, 2.6, 12, 1, true]} />
          <meshBasicMaterial color="#9fd8ff" transparent opacity={0.07} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <Puffs count={10} x={-3} y={0.2} z={-1.4} spread={6} rise={1.4} speed={0.06} size={2.4} tint="#b07a4e" />
    </group>
  );
}

function RoversScene() {
  const oppy = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group>(null);
  const devil = useRef<THREE.Group>(null);

  const tracks = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i < 30; i++) {
      const t = i / 30;
      pts.push([5.4 - t * 9.4, 0, -1.2 + Math.sin(t * 4) * 0.7]);
    }
    return pts;
  }, []);

  useFrame(() => {
    const { lt } = reelClock;
    const p = clamp01((lt - 4) / 28);
    if (oppy.current) {
      oppy.current.position.set(5.4 - p * 9.4, 0.05 + Math.sin(p * 18) * 0.014, -1.2 + Math.sin(p * 4) * 0.7);
      oppy.current.rotation.y = Math.PI + Math.cos(p * 4) * 0.12;
      oppy.current.rotation.z = Math.sin(p * 18) * 0.02;
    }
    if (wheels.current) {
      wheels.current.children.forEach((w) => (w.rotation.x = lt * 3));
    }
    if (devil.current) {
      const drift = (lt * 0.14) % 1;
      devil.current.position.set(-4.5 + drift * 3.4, 0, -3.4 + drift * 1.2);
      devil.current.children.forEach((child, i) => {
        const phase = (lt * 0.4 + i / 14) % 1;
        const m = child as THREE.Sprite;
        m.position.set(Math.sin(lt * 3 + i * 1.7) * 0.3, phase * 2.8, 0);
        const sc = 0.3 + phase * 1.1;
        m.scale.set(sc, sc * 1.6, 1);
        (m.material as THREE.SpriteMaterial).opacity = Math.sin(phase * Math.PI) * 0.22;
      });
    }
  });

  return (
    <group>
      <directionalLight position={[-4, 5, 3]} intensity={2.5} color="#ffc9a0" />
      <directionalLight position={[4, 1, -4]} intensity={0.6} color="#e07a4a" />
      <Terrain seed={61} rough={0.15} colorA="#a35c34" colorB="#6e3a20" rockCount={28} />
      {/* Pathfinder base + Sojourner */}
      <group position={[-2.2, 0, 0.6]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 0.06, 0]} rotation={[0, (i * Math.PI) / 3, 0]}>
            <boxGeometry args={[0.9, 0.02, 0.32]} />
            <meshStandardMaterial color="#c9c2b2" metalness={0.3} roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.1, 10]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
        <group position={[0.55, 0.05, 0.35]} rotation={[0, 0.8, 0]}>
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.16, 0.08, 0.12]} />
            <meshStandardMaterial color="#d5cdba" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[0.2, 0.008, 0.14]} />
            <meshStandardMaterial color="#24365a" metalness={0.6} roughness={0.3} emissive="#24365a" emissiveIntensity={0.2} />
          </mesh>
          <Wheel r={0.035} />
        </group>
      </group>
      {/* Opportunity */}
      <group ref={oppy} position={[5.4, 0.05, -1.2]}>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.62, 0.16, 0.42]} />
          <meshStandardMaterial color="#d5cdba" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.31, 0]}>
          <boxGeometry args={[0.72, 0.01, 0.5]} />
          <meshStandardMaterial color="#24365a" metalness={0.6} roughness={0.3} emissive="#24365a" emissiveIntensity={0.22} />
        </mesh>
        <mesh position={[0.12, 0.44, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
        <mesh position={[0.12, 0.6, 0]}>
          <boxGeometry args={[0.14, 0.1, 0.02]} />
          <meshStandardMaterial color="#2c3438" roughness={0.2} metalness={0.8} />
        </mesh>
        <Dish r={0.1} tilt={-1.4} />
        <group ref={wheels}>
          {[
            [0.2, 0.24],
            [0.2, -0.24],
            [0, 0.24],
            [0, -0.24],
            [-0.2, 0.24],
            [-0.2, -0.24],
          ].map(([x, z], i) => (
            <group key={i} position={[x, 0.1, z]}>
              <Wheel r={0.1} />
            </group>
          ))}
        </group>
      </group>
      <Tracks points={tracks} showFrom={4} color="#5a3c22" />
      {/* dust devil */}
      <group ref={devil}>
        {Array.from({ length: 14 }).map((_, i) => (
          <sprite key={i}>
            <spriteMaterial map={getSoftTexture()} color="#c08a5a" transparent opacity={0} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
}

function SkyCraneScene() {
  const crane = useRef<THREE.Group>(null);
  const rover = useRef<THREE.Group>(null);
  const cableA = useRef<THREE.Mesh>(null);
  const cableB = useRef<THREE.Mesh>(null);
  const cableC = useRef<THREE.Mesh>(null);
  const shield = useRef<THREE.Group>(null);
  const dustRing = useRef<THREE.Group>(null);

  useFrame(() => {
    const { cue, cueT, lt } = reelClock;
    // descent heights
    const lower = cue >= 1 ? smooth(Math.min(1, cueT / Math.max(3.5, reelClock.cueDur * 0.85))) : 0;
    const craneY = cue >= 2 ? 7.6 + smooth(Math.min(1, cueT / 3)) * 5 : 5.2 - lower * 2.6 + 2.2;
    if (crane.current) {
      crane.current.visible = cue < 3;
      crane.current.position.set(cue >= 2 ? Math.sin(Math.min(1, cueT / 3) * Math.PI * 0.5) * -3.4 : 0, Math.max(2.6, craneY), 0);
      crane.current.rotation.z = cue >= 2 ? -0.22 * Math.min(1, cueT / 3) : Math.sin(lt * 1.4) * 0.012;
      crane.current.rotation.x = cue >= 2 ? 0.1 * Math.min(1, cueT / 3) : 0;
    }
    const roverY = cue >= 2 ? 0.03 : Math.max(0.03, 3.2 - lower * 3.2);
    if (rover.current) {
      rover.current.position.y = roverY;
      rover.current.rotation.z = cue < 2 ? Math.sin(lt * 1.1) * 0.03 : 0;
    }
    // tethers span crane underside → rover roof, in crane-local space
    const cut = cue >= 2;
    const len = Math.max(0.05, craneY - roverY - 0.65);
    const midY = -0.35 - len / 2;
    for (const c of [cableA, cableB, cableC]) {
      if (c.current) {
        c.current.visible = !cut;
        c.current.scale.y = cut ? 0.05 : len;
        c.current.position.y = cut ? -0.35 : midY;
      }
    }
    if (shield.current) {
      shield.current.visible = lt < 5.5;
      shield.current.position.y = -(lt - 1) * 1.4;
    }
    if (dustRing.current) {
      const dr = dustRing.current;
      dr.visible = cue >= 2;
      const k = Math.min(1, cueT / 2.6);
      dr.children.forEach((child, i) => {
        const a = (i / dr.children.length) * Math.PI * 2;
        const r = 0.5 + k * 2.8;
        child.position.set(Math.cos(a) * r, 0.06 + Math.sin(k * Math.PI) * 0.3, Math.sin(a) * r * 0.8);
        const m = (child as THREE.Sprite).material as THREE.SpriteMaterial;
        m.opacity = Math.sin(k * Math.PI) * 0.3;
        child.scale.setScalar(0.5 + k * 1.2);
      });
    }
  });

  return (
    <group>
      <directionalLight position={[4, 6, 4]} intensity={2.5} color="#ffc9a0" />
      <Terrain seed={71} rough={0.12} colorA="#a05a32" colorB="#73401f" rockCount={18} crater={false} />
      {/* sky crane descent stage */}
      <group ref={crane} position={[0, 5.2, 0]}>
        <mesh>
          <cylinderGeometry args={[0.55, 0.6, 0.3, 8]} />
          <meshStandardMaterial color="#cfc8b6" metalness={0.5} roughness={0.45} />
        </mesh>
        {[
          [0, 0],
          [1.57, 0],
          [3.14, 0],
          [4.71, 0],
        ].map(([a], i) => (
          <mesh key={i} position={[Math.cos(a) * 0.5, -0.22, Math.sin(a) * 0.5]} rotation={[0.5 * Math.sin(a), 0, -0.5 * Math.cos(a)]}>
            <cylinderGeometry args={[0.07, 0.1, 0.24, 8]} />
            <meshStandardMaterial color="#8a8272" metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.2, 0.24, 0.2, 10]} />
          <meshStandardMaterial color="#b8b0a0" metalness={0.5} />
        </mesh>
        <Beacon rate={3} />
        {/* four throttle plumes */}
        {[
          [0.42, 0.42],
          [0.42, -0.42],
          [-0.42, 0.42],
          [-0.42, -0.42],
        ].map(([x, z], i) => (
          <group key={i} position={[x, -0.3, z]}>
            <Flame s={0.32} len={0.9} color="#ff9a4e" />
          </group>
        ))}
        {/* three nylon tethers */}
        <mesh ref={cableA} position={[0.32, -1.55, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 1, 4]} />
          <meshStandardMaterial color="#ddd6c4" roughness={0.9} />
        </mesh>
        <mesh ref={cableB} position={[-0.16, -1.55, 0.28]}>
          <cylinderGeometry args={[0.008, 0.008, 1, 4]} />
          <meshStandardMaterial color="#ddd6c4" roughness={0.9} />
        </mesh>
        <mesh ref={cableC} position={[-0.16, -1.55, -0.28]}>
          <cylinderGeometry args={[0.008, 0.008, 1, 4]} />
          <meshStandardMaterial color="#ddd6c4" roughness={0.9} />
        </mesh>
      </group>
      {/* heatshield falling away */}
      <group ref={shield} position={[0, 0.6, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <sphereGeometry args={[0.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
          <meshStandardMaterial color="#73401f" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* Curiosity on the bridle */}
      <group ref={rover} position={[0, 3.2, 0]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.66, 0.2, 0.46]} />
          <meshStandardMaterial color="#cfc8b6" roughness={0.5} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[0.76, 0.008, 0.54]} />
          <meshStandardMaterial color="#24365a" metalness={0.6} roughness={0.3} emissive="#24365a" emissiveIntensity={0.22} />
        </mesh>
        <mesh position={[0.18, 0.5, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.34, 6]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
        <mesh position={[0.18, 0.68, 0]}>
          <boxGeometry args={[0.2, 0.12, 0.02]} />
          <meshStandardMaterial color="#2c3438" roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[-0.32, 0.3, 0]} rotation={[0, 0, 0.06]}>
          <cylinderGeometry args={[0.05, 0.05, 0.34, 8]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.5} emissive="#3a2a10" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0.3, 0.34, 0.18]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.3, 0.03, 0.03]} />
          <meshStandardMaterial color="#8a8272" metalness={0.5} />
        </mesh>
        {[
          [0.26, 0.28],
          [0.26, -0.28],
          [0, 0.28],
          [0, -0.28],
          [-0.26, 0.28],
          [-0.26, -0.28],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.1, z]}>
            <Wheel r={0.11} />
          </group>
        ))}
      </group>
      {/* touchdown dust ring */}
      <group ref={dustRing} visible={false}>
        {Array.from({ length: 16 }).map((_, i) => (
          <sprite key={i}>
            <spriteMaterial map={getSoftTexture()} color="#b07a4e" transparent opacity={0} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
}

function PercyScene() {
  const copter = useRef<THREE.Group>(null);
  const rotors = useRef<THREE.Group>(null);
  const rotorsB = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const puff = useRef<THREE.Group>(null);

  useFrame(() => {
    const { cue, cueT, lt } = reelClock;
    const fly = cue >= 1 ? smooth(Math.min(1, cueT / 3)) : 0;
    if (copter.current) {
      const hover = cue >= 1 ? Math.sin(cueT * 1.8) * 0.06 : 0;
      copter.current.position.set(1.9 + fly * 1.4, 0.14 + fly * 1.7 + hover, -0.6 - fly * 0.9);
      copter.current.rotation.z = fly * -0.12 + Math.sin(lt * 2) * 0.02;
      copter.current.rotation.y = fly * 0.5;
    }
    if (rotors.current) rotors.current.rotation.y = lt * 34;
    if (rotorsB.current) rotorsB.current.rotation.y = -lt * 30;
    if (arm.current) arm.current.rotation.z = -0.4 + Math.sin(lt * 0.5) * 0.14;
    if (puff.current) {
      const pc = puff.current;
      pc.visible = cue >= 1 && cueT < 2.2;
      pc.children.forEach((child, i) => {
        const k = clamp01(cueT / 2.2);
        const a = (i / pc.children.length) * Math.PI * 2;
        const r = 0.15 + k * 1.1;
        child.position.set(1.9 + Math.cos(a) * r, 0.06 + (1 - k) * 0.25, -0.6 + Math.sin(a) * r);
        (child as THREE.Sprite).scale.setScalar(0.2 + k * 0.7);
        const m = (child as THREE.Sprite).material as THREE.SpriteMaterial;
        m.opacity = Math.sin(k * Math.PI) * 0.3;
      });
    }
  });

  return (
    <group>
      <directionalLight position={[-4, 5, 4]} intensity={2.5} color="#ffc9a0" />
      <Terrain seed={83} rough={0.14} colorA="#9a5230" colorB="#6e3a20" rockCount={22} />
      {/* delta mound on the horizon */}
      <mesh position={[-7.5, 1.6, -8]}>
        <coneGeometry args={[4.4, 3.4, 5]} />
        <meshStandardMaterial color="#7d4426" roughness={1} flatShading />
      </mesh>
      {/* Perseverance */}
      <group position={[0, 0, 0.2]}>
        <mesh position={[0, 0.26, 0]}>
          <boxGeometry args={[0.72, 0.22, 0.5]} />
          <meshStandardMaterial color="#cfc8b6" roughness={0.5} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[0.82, 0.008, 0.58]} />
          <meshStandardMaterial color="#24365a" metalness={0.6} roughness={0.3} emissive="#24365a" emissiveIntensity={0.22} />
        </mesh>
        <mesh position={[0.2, 0.54, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.36, 6]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
        <mesh position={[0.2, 0.73, 0]}>
          <boxGeometry args={[0.22, 0.13, 0.02]} />
          <meshStandardMaterial color="#2c3438" roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[-0.36, 0.32, 0]} rotation={[0, 0, 0.06]}>
          <cylinderGeometry args={[0.05, 0.05, 0.36, 8]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.5} emissive="#3a2a10" emissiveIntensity={0.4} />
        </mesh>
        <group ref={arm} position={[0.38, 0.3, 0.1]}>
          <mesh position={[0.22, 0, 0]} rotation={[0, 0, Math.PI / 2.2]}>
            <boxGeometry args={[0.44, 0.035, 0.035]} />
            <meshStandardMaterial color="#8a8272" metalness={0.55} />
          </mesh>
          <mesh position={[0.46, -0.12, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.1, 8]} />
            <meshStandardMaterial color="#757065" metalness={0.7} />
          </mesh>
        </group>
        {[
          [0.28, 0.3],
          [0.28, -0.3],
          [0, 0.3],
          [0, -0.3],
          [-0.28, 0.3],
          [-0.28, -0.3],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.11, z]}>
            <Wheel r={0.115} />
          </group>
        ))}
        {/* sample depot */}
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} position={[1.2 + i * 0.12, 0.05, 0.7 + (i % 2) * 0.1]} rotation={[Math.PI / 2, 0, i]}>
            <cylinderGeometry args={[0.025, 0.025, 0.14, 8]} />
            <meshStandardMaterial color="#c9a75a" metalness={0.6} roughness={0.4} emissive="#7a5c1e" emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>
      {/* Ingenuity */}
      <group ref={copter} position={[1.9, 0.14, -0.6]}>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.09, 0.1, 0.09]} />
          <meshStandardMaterial color="#d8d2c2" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.11, 0.006, 0.11]} />
          <meshStandardMaterial color="#24365a" emissive="#24365a" emissiveIntensity={0.25} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 8]} />
          <meshStandardMaterial color="#b8b0a0" />
        </mesh>
        <group ref={rotors} position={[0, 0.26, 0]}>
          {[0, 1].map((i) => (
            <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
              <boxGeometry args={[0.36, 0.004, 0.035]} />
              <meshStandardMaterial color="#4a4640" roughness={0.6} />
            </mesh>
          ))}
        </group>
        <group ref={rotorsB} position={[0, 0.29, 0]}>
          {[0, 1].map((i) => (
            <mesh key={i} rotation={[0, (i * Math.PI) / 2 + Math.PI / 4, 0]}>
              <boxGeometry args={[0.36, 0.004, 0.03]} />
              <meshStandardMaterial color="#5a564e" roughness={0.6} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, -0.03, 0]}>
          <cylinderGeometry args={[0.002, 0.002, 0.2, 4]} />
          <meshStandardMaterial color="#8a8272" />
        </mesh>
      </group>
      <group ref={puff} visible={false}>
        {Array.from({ length: 10 }).map((_, i) => (
          <sprite key={i}>
            <spriteMaterial map={getSoftTexture()} color="#b07a4e" transparent opacity={0} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
}

function KeepersScene() {
  const mav = useRef<THREE.Group>(null);
  const flameGrp = useRef<THREE.Group>(null);
  const orbiter = useRef<THREE.Group>(null);
  const phobos = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { cue, cueT, lt } = reelClock;
    const rise = cue >= 1 ? smooth(Math.min(1, cueT / 4)) * 4.5 + smooth(Math.max(0, cueT - 4) / 4) * 8 : 0;
    if (mav.current) {
      mav.current.visible = rise < 18;
      mav.current.position.set(0.4, 0.55 + rise, -0.2);
      mav.current.rotation.z = rise > 0 ? -Math.min(0.35, rise * 0.04) : 0;
    }
    if (flameGrp.current) flameGrp.current.visible = cue >= 1;
    if (orbiter.current) {
      const orbit = lt * 0.36 + 2.2;
      orbiter.current.position.set(Math.cos(orbit) * 5.8, 3.4 + Math.sin(orbit) * 1.6, -2.8 + Math.sin(orbit) * 2);
      orbiter.current.rotation.y = -orbit;
    }
    if (phobos.current) {
      phobos.current.visible = cue >= 2;
      const drift = cue >= 2 ? ((cueT * 0.4) % 12) : 0;
      phobos.current.position.set(7 - drift, 4.6 - drift * 0.5, -4.5);
      phobos.current.rotation.y = drift;
    }
  });

  return (
    <group>
      <directionalLight position={[-5, 4, 4]} intensity={2.4} color="#ffc9a0" />
      <Terrain seed={97} rough={0.1} colorA="#8f4c2a" colorB="#63341b" rockCount={14} crater={false} />
      {/* Mars horizon filling the sky */}
      <Planet r={7.5} tex={marsTex()} position={[-3.4, -8.6, -2]} />
      <Planet r={0.85} tex={earthTex()} position={[5.6, 4.4, -6]} emissive={0.12} />
      {/* MAV — Mars ascent vehicle */}
      <group ref={mav} position={[0.4, 0.55, -0.2]}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.13, 0.16, 1.1, 12]} />
          <meshStandardMaterial color="#d8d2c2" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.24, 0]}>
          <coneGeometry args={[0.13, 0.3, 12]} />
          <meshStandardMaterial color="#b8b0a0" metalness={0.4} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0.15 * Math.cos((i * Math.PI) / 2), 0.12, 0.15 * Math.sin((i * Math.PI) / 2)]}>
            <boxGeometry args={[0.03, 0.5, 0.1]} />
            <meshStandardMaterial color="#8a8272" metalness={0.5} />
          </mesh>
        ))}
        <group ref={flameGrp} position={[0, -0.05, 0]} visible={false}>
          <Flame s={0.6} len={2} />
          <Puffs count={10} y={-2} spread={2.4} rise={1.6} speed={0.3} size={1.2} tint="#b07a4e" />
        </group>
      </group>
      {/*ESA/ERP orbiter — the catcher */}
      <group ref={orbiter}>
        <mesh>
          <boxGeometry args={[0.34, 0.24, 0.28]} />
          <meshStandardMaterial color="#cdc5b4" metalness={0.55} roughness={0.45} />
        </mesh>
        <Panels w={0.9} h={0.26} color="#24365a" emissive={0.15} />
        <Dish r={0.18} tilt={-1.5} />
        <Beacon rate={2.2} color="#9fd8ff" />
      </group>
      {/* Phobos — doomed inner moon */}
      <mesh ref={phobos} visible={false}>
        <dodecahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial map={phobosTex()} roughness={1} flatShading />
      </mesh>
    </group>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// FILM III — DEEP SPACE
// ═════════════════════════════════════════════════════════════════════════════

function SputnikScene() {
  const sputnik = useRef<THREE.Group>(null);
  const explorer = useRef<THREE.Group>(null);
  const belts = useRef<THREE.Group>(null);

  useFrame(() => {
    const { lt, cue, cueT } = reelClock;
    if (sputnik.current) {
      const orbit = lt * 0.5;
      sputnik.current.position.set(Math.cos(orbit) * 3.4, 1.6 + Math.sin(orbit) * 1.1, Math.sin(orbit) * 1.6 - 0.6);
      sputnik.current.rotation.z = lt * 0.7;
    }
    if (explorer.current) {
      explorer.current.visible = cue >= 1;
      const orbit = cue >= 1 ? cueT * 0.62 + 2.2 : 0;
      explorer.current.position.set(Math.cos(orbit) * -4.4, -0.6 + Math.sin(orbit) * 1.5, Math.sin(orbit) * 2 - 1);
      explorer.current.rotation.x = orbit;
    }
    if (belts.current) {
      belts.current.visible = cue >= 1;
      belts.current.children.forEach((child, i) => {
        const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = cue >= 1 ? 0.1 + 0.06 * Math.sin(lt * 1.4 + i * 2) : 0;
        child.rotation.z = lt * (0.12 + i * 0.05);
      });
    }
  });

  return (
    <group>
      <directionalLight position={[-6, 3, 5]} intensity={2.6} color="#ffe8c4" />
      <pointLight position={[0, 2.4, 3]} intensity={0.8} color="#9fd8ff" distance={9} />
      <Planet r={2.6} tex={earthTex()} position={[0.4, -3.3, -1]} tilt={0.2} emissive={0.1} />
      {/* Van Allen belts */}
      <group ref={belts} position={[0.4, -3.3, -1]}>
        {[1, 2].map((i) => (
          <mesh key={i} rotation={[Math.PI / 2 - 0.35, 0.2, 0]} scale={[2 + i * 0.85, 2 + i * 0.85, 2 + i * 0.85]}>
            <torusGeometry args={[1, 0.05, 8, 60]} />
            <meshBasicMaterial color={i === 1 ? "#8fd0a8" : "#e9c46a"} transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
      </group>
      {/* Sputnik — polished sphere + four whips */}
      <group ref={sputnik}>
        <mesh>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshStandardMaterial color="#e0d9c8" metalness={0.92} roughness={0.18} emissive="#3a3630" emissiveIntensity={0.3} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0.6, (i * Math.PI) / 2, 0.35]} position={[0, 0, 0]}>
            <cylinderGeometry args={[0.006, 0.003, 1.15, 4]} />
            <meshStandardMaterial color="#b8b0a0" metalness={0.6} />
          </mesh>
        ))}
        <Beacon rate={2.8} color="#9fd8ff" intensity={2.6} />
        <RadioRings y={0} count={4} speed={0.7} maxR={2.6} color="#9fd8ff" opacity={0.4} />
      </group>
      {/* Explorer 1 */}
      <group ref={explorer} visible={false}>
        <mesh rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.08, 0.08, 0.5, 10]} />
          <meshStandardMaterial color="#cdc5b4" metalness={0.6} roughness={0.4} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.16, 0, 0]} rotation={[0.4, 0, s * 0.5]}>
            <boxGeometry args={[0.22, 0.01, 0.08]} />
            <meshStandardMaterial color="#8a8272" metalness={0.5} />
          </mesh>
        ))}
        <Beacon rate={3.2} />
      </group>
    </group>
  );
}

function GeminiScene() {
  const mercury = useRef<THREE.Group>(null);
  const gemA = useRef<THREE.Group>(null);
  const gemB = useRef<THREE.Group>(null);
  const flash = useRef<THREE.Sprite>(null);
  const eva = useRef<THREE.Group>(null);

  useFrame(() => {
    const { cue, cueT, lt } = reelClock;
    if (mercury.current) {
      mercury.current.visible = cue < 1;
      mercury.current.position.set(-4.4 + smooth(lt / 9) * 1.6, 0.6, -0.4);
      mercury.current.rotation.z = -0.4 + Math.sin(lt * 0.5) * 0.1;
    }
    if (eva.current) {
      eva.current.visible = cue >= 1;
      eva.current.position.set(2.6 + Math.sin(lt * 0.6) * 0.15, -0.8 + Math.sin(lt * 0.8) * 0.12, 0.9);
      eva.current.rotation.z = Math.sin(lt * 0.4) * 0.4;
    }
    const approach = cue >= 1 ? smooth(Math.min(1, cueT / Math.max(4, reelClock.cueDur))) : 0;
    const sep = 2.4 * (1 - (cue >= 2 ? 1 : approach));
    if (gemA.current) {
      gemA.current.visible = cue >= 1;
      gemA.current.position.set(-2.2 - sep, 0.2, -0.4);
      gemA.current.rotation.z = 0.35;
    }
    if (gemB.current) {
      gemB.current.visible = cue >= 1;
      gemB.current.position.set(2.4 + sep, -0.4, -0.2);
      gemB.current.rotation.z = -0.5;
    }
    if (flash.current) {
      const k = cue >= 2 ? Math.max(0, 1 - cueT / 0.9) : 0;
      flash.current.visible = k > 0;
      flash.current.position.set(0.1, -0.1, -0.3);
      flash.current.scale.setScalar(0.5 + (1 - k) * 1.8);
      (flash.current.material as THREE.SpriteMaterial).opacity = k * 0.8;
    }
  });

  return (
    <group>
      <directionalLight position={[-5, 3, 6]} intensity={2.6} color="#ffe8c4" />
      <directionalLight position={[5, -2, -3]} intensity={0.5} color="#8fb8d8" />
      {/* Earth limb */}
      <Planet r={4.6} tex={earthTex()} position={[-2.2, -5.6, -3]} tilt={0.15} emissive={0.12} />
      <mesh position={[-2.2, -5.6, -2.94]}>
        <sphereGeometry args={[4.72, 32, 24]} />
        <meshBasicMaterial color="#8fd0ff" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.BackSide} />
      </mesh>
      {/* Mercury capsule */}
      <group ref={mercury}>
        <mesh rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.22, 0.5, 12]} />
          <meshStandardMaterial color="#d3ccbb" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.14, 12]} />
          <meshStandardMaterial color="#b8b0a0" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.16, 10]} />
          <meshStandardMaterial color="#757065" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <circleGeometry args={[0.07, 12]} />
          <meshStandardMaterial color="#1a2026" metalness={0.8} roughness={0.15} emissive="#5a6a78" emissiveIntensity={0.3} />
        </mesh>
        <Beacon rate={2.2} />
      </group>
      {/* Gemini pair docking */}
      <group ref={gemA} visible={false}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.44, 12]} />
          <meshStandardMaterial color="#d3ccbb" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.12, 0.18, 0.5, 12]} />
          <meshStandardMaterial color="#b8b0a0" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.16, 8]} />
          <meshStandardMaterial color="#8a8272" metalness={0.6} />
        </mesh>
        <Panels w={0.5} h={0.18} color="#24365a" emissive={0.15} />
        <Beacon rate={2.6} />
      </group>
      <group ref={gemB} visible={false}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.44, 12]} />
          <meshStandardMaterial color="#d3ccbb" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.12, 0.18, 0.5, 12]} />
          <meshStandardMaterial color="#b8b0a0" roughness={0.6} />
        </mesh>
        <Panels w={0.5} h={0.18} color="#24365a" emissive={0.15} />
        <Beacon rate={2.6} />
      </group>
      <group ref={eva} visible={false}>
        <Astronaut pose={0.5} />
        <mesh position={[-0.14, 0.4, 0]} rotation={[0, 0, 0.7]}>
          <cylinderGeometry args={[0.004, 0.004, 1.6, 4]} />
          <meshStandardMaterial color="#e0d9c8" roughness={0.8} />
        </mesh>
      </group>
      <sprite ref={flash}>
        <spriteMaterial map={getGlowTexture()} color="#fff0cc" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}

function ShuttleScene() {
  const stack = useRef<THREE.Group>(null);
  const srbL = useRef<THREE.Group>(null);
  const srbR = useRef<THREE.Group>(null);
  const tank = useRef<THREE.Mesh>(null);
  const hubble = useRef<THREE.Group>(null);
  const arrays = useRef<THREE.Group>(null);
  const astro = useRef<THREE.Group>(null);

  useFrame(() => {
    const { cue, cueT, lt } = reelClock;
    const ascent = lt < 15 ? smooth(Math.min(1, (lt - 2.5) / 12)) * 9 : 9;
    if (stack.current) {
      stack.current.position.y = -3.2 + ascent;
      stack.current.rotation.z = lt > 2.5 ? 0.08 : 0;
    }
    if (srbL.current) {
      const drop = cue >= 1 ? smooth(Math.min(1, cueT / 2.6)) : 0;
      srbL.current.position.y = -drop * 3.4;
      srbL.current.position.x = -drop * 1.4;
      srbL.current.rotation.z = drop * 0.5;
      srbL.current.visible = drop < 1;
    }
    if (srbR.current) {
      const drop = cue >= 1 ? smooth(Math.min(1, cueT / 2.6)) : 0;
      srbR.current.position.y = -drop * 3.8;
      srbR.current.position.x = drop * 1.4;
      srbR.current.rotation.z = -drop * 0.5;
      srbR.current.visible = drop < 1;
    }
    if (tank.current) {
      const drop = cue >= 2 ? smooth(Math.min(1, cueT / 2.8)) : 0;
      tank.current.position.y = 1.2 - drop * 4.4;
      tank.current.visible = drop < 1;
    }
    if (hubble.current) {
      hubble.current.visible = cue >= 1;
      hubble.current.position.set(0.4, 1.4 + Math.sin(lt * 0.5) * 0.12, 1.6);
      hubble.current.rotation.y = lt * 0.14;
      hubble.current.rotation.z = 0.2 + Math.sin(lt * 0.3) * 0.04;
    }
    if (arrays.current) {
      const k = cue >= 2 ? smooth(Math.min(1, cueT / 2.4)) : 0;
      arrays.current.scale.x = 0.06 + k * 0.94;
    }
    if (astro.current) {
      astro.current.visible = cue >= 2;
      const sway = Math.sin(lt * 0.8);
      astro.current.position.set(1.5 + sway * 0.18, 1 + Math.sin(lt * 0.6) * 0.14, 1.9);
      astro.current.rotation.z = sway * 0.35;
    }
  });

  return (
    <group>
      <directionalLight position={[-5, 4, 6]} intensity={2.4} color="#ffe8c4" />
      <pointLight position={[0, 3, 2]} intensity={0.7} color="#9fd8ff" distance={10} />
      <Planet r={5.2} tex={earthTex()} position={[3.4, -6.4, -4]} tilt={0.2} emissive={0.12} />
      {/* Shuttle stack */}
      <group ref={stack} position={[0, -3.2, 0]} rotation={[0, 0, 0]}>
        <mesh ref={tank} position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 2.6, 14]} />
          <meshStandardMaterial color="#b4552f" roughness={0.65} />
        </mesh>
        {/* orbiter */}
        <group position={[0, 1.5, 0.62]} rotation={[0.18, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <capsuleGeometry args={[0.13, 0.7, 4, 12]} />
            <meshStandardMaterial color="#f0ead9" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.1, 0.36]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[0.5, 0.02, 0.5]} />
            <meshStandardMaterial color="#2c3038" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.06, -0.42]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.02, 0.34, 0.4]} />
            <meshStandardMaterial color="#2c3038" roughness={0.6} />
          </mesh>
        </group>
        {/* SRBs */}
        <group ref={srbL} position={[-0.46, 1.1, 0]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 2.5, 12]} />
            <meshStandardMaterial color="#e8e2d2" roughness={0.55} />
          </mesh>
          <mesh position={[0, -1.32, 0]}>
            <coneGeometry args={[0.16, 0.28, 12]} />
            <meshStandardMaterial color="#8a8272" metalness={0.5} />
          </mesh>
        </group>
        <group ref={srbR} position={[0.46, 1.1, 0]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 2.5, 12]} />
            <meshStandardMaterial color="#e8e2d2" roughness={0.55} />
          </mesh>
          <mesh position={[0, -1.32, 0]}>
            <coneGeometry args={[0.16, 0.28, 12]} />
            <meshStandardMaterial color="#8a8272" metalness={0.5} />
          </mesh>
        </group>
        {/* main + SRB flames */}
        <group position={[0, -0.2, 0]}>
          <Flame s={0.7} len={2.4} />
          <Puffs count={14} y={-2.4} spread={4.5} rise={2} speed={0.24} size={1.8} tint="#c8bba6" />
        </group>
      </group>
      {/* Hubble */}
      <group ref={hubble} visible={false}>
        <mesh>
          <cylinderGeometry args={[0.22, 0.22, 0.92, 14]} />
          <meshStandardMaterial color="#e8e2d2" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.23, 0.23, 0.06, 14]} />
          <meshStandardMaterial color="#4a5258" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.02, 12]} />
          <meshStandardMaterial color="#101820" metalness={0.9} roughness={0.1} emissive="#0e141a" />
        </mesh>
        <group ref={arrays} position={[0, -0.1, 0]}>
          <Panels w={0.85} h={0.3} />
        </group>
        <Dish r={0.16} tilt={-2.4} />
        <Beacon rate={2} color="#9fd8ff" />
      </group>
      <group ref={astro} visible={false}>
        <Astronaut pose={0.4} />
      </group>
    </group>
  );
}

function IssScene() {
  const station = useRef<THREE.Group>(null);
  const sun = useRef<THREE.DirectionalLight>(null);

  useFrame(() => {
    const { lt } = reelClock;
    if (station.current) {
      station.current.rotation.y = -0.3 + lt * 0.05;
      station.current.position.y = Math.sin(lt * 0.35) * 0.14;
    }
    if (sun.current) {
      // sunrise sweep over the limb
      const a = -1.2 + Math.sin(lt * 0.22) * 1.1;
      sun.current.position.set(Math.cos(a) * 8, Math.sin(a) * 3 + 1, 3);
    }
  });

  return (
    <group>
      <directionalLight ref={sun} position={[6, 2, 4]} intensity={2.8} color="#ffe8c4" />
      <directionalLight position={[-4, -2, -4]} intensity={0.3} color="#8fb8d8" />
      <Planet r={5.4} tex={earthTex()} position={[0, -6.6, -2]} tilt={0.1} emissive={0.12} />
      <mesh position={[0, -6.6, -1.94]}>
        <sphereGeometry args={[5.5, 40, 28]} />
        <meshBasicMaterial color="#9fd8ff" transparent opacity={0.09} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.BackSide} />
      </mesh>
      <group ref={station} position={[0, 0.4, 0]}>
        {/* integrated truss */}
        <mesh>
          <boxGeometry args={[4.4, 0.07, 0.16]} />
          <meshStandardMaterial color="#cfc8b6" metalness={0.6} roughness={0.4} />
        </mesh>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[-2 + i * 0.44, 0, 0]}>
            <boxGeometry args={[0.05, 0.16, 0.2]} />
            <meshStandardMaterial color="#8a8272" metalness={0.5} />
          </mesh>
        ))}
        {/* 8 solar wings */}
        {[-2, -1.2, 1.2, 2].map((x, i) => (
          <group key={i} position={[x, 0, 0]} rotation={[0, 0, i % 2 ? 0.18 : -0.18]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[0, s * 0.85, 0]}>
                <boxGeometry args={[0.62, 1.5, 0.015]} />
                <meshStandardMaterial color="#1d2f4a" metalness={0.65} roughness={0.3} emissive="#1d2f4a" emissiveIntensity={0.3} />
              </mesh>
            ))}
          </group>
        ))}
        {/* pressurized modules */}
        <mesh position={[0, -0.28, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 1.5, 14]} />
          <meshStandardMaterial color="#e8e2d2" metalness={0.4} roughness={0.5} />
        </mesh>
        <mesh position={[-0.5, -0.28, 0.85]} rotation={[Math.PI / 2, 0, 0.5]}>
          <cylinderGeometry args={[0.15, 0.15, 0.7, 12]} />
          <meshStandardMaterial color="#d8d2c2" metalness={0.4} roughness={0.5} />
        </mesh>
        <mesh position={[0.7, -0.28, 0.8]} rotation={[Math.PI / 2, 0, -0.6]}>
          <cylinderGeometry args={[0.14, 0.14, 0.6, 12]} />
          <meshStandardMaterial color="#d8d2c2" metalness={0.4} roughness={0.5} />
        </mesh>
        {/* radiators */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.4, -0.55, 0.3]} rotation={[0.5 * s, 0, 0]}>
            <boxGeometry args={[0.5, 0.8, 0.01]} />
            <meshStandardMaterial color="#e6e0d0" roughness={0.5} metalness={0.3} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {/* Soyuz + Dragon */}
        <group position={[-2.3, -0.02, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.09, 0.34, 10]} />
            <meshStandardMaterial color="#b8b0a0" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color="#cdc5b4" roughness={0.5} />
          </mesh>
          <Panels w={0.5} h={0.14} color="#8a7440" emissive={0.08} />
        </group>
        <group position={[2.3, -0.02, -0.1]} rotation={[0, 0, -Math.PI / 2]}>
          <mesh>
            <capsuleGeometry args={[0.1, 0.22, 4, 10]} />
            <meshStandardMaterial color="#f0ead9" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[0, -0.28, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 0.22, 10]} />
            <meshStandardMaterial color="#cdc5b4" roughness={0.5} />
          </mesh>
        </group>
        <Beacon rate={1.8} color="#ff5040" />
        <Beacon rate={2.4} color="#9fd8ff" />
      </group>
    </group>
  );
}

function VoyagerScene() {
  const probe = useRef<THREE.Group>(null);
  const jupiter = useRef<THREE.Group>(null);
  const saturn = useRef<THREE.Group>(null);
  const neptune = useRef<THREE.Group>(null);
  const streaks = useRef<THREE.Group>(null);

  useFrame(() => {
    const { lt, cue } = reelClock;
    if (probe.current) {
      probe.current.position.set(-2.6 + Math.sin(lt * 0.24) * 0.3, 0.2 + Math.sin(lt * 0.3) * 0.12, 0.4);
      probe.current.rotation.y = 0.5 + Math.sin(lt * 0.2) * 0.2;
      probe.current.rotation.x = Math.sin(lt * 0.16) * 0.08;
    }
    const p1 = cue >= 1 ? smooth(Math.min(1, reelClock.cueT / Math.max(2, reelClock.cueDur))) : 0;
    const p2 = cue >= 2 ? smooth(Math.min(1, reelClock.cueT / Math.max(2, reelClock.cueDur))) : 0;
    const p3 = cue >= 3 ? smooth(Math.min(1, reelClock.cueT / Math.max(2, reelClock.cueDur))) : 0;
    if (jupiter.current) {
      jupiter.current.visible = cue < 2;
      jupiter.current.position.x = 3.6 - p1 * 1.2;
      const m = (jupiter.current.children[0] as THREE.Mesh | undefined)?.material as THREE.MeshStandardMaterial | undefined;
      if (m) m.opacity = 1 - p2 * 0.9;
      if (m) m.transparent = p2 > 0;
      jupiter.current.position.y = -0.6 + p2 * 3.4;
    }
    if (saturn.current) {
      saturn.current.visible = cue >= 1 && cue < 3;
      const s = 0.6 + p1 * 0.4 - p2 * 0.15;
      saturn.current.scale.setScalar(Math.max(0.2, s));
      saturn.current.position.set(4.2 - p2 * 1.4, 1.4 - p2 * 2.6, -2);
      const m = (saturn.current.children[0] as THREE.Mesh | undefined)?.material as THREE.MeshStandardMaterial | undefined;
      if (m) {
        m.opacity = cue >= 1 ? 0.35 + p1 * 0.65 - p2 * 0.6 : 0;
        m.transparent = true;
      }
    }
    if (neptune.current) {
      neptune.current.visible = cue >= 2;
      neptune.current.position.set(4.6 - p3 * 1.2, -0.4 + p3 * 0.4, -2.4);
      const m = (neptune.current.children[0] as THREE.Mesh | undefined)?.material as THREE.MeshStandardMaterial | undefined;
      if (m) {
        m.opacity = 0.2 + p2 * 0.5 + p3 * 0.3;
        m.transparent = true;
      }
    }
    if (streaks.current) {
      streaks.current.visible = cue >= 2;
      streaks.current.children.forEach((child, i) => {
        const k = (lt * 0.5 + i / 10) % 1;
        child.position.set(-8 + k * 16, ((i * 7.3) % 6) - 3, -3 - (i % 3));
        child.scale.set(1.6 + k * 2.4, 0.02, 0.02);
        const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = (cue >= 2 ? 0.34 : 0) * Math.sin(k * Math.PI);
      });
    }
  });

  return (
    <group>
      <directionalLight position={[-4, 3, 6]} intensity={2.6} color="#ffe8c4" />
      {/* the probe */}
      <group ref={probe} position={[-2.6, 0.2, 0.4]}>
        <Dish r={0.52} color="#efe9da" tilt={-0.4} />
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.3, 10]} />
          <meshStandardMaterial color="#8a8272" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* boom + instruments */}
        <mesh position={[0.66, -0.12, 0]} rotation={[0, 0, -0.1]}>
          <cylinderGeometry args={[0.012, 0.012, 1.1, 6]} />
          <meshStandardMaterial color="#b8b0a0" metalness={0.5} />
        </mesh>
        <mesh position={[1.15, -0.05, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#757065" metalness={0.6} />
        </mesh>
        {/* RTG boom */}
        <mesh position={[-0.55, -0.2, 0]} rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.014, 0.014, 0.7, 6]} />
          <meshStandardMaterial color="#8a8272" metalness={0.5} />
        </mesh>
        <mesh position={[-0.9, -0.32, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.5} emissive="#3a2a10" emissiveIntensity={0.5} />
        </mesh>
        {/* golden record */}
        <mesh position={[0, 0.02, -0.1]} rotation={[0.3, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.015, 20]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.2} emissive="#7a5c1e" emissiveIntensity={0.4} />
        </mesh>
        <Beacon rate={2.4} color="#9fd8ff" />
        <pointLight intensity={0.6} color="#ffd9a0" distance={3} />
      </group>
      {/* Jupiter */}
      <group ref={jupiter} position={[3.6, -0.6, -2.4]}>
        <mesh>
          <sphereGeometry args={[1.35, 36, 26]} />
          <meshStandardMaterial map={jupiterTex()} roughness={0.9} transparent opacity={1} />
        </mesh>
      </group>
      {/* Saturn */}
      <group ref={saturn} position={[4.2, 1.4, -2]} visible={false}>
        <mesh>
          <sphereGeometry args={[1.05, 32, 24]} />
          <meshStandardMaterial map={saturnTex()} roughness={0.9} transparent opacity={0.4} />
        </mesh>
        <RingSystem r={1.05} position={[0, 0, 0]} tilt={0.42} opacity={0.55} />
      </group>
      {/* Neptune */}
      <group ref={neptune} position={[4.6, -0.4, -2.4]} visible={false}>
        <mesh>
          <sphereGeometry args={[0.85, 28, 22]} />
          <meshStandardMaterial map={neptuneTex()} roughness={0.9} transparent opacity={0.2} />
        </mesh>
      </group>
      {/* interstellar streaks */}
      <group ref={streaks} visible={false}>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i}>
            <planeGeometry args={[1, 0.012]} />
            <meshBasicMaterial color="#cfe4f2" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** One gold mirror segment of the Webb primary. */
function HexCell({ c, offset = 0 }: { c: { x: number; y: number; c: string }; offset?: number }) {
  return (
    <mesh position={[c.x + offset, c.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.19, 0.19, 0.03, 6]} />
      <meshStandardMaterial color={c.c} metalness={0.95} roughness={0.12} emissive="#8a6a20" emissiveIntensity={0.35} />
    </mesh>
  );
}

function JwstScene() {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const secondary = useRef<THREE.Group>(null);
  const shield = useRef<THREE.Group>(null);
  const field = useRef<THREE.Points>(null);

  const mirror = useMemo(() => {
    const palette = ["#f4d8a0", "#e9c46a", "#d9b070", "#f0e0b0"];
    const rng = makeRng(5);
    const r1 = 0.35;
    const positions: [number, number][] = [[0, 0]];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      positions.push([Math.cos(a) * r1, Math.sin(a) * r1]);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
      positions.push([Math.cos(a) * r1 * 2, Math.sin(a) * r1 * 2]);
    }
    positions.pop(); // 18 segments
    const center: { x: number; y: number; c: string }[] = [];
    const left: { x: number; y: number; c: string }[] = [];
    const right: { x: number; y: number; c: string }[] = [];
    for (const [x, y] of positions) {
      const cell = { x, y, c: palette[Math.floor(rng() * palette.length)] };
      if (x > 0.52) right.push(cell);
      else if (x < -0.52) left.push(cell);
      else center.push(cell);
    }
    return { center, left, right };
  }, []);

  const galaxies = useMemo(() => {
    const rng = makeRng(99);
    return Array.from({ length: 160 }, () => ({
      p: [(rng() - 0.5) * 22, (rng() - 0.5) * 14, -4 - rng() * 10] as V3,
      s: 0.02 + rng() * rng() * 0.09,
      c: ["#f2e2b8", "#d8c8a8", "#b8c8d8", "#e8d0b0", "#f5efe0"][Math.floor(rng() * 5)],
    }));
  }, []);

  useFrame(() => {
    const { cue, cueT, lt } = reelClock;
    const open = cue >= 0 ? smooth(Math.min(1, (lt - 4) / 3.4)) : 0;
    if (left.current) left.current.rotation.z = -open * 0.9;
    if (right.current) right.current.rotation.z = open * 0.9;
    if (secondary.current) secondary.current.position.z = -0.5 - open * 1.15;
    if (shield.current) {
      const k = cue >= 1 ? smooth(Math.min(1, reelClock.cueT / 2.6)) : 0.2;
      shield.current.scale.set(0.5 + k * 0.5, 0.5 + k * 0.5, 1);
      shield.current.children.forEach((child, i) => {
        const m = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        m.opacity = 0.25 + k * 0.3;
      });
    }
    if (field.current) {
      const k = cue >= 2 ? Math.min(1, 0.4 + reelClock.cueT * 0.1) : 0.25;
      field.current.rotation.z = lt * 0.016;
      const m = field.current.material as THREE.PointsMaterial;
      m.opacity = 0.35 + k * 0.55;
      m.size = 0.035 + k * 0.02;
    }
  });

  return (
    <group position={[0, 0.4, 0]}>
      <directionalLight position={[6, 3, 4]} intensity={2.2} color="#ffe8c4" />
      <directionalLight position={[-4, -3, -2]} intensity={0.6} color="#8fb8d8" />
      {/* backplane bus */}
      <mesh position={[0, -0.62, -0.5]}>
        <boxGeometry args={[1.5, 0.3, 0.5]} />
        <meshStandardMaterial color="#b8b0a0" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* primary mirror — two deployable wings */}
      <group>
        {mirror.center.map((c, i) => (
          <HexCell key={i} c={c} />
        ))}
      </group>
      <group ref={left} position={[-0.42, 0, 0]}>
        {mirror.left.map((c, i) => (
          <HexCell key={i} c={c} offset={0.42} />
        ))}
      </group>
      <group ref={right} position={[0.42, 0, 0]}>
        {mirror.right.map((c, i) => (
          <HexCell key={i} c={c} offset={-0.42} />
        ))}
      </group>
      {/* secondary mirror on struts */}
      <group ref={secondary} position={[0, 0, -0.5]}>
        <mesh>
          <cylinderGeometry args={[0.14, 0.14, 0.03, 20]} />
          <meshStandardMaterial color="#f0e0b0" metalness={0.95} roughness={0.12} emissive="#8a6a20" emissiveIntensity={0.35} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]} position={[0, 0, 0.3]}>
            <boxGeometry args={[0.014, 0.014, 0.85]} />
            <meshStandardMaterial color="#8a8272" metalness={0.6} />
          </mesh>
        ))}
      </group>
      {/* five-layer sunshield */}
      <group ref={shield} position={[0, -0.85, -0.2]} rotation={[0.35, 0, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, -i * 0.07, i * 0.03]}>
            <planeGeometry args={[2.6, 1.1]} />
            <meshStandardMaterial color={i === 0 ? "#c8bda4" : "#3a3630"} transparent opacity={0.3} side={THREE.DoubleSide} roughness={0.9} metalness={0.1} />
          </mesh>
        ))}
      </group>
      {/* deep field galaxy swarm */}
      <points ref={field} position={[0, 0.4, -6]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[
              new Float32Array(galaxies.flatMap((g) => g.p)),
              3,
            ]}
          />
        </bufferGeometry>
        <pointsMaterial size={0.045} vertexColors={false} color="#f2e2b8" transparent opacity={0.4} sizeAttenuation map={getSoftTexture()} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// stage machinery — stars, gate, camera
// ═════════════════════════════════════════════════════════════════════════════

// ═══ FILM — CASSINI: THE RINGED GIANT AND THE LONG GOODBYE ═══
function CassiniScene() {
  const craft = useRef<THREE.Group>(null);
  const huygens = useRef<THREE.Group>(null);
  const streaks = useRef<THREE.Group>(null);
  const fire = useRef<THREE.Sprite>(null);

  const dustGeo = useMemo(() => {
    const rng = makeRng(41);
    const n = 260;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 2.55 + rng() * 1.85;
      const a = rng() * Math.PI * 2;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (rng() - 0.5) * 0.06;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);

  useFrame(() => {
    const { lt, cue, cueT, act } = reelClock;
    const dive = cue >= 1 ? smooth(Math.min(1, cueT / 3)) : 0;
    const plunge = cue >= 2 ? smooth(Math.min(1, cueT / 3.4)) : 0;
    if (craft.current) {
      if (act >= 1) {
        // the finale: a fast pass between the cloud tops and the rings,
        // then the last dive into the sky itself
        const sweep = lt * 0.55;
        const r = 2.32 - dive * 0.1 - plunge * 1.5;
        craft.current.position.set(
          Math.cos(sweep) * r,
          0.26 - plunge * 0.55 + Math.sin(sweep * 2) * 0.045,
          Math.sin(sweep) * r,
        );
        craft.current.rotation.set(0.12, -sweep - Math.PI / 2, 0.1 + plunge * 0.7);
        craft.current.visible = plunge < 0.97;
      } else {
        // the seven-year approach: a wide, patient arc around the giant
        const a = lt * 0.2 + 2.1;
        craft.current.position.set(
          Math.cos(a) * (4.9 - Math.min(1.2, lt * 0.09)),
          1.2 + Math.sin(a * 1.4) * 0.42,
          Math.sin(a) * 3.1 - 0.4,
        );
        craft.current.rotation.set(0.16, -a + Math.PI / 2, 0.08);
        craft.current.visible = true;
      }
    }
    if (huygens.current) {
      huygens.current.visible = act < 1 && cue >= 2;
      const sep = cue >= 2 ? smooth(Math.min(1, cueT / 2.5)) : 0;
      huygens.current.position.set(0.34 + sep * 1.4, -0.18 - sep * 0.5, 0.1);
    }
    if (streaks.current) {
      streaks.current.visible = act >= 1;
      streaks.current.rotation.y = -lt * 1.1;
      streaks.current.children.forEach((c, i) => {
        const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = (act >= 1 ? 1 : 0) * (0.1 + 0.3 * Math.abs(Math.sin(lt * 3 + i * 1.7)));
      });
    }
    if (fire.current) {
      const k = cue >= 2 ? Math.max(0, Math.min(1, (cueT - 2.4) / 1.3)) : 0;
      fire.current.visible = k > 0;
      if (craft.current) fire.current.position.copy(craft.current.position);
      fire.current.scale.setScalar(0.4 + k * 3.4);
      (fire.current.material as THREE.SpriteMaterial).opacity = k * 0.92;
    }
  });

  return (
    <group>
      <directionalLight position={[6, 3, 4]} intensity={2.5} color="#f2e2bd" />
      <directionalLight position={[-5, -1, -3]} intensity={0.55} color="#c9a06a" />
      {/* the giant */}
      <Planet r={2} tex={saturnTex()} position={[0, -0.35, 0]} tilt={0.12} />
      {/* the rings: main band + the Cassini division + shepherding dust */}
      <RingSystem r={2} position={[0, -0.35, 0]} tilt={0.3} color="#d8c79c" opacity={0.55} />
      <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
        <ringGeometry args={[3.02, 3.3, 72]} />
        <meshStandardMaterial color="#b3a276" transparent opacity={0.4} side={THREE.DoubleSide} roughness={0.85} />
      </mesh>
      <points geometry={dustGeo} rotation={[Math.PI / 2 - 0.3, 0, 0]} position={[0, -0.35, 0]}>
        <pointsMaterial size={0.035} color="#e8d9ae" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
      </points>
      {/* the spacecraft: bus, big high-gain dish, RTG boom, Huygens rider */}
      <group ref={craft}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.16, 0.3, 14]} />
          <meshStandardMaterial color="#cfc8b8" metalness={0.5} roughness={0.45} />
        </mesh>
        <Dish r={0.27} tilt={-1.15} color="#efe9da" />
        <mesh position={[-0.4, -0.16, 0]} rotation={[0, 0, Math.PI / 2.3]}>
          <cylinderGeometry args={[0.045, 0.045, 0.5, 8]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.5} emissive="#3a2a10" emissiveIntensity={0.5} />
        </mesh>
        <Panels w={0.9} h={0.34} color="#33404f" emissive={0.1} />
        <Beacon rate={2.2} color="#ffd9a0" />
        <pointLight intensity={0.6} color="#ffe2b0" distance={3} />
        <group ref={huygens} visible={false}>
          <mesh>
            <coneGeometry args={[0.11, 0.2, 10]} />
            <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      </group>
      {/* ring-plane speed streaks for the gap dives */}
      <group ref={streaks} visible={false}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[Math.cos((i / 9) * Math.PI * 2) * 2.2, 0.05, Math.sin((i / 9) * Math.PI * 2) * 2.2]} rotation={[-0.3, (i / 9) * Math.PI * 2, 0]}>
            <planeGeometry args={[1.2, 0.014]} />
            <meshBasicMaterial color="#e8d9ae" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
      </group>
      {/* the final fireball */}
      <sprite ref={fire} visible={false}>
        <spriteMaterial map={getGlowTexture()} color="#ffca7a" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}

// ═══ FILM — NEW HORIZONS: THE LAST PORTRAIT ═══
const plutoTex = () =>
  makeTex("pluto", 512, (ctx, s) => {
    const rng = makeRng(12);
    ctx.fillStyle = "#c3a075";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = rng() > 0.5 ? "rgba(160,120,80,0.12)" : "rgba(230,210,180,0.1)";
      ctx.beginPath();
      ctx.arc(rng() * s, rng() * s, 1 + rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cthulhu Macula — the dark whale along the equator
    ctx.fillStyle = "rgba(88,54,34,0.5)";
    ctx.beginPath();
    ctx.ellipse(s * 0.2, s * 0.52, 128, 38, 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Sputnik Planitia — the bright heart of nitrogen ice
    ctx.fillStyle = "#ece4d4";
    ctx.beginPath();
    ctx.ellipse(s * 0.6, s * 0.62, 76, 86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.5, s * 0.42, 50, 58, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // faint convective flow lines across the ice sheet
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const y0 = s * 0.48 + rng() * s * 0.28;
      ctx.beginPath();
      ctx.moveTo(s * 0.52, y0);
      ctx.quadraticCurveTo(s * 0.6, y0 + 14, s * 0.68, y0 - 8);
      ctx.stroke();
    }
  });

function PlutoScene() {
  const craft = useRef<THREE.Group>(null);
  const charon = useRef<THREE.Group>(null);
  const rim = useRef<THREE.Sprite>(null);
  const sun = useRef<THREE.Sprite>(null);

  useFrame(() => {
    const { lt, cue, cueT, act } = reelClock;
    const lookback = cue >= 2 ? smooth(Math.min(1, cueT / 3)) : 0;
    if (craft.current) {
      if (act >= 1) {
        // the skim pass: 12,500 km above the heart, then the look back
        const p = smooth(Math.min(1, lt / 14));
        craft.current.position.set(
          -4.6 + p * 9.4,
          1.15 + lookback * 1.5,
          -1.1 + Math.sin(p * Math.PI) * 0.9,
        );
        craft.current.rotation.set(0.1, Math.PI / 2 + (lookback - 0.5) * 0.9, 0.06);
      } else {
        // the long approach from Jupiter
        const p = smooth(Math.min(1, lt / 16));
        craft.current.position.set(-5.4 + p * 5.4, 1.3 + Math.sin(lt * 0.4) * 0.16, 0.6 - p * 0.8);
        craft.current.rotation.set(0.12, Math.PI / 2 - 0.3 + p * 0.35, 0.05);
      }
    }
    if (charon.current) {
      const a = lt * 0.16 + 0.8;
      charon.current.position.set(-1.2 + Math.cos(a) * 3.1, 0.5 + Math.sin(a * 2) * 0.18, -1.4 + Math.sin(a) * 3.1);
      charon.current.rotation.y = a;
    }
    if (sun.current) {
      // the sun flare that blinds the imager at closest approach
      const k = cue >= 1 ? Math.max(0, 0.9 - Math.abs(cueT - 1.6) / 1.4) : 0;
      sun.current.visible = k > 0.02;
      sun.current.scale.setScalar(2.6 + k * 2);
      (sun.current.material as THREE.SpriteMaterial).opacity = k;
    }
    if (rim.current) {
      // the blue atmosphere rim, revealed by the backlit look-back
      const k = cue >= 2 ? Math.min(0.8, lookback * 0.9) : 0;
      rim.current.visible = k > 0.02;
      rim.current.scale.setScalar(3.9);
      (rim.current.material as THREE.SpriteMaterial).opacity = k;
    }
  });

  return (
    <group>
      <directionalLight position={[7, 2.4, 3.4]} intensity={2.3} color="#f4e6c8" />
      <directionalLight position={[-4, 1, -4]} intensity={0.4} color="#caa87a" />
      {/* Pluto — tan, whale-dark, and carrying a bright heart */}
      <Planet r={1.62} tex={plutoTex()} position={[-1.2, 0, -1.4]} tilt={0.3} emissive={0.08} />
      <sprite ref={rim} position={[-1.2, 0, -1.4]} visible={false}>
        <spriteMaterial map={getGlowTexture()} color="#9fd8ff" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      {/* Charon — the big moon that never leaves */}
      <group ref={charon}>
        <mesh>
          <sphereGeometry args={[0.55, 26, 20]} />
          <meshStandardMaterial map={craterTex("charon", "#9d9484", "#6e675c", "#c9c2b2", 9, 90)} roughness={0.95} />
        </mesh>
        <mesh position={[0.12, 0.3, -0.3]} rotation={[0.4, 0.2, 0.5]}>
          <boxGeometry args={[0.3, 0.08, 0.3]} />
          <meshStandardMaterial color="#4c4038" roughness={0.9} />
        </mesh>
      </group>
      {/* the far sun — a studio lamp four light-hours out */}
      <sprite ref={sun} position={[10, 2.2, -6]} visible={false}>
        <spriteMaterial map={getGlowTexture()} color="#fff3d8" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      {/* New Horizons: dish forward, RTG aft, like a brass exception to the rules */}
      <group ref={craft}>
        <mesh>
          <boxGeometry args={[0.34, 0.26, 0.44]} />
          <meshStandardMaterial color="#d8cfbd" metalness={0.45} roughness={0.5} />
        </mesh>
        <Dish r={0.34} tilt={-1.35} color="#f2ecdc" />
        <mesh position={[0, -0.28, -0.4]} rotation={[0.5, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.62, 8]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.5} emissive="#3a2a10" emissiveIntensity={0.55} />
        </mesh>
        <Panels w={0.55} h={0.3} color="#3a4652" emissive={0.08} gap={0.05} />
        <Beacon rate={2.6} color="#ffd9a0" />
        <pointLight intensity={0.6} color="#ffe2b0" distance={3} />
      </group>
    </group>
  );
}

export function FilmStars({ low }: { low?: boolean }) {
  const near = useRef<THREE.Points>(null);
  const far = useRef<THREE.Points>(null);

  const [nearGeo, farGeo] = useMemo(() => {
    const rngN = makeRng(7);
    const rngF = makeRng(19);
    const nN = low ? 260 : 520;
    const nF = low ? 420 : 860;
    const near = new Float32Array(nN * 3);
    for (let i = 0; i < nN; i++) {
      const r = 26 + rngN() * 14;
      const a = rngN() * Math.PI * 2;
      const b = Math.acos(2 * rngN() - 1);
      near[i * 3] = Math.sin(b) * Math.cos(a) * r;
      near[i * 3 + 1] = Math.cos(b) * r * 0.7;
      near[i * 3 + 2] = Math.sin(b) * Math.sin(a) * r - 6;
    }
    const far = new Float32Array(nF * 3);
    for (let i = 0; i < nF; i++) {
      const r = 40 + rngF() * 20;
      const a = rngF() * Math.PI * 2;
      const b = Math.acos(2 * rngF() - 1);
      far[i * 3] = Math.sin(b) * Math.cos(a) * r;
      far[i * 3 + 1] = Math.cos(b) * r * 0.8;
      far[i * 3 + 2] = Math.sin(b) * Math.sin(a) * r - 6;
    }
    const gN = new THREE.BufferGeometry();
    gN.setAttribute("position", new THREE.BufferAttribute(near, 3));
    const gF = new THREE.BufferGeometry();
    gF.setAttribute("position", new THREE.BufferAttribute(far, 3));
    return [gN, gF] as const;
  }, [low]);

  useFrame(() => {
    const tw = 0.75 + 0.25 * Math.sin(reelClock.lt * 2.4);
    if (near.current) (near.current.material as THREE.PointsMaterial).opacity = 0.8 * tw;
    if (far.current) (far.current.material as THREE.PointsMaterial).opacity = 0.55 * tw;
  });

  return (
    <group>
      <points ref={near} geometry={nearGeo}>
        <pointsMaterial size={0.09} color="#f2e8d0" transparent opacity={0.8} sizeAttenuation depthWrite={false} />
      </points>
      <points ref={far} geometry={farGeo}>
        <pointsMaterial size={0.14} color="#e9e2cf" transparent opacity={0.55} sizeAttenuation depthWrite={false} />
      </points>
    </group>
  );
}

export function ChapterGate({
  active,
  children,
}: {
  idx?: number;
  active: boolean;
  children: ReactNode;
}) {
  return <group visible={active}>{children}</group>;
}

export function FilmCamera() {
  const cam = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3());

  useFrame(({ camera }) => {
    const film = FILMS[reelClock.film];
    const ch = film?.chapters[reelClock.chapter];
    if (!ch) return;
    const { from, to, look: at } = ch.cam;
    const p = smooth(Math.min(1, reelClock.lt / 42));
    const drift = reelClock.reduced ? 0 : 1;
    const px = from[0] + (to[0] - from[0]) * p + Math.sin(reelClock.lt * 0.16) * 0.22 * drift;
    const py = from[1] + (to[1] - from[1]) * p + Math.sin(reelClock.lt * 0.12 + 2) * 0.12 * drift;
    const pz = from[2] + (to[2] - from[2]) * p + Math.sin(reelClock.lt * 0.1 + 4) * 0.14 * drift;
    cam.current.set(px, py, pz);
    camera.position.lerp(cam.current, 0.06);
    look.current.set(at[0], at[1], at[2]);
    camera.lookAt(look.current);
  });

  return null;
}

export function ChapterScene({ scene }: { scene: SceneKey }) {
  switch (scene) {
    case "luna":
      return <LunaScene />;
    case "ranger":
      return <RangerScene />;
    case "surveyor":
      return <SurveyorScene />;
    case "apollo":
      return <ApolloScene />;
    case "lrv":
      return <LrvScene />;
    case "artemis":
      return <ArtemisScene />;
    case "mariner":
      return <MarinerScene />;
    case "viking":
      return <VikingScene />;
    case "rovers":
      return <RoversScene />;
    case "skycrane":
      return <SkyCraneScene />;
    case "percy":
      return <PercyScene />;
    case "keepers":
      return <KeepersScene />;
    case "sputnik":
      return <SputnikScene />;
    case "gemini":
      return <GeminiScene />;
    case "shuttle":
      return <ShuttleScene />;
    case "iss":
      return <IssScene />;
    case "voyager":
      return <VoyagerScene />;
    case "cassini":
      return <CassiniScene />;
    case "pluto":
      return <PlutoScene />;
    case "jwst":
      return <JwstScene />;
    default:
      return null;
  }
}
