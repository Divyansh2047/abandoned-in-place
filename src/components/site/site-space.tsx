"use client";

// ── The Museum Sky — a site-wide 3D space layer ─────────────────────────────
// One fixed, full-viewport WebGL layer that sits BEHIND every section of the
// site. It is a journey, not a backdrop: as the visitor walks the museum the
// scene itself travels through five deep-space zones, cross-fading smoothly
// at each wing boundary —
//   0 · LEO Dawn        (Stats → Explorer)   Earth's limb + satellite traffic
//   1 · Time Currents   (Timeline)           meteor streaks, restless comets
//   2 · Graveyard Orbit (Orbit → Debris)     the tilted debris belt, dead sats
//   3 · Deep Archive    (Archive → Quiz)     nebula clouds, pulsar, ice giant
//   4 · Mars Approach   (Wall → About)       Mars rising, moons, outpost glow
// Wherever the page has free space the current zone shows through. It never
// overlaps content — it is literally behind it — and it parks its frame loop
// while the hero (which has its own colony scene) fills the screen.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { evaCursor } from "@/lib/eva-store";

// Shared, render-free scroll state (written by the layer, read in useFrame).
export const siteScroll = {
  y: 0,
  vh: 900,
  p: 0, // journey progress: 0 LEO → 1 currents → 2 graveyard → 3 archive → 4 mars
  weights: [0, 0, 0, 0, 0] as number[],
};

// Per-zone sky tints (also mixed into a DOM veil behind translucent panels).
const ZONE_SKY = ["#2b1d10", "#2c2312", "#221b18", "#2a1725", "#30140a"];
const TIDE_COLORS = ZONE_SKY.map((h) => new THREE.Color(h));

function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// Fraction → world coordinates at the z-plane of the caller.
function useWorldHelpers(z: number) {
  return useMemo(() => {
    const scale = Math.tan(((42 / 2) * Math.PI) / 180) * 10 * 2; // viewport height at distance 10
    const h = scale * (1 + Math.abs(z) / 10);
    return {
      h,
      vx: (f: number, aspect: number) => (f - 0.5) * h * aspect,
      vy: (f: number) => (f - 0.5) * h,
    };
  }, [z]);
}

function wrap(v: number, min: number, max: number) {
  const span = max - min;
  return ((v - min) % span + span) % span + min;
}

// ── Zone machinery ───────────────────────────────────────────────────────────
function zoneW(...idx: number[]): number {
  let m = 0;
  for (const i of idx) m = Math.max(m, siteScroll.weights[i] ?? 0);
  return m;
}

// Scroll offsets at which each zone is "centered" — measured from the real
// section elements so the journey always matches the museum's floor plan.
const FALLBACK_ANCHORS = [0.14, 0.32, 0.5, 0.68, 0.86];

function measureAnchors(): number[] {
  const vh = window.innerHeight;
  const doc = Math.max(document.documentElement.scrollHeight - vh, vh);
  const center = (sel: string): number | null => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return Math.min(Math.max(r.top + window.scrollY + r.height / 2 - vh / 2, 0), doc);
  };
  const scale = center("#scale");
  const timeline = center("#timeline");
  const orbit = center("#orbit");
  const debris = center("#debris");
  const archive = center("#archive");
  const quiz = center("#quiz");
  const about = center("#about");

  const raw = [
    scale ?? doc * FALLBACK_ANCHORS[0],
    timeline ?? doc * FALLBACK_ANCHORS[1],
    orbit && debris ? (orbit + debris) / 2 : (orbit ?? debris ?? doc * FALLBACK_ANCHORS[2]),
    archive && quiz ? (archive + quiz) / 2 : (archive ?? quiz ?? doc * FALLBACK_ANCHORS[3]),
    about ?? doc * FALLBACK_ANCHORS[4],
  ];
  const out: number[] = [];
  let prev = -Infinity;
  for (const v of raw) {
    const next = Math.max(v, prev + vh * 0.5);
    out.push(Math.min(next, doc));
    prev = next;
  }
  return out;
}

function progressAt(s: number, a: number[]): number {
  if (s <= a[0]) return 0;
  for (let i = 0; i < a.length - 1; i++) {
    if (s < a[i + 1]) return i + (s - a[i]) / Math.max(1, a[i + 1] - a[i]);
  }
  return a.length - 1;
}

// Wraps a scene piece: fades every material with its zone's weight and
// switches the whole branch off once fully out of view.
function ZoneGroup({
  zone,
  reduced,
  children,
}: {
  zone: number[];
  reduced: boolean;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const cache = useRef<{ mats: [THREE.Material, number][]; done: boolean }>({
    mats: [],
    done: false,
  });

  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const w = reduced ? 1 : zoneW(...zone);
    if (!cache.current.done) {
      cache.current.done = true;
      const mats: [THREE.Material, number][] = [];
      g.traverse((o) => {
        const holder = o as unknown as { material?: THREE.Material | THREE.Material[] };
        if (!holder.material) return;
        for (const m of Array.isArray(holder.material) ? holder.material : [holder.material]) {
          const om = m as THREE.Material & { opacity: number };
          if (typeof om.opacity !== "number") continue;
          om.transparent = true;
          mats.push([om, om.opacity]);
        }
      });
      cache.current.mats = mats;
    }
    g.visible = w > 0.02;
    if (g.visible) {
      for (const [m, base] of cache.current.mats) {
        (m as THREE.Material & { opacity: number }).opacity = base * w;
      }
    }
  });

  return <group ref={ref}>{children}</group>;
}

// Shared radial-glow texture for sprites (atmospheres, nebulae, flares).
let glowTex: THREE.CanvasTexture | null = null;
function getGlowTexture(): THREE.CanvasTexture {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,0.9)");
    grd.addColorStop(0.35, "rgba(255,255,255,0.32)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 128, 128);
  }
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

function tideCss(weights: number[]): string {
  let r = 0;
  let g = 0;
  let b = 0;
  let sum = 0;
  for (let i = 0; i < TIDE_COLORS.length; i++) {
    const w = weights[i] ?? 0;
    r += TIDE_COLORS[i].r * w;
    g += TIDE_COLORS[i].g * w;
    b += TIDE_COLORS[i].b * w;
    sum += w;
  }
  if (sum > 0.001) {
    r /= sum;
    g /= sum;
    b /= sum;
  } else {
    r = TIDE_COLORS[0].r;
    g = TIDE_COLORS[0].g;
    b = TIDE_COLORS[0].b;
  }
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, 0.32)`;
}

// ── Far sky: one huge quad whose color drifts with the journey ───────────────
function SkyWash() {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const cols = useMemo(() => ["#191009", "#1a1409", "#141010", "#1a0f17", "#1d0c07"].map((c) => new THREE.Color(c)), []);
  const mixed = useMemo(() => new THREE.Color(), []);

  useFrame(({ viewport }) => {
    if (!ref.current || !mat.current) return;
    const h = Math.tan(((42 / 2) * Math.PI) / 180) * 10 * 2 * (1 + 34 / 10);
    ref.current.scale.set(h * viewport.aspect * 1.1, h * 1.1, 1);
    let r = 0;
    let g = 0;
    let b = 0;
    let sum = 0;
    for (let i = 0; i < cols.length; i++) {
      const w = siteScroll.weights[i] ?? 0;
      r += cols[i].r * w;
      g += cols[i].g * w;
      b += cols[i].b * w;
      sum += w;
    }
    if (sum > 0.001) mixed.setRGB(r / sum, g / sum, b / sum);
    else mixed.copy(cols[0]);
    mat.current.color.lerp(mixed, 0.08);
  });

  return (
    <mesh ref={ref} position={[0, 0, -34]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial ref={mat} color="#191009" depthWrite={false} fog={false} />
    </mesh>
  );
}

// ── Stars: two depth layers, one gently pulsing ─────────────────────────────
function DeepStars({ low }: { low: boolean }) {
  const near = useRef<THREE.Points>(null);
  const far = useRef<THREE.Points>(null);
  const farMat = useRef<THREE.PointsMaterial>(null);

  const { nearGeo, farGeo } = useMemo(() => {
    const build = (count: number, seed: number, spread: number) => {
      const rng = makeRng(seed);
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (rng() - 0.5) * spread * 2.4;
        pos[i * 3 + 1] = (rng() - 0.5) * spread * 1.5;
        pos[i * 3 + 2] = -6 - rng() * 26;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      return g;
    };
    return { nearGeo: build(low ? 90 : 150, 4101, 16), farGeo: build(low ? 120 : 210, 8203, 20) };
  }, [low]);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    if (near.current) near.current.rotation.z += dt * 0.004;
    if (far.current) far.current.rotation.z -= dt * 0.0025;
    if (farMat.current) farMat.current.opacity = 0.5 + Math.sin(clock.getElapsedTime() * 0.6) * 0.18;
  });

  return (
    <group>
      <points ref={far} geometry={farGeo}>
        <pointsMaterial
          ref={farMat}
          color="#f2dfc2"
          size={0.09}
          sizeAttenuation
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </points>
      <points ref={near} geometry={nearGeo}>
        <pointsMaterial
          color="#ffe9c9"
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </points>
    </group>
  );
}

// ── Zone 0 · LEO Dawn: the home planet's limb, warm with atmosphere ─────────
function Earthrise() {
  const g = useRef<THREE.Group>(null);
  const { h } = useWorldHelpers(-8);

  useFrame(({ clock, viewport }, raw) => {
    if (!g.current) return;
    const dt = Math.min(raw, 0.05);
    // The limb sits at the bottom edge and sinks gently as the visit deepens.
    const sink = Math.min(siteScroll.y / Math.max(1, siteScroll.vh), 2.5) * 0.55;
    g.current.position.set(
      viewport.width * 0.16,
      -h / 2 - 5.3 + sink,
      -8,
    );
    g.current.rotation.y += dt * 0.008;
    void clock;
  });

  return (
    <group ref={g} position={[0, -12, -8]}>
      <mesh>
        <sphereGeometry args={[7.4, 40, 26]} />
        <meshStandardMaterial color="#4a3226" emissive="#c05a2e" emissiveIntensity={0.14} roughness={0.95} />
      </mesh>
      {/* atmosphere rim */}
      <mesh scale={1.035}>
        <sphereGeometry args={[7.4, 40, 26]} />
        <meshBasicMaterial
          color="#ffb45e"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* dawn glow at the limb */}
      <sprite position={[0, 6.6, 0.4]} scale={[30, 8.5, 1]}>
        <spriteMaterial
          map={getGlowTexture()}
          color="#ff9d4d"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

// ── Zone 0 · A crew capsule on its way up, every so often ────────────────────
function Capsule() {
  const g = useRef<THREE.Group>(null);
  const flame = useRef<THREE.SpriteMaterial>(null);
  const st = useRef({ next: 12, active: false, t0: 0, dir: 1 });

  useFrame(({ clock, viewport }) => {
    const t = clock.getElapsedTime();
    const s = st.current;
    if (!s.active && t > s.next) {
      s.active = true;
      s.t0 = t;
      s.dir = Math.random() > 0.5 ? 1 : -1;
    }
    if (!g.current) return;
    if (!s.active) {
      g.current.visible = false;
      return;
    }
    const p = (t - s.t0) / 9;
    if (p >= 1) {
      s.active = false;
      s.next = t + 18 + Math.random() * 14;
      g.current.visible = false;
      return;
    }
    g.current.visible = true;
    const ease = p < 0.12 ? p / 0.12 : p > 0.88 ? (1 - p) / 0.12 : 1;
    const x = (-s.dir * viewport.width) / 2 - 2 + s.dir * (viewport.width + 4) * p;
    g.current.position.set(
      x,
      -viewport.height * 0.34 + p * viewport.height * 0.3 + Math.sin(t * 2.4) * 0.05,
      -1.6,
    );
    g.current.rotation.z = -s.dir * (Math.PI / 2 - 0.14);
    if (flame.current) flame.current.opacity = (0.5 + Math.sin(t * 21) * 0.22) * ease;
  });

  return (
    <group ref={g} position={[0, 0, -1.6]} visible={false} scale={0.5}>
      <mesh rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.13, 0.16, 0.5, 10]} />
        <meshStandardMaterial color="#cfc6b4" roughness={0.4} metalness={0.55} />
      </mesh>
      <mesh position={[0.32, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.13, 0.22, 10]} />
        <meshStandardMaterial color="#b08968" roughness={0.5} metalness={0.4} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-0.12, s * 0.16, 0]}>
          <boxGeometry args={[0.16, 0.02, 0.12]} />
          <meshStandardMaterial color="#8a6a4c" roughness={0.6} />
        </mesh>
      ))}
      <sprite position={[-0.5, 0, 0]} scale={[0.7, 0.28, 1]}>
        <spriteMaterial
          ref={flame}
          map={getGlowTexture()}
          color="#ffb45e"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

// ── Satellites crossing the sky, beacons blinking ───────────────────────────
function Satellite({ frac, speed, scale, seed }: { frac: number; speed: number; scale: number; seed: number }) {
  const g = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.MeshStandardMaterial>(null);
  const st = useRef({ x: -30 - seed * 17, phase: seed * 40 });

  useFrame(({ clock, viewport }, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = clock.getElapsedTime();
    st.current.x += speed * dt;
    const limit = viewport.width / 2 + 3;
    if (st.current.x > limit) st.current.x = -limit - 1 - seed * 9;
    if (g.current) {
      g.current.position.x = st.current.x;
      g.current.position.y = (frac - 0.5) * viewport.height + Math.sin(t * 0.5 + seed) * 0.16;
      g.current.rotation.z = Math.sin(t * 0.4 + seed) * 0.1;
      g.current.rotation.y = speed > 0 ? 0.5 : -0.5;
    }
    if (beacon.current) beacon.current.emissiveIntensity = Math.pow(Math.abs(Math.sin(t * 2.1 + seed)), 5) * 4 + 0.4;
  });

  return (
    <group ref={g} scale={scale} position={[-20, 2, -2.5]}>
      <mesh>
        <boxGeometry args={[0.34, 0.24, 0.24]} />
        <meshStandardMaterial color="#d8cfbd" roughness={0.45} metalness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.42, 0, 0]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.5, 0.02, 0.22]} />
          <meshStandardMaterial color="#1f2630" roughness={0.3} metalness={0.7} emissive="#3d5a73" emissiveIntensity={0.25} />
        </mesh>
      ))}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.02, 0.05, 0.16, 6]} />
        <meshStandardMaterial color="#b9b0a0" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial ref={beacon} color="#e9c46a" emissive="#ffb84d" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

// ── Zone 2 · A dead satellite — no station-keeping, just slow ruin ──────────
function DeadSatellite({ frac, speed, scale, seed }: { frac: number; speed: number; scale: number; seed: number }) {
  const g = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.MeshStandardMaterial>(null);
  const st = useRef({ x: 30 + seed * 9, phase: seed * 31 });

  useFrame(({ clock, viewport }, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = clock.getElapsedTime();
    st.current.x += speed * dt;
    const limit = viewport.width / 2 + 3;
    if (st.current.x < -limit) st.current.x = limit + 1 + seed * 5;
    if (g.current) {
      g.current.position.x = st.current.x;
      g.current.position.y = (frac - 0.5) * viewport.height + Math.sin(t * 0.3 + seed) * 0.3;
      g.current.rotation.z += dt * 0.16;
      g.current.rotation.x += dt * 0.07;
    }
    if (beacon.current) {
      beacon.current.emissiveIntensity = Math.pow(Math.abs(Math.sin(t * 0.9 + seed)), 8) * 3.2 + 0.15;
    }
  });

  return (
    <group ref={g} scale={scale} position={[20, 1, -2]}>
      <mesh>
        <boxGeometry args={[0.4, 0.3, 0.3]} />
        <meshStandardMaterial color="#6b655c" roughness={0.85} metalness={0.3} />
      </mesh>
      {/* one panel torn loose, the other hanging canted */}
      <mesh position={[0.5, 0.1, 0]} rotation={[0.2, 0, 0.55]}>
        <boxGeometry args={[0.55, 0.02, 0.24]} />
        <meshStandardMaterial color="#2a2620" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[-0.28, -0.22, 0.05]} rotation={[0.9, 0.3, -0.4]}>
        <boxGeometry args={[0.42, 0.015, 0.2]} />
        <meshStandardMaterial color="#241f1a" roughness={0.6} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[0.5, 0, 0.3]}>
        <cylinderGeometry args={[0.01, 0.06, 0.3, 5]} />
        <meshStandardMaterial color="#574f45" roughness={0.7} />
      </mesh>
      <mesh position={[0.12, -0.18, 0.12]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial ref={beacon} color="#e06550" emissive="#ff4d33" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

// ── Zone 1 · Time Currents: meteors raining through the timeline ────────────
function TimeCurrents({ low }: { low: boolean }) {
  const g = useRef<THREE.Group>(null);
  const count = low ? 8 : 14;

  const streaks = useMemo(() => {
    const rng = makeRng(9127);
    return Array.from({ length: count }, (_, i) => ({
      fx: rng(),
      fy: rng() * 2,
      z: -2 - rng() * 6,
      len: 1.1 + rng() * 2.4,
      w: 0.025 + rng() * 0.05,
      speed: 2.2 + rng() * 3.4,
      sway: rng() * Math.PI * 2,
      tilt: (rng() - 0.5) * 0.24,
      base: 0.2 + rng() * 0.18,
      big: i % 5 === 0,
    }));
  }, [count]);

  useFrame(({ clock, viewport }, raw) => {
    const w = zoneW(1);
    if (!g.current) return;
    g.current.visible = w > 0.02;
    if (!g.current.visible) return;
    const dt = Math.min(raw, 0.05);
    const t = clock.getElapsedTime();
    const lim = viewport.height / 2 + 3;
    g.current.children.forEach((child, i) => {
      const s = streaks[i];
      if (!s) return;
      child.position.y -= s.speed * dt * (s.big ? 0.4 : 1);
      child.position.x = (s.fx - 0.5) * viewport.width * 1.1 + Math.sin(t * 0.6 + s.sway) * 0.25;
      if (child.position.y < -lim - s.len) child.position.y = lim + 1;
      child.rotation.z = s.tilt;
      // opacity rides through the object graph — no hook values touched
      const mesh = child as THREE.Mesh;
      const m = mesh.material as THREE.MeshBasicMaterial | undefined;
      if (m) m.opacity = s.base * (0.75 + 0.25 * Math.sin(t * 2.2 + i)) * w;
    });
  });

  return (
    <group ref={g} visible={false}>
      {streaks.map((s, i) => (
        <mesh key={i} position={[0, s.fy - 1, s.z]} scale={[s.big ? s.w * 2.4 : s.w, s.len, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            color="#ffe4b8"
            transparent
            opacity={s.base}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      ))}
    </group>
  );
}

// ── Zone 2 · The Graveyard Belt: a tilted ring of tumbling discard ──────────
function GraveyardBelt({ low }: { low: boolean }) {
  const outer = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const count = low ? 14 : 22;

  const shards = useMemo(() => {
    const rng = makeRng(4451);
    return Array.from({ length: count }, (_, i) => ({
      phase: (i / count) * Math.PI * 2 + rng() * 0.5,
      speed: (0.05 + rng() * 0.1) * (rng() > 0.8 ? -1 : 1),
      s: 0.09 + rng() * 0.2,
      rx: 0.3 + rng() * 0.9,
      ry: 0.3 + rng() * 0.9,
      zSpread: 0.5 + rng() * 1.4,
      color: ["#8d8175", "#6e5a48", "#b08968", "#4f463c", "#d4a373"][i % 5],
      kind: i % 3,
    }));
  }, [count]);

  useFrame(({ clock, viewport }) => {
    const w = zoneW(2);
    if (!outer.current) return;
    outer.current.visible = w > 0.02;
    if (!outer.current.visible) return;
    const t = clock.getElapsedTime();
    const rx = viewport.width * 0.62;
    const ry = viewport.height * 0.4;
    if (ring.current) ring.current.scale.set(rx, ry, 1);
    outer.current.children.forEach((child, i) => {
      const s = shards[i];
      if (!s) return;
      const a = s.phase + t * s.speed;
      child.position.x = Math.cos(a) * rx;
      child.position.y = Math.sin(a) * ry;
      child.position.z = Math.sin(a * 2 + s.phase) * s.zSpread;
      child.rotation.x = t * s.rx;
      child.rotation.y = t * s.ry;
    });
  });

  return (
    <group ref={outer} rotation={[0, 0, -0.28]} position={[0, 0, -2.5]} visible={false}>
      {/* the faint orbital path itself */}
      <mesh ref={ring} rotation={[0, 0, 0]}>
        <torusGeometry args={[1, 0.004, 6, 110]} />
        <meshBasicMaterial
          color="#d8c9a8"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      {shards.map((s, i) => (
        <mesh key={i} scale={s.s}>
          {s.kind === 0 ? (
            <octahedronGeometry args={[1, 0]} />
          ) : s.kind === 1 ? (
            <tetrahedronGeometry args={[1, 0]} />
          ) : (
            <dodecahedronGeometry args={[1, 0]} />
          )}
          <meshStandardMaterial color={s.color} roughness={0.6} metalness={0.5} transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
}

// ── Zone 3 · Deep Archive: nebula clouds where the records sleep ────────────
function Nebula({ low }: { low: boolean }) {
  const g = useRef<THREE.Group>(null);
  const tex = getGlowTexture();
  const count = low ? 4 : 6;

  const puffs = useMemo(() => {
    const rng = makeRng(62011);
    const colors = ["#e9c46a", "#d98b6a", "#c05a2e", "#8fb8a8", "#d9a0a0", "#f2cc8f"];
    return Array.from({ length: count }, (_, i) => ({
      fx: 0.12 + rng() * 0.76,
      fy: 0.12 + rng() * 0.76,
      z: -13 + i * 1.1,
      s: 9 + rng() * 7,
      color: colors[i % colors.length],
      drift: 0.3 + rng() * 0.5,
      phase: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * 0.05,
      opacity: 0.18 + rng() * 0.13,
    }));
  }, [count]);

  const mats = useRef<(THREE.SpriteMaterial | null)[]>([]);

  useFrame(({ clock }) => {
    const w = zoneW(3);
    if (!g.current) return;
    g.current.visible = w > 0.02;
    if (!g.current.visible) return;
    const t = clock.getElapsedTime();
    g.current.children.forEach((child, i) => {
      const p = puffs[i];
      if (!p) return;
      child.position.x = (p.fx - 0.5) * 16 + Math.sin(t * 0.05 * p.drift + p.phase) * 0.8;
      child.position.y = (p.fy - 0.5) * 9 + Math.cos(t * 0.04 * p.drift + p.phase) * 0.6;
      const m = mats.current[i];
      if (m) m.rotation = p.phase + t * p.spin;
    });
  });

  return (
    <group ref={g} visible={false}>
      {puffs.map((p, i) => (
        <sprite key={i} position={[0, 0, p.z]} scale={[p.s, p.s, 1]}>
          <spriteMaterial
            ref={(el) => {
              mats.current[i] = el;
            }}
            map={tex}
            color={p.color}
            transparent
            opacity={p.opacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

// ── Zone 3 · A pulsar keeping time over the archive ─────────────────────────
function Pulsar() {
  const g = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const flareA = useRef<THREE.Mesh>(null);
  const flareB = useRef<THREE.Mesh>(null);
  const matA = useRef<THREE.MeshBasicMaterial>(null);
  const matB = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock, viewport }) => {
    const w = zoneW(3);
    if (!g.current) return;
    g.current.visible = w > 0.02;
    if (!g.current.visible) return;
    const t = clock.getElapsedTime();
    g.current.position.set(-viewport.width * 0.27, viewport.height * 0.17, -10);
    const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.4), 3);
    if (core.current) core.current.scale.setScalar(1 + pulse * 0.6);
    if (flareA.current) flareA.current.scale.set(1, 2.4 + pulse * 3.4, 1);
    if (flareB.current) flareB.current.scale.set(2.4 + pulse * 3.4, 1, 1);
    const o = (0.28 + pulse * 0.55) * w;
    if (matA.current) matA.current.opacity = o;
    if (matB.current) matB.current.opacity = o;
  });

  return (
    <group ref={g} visible={false} position={[0, 0, -10]}>
      <mesh ref={core}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshBasicMaterial color="#fff6e3" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
      <mesh ref={flareA}>
        <planeGeometry args={[0.05, 1]} />
        <meshBasicMaterial ref={matA} color="#fff2d9" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
      <mesh ref={flareB}>
        <planeGeometry args={[1, 0.05]} />
        <meshBasicMaterial ref={matB} color="#fff2d9" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}

// ── Zone 3 · One distant ice giant, rings edge-on — a single cameo ──────────
function GasGiant() {
  const g = useRef<THREE.Group>(null);

  useFrame(({ clock, viewport }, raw) => {
    const dt = Math.min(raw, 0.05);
    if (!g.current) return;
    g.current.position.set(viewport.width * 0.3, viewport.height * 0.26, -14);
    g.current.rotation.y += dt * 0.04;
    void clock;
  });

  return (
    <group ref={g} position={[4, 2, -14]}>
      <mesh>
        <sphereGeometry args={[1.5, 26, 20]} />
        <meshStandardMaterial color="#a8bfae" emissive="#5f7a68" emissiveIntensity={0.18} roughness={0.85} />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
        <ringGeometry args={[2.05, 2.2, 54]} />
        <meshBasicMaterial color="#e9d9b8" transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
        <ringGeometry args={[2.32, 2.38, 54]} />
        <meshBasicMaterial color="#cfe0d2" transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

// ── Zone 4 · Mars Approach: the destination rises as the visit ends ─────────
function MarsApproach() {
  const g = useRef<THREE.Group>(null);
  const moons = useRef<THREE.Group>(null);
  const { h } = useWorldHelpers(-6);

  useFrame(({ clock, viewport }, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = clock.getElapsedTime();
    if (!g.current || !moons.current) return;
    const w = zoneW(4);
    g.current.visible = w > 0.02;
    if (!g.current.visible) return;
    // zone-local progress: 0 at the archive boundary → 1 at the last wing
    const lp = Math.min(Math.max(siteScroll.p - 3, 0), 1);
    const rise = lp * lp * (3 - 2 * lp);
    g.current.position.set(
      viewport.width * 0.3,
      -h / 2 + 0.7 + rise * h * 0.32,
      -6,
    );
    g.current.rotation.y += dt * 0.02;
    const a1 = t * 0.9;
    const a2 = t * 0.38 + 2;
    const phobos = moons.current.children[0];
    const deimos = moons.current.children[1];
    if (phobos) phobos.position.set(Math.cos(a1) * 3.4, Math.sin(a1) * 0.5, Math.sin(a1) * 1.4);
    if (deimos) deimos.position.set(Math.cos(a2) * 4.3, Math.sin(a2) * 0.8, Math.sin(a2) * 1.8);
  });

  return (
    <group ref={g} position={[3, -6, -6]} visible={false}>
      <mesh>
        <sphereGeometry args={[2.6, 30, 22]} />
        <meshStandardMaterial color="#b34a26" emissive="#7a2d12" emissiveIntensity={0.3} roughness={1} flatShading />
      </mesh>
      {/* atmosphere rim */}
      <mesh scale={1.04}>
        <sphereGeometry args={[2.6, 30, 22]} />
        <meshBasicMaterial
          color="#ff8c5a"
          transparent
          opacity={0.13}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* polar cap */}
      <mesh position={[0, 2.42, 0]} scale={[0.85, 0.26, 0.85]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#f2e8d8" roughness={0.9} transparent opacity={0.55} />
      </mesh>
      <group ref={moons}>
        <mesh>
          <sphereGeometry args={[0.16, 8, 8]} />
          <meshStandardMaterial color="#8d8175" roughness={1} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#7a7068" roughness={1} />
        </mesh>
      </group>
    </group>
  );
}

// ── Tumbling debris shards — ambient everywhere, denser in orbit zones ──────
function ShardField({ low }: { low: boolean }) {
  const group = useRef<THREE.Group>(null);
  const count = low ? 7 : 12;
  const cache = useRef<{ mats: [THREE.MeshStandardMaterial, number][]; done: boolean }>({
    mats: [],
    done: false,
  });

  const shards = useMemo(() => {
    const rng = makeRng(70210);
    return Array.from({ length: count }, (_, i) => ({
      fx: rng(),
      fy: rng(),
      z: -1.5 - rng() * 5,
      s: 0.1 + rng() * 0.2,
      rx: 0.2 + rng() * 0.7,
      ry: 0.2 + rng() * 0.7,
      depth: 0.4 + rng() * 0.8,
      ox: (rng() - 0.5) * 2,
      color: ["#b08968", "#8a4a30", "#e9c46a", "#6e5a48", "#d4a373"][i % 5],
      kind: i % 3,
    }));
  }, [count]);

  useFrame(({ clock, viewport }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    if (!cache.current.done) {
      cache.current.done = true;
      const mats: [THREE.MeshStandardMaterial, number][] = [];
      group.current.traverse((o) => {
        const mesh = o as unknown as { material?: THREE.Material | THREE.Material[] };
        const m = mesh.material;
        if (!m) return;
        for (const mm of Array.isArray(m) ? m : [m]) {
          const std = mm as THREE.MeshStandardMaterial;
          if (std.isMeshStandardMaterial) {
            std.transparent = true;
            mats.push([std, std.opacity]);
          }
        }
      });
      cache.current.mats = mats;
    }
    const density = 0.35 + 0.65 * zoneW(0, 2);
    for (const [m, base] of cache.current.mats) m.opacity = base * density;
    group.current.children.forEach((child, i) => {
      const s = shards[i];
      if (!s) return;
      const span = viewport.height + 4;
      const drift = ((siteScroll.y * 0.0013 * s.depth) % span + span) % span;
      child.position.x = (s.fx - 0.5) * viewport.width + Math.sin(t * 0.22 + i * 1.7) * 0.4 + s.ox;
      child.position.y = wrap((s.fy - 0.5) * viewport.height + drift - span / 2, -viewport.height / 2 - 2, viewport.height / 2 + 2);
      child.rotation.x = t * s.rx;
      child.rotation.y = t * s.ry;
    });
  });

  return (
    <group ref={group}>
      {shards.map((s, i) => (
        <mesh key={i} position={[0, 0, s.z]} scale={s.s}>
          {s.kind === 0 ? (
            <octahedronGeometry args={[1, 0]} />
          ) : s.kind === 1 ? (
            <tetrahedronGeometry args={[1, 0]} />
          ) : (
            <dodecahedronGeometry args={[1, 0]} />
          )}
          <meshStandardMaterial color={s.color} roughness={0.55} metalness={0.55} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
}

// ── A visitor from elsewhere — glides by every half minute or so ────────────
function Ufo() {
  const g = useRef<THREE.Group>(null);
  const mat = useRef<THREE.Group>(null);
  const st = useRef({ next: 9, active: false, t0: 0, dir: 1 });

  useFrame(({ clock, viewport }) => {
    const t = clock.getElapsedTime();
    const s = st.current;
    if (!s.active && t > s.next) {
      s.active = true;
      s.t0 = t;
      s.dir = Math.random() > 0.5 ? 1 : -1;
    }
    if (!g.current) return;
    if (!s.active) {
      g.current.visible = false;
      return;
    }
    const p = (t - s.t0) / 8;
    if (p >= 1) {
      s.active = false;
      s.next = t + 16 + Math.random() * 14;
      g.current.visible = false;
      return;
    }
    g.current.visible = true;
    const ease = p < 0.12 ? p / 0.12 : p > 0.88 ? (1 - p) / 0.12 : 1;
    const x = (-s.dir * viewport.width) / 2 - 2 + s.dir * (viewport.width + 4) * p;
    g.current.position.set(x, viewport.height * 0.3 + Math.sin(t * 2.2) * 0.14, -1.2);
    g.current.rotation.z = Math.sin(t * 3.1) * 0.06 - s.dir * 0.05 * (1 - ease);
    if (mat.current) mat.current.rotation.y = t * 3.4;
  });

  return (
    <group ref={g} position={[0, 2, -1.2]} visible={false} scale={0.55}>
      <group ref={mat}>
        <mesh scale={[1.6, 0.32, 1.6]}>
          <sphereGeometry args={[0.6, 22, 12]} />
          <meshStandardMaterial color="#9aa3ad" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.2, 0]} scale={[0.7, 0.5, 0.7]}>
          <sphereGeometry args={[0.35, 18, 12]} />
          <meshStandardMaterial color="#7fd18a" emissive="#7fd18a" emissiveIntensity={0.55} transparent opacity={0.85} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.85, -0.1, Math.sin(a) * 0.85]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial color="#ffd98a" emissive="#ffbf5e" emissiveIntensity={2.2} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

// ── A comet — restless in the Time Currents, shy elsewhere ──────────────────
function Comet() {
  const g = useRef<THREE.Group>(null);
  const tailMat = useRef<THREE.MeshBasicMaterial>(null);
  const st = useRef({ next: 5, t0: -1, from: new THREE.Vector2(), to: new THREE.Vector2() });

  useFrame(({ clock, viewport }) => {
    const t = clock.getElapsedTime();
    const s = st.current;
    if (s.t0 < 0 && t > s.next) {
      s.t0 = t;
      const topHalf = viewport.height / 2;
      s.from.set((Math.random() > 0.5 ? -1 : 1) * (viewport.width / 2 + 2), topHalf * (0.2 + Math.random() * 0.6));
      s.to.set(-Math.sign(s.from.x) * (viewport.width / 2 + 2), topHalf * (0.0 + Math.random() * 0.3));
    }
    if (!g.current) return;
    if (s.t0 < 0) {
      g.current.visible = false;
      return;
    }
    const p = (t - s.t0) / 1.6;
    if (p >= 1) {
      s.t0 = -1;
      s.next = t + Math.max(2.5, 10 + Math.random() * 12 - zoneW(1) * 8);
      g.current.visible = false;
      return;
    }
    g.current.visible = true;
    g.current.position.set(
      THREE.MathUtils.lerp(s.from.x, s.to.x, p),
      THREE.MathUtils.lerp(s.from.y, s.to.y, p),
      -3,
    );
    const ang = Math.atan2(s.to.y - s.from.y, s.to.x - s.from.x);
    g.current.rotation.z = ang;
    if (tailMat.current) tailMat.current.opacity = Math.sin(p * Math.PI) * 0.8;
  });

  return (
    <group ref={g} position={[0, 2.5, -3]} visible={false}>
      <mesh position={[0.35, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.09, 1.7, 8]} />
        <meshBasicMaterial ref={tailMat} color="#ffe4b8" transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshBasicMaterial color="#fff6e3" transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}

// ── Amber dust, drifting through the free space ─────────────────────────────
function SpaceDust({ low }: { low: boolean }) {
  const pts = useRef<THREE.Points>(null);
  const count = low ? 26 : 48;

  const { positions, speed, phase } = useMemo(() => {
    const rng = makeRng(55901);
    const pos = new Float32Array(count * 3);
    const sp = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rng() - 0.5) * 22;
      pos[i * 3 + 1] = (rng() - 0.5) * 12;
      pos[i * 3 + 2] = 0.5 + rng() * 3.5;
      sp[i] = 0.12 + rng() * 0.3;
      ph[i] = rng() * Math.PI * 2;
    }
    return { positions: pos, speed: sp, phase: ph };
  }, [count]);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    if (!pts.current) return;
    const t = clock.getElapsedTime();
    const attr = pts.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speed[i] * dt;
      if (arr[i * 3 + 1] > 6.4) arr[i * 3 + 1] = -6.4;
      arr[i * 3] += Math.sin(phase[i] + t * 0.4) * dt * 0.1;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#e8b584"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.34}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        fog={false}
      />
    </points>
  );
}

// ── Zone 4 · The far horizon: a dark ridge with a distant outpost glowing ───
function HorizonOutpost() {
  const domes = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const { vy } = useWorldHelpers(-7);

  useFrame(({ clock, viewport }) => {
    const t = clock.getElapsedTime();
    domes.current.forEach((m, i) => {
      if (m) m.emissiveIntensity = 0.9 + Math.sin(t * 1.2 + i * 1.3) * 0.45;
    });
    if (groupRef.current) {
      const baseY = vy(0.06) - viewport.height * 0.5 - 0.55;
      groupRef.current.position.y = baseY + Math.min(siteScroll.y * 0.00035, 0.5);
    }
  });

  const groupRef = useRef<THREE.Group>(null);
  const hills = useMemo(() => {
    const rng = makeRng(33301);
    return Array.from({ length: 6 }, (_, i) => ({
      x: -7 + i * 2.9 + rng() * 1.4,
      w: 3.2 + rng() * 2.6,
      h: 0.9 + rng() * 0.9,
    }));
  }, []);
  const domePos = useMemo(() => {
    const rng = makeRng(7712);
    return Array.from({ length: 5 }, () => [(-6 + rng() * 12) as number, 0.16 + rng() * 0.3] as const);
  }, []);

  return (
    <group ref={groupRef} position={[0, -4.4, -7]}>
      {hills.map((hl, i) => (
        <mesh key={i} position={[hl.x, hl.h * 0.28, 0]}>
          <coneGeometry args={[hl.w / 2, hl.h, 5]} />
          <meshStandardMaterial color="#200d07" roughness={1} flatShading />
        </mesh>
      ))}
      {domePos.map(([x, y], i) => (
        <mesh key={`d-${i}`} position={[x, y, 0.3]} scale={0.14}>
          <sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            ref={(el) => {
              domes.current[i] = el;
            }}
            color="#5c2d1c"
            emissive="#ffb45e"
            emissiveIntensity={1}
          />
        </mesh>
      ))}
    </group>
  );
}

// ── Camera: leans toward the cursor, breathes with the scroll ───────────────
function CameraRig({ reduced }: { reduced: boolean }) {
  useFrame(({ camera, clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = clock.getElapsedTime();
    const scrollK = Math.min(siteScroll.y / siteScroll.vh, 4);
    let px = Math.sin(t * 0.05) * 0.3;
    let py = Math.sin(t * 0.073) * 0.16 + scrollK * 0.12;
    if (!reduced) {
      px += evaCursor.nx * 0.55;
      py += -evaCursor.ny * 0.35;
    }
    const k = 1 - Math.exp(-dt * 1.7);
    camera.position.x += (px - camera.position.x) * k;
    camera.position.y += (py - camera.position.y) * k;
    camera.lookAt(0, 0, -4);
  });
  return null;
}

// ── The fixed layer ──────────────────────────────────────────────────────────
export function SiteSpace() {
  const [reduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [lowTier] = useState(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4),
  );
  // Park the frame loop while the hero's colony owns the screen.
  const [active, setActive] = useState(false);
  const tideRef = useRef<HTMLDivElement>(null);
  const anchors = useRef<number[]>([]);

  useEffect(() => {
    siteScroll.vh = window.innerHeight;
    const measure = () => {
      anchors.current = measureAnchors();
    };
    measure();
    const t1 = window.setTimeout(measure, 1200);
    const t2 = window.setTimeout(measure, 3600);
    window.addEventListener("load", measure);

    let raf = 0;
    let on = false;
    const check = () => {
      const past = window.scrollY > window.innerHeight * 0.72;
      if (past !== on) {
        on = past;
        setActive(past);
      }
      siteScroll.y = window.scrollY;
      if (anchors.current.length === 5) {
        const p = progressAt(siteScroll.y, anchors.current);
        siteScroll.p = p;
        for (let i = 0; i < 5; i++) {
          const w = Math.max(0, Math.min(1, 1 - Math.abs(p - i)));
          siteScroll.weights[i] = w * w * (3 - 2 * w);
        }
        if (tideRef.current && !reduced) {
          tideRef.current.style.backgroundColor = tideCss(siteScroll.weights);
        }
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(check);
    };
    const onResize = () => {
      siteScroll.vh = window.innerHeight;
      measure();
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", measure);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={lowTier ? [1, 1.2] : [1, 1.5]}
        camera={{ position: [0, 0, 10], fov: 42, near: 0.1, far: 80 }}
        frameloop={reduced ? "demand" : active ? "always" : "never"}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        style={{ pointerEvents: "none" }}
        className="absolute inset-0"
      >
        <SkyWash />
        <DeepStars low={lowTier} />

        {/* Zone 0 · LEO Dawn — Stats → Explorer */}
        <ZoneGroup zone={[0]} reduced={reduced}>
          <Earthrise />
          <Satellite frac={0.78} speed={0.55} scale={0.9} seed={1.2} />
          <Satellite frac={0.24} speed={-0.42} scale={0.7} seed={2.9} />
          <Capsule />
        </ZoneGroup>

        {/* Zone 1 · Time Currents — Timeline */}
        <TimeCurrents low={lowTier} />

        {/* Zone 2 · Graveyard Orbit — Orbit Theater → Debris Check */}
        <ZoneGroup zone={[2]} reduced={reduced}>
          <GraveyardBelt low={lowTier} />
          <DeadSatellite frac={0.55} speed={-0.16} scale={0.85} seed={4.1} />
        </ZoneGroup>

        {/* Zone 3 · Deep Archive — Archive Search → Quiz */}
        <ZoneGroup zone={[3]} reduced={reduced}>
          <Nebula low={lowTier} />
          <GasGiant />
        </ZoneGroup>
        <Pulsar />

        {/* Zone 4 · Mars Approach — Relic Wall → About → Footer */}
        <ZoneGroup zone={[4]} reduced={reduced}>
          <MarsApproach />
          <HorizonOutpost />
        </ZoneGroup>

        <ShardField low={lowTier} />
        <Ufo />
        <Comet />
        <SpaceDust low={lowTier} />
        <CameraRig reduced={reduced} />
      </Canvas>
      {/* Journey tide: a DOM veil tinted to the active zone, so translucent
          panels pick up the shift even where the canvas is covered */}
      <div
        ref={tideRef}
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(43,29,16,0.32)" }}
      />
      {/* Soft veil: keeps the layer gentle behind dense panels */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,oklch(0.156_0.006_75/0.45),oklch(0.156_0.006_75/0.18)_42%,oklch(0.156_0.006_75/0.5))]" />
    </div>
  );
}
