"use client";

// ── The Entrance Hall backdrop ───────────────────────────────────────────────
// A full-bleed, living Martian colony rendered in R3F. It IS the hero
// background — no frame, no panel, content floats above it:
//   · habitat domes with warm glowing hearts, a greenhouse, bio domes, solar
//     arrays, wind masts, a sweeping radar dish, a comms tower with a blinking
//     beacon, a landing pad with a lander that stays put, and a gold flag
//   · a ROCKET GARDEN on the left flank — three retired rockets on display
//     under museum spotlights and a sweeping yard light
//   · three vehicles: a six-wheel surveyor on the highway, a scout looping the
//     ring road, and a cargo hauler on the outer supply loop
//   · a patrol drone circling overhead with a strobe
//   · five small locals — green, teal and amber — waddling between modules,
//     commuting the spur road and wandering the rocket garden
//   · drifting dusk, a low sun, Phobos overhead, regolith haze
// The camera leans gently toward the visitor's cursor (pointer devices),
// pulls back on portrait screens, and freezes for reduced-motion users.

import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { evaCursor } from "@/lib/eva-store";

// Deterministic PRNG so every visitor sees the same Mars.
function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, v: number) => {
  const t = clamp01((v - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const shortestAngle = (a: number) => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

// World layout: colony right-of-center, rocket garden on the left flank,
// highway sweeping the foreground — the centered headline floats in the sky
// between the two flanks.
const COLONY = { x: 7.2, z: -8.5 };
const GARDEN = { x: -9.2, z: -7.4 };
const ROAD_Z = 2.5;
const ROAD_HALF = 1.7;
const X_BOUND = 15;

// ── Dusk sky: gradient dome with a warm flank toward the sun ────────────────
const skyVert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const skyFrag = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSunDir;
  void main() {
    float h = clamp(vDir.y, -1.0, 1.0);
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.30, h));
    col = mix(col, uTop, smoothstep(0.16, 0.72, h));
    col = mix(vec3(0.14, 0.065, 0.05), col, smoothstep(-0.30, 0.02, h));
    float sun = pow(max(dot(vDir, uSunDir), 0.0), 6.0);
    col += vec3(1.0, 0.60, 0.30) * sun * 0.5;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function SkyDome() {
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color("#150c0b") },
      uMid: { value: new THREE.Color("#7d3f28") },
      uHorizon: { value: new THREE.Color("#dd9a60") },
      uSunDir: { value: new THREE.Vector3(-20, -3.5, -88).normalize() },
    }),
    [],
  );
  return (
    <mesh>
      <sphereGeometry args={[150, 24, 16]} />
      <shaderMaterial
        vertexShader={skyVert}
        fragmentShader={skyFrag}
        uniforms={uniforms}
        side={THREE.BackSide}
        fog={false}
        depthWrite={false}
      />
    </mesh>
  );
}

function Stars({ count = 360 }: { count?: number }) {
  const geometry = useMemo(() => {
    const rng = makeRng(9137);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const az = rng() * Math.PI * 2;
      const el = 0.18 + rng() * 1.25; // upper sky only
      const r = 138;
      pos[i * 3] = Math.cos(el) * Math.cos(az) * r;
      pos[i * 3 + 1] = Math.sin(el) * r;
      pos[i * 3 + 2] = Math.cos(el) * Math.sin(az) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);
  return (
    <points geometry={geometry}>
      <pointsMaterial
        color="#ffe9c9"
        size={0.85}
        sizeAttenuation
        transparent
        opacity={0.8}
        fog={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Low sun on the horizon + Phobos skimming high right.
function SkyBodies() {
  return (
    <group>
      <mesh position={[-20, -3.5, -88]}>
        <circleGeometry args={[9, 32]} />
        <meshBasicMaterial color="#ffc38a" transparent opacity={0.38} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
      <mesh position={[-20, -3.5, -88]}>
        <circleGeometry args={[3.2, 24]} />
        <meshBasicMaterial color="#fff0d6" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
      <mesh position={[46, 58, -104]}>
        <circleGeometry args={[3.4, 20]} />
        <meshBasicMaterial color="#f7d9b8" transparent opacity={0.75} depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}

// Faded volcano silhouettes on the far horizon.
function FarRidges() {
  const rng = useMemo(() => makeRng(20310419), []);
  const peaks = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        x: -52 + i * 16 + rng() * 8,
        z: -29 - rng() * 5,
        w: 11 + rng() * 9,
        h: 3.6 + rng() * 2.8,
      })),
    [rng],
  );
  return (
    <group>
      {peaks.map((p, i) => (
        <mesh key={i} position={[p.x, p.h / 2 - 0.4, p.z]}>
          <coneGeometry args={[p.w / 2, p.h, 5]} />
          <meshStandardMaterial color="#54271b" roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// ── Terrain: dunes flattened where the highway, spur road and colony sit ────
function Terrain() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(150, 70, 120, 60);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const count = pos.count;
    const colors = new Float32Array(count * 3);
    const rng = makeRng(550121);
    const hi = new THREE.Color("#c4703f");
    const lo = new THREE.Color("#7c3a24");
    const dust = new THREE.Color("#d89263");

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      let h =
        0.75 * Math.sin(x * 0.11 + 1.7) * Math.cos(z * 0.16) +
        0.42 * Math.sin(x * 0.31 + z * 0.21) +
        0.16 * Math.sin(x * 0.9 - z * 0.7);
      h = Math.max(h, -0.1);
      // Highway corridor
      const roadMask = smoothstep(ROAD_HALF, ROAD_HALF + 2.4, Math.abs(z - ROAD_Z));
      // Colony apron (soft ellipse)
      const dx = (x - COLONY.x) / 8.6;
      const dz = (z - COLONY.z) / 6.2;
      const padMask = smoothstep(1.0, 1.55, Math.sqrt(dx * dx + dz * dz));
      // Rocket-garden apron
      const gx = (x - GARDEN.x) / 6.2;
      const gz = (z - GARDEN.z) / 4.6;
      const gardenMask = smoothstep(1.0, 1.5, Math.sqrt(gx * gx + gz * gz));
      // Spur causeway from highway up to the colony
      const spurMask = smoothstep(1.7, 3.4, Math.abs(x - COLONY.x));
      const mask = Math.min(roadMask, padMask, gardenMask, spurMask);
      const y = h * mask;
      pos.setY(i, y);
      const t = clamp01((y + 0.2) / 1.35);
      const c = lo.clone().lerp(hi, t);
      c.lerp(dust, (1 - mask) * 0.35); // packed-dust tint on the flats
      c.offsetHSL(0, 0, (rng() - 0.5) * 0.035);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial vertexColors roughness={1} metalness={0} />
    </mesh>
  );
}

// ── Ground decals: highway lane, center dashes, ring road, spur ─────────────
function GroundDecals() {
  const dashes = useMemo(() => Array.from({ length: 11 }, (_, i) => -14 + i * 2.8), []);
  return (
    <group>
      {/* highway surface */}
      <mesh position={[0, 0.01, ROAD_Z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[36, ROAD_HALF * 2]} />
        <meshBasicMaterial color="#63301f" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      {dashes.map((x, i) => (
        <mesh key={i} position={[x, 0.012, ROAD_Z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.1, 0.09]} />
          <meshBasicMaterial color="#e9c46a" transparent opacity={0.38} depthWrite={false} />
        </mesh>
      ))}
      {/* colony ring road */}
      <mesh position={[COLONY.x, 0.011, COLONY.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.35, 5.95, 48]} />
        <meshBasicMaterial color="#63301f" transparent opacity={0.38} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* outer supply loop for the hauler */}
      <mesh position={[COLONY.x, 0.01, COLONY.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.85, 7.45, 56]} />
        <meshBasicMaterial color="#63301f" transparent opacity={0.26} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* spur road to the airlock */}
      <mesh position={[COLONY.x, 0.01, -2.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.0, 9.5]} />
        <meshBasicMaterial color="#63301f" transparent opacity={0.32} depthWrite={false} />
      </mesh>
      {/* garden service pad */}
      <mesh position={[GARDEN.x, 0.01, GARDEN.z + 3.4]} rotation={[-Math.PI / 2, 0, 0.12]}>
        <planeGeometry args={[9.5, 2.2]} />
        <meshBasicMaterial color="#63301f" transparent opacity={0.24} depthWrite={false} />
      </mesh>
    </group>
  );
}

// Cheap contact shadow — a dark disc under anything that moves.
function Blob({ s = 1, opacity = 0.3 }: { s?: number; opacity?: number }) {
  return (
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[s, 16]} />
      <meshBasicMaterial color="#3a1a10" transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

// ── The colony ───────────────────────────────────────────────────────────────
function MainDome() {
  const r = 2.6;
  return (
    <group position={[0.5, 0, -0.6]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[r + 0.45, r + 0.6, 0.08, 28]} />
        <meshStandardMaterial color="#8a4a30" roughness={0.95} />
      </mesh>
      {/* glowing habitat heart, seen through the glass */}
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[r * 0.62, 18, 12]} />
        <meshStandardMaterial color="#5c2d1c" emissive="#ffab54" emissiveIntensity={0.9} roughness={0.7} />
      </mesh>
      {/* glass shell */}
      <mesh position={[0, 0.06, 0]}>
        <sphereGeometry args={[r, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#ffd9a4" transparent opacity={0.22} roughness={0.18} metalness={0.35} depthWrite={false} />
      </mesh>
      {/* base ring + meridian ribs */}
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r, 0.07, 8, 36]} />
        <meshStandardMaterial color="#d8cfbd" roughness={0.55} metalness={0.3} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
          <torusGeometry args={[r, 0.03, 6, 24, Math.PI]} />
          <meshStandardMaterial color="#cfc4ae" roughness={0.6} metalness={0.3} />
        </mesh>
      ))}
      {/* airlock facing the spur road */}
      <group position={[0, 0.36, r - 0.3]}>
        <mesh>
          <boxGeometry args={[0.8, 0.72, 0.9]} />
          <meshStandardMaterial color="#cfc4ae" roughness={0.6} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.0, 0.47]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.24, 16]} />
          <meshStandardMaterial color="#2a2018" emissive="#e9c46a" emissiveIntensity={0.3} />
        </mesh>
      </group>
    </group>
  );
}

function Greenhouse() {
  return (
    <group position={[-3.6, 0, 1.9]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[1.75, 1.9, 0.06, 22]} />
        <meshStandardMaterial color="#8a4a30" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[1.55, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#cfe8c2" transparent opacity={0.3} roughness={0.25} metalness={0.15} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.55, 0.05, 8, 30]} />
        <meshStandardMaterial color="#d8cfbd" roughness={0.55} metalness={0.3} />
      </mesh>
      {[-0.7, 0, 0.7].map((x, i) => (
        <mesh key={i} position={[x, 0.14, 0]}>
          <boxGeometry args={[0.5, 0.2, 1.9]} />
          <meshStandardMaterial color="#274022" emissive="#7fd18a" emissiveIntensity={0.55} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function HabitatModule({ position, yaw = 0 }: { position: [number, number, number]; yaw?: number }) {
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.72, 0]}>
        <capsuleGeometry args={[0.72, 2.6, 6, 16]} />
        <meshStandardMaterial color="#e2d8c4" roughness={0.5} metalness={0.2} />
      </mesh>
      {/* warm window strip */}
      <mesh position={[0, 0.76, 0.64]}>
        <boxGeometry args={[2.3, 0.16, 0.06]} />
        <meshStandardMaterial color="#3a2c1c" emissive="#ffd27a" emissiveIntensity={1.1} roughness={0.4} />
      </mesh>
      {/* feet */}
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} position={[x, 0.16, 0]}>
          <boxGeometry args={[0.3, 0.32, 1.0]} />
          <meshStandardMaterial color="#8a7a66" roughness={0.7} metalness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function Connector({ from, to }: { from: [number, number]; to: [number, number] }) {
  const { pos, len, yaw } = useMemo(() => {
    const dx = to[0] - from[0];
    const dz = to[1] - from[1];
    return {
      pos: [(from[0] + to[0]) / 2, 0.62, (from[1] + to[1]) / 2] as [number, number, number],
      len: Math.hypot(dx, dz),
      yaw: Math.atan2(dx, dz),
    };
  }, [from, to]);
  return (
    <mesh position={pos} rotation={[Math.PI / 2, 0, 0]} rotation-y={yaw}>
      <cylinderGeometry args={[0.3, 0.3, len, 10]} />
      <meshStandardMaterial color="#b9b0a0" roughness={0.5} metalness={0.45} />
    </mesh>
  );
}

function SolarArray() {
  return (
    <group position={[-6.3, 0, -1.1]} rotation={[0, 0.35, 0]}>
      {[-1.5, 0, 1.5].map((z, i) => (
        <group key={i} position={[0, 0, z]}>
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.52, 8]} />
            <meshStandardMaterial color="#8a7a66" roughness={0.6} metalness={0.5} />
          </mesh>
          {/* gold frame under the dark panel */}
          <mesh position={[0, 0.53, 0]} rotation={[0, 0, -0.62]}>
            <boxGeometry args={[2.56, 0.03, 1.21]} />
            <meshStandardMaterial color="#e9c46a" emissive="#e9c46a" emissiveIntensity={0.18} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.57, 0]} rotation={[0, 0, -0.62]}>
            <boxGeometry args={[2.5, 0.05, 1.15]} />
            <meshStandardMaterial color="#20262c" roughness={0.35} metalness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CommsTower() {
  const beacon = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (beacon.current) {
      beacon.current.emissiveIntensity =
        0.8 + Math.pow(Math.abs(Math.sin(clock.getElapsedTime() * 2.4)), 6) * 3.4;
    }
  });
  return (
    <group position={[3.9, 0, 2.3]}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.05, 0.09, 3.0, 8]} />
        <meshStandardMaterial color="#b9b0a0" roughness={0.5} metalness={0.5} />
      </mesh>
      <group position={[0, 2.45, 0]} rotation={[0.5, -0.6, 0]}>
        <mesh>
          <sphereGeometry args={[0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
          <meshStandardMaterial color="#e2d8c4" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <mesh position={[0, 3.12, 0]}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshStandardMaterial ref={beacon} color="#e9c46a" emissive="#ffb84d" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

function LandingPad() {
  return (
    <group position={[2.9, 0, -2.6]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[1.7, 1.8, 0.05, 28]} />
        <meshStandardMaterial color="#4a2c1d" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.45, 0.035, 6, 40]} />
        <meshStandardMaterial color="#e9c46a" emissive="#e9c46a" emissiveIntensity={0.55} />
      </mesh>
      {/* the lander — gold foil, legs splayed, going nowhere */}
      <group position={[0.1, 0.66, -0.1]}>
        <mesh>
          <boxGeometry args={[0.72, 0.62, 0.72]} />
          <meshStandardMaterial color="#e9c46a" metalness={0.75} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.2, 0.26, 0.24, 12]} />
          <meshStandardMaterial color="#cfc4ae" roughness={0.5} metalness={0.4} />
        </mesh>
        {[
          [0.34, 0.34],
          [0.34, -0.34],
          [-0.34, 0.34],
          [-0.34, -0.34],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx * 1.6, -0.42, lz * 1.6]} rotation={[Math.abs(lz) * 0.4, 0, -Math.abs(lx) * 0.4]}>
            <cylinderGeometry args={[0.03, 0.03, 0.66, 6]} />
            <meshStandardMaterial color="#8a7a66" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Flag() {
  const flag = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (flag.current) flag.current.rotation.y = Math.sin(clock.getElapsedTime() * 2.8) * 0.18;
  });
  return (
    <group position={[-1.9, 0, -3.1]}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.02, 0.025, 1.1, 6]} />
        <meshStandardMaterial color="#b9b0a0" metalness={0.6} roughness={0.4} />
      </mesh>
      <group ref={flag} position={[0.02, 0.84, 0]}>
        <mesh position={[0.26, 0, 0]}>
          <planeGeometry args={[0.5, 0.3]} />
          <meshStandardMaterial color="#e9c46a" emissive="#8a5a20" emissiveIntensity={0.25} side={THREE.DoubleSide} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function SupplyCrates() {
  const crates = useMemo(
    () => [
      { p: [-4.9, 0.2, -3.2], s: 0.4, c: "#b08968" },
      { p: [-4.4, 0.18, -3.5], s: 0.36, c: "#e9c46a" },
      { p: [-4.65, 0.56, -3.35], s: 0.3, c: "#8a7a66" },
      { p: [6.1, 0.2, 0.9], s: 0.38, c: "#b08968" },
    ] as const,
    [],
  );
  return (
    <group>
      {crates.map((c, i) => (
        <mesh key={i} position={[c.p[0], c.s / 2 + 0.01, c.p[2]]} rotation={[0, i * 0.7, 0]}>
          <boxGeometry args={[c.s, c.s, c.s]} />
          <meshStandardMaterial color={c.c} roughness={0.7} metalness={i === 1 ? 0.5 : 0.15} />
        </mesh>
      ))}
    </group>
  );
}

function PathLights() {
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    mats.current.forEach((m, i) => {
      if (m) m.emissiveIntensity = 1.1 + Math.sin(t * 1.6 + i * 0.9) * 0.5;
    });
  });
  return (
    <group>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[COLONY.x + Math.cos(a) * 4.95, 0.22, COLONY.z + Math.sin(a) * 4.95]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial
              ref={(el) => {
                mats.current[i] = el;
              }}
              color="#ffcf7d"
              emissive="#ffc861"
              emissiveIntensity={1.2}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function Colony() {
  return (
    <group position={[COLONY.x, 0, COLONY.z]}>
      <MainDome />
      <Greenhouse />
      <BioDomes />
      <HabitatModule position={[-4.0, 0, -2.3]} />
      <HabitatModule position={[4.9, 0, -1.6]} yaw={Math.PI / 2} />
      <HabitatModule position={[0.9, 0, 3.1]} yaw={-0.35} />
      <Connector from={[-1.6, -1.1]} to={[-2.9, -1.6]} />
      <Connector from={[1.8, -1.1]} to={[3.4, -1.55]} />
      <Connector from={[0.4, 0.9]} to={[0.8, 2.4]} />
      <SolarArray />
      <CommsTower />
      <RadarDish />
      <WindMasts />
      <LandingPad />
      <Flag />
      <SupplyCrates />
      <PathLights />
    </group>
  );
}

// ── The Rocket Garden: retired fleet on display, museum-style ────────────────
function GardenRocket({ h, c, tilt }: { h: number; c: string; tilt: number }) {
  const tip = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (tip.current)
      tip.current.emissiveIntensity = 0.7 + Math.pow(Math.abs(Math.sin(clock.getElapsedTime() * 1.8 + h)), 8) * 2.6;
  });
  return (
    <group rotation={[0, 0, tilt]}>
      <mesh position={[0, h / 2 + 0.05, 0]}>
        <cylinderGeometry args={[0.16, 0.22, h, 12]} />
        <meshStandardMaterial color={c} roughness={0.5} metalness={0.45} />
      </mesh>
      {/* nose cone */}
      <mesh position={[0, h + 0.05 + 0.24, 0]}>
        <coneGeometry args={[0.16, 0.5, 12]} />
        <meshStandardMaterial color="#8a4a30" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* engine skirt */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.24, 0.3, 0.18, 12]} />
        <meshStandardMaterial color="#6e5a48" roughness={0.6} metalness={0.5} />
      </mesh>
      {/* fins */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.3, 0]} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
          <boxGeometry args={[0.03, 0.4, 0.34]} />
          <meshStandardMaterial color="#e9c46a" roughness={0.45} metalness={0.55} />
        </mesh>
      ))}
      {/* beacon tip */}
      <mesh position={[0, h + 0.62, 0]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial ref={tip} color="#ff6b4a" emissive="#ff5a3c" emissiveIntensity={1.2} />
      </mesh>
      {/* display pad */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.44, 0.5, 0.06, 16]} />
        <meshStandardMaterial color="#4a2c1d" roughness={0.95} />
      </mesh>
    </group>
  );
}

function RocketGarden() {
  const sweep = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (sweep.current) sweep.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.55;
  });
  return (
    <group position={[GARDEN.x, 0, GARDEN.z]}>
      <GardenRocket h={2.2} c="#ece4d4" tilt={0} />
      <GardenRocket h={1.7} c="#e9c46a" tilt={0.03} />
      <GardenRocket h={1.35} c="#cfc4ae" tilt={-0.025} />
      {/* museum spotlights raking the fleet */}
      <mesh position={[0, 0.9, 1.6]} rotation={[0.5, 0, 0]}>
        <coneGeometry args={[1.5, 2.6, 16, 1, true]} />
        <meshBasicMaterial color="#ffc98a" transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* slowly sweeping yard light */}
      <group ref={sweep} position={[1.9, 0, 1.2]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.03, 0.05, 1.1, 6]} />
          <meshStandardMaterial color="#6e5a48" roughness={0.6} metalness={0.5} />
        </mesh>
        <mesh position={[0, 1.12, 0.08]} rotation={[0.7, 0, 0]}>
          <coneGeometry args={[0.09, 0.22, 8]} />
          <meshStandardMaterial color="#ffe1ad" emissive="#ffcf7d" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0.78, 0.5]} rotation={[Math.PI / 2.35, 0, 0]}>
          <coneGeometry args={[0.7, 1.7, 14, 1, true]} />
          <meshBasicMaterial color="#ffcf8a" transparent opacity={0.045} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      {/* rope-line stanchions around the exhibit */}
      {[[-1.4, 1.9], [0.2, 2.1], [1.6, 1.7], [-1.8, -1.6], [1.9, -1.4]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 0.32, 5]} />
            <meshStandardMaterial color="#b9b0a0" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshStandardMaterial color="#e9c46a" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ── Bio domes: two connected growth domes behind the main habitat ────────────
function BioDomes() {
  return (
    <group position={[-1.1, 0, -3.6]}>
      {[0, 1].map((i) => (
        <group key={i} position={[i * 1.5, 0, i * 0.35]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.85, 0.95, 0.05, 18]} />
            <meshStandardMaterial color="#8a4a30" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <sphereGeometry args={[0.78, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#cfe8c2" transparent opacity={0.26} roughness={0.25} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.78, 0.035, 6, 24]} />
            <meshStandardMaterial color="#d8cfbd" roughness={0.55} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.4, 12, 8]} />
            <meshStandardMaterial color="#2c4a26" emissive="#7fd18a" emissiveIntensity={0.7} roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.75, 0.32, 0.18]} rotation={[Math.PI / 2, 0, -0.2]}>
        <cylinderGeometry args={[0.22, 0.22, 1.2, 10]} />
        <meshStandardMaterial color="#b9b0a0" roughness={0.5} metalness={0.45} />
      </mesh>
    </group>
  );
}

// ── Wind masts: spinners with blinking aviation lights ───────────────────────
function WindMast({ position }: { position: [number, number, number] }) {
  const rotor = useRef<THREE.Group>(null);
  useFrame((_, raw) => {
    if (rotor.current) rotor.current.rotation.x += Math.min(raw, 0.05) * 4.2;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.03, 0.06, 1.4, 8]} />
        <meshStandardMaterial color="#e2d8c4" roughness={0.45} metalness={0.35} />
      </mesh>
      <group ref={rotor} position={[0, 1.46, 0.1]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]} position={[0, 0, 0]}>
            <boxGeometry args={[0.04, 0.5, 0.015]} />
            <meshStandardMaterial color="#ece4d4" roughness={0.4} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 1.52, -0.04]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#c9402a" emissive="#ff5a3c" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

function WindMasts() {
  return (
    <group>
      <WindMast position={[-3.4, 0, 2.9]} />
      <WindMast position={[-4.3, 0, 2.2]} />
    </group>
  );
}

// ── Deep-space radar dish, slowly sweeping the sky ───────────────────────────
function RadarDish() {
  const yaw = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (yaw.current) yaw.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.3) * 0.85;
  });
  return (
    <group position={[3.1, 0, -3.4]}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 0.4, 10]} />
        <meshStandardMaterial color="#8a7a66" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.8, 8]} />
        <meshStandardMaterial color="#b9b0a0" roughness={0.5} metalness={0.5} />
      </mesh>
      <group ref={yaw} position={[0, 1.0, 0]}>
        <group rotation={[0.85, 0, 0]}>
          <mesh>
            <sphereGeometry args={[0.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
            <meshStandardMaterial color="#e2d8c4" roughness={0.5} metalness={0.3} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.56, 6]} />
            <meshStandardMaterial color="#8a7a66" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// ── Hauler: a cargo truck on the outer supply loop ───────────────────────────
const LOOP_R = 7.15;

function Hauler() {
  const g = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const a = useRef(Math.PI * 1.4);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    a.current += dt * 0.12;
    const ang = a.current;
    if (!g.current) return;
    g.current.position.set(
      COLONY.x + Math.cos(ang) * LOOP_R,
      Math.abs(Math.sin(ang * 2.4)) * 0.025,
      COLONY.z + Math.sin(ang) * LOOP_R,
    );
    g.current.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
    const spin = ((0.12 * LOOP_R) / 0.24) * dt;
    for (const w of wheels.current) if (w) w.rotation.z -= spin;
  });

  return (
    <group ref={g} position={[COLONY.x + LOOP_R, 0, COLONY.z]}>
      <Blob s={1.15} opacity={0.3} />
      <group position={[0, 0.42, 0]}>
        {/* cargo bed with a load of crates */}
        <mesh position={[-0.28, 0.16, 0]}>
          <boxGeometry args={[1.15, 0.42, 0.9]} />
          <meshStandardMaterial color="#8a4a30" roughness={0.7} />
        </mesh>
        {[-0.55, -0.2, 0.15].map((x, i) => (
          <mesh key={i} position={[x, 0.45, i % 2 === 0 ? 0.12 : -0.1]} rotation={[0, i * 0.5, 0]}>
            <boxGeometry args={[0.24, 0.2, 0.24]} />
            <meshStandardMaterial color={i === 1 ? "#e9c46a" : "#b08968"} roughness={0.6} />
          </mesh>
        ))}
        {/* cab with a warm windshield */}
        <mesh position={[0.62, 0.2, 0]}>
          <boxGeometry args={[0.42, 0.34, 0.8]} />
          <meshStandardMaterial color="#d8cfbd" roughness={0.45} metalness={0.3} />
        </mesh>
        <mesh position={[0.84, 0.24, 0]}>
          <boxGeometry args={[0.02, 0.16, 0.62]} />
          <meshStandardMaterial color="#3a2c1c" emissive="#ffd27a" emissiveIntensity={1.2} />
        </mesh>
        {/* gold light bar — colony livery */}
        <mesh position={[-0.28, 0.4, 0]}>
          <boxGeometry args={[1.16, 0.03, 0.06]} />
          <meshStandardMaterial color="#e9c46a" emissive="#e9c46a" emissiveIntensity={0.7} />
        </mesh>
      </group>
      {[
        [0.55, 0.42],
        [0.55, -0.42],
        [-0.35, 0.42],
        [-0.35, -0.42],
        [-0.75, 0.42],
        [-0.75, -0.42],
      ].map(([wx, wz], i) => (
        <group
          key={i}
          ref={(el) => {
            wheels.current[i] = el;
          }}
          position={[wx, 0.22, wz]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.15, 12]} />
            <meshStandardMaterial color="#241f1b" roughness={0.9} />
          </mesh>
          <mesh position={[wz > 0 ? 0.08 : -0.08, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.16, 8]} />
            <meshStandardMaterial color="#6e5a48" roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ── Patrol drone: circles the colony overhead with a blinking strobe ─────────
function Drone() {
  const g = useRef<THREE.Group>(null);
  const rotors = useRef<(THREE.Mesh | null)[]>([]);
  const strobe = useRef<THREE.MeshStandardMaterial>(null);
  const R = 6.6;

  useFrame(({ clock }, raw) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(raw, 0.05);
    const ang = -t * 0.24;
    if (g.current) {
      g.current.position.set(
        COLONY.x + Math.cos(ang) * R,
        3.1 + Math.sin(t * 1.7) * 0.12,
        COLONY.z + Math.sin(ang) * R,
      );
      g.current.rotation.y = ang + Math.PI / 2;
      g.current.rotation.z = Math.sin(t * 1.3) * 0.05;
    }
    rotors.current.forEach((r, i) => {
      if (r) r.rotation.y += dt * (i % 2 === 0 ? 26 : -26);
    });
    if (strobe.current) strobe.current.emissiveIntensity = Math.pow(Math.abs(Math.sin(t * 3.2)), 10) * 5 + 0.2;
  });

  return (
    <group ref={g} position={[COLONY.x + R, 3.1, COLONY.z]} scale={0.8}>
      <mesh>
        <boxGeometry args={[0.34, 0.08, 0.34]} />
        <meshStandardMaterial color="#333a42" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.18, 0.06, 0.18]} />
        <meshStandardMaterial color="#e9c46a" emissive="#e9c46a" emissiveIntensity={0.4} metalness={0.5} roughness={0.4} />
      </mesh>
      {[
        [0.22, 0.22],
        [0.22, -0.22],
        [-0.22, 0.22],
        [-0.22, -0.22],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.06, z]}>
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.1, 6]} />
            <meshStandardMaterial color="#8a7a66" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh
            ref={(el) => {
              rotors.current[i] = el;
            }}
            position={[0, 0.045, 0]}
          >
            <boxGeometry args={[0.3, 0.008, 0.03]} />
            <meshStandardMaterial color="#d8cfbd" transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
      {/* under-glow + strobe */}
      <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.2, 20]} />
        <meshBasicMaterial color="#ffcf7d" transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial ref={strobe} color="#ff6b4a" emissive="#ff5a3c" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

// ── Spur-road lights: guiding the way up to the airlock ──────────────────────
function SpurLights() {
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    mats.current.forEach((m, i) => {
      if (m) m.emissiveIntensity = 1.2 + Math.sin(t * 1.9 - i * 1.1) * 0.55;
    });
  });
  return (
    <group>
      {[-5.6, -3.6, -1.6, 0.4].map((z, i) => (
        <mesh key={i} position={[COLONY.x + (i % 2 === 0 ? 1.55 : -1.55), 0.2, z]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial
            ref={(el) => {
              mats.current[i] = el;
            }}
            color="#ffcf7d"
            emissive="#ffc861"
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}
    </group>
  );
}

// ── Rover One: the six-wheel surveyor on the highway ─────────────────────────
const WHEEL_X = [0.92, 0, -0.92];
const WHEEL_Z = 0.82;

function RoverOne() {
  const rover = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const st = useRef({ dir: 1, phase: "drive" as "drive" | "turn", rotY: 0, t: 0 });

  const puffSeeds = useMemo(() => {
    const rng = makeRng(4242);
    return Array.from({ length: 9 }, () => rng());
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const s = st.current;
    s.t += dt;

    if (s.phase === "drive") {
      if (rover.current) {
        rover.current.position.x += 1.15 * dt * s.dir;
        if (rover.current.position.x > X_BOUND && s.dir === 1) s.phase = "turn";
        if (rover.current.position.x < -X_BOUND && s.dir === -1) s.phase = "turn";
      }
      const spin = (1.15 / 0.3) * dt * s.dir;
      for (const w of wheels.current) if (w) w.rotation.z -= spin;
      if (body.current) {
        body.current.position.y = 0.04 * Math.sin(s.t * 9.5);
        body.current.rotation.z = 0.012 * Math.sin(s.t * 7.1);
      }
    } else {
      // pirouette at the road's end, then back the other way
      s.rotY += (Math.PI / 1.05) * dt;
      if (rover.current) rover.current.rotation.y = s.rotY;
      if (s.rotY >= Math.PI) {
        s.rotY = 0;
        s.phase = "drive";
        s.dir = -s.dir;
        if (rover.current) rover.current.rotation.y = s.dir === 1 ? 0 : Math.PI;
      }
    }

    // dust puffs behind the rear wheels
    const driving = s.phase === "drive";
    for (let i = 0; i < puffs.current.length; i++) {
      const p = puffs.current[i];
      if (!p) continue;
      const mat = p.material as THREE.MeshBasicMaterial;
      let life = (p.userData.life as number) ?? puffSeeds[i];
      life -= dt * 0.75;
      if (life <= 0) {
        if (!driving || !rover.current) {
          p.visible = false;
          p.userData.life = 0;
          continue;
        }
        life = 0.85 + puffSeeds[i] * 0.3;
        const rx = rover.current.position.x - s.dir * 1.25;
        p.position.set(rx + (puffSeeds[i] - 0.5) * 0.5, 0.12, (i % 2 === 0 ? 1 : -1) * (WHEEL_Z - 0.1) + (puffSeeds[i] - 0.5) * 0.25);
        p.userData.life = life;
      }
      p.visible = true;
      const age = 1 - life;
      p.position.y += dt * (0.55 - age * 0.3);
      p.position.x -= dt * 0.25 * s.dir;
      p.scale.setScalar(0.16 + age * 0.55);
      mat.opacity = Math.max(0, life) * 0.42;
      p.userData.life = life;
    }
  });

  return (
    <group position={[0, 0, ROAD_Z]}>
      <group ref={rover}>
        <Blob s={1.7} opacity={0.32} />
        <group ref={body} position={[0, 0.62, 0]}>
          <mesh>
            <boxGeometry args={[2.15, 0.55, 1.45]} />
            <meshStandardMaterial color="#ece4d4" roughness={0.6} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.33, -0.18]}>
            <boxGeometry args={[1.7, 0.1, 1.0]} />
            <meshStandardMaterial color="#2e3a44" roughness={0.35} metalness={0.5} />
          </mesh>
          {/* gold RTG — ties the rover to the museum palette */}
          <mesh position={[-0.95, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.5, 12]} />
            <meshStandardMaterial color="#e9c46a" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0.55, 0.85, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 1.0, 10]} />
            <meshStandardMaterial color="#d8cfbd" roughness={0.5} metalness={0.3} />
          </mesh>
          <group position={[0.55, 1.42, 0]}>
            <mesh>
              <boxGeometry args={[0.34, 0.22, 0.5]} />
              <meshStandardMaterial color="#ece4d4" roughness={0.5} metalness={0.2} />
            </mesh>
            {[-0.13, 0.13].map((z) => (
              <mesh key={z} position={[0.18, 0.02, z]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, 0.1, 10]} />
                <meshStandardMaterial color="#1c1a17" roughness={0.3} />
              </mesh>
            ))}
          </group>
          {WHEEL_X.map((wx, i) => (
            <group key={`arm-${i}`}>
              {([1, -1] as const).map((side) => (
                <mesh key={side} position={[wx * 0.55, -0.28, side * (WHEEL_Z - 0.15)]} rotation={[0, 0, -0.5]}>
                  <boxGeometry args={[0.7, 0.05, 0.05]} />
                  <meshStandardMaterial color="#9a9184" roughness={0.6} metalness={0.4} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
        {WHEEL_X.map((wx, i) =>
          [WHEEL_Z, -WHEEL_Z].map((wz, j) => (
            <group
              key={`wheel-${i}-${j}`}
              ref={(el) => {
                wheels.current[i * 2 + j] = el;
              }}
              position={[wx, 0.3, wz]}
            >
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.3, 0.3, 0.17, 14]} />
                <meshStandardMaterial color="#2a2521" roughness={0.85} />
              </mesh>
              <mesh>
                <torusGeometry args={[0.3, 0.035, 6, 14]} />
                <meshStandardMaterial color="#4a423a" roughness={0.8} />
              </mesh>
            </group>
          )),
        )}
      </group>
      {/* tire tracks pressed into the regolith */}
      {[WHEEL_Z, -WHEEL_Z].map((wz) => (
        <mesh key={`track-${wz}`} position={[0, 0.015, wz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[X_BOUND * 2 + 1.6, 0.16]} />
          <meshBasicMaterial color="#5e2d1e" transparent opacity={0.55} depthWrite={false} />
        </mesh>
      ))}
      {puffSeeds.map((_, i) => (
        <mesh
          key={`puff-${i}`}
          ref={(el) => {
            puffs.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.5, 8, 8]} />
          <meshBasicMaterial color="#d9a87c" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// ── Rover Two: the scout looping the colony's ring road ──────────────────────
const ORBIT_R = 5.62;

function ScoutRover() {
  const g = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const a = useRef(Math.PI * 0.72);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    a.current += dt * 0.17;
    const ang = a.current;
    if (!g.current) return;
    g.current.position.set(
      COLONY.x + Math.cos(ang) * ORBIT_R,
      Math.abs(Math.sin(ang * 3)) * 0.02,
      COLONY.z + Math.sin(ang) * ORBIT_R,
    );
    g.current.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
    const spin = ((0.17 * ORBIT_R) / 0.2) * dt;
    for (const w of wheels.current) if (w) w.rotation.z -= spin;
  });

  return (
    <group ref={g} position={[COLONY.x, 0, COLONY.z - ORBIT_R]}>
      <Blob s={0.95} opacity={0.28} />
      <group position={[0, 0.34, 0]}>
        <mesh>
          <boxGeometry args={[1.15, 0.3, 0.85]} />
          <meshStandardMaterial color="#333a42" roughness={0.4} metalness={0.55} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.12, 0.2, 0]}>
          <capsuleGeometry args={[0.26, 0.3, 4, 12]} />
          <meshStandardMaterial color="#454e58" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.02, 0.44]}>
          <boxGeometry args={[1.05, 0.06, 0.02]} />
          <meshStandardMaterial color="#e9c46a" emissive="#e9c46a" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.42, 0.4, 0]}>
          <cylinderGeometry args={[0.03, 0.035, 0.42, 8]} />
          <meshStandardMaterial color="#8a7a66" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0.42, 0.64, 0]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#2a1c12" emissive="#ff8a5c" emissiveIntensity={1.6} />
        </mesh>
      </group>
      {[
        [0.45, 0.42],
        [0.45, -0.42],
        [-0.45, 0.42],
        [-0.45, -0.42],
      ].map(([wx, wz], i) => (
        <group
          key={i}
          ref={(el) => {
            wheels.current[i] = el;
          }}
          position={[wx, 0.2, wz]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.14, 12]} />
            <meshStandardMaterial color="#241f1b" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ── The locals: small green archivists of the surface world ──────────────────
type WP = [number, number];

function Alien({
  waypoints,
  seed = 0,
  scale = 1.4,
  color = "#79b878",
  belly = "#b9dba0",
}: {
  waypoints: WP[];
  seed?: number;
  scale?: number;
  color?: string;
  belly?: string;
}) {
  const g = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const eyes = useRef<(THREE.Mesh | null)[]>([]);
  const st = useRef({ wp: 0, waiting: seed * 0.8, yaw: 0, nextBlink: 2 + seed, blinkUntil: -1 });

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = clock.getElapsedTime();
    const s = st.current;
    if (!g.current) return;

    if (s.waiting > 0) {
      s.waiting -= dt;
      g.current.rotation.y = s.yaw + Math.sin(t * 1.4 + seed * 3) * 0.35;
    } else {
      const [tx, tz] = waypoints[s.wp];
      const dx = tx - g.current.position.x;
      const dz = tz - g.current.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.14) {
        s.waiting = 1.2 + ((seed * 37 + s.wp * 13) % 20) / 10;
        s.wp = (s.wp + 1) % waypoints.length;
      } else {
        g.current.position.x += (dx / dist) * 0.5 * dt;
        g.current.position.z += (dz / dist) * 0.5 * dt;
        const targetYaw = Math.atan2(dx, dz);
        s.yaw += shortestAngle(targetYaw - s.yaw) * Math.min(1, dt * 6);
        g.current.rotation.y = s.yaw;
      }
      if (body.current) {
        body.current.position.y = Math.abs(Math.sin(t * 7 + seed * 9)) * 0.06;
        body.current.rotation.z = Math.sin(t * 7 + seed * 9) * 0.08;
      }
    }

    if (t > s.nextBlink) {
      s.blinkUntil = t + 0.12;
      s.nextBlink = t + 2.4 + ((seed * 53) % 26) / 10;
    }
    const sy = t < s.blinkUntil ? 0.12 : 1;
    for (const e of eyes.current) if (e) e.scale.y += (sy - e.scale.y) * Math.min(1, dt * 16);
  });

  return (
    <group ref={g} scale={scale} position={[waypoints[0][0], 0, waypoints[0][1]]}>
      <Blob s={0.3} opacity={0.3} />
      <group ref={body}>
        <mesh position={[0, 0.24, 0]} scale={[1, 0.85, 1.05]}>
          <sphereGeometry args={[0.22, 16, 14]} />
          <meshStandardMaterial color={color} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.18, 0.1]} scale={[0.8, 0.6, 0.6]}>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshStandardMaterial color={belly} roughness={0.7} />
        </mesh>
        {[-0.075, 0.075].map((x, i) => (
          <mesh
            key={i}
            ref={(el) => {
              eyes.current[i] = el;
            }}
            position={[x, 0.32, 0.16]}
          >
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#ffdf80" emissive="#ffdf80" emissiveIntensity={2.4} toneMapped={false} />
            <mesh position={[0, 0, 0.035]}>
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshStandardMaterial color="#221a10" roughness={0.4} />
            </mesh>
          </mesh>
        ))}
        {[-0.06, 0.06].map((x, i) => (
          <group key={i} position={[x, 0.44, 0]} rotation={[0, 0, x * 3.4]}>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.008, 0.01, 0.16, 6]} />
              <meshStandardMaterial color="#4f7d4e" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.17, 0]}>
              <sphereGeometry args={[0.024, 8, 8]} />
              <meshStandardMaterial color="#e9c46a" emissive="#e9c46a" emissiveIntensity={1.8} />
            </mesh>
          </group>
        ))}
        {[-0.09, 0.09].map((x, i) => (
          <mesh key={i} position={[x, 0.045, 0.02]} scale={[1, 0.5, 1.3]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#5c8f5b" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ── Regolith haze drifting up through the dusk ───────────────────────────────
function DustMotes({ count = 120 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  // Read-only per-mote metadata; the position buffer is mutated in useFrame
  // through the points ref (standard three.js buffer pattern).
  const { positions, speed, phase } = useMemo(() => {
    const rng = makeRng(88211);
    const pos = new Float32Array(count * 3);
    const sp = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -22 + rng() * 48;
      pos[i * 3 + 1] = 0.2 + rng() * 5.5;
      pos[i * 3 + 2] = -16 + rng() * 22;
      sp[i] = 0.1 + rng() * 0.28;
      ph[i] = rng() * Math.PI * 2;
    }
    return { positions: pos, speed: sp, phase: ph };
  }, [count]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    const pts = pointsRef.current;
    if (!pts) return;
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speed[i] * dt;
      if (arr[i * 3 + 1] > 6.2) arr[i * 3 + 1] = 0.15;
      arr[i * 3] += Math.sin(phase[i] + arr[i * 3 + 1] * 0.6) * dt * 0.08;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#e8b584"
        size={0.075}
        sizeAttenuation
        transparent
        opacity={0.4}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ── Camera: frames the valley — colony right, rocket garden left ────────────
const BASE: [number, number, number] = [0, 4.6, 15.4];
const LOOK: [number, number, number] = [0.9, 1.7, -4.4];

function CameraRig({ reduced }: { reduced: boolean }) {
  const look = useRef(new THREE.Vector3(...LOOK));
  useFrame(({ camera, size, clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const portrait = size.width / size.height < 0.95;
    const baseY = portrait ? 5.3 : BASE[1];
    const baseZ = portrait ? 19.6 : BASE[2];
    const lookX = portrait ? 1.6 : LOOK[0];
    const t = clock.getElapsedTime();
    let px = BASE[0];
    let py = baseY;
    let pz = baseZ;
    if (!reduced) {
      px += evaCursor.nx * 0.85 + Math.sin(t * 0.07) * 0.4;
      py += -evaCursor.ny * 0.4 + Math.sin(t * 0.11) * 0.12;
    }
    const k = 1 - Math.exp(-dt * 2.0);
    camera.position.x += (px - camera.position.x) * k;
    camera.position.y += (py - camera.position.y) * k;
    camera.position.z += (pz - camera.position.z) * k;
    look.current.x += (lookX - look.current.x) * k;
    camera.lookAt(look.current);
  });
  return null;
}

// ── The full-bleed backdrop ──────────────────────────────────────────────────
export default function MarsColonyScene() {
  // Client-only component (dynamic, ssr:false) — media queries are safe to
  // read during the very first render, and neither tier ever changes after.
  const [reduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [lowTier] = useState(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4),
  );

  return (
    <Canvas
      dpr={lowTier ? [1, 1.35] : [1, 1.75]}
      camera={{ position: BASE, fov: 40, near: 0.1, far: 320 }}
      frameloop={reduced ? "demand" : "always"}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="absolute inset-0"
    >
      <fog attach="fog" args={["#c07a4e", 26, 96]} />
      <hemisphereLight args={["#ffd9ad", "#5e2c1a", 0.9]} />
      <directionalLight position={[-16, 10, -12]} intensity={1.7} color="#ffb37a" />
      <pointLight position={[COLONY.x, 1.6, COLONY.z]} intensity={34} distance={15} decay={2} color="#ffb45e" />
      <pointLight position={[GARDEN.x, 1.2, GARDEN.z + 1]} intensity={16} distance={10} decay={2} color="#ffc98a" />
      <SkyDome />
      <Stars count={lowTier ? 180 : 360} />
      <SkyBodies />
      <FarRidges />
      <Terrain />
      <GroundDecals />
      <Colony />
      <RocketGarden />
      <SpurLights />
      <RoverOne />
      <ScoutRover />
      <Hauler />
      <Drone />
      <Alien waypoints={[[2.6, -3.6], [6.2, -2.0], [9.8, -3.0], [12.2, -4.4]]} seed={1} scale={1.5} />
      <Alien waypoints={[[11.0, -5.6], [12.8, -8.6], [10.4, -11.0], [7.6, -12.2]]} seed={2} scale={1.5} />
      <Alien waypoints={[[3.6, 1.0], [7.0, 1.8], [5.2, 4.4], [1.4, 4.4]]} seed={3} scale={1.3} />
      <Alien
        waypoints={[[COLONY.x + 0.6, 1.4], [COLONY.x + 0.9, -2.4], [COLONY.x + 0.2, -5.6], [COLONY.x - 0.9, -1.8]]}
        seed={4}
        scale={1.35}
        color="#6fb8a8"
        belly="#b9ded2"
      />
      <Alien
        waypoints={[[-6.2, -4.4], [-8.6, -5.9], [-11.2, -4.6], [-8.9, -3.0]]}
        seed={5}
        scale={1.4}
        color="#d8a05a"
        belly="#eed3a8"
      />
      <DustMotes count={lowTier ? 60 : 120} />
      <CameraRig reduced={reduced} />
    </Canvas>
  );
}
