"use client";

// EVA-1 — the Extravehicular Archivist, now a proper teacher.
// · A real HEAD: helmet with earcaps and a gold-rimmed visor, a face inside
//   (big ember eyes + an animated mouth), sitting clearly above the shoulders.
// · Glowing eyes track the visitor's cursor and blink; the head turns too.
// · A `talking` flag drives a lecturing animation (head bob + moving mouth).
// · Five gear stages evolve the suit as the visitor explores the archive:
//   1 mission patch · 2 telemetry beacon · 3 MMU jetpack
//   4 holo-tablet · 5 curator's laurel + aura.

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { evaCursor } from "@/lib/eva-store";

const SUIT = "#ece5d8";
const SUIT_DARK = "#cfc4ae";
const GOLD = "#e9c46a";
const RUST = "#b08968";
const PANEL = "#8a7a66";
const ORANGE = "#e76f51";
const EYE = "#ffdf80";
const FACE = "#f6ead2";
const INK = "#4a3b2c";

export type Gesture = "idle" | "wave" | "spin" | "burst" | "explain" | "nod";

const WAVE_DUR = 2.0;
const SPIN_DUR = 1.05;
const BURST_DUR = 1.3;
const EXPLAIN_DUR = 2.6;
const NOD_DUR = 1.0;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

type ArmProps = {
  side: -1 | 1;
  armRef: React.RefObject<THREE.Group | null>;
  holding?: boolean;
};

function Arm({ side, armRef, holding = false }: ArmProps) {
  return (
    <group ref={armRef} position={[side * 0.46, 0.32, 0]}>
      {/* Shoulder joint */}
      <mesh position={[side * 0.04, 0, 0]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color={SUIT_DARK} roughness={0.7} />
      </mesh>
      {/* Upper arm */}
      <mesh position={[side * 0.16, -0.16, 0]} rotation={[0, 0, side * 0.5]}>
        <capsuleGeometry args={[0.095, 0.3, 4, 12]} />
        <meshStandardMaterial color={SUIT} roughness={0.65} />
      </mesh>
      {/* Glove */}
      <mesh position={[side * 0.32, -0.38, 0]}>
        <sphereGeometry args={[0.115, 16, 16]} />
        <meshStandardMaterial color={GOLD} roughness={0.5} metalness={0.25} />
      </mesh>
      {/* Gear stage 4 — holo-tablet in the left glove */}
      {holding && (
        <group position={[side * 0.34, -0.46, 0.14]} rotation={[0.5, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.24, 0.17, 0.045]} />
            <meshStandardMaterial color={PANEL} roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <boxGeometry args={[0.2, 0.13, 0.012]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function ThrusterPuffs({
  puffsRef,
  boostRef,
}: {
  puffsRef: React.RefObject<THREE.Group | null>;
  boostRef: React.MutableRefObject<number>;
}) {
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!puffsRef.current) return;
    const boost = boostRef.current;
    puffsRef.current.children.forEach((p, i) => {
      const cycle = (t * (0.55 + boost * 1.4) + i / 3) % 1;
      p.position.y = -0.92 - cycle * (0.75 + boost * 0.6);
      const s = 0.05 + cycle * (0.09 + boost * 0.06);
      p.scale.setScalar(s / 0.07);
      const mat = (p as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.opacity = (0.65 + boost * 0.35) * (1 - cycle);
    });
  });
  return (
    <group ref={puffsRef}>
      {[-0.12, 0, 0.12].map((x, i) => (
        <mesh key={i} position={[x, -1, -0.34]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial
            color={GOLD}
            emissive={GOLD}
            emissiveIntensity={1.6}
            transparent
            opacity={0.7}
          />
        </mesh>
      ))}
    </group>
  );
}

// Gear stage 1 — the archive patch, sewn on after the visitor tours 2 wings.
function MissionPatch() {
  return (
    <group position={[-0.17, 0.3, 0.415]} rotation={[Math.PI / 2, 0, 0.15]}>
      <mesh>
        <cylinderGeometry args={[0.085, 0.085, 0.02, 20]} />
        <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.012, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.02, 20]} />
        <meshStandardMaterial color={RUST} emissive={RUST} emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, -0.024, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.02, 12]} />
        <meshStandardMaterial color={CREAM_DOT} emissive={CREAM_DOT} emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}
const CREAM_DOT = "#f0e7d3";

// Gear stage 5 — orbiting aura of museum dust.
function Aura() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.9;
      ref.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.5) * 0.3;
    }
  });
  return (
    <group ref={ref} position={[0, 0.35, 0]}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.78, Math.sin(a * 2) * 0.18, Math.sin(a) * 0.78]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={2.2} transparent opacity={0.85} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function AstronautModel({
  gesture = "idle",
  signal = 0,
  stage = 0,
  talking = false,
  dragging = false,
}: {
  gesture?: Gesture;
  signal?: number;
  stage?: number;
  talking?: boolean;
  dragging?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Mesh>(null);
  const eyeR = useRef<THREE.Mesh>(null);
  const mouth = useRef<THREE.Mesh>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const visor = useRef<THREE.MeshStandardMaterial>(null);
  const beacon = useRef<THREE.MeshStandardMaterial>(null);
  const puffs = useRef<THREE.Group>(null);
  const boost = useRef(0);

  const tRef = useRef(0);
  const active = useRef<{ name: Gesture; start: number }>({ name: "idle", start: 0 });
  const spinBase = useRef(0);
  const blink = useRef({ next: 2.4, until: -1 });
  const holding = stage >= 4; // cradles the holo-tablet once earned

  // (Re)trigger a gesture whenever the signal fires.
  useEffect(() => {
    if (gesture !== "idle") {
      active.current = { name: gesture, start: tRef.current };
    }
  }, [gesture, signal]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    tRef.current = t;
    const g = active.current;
    const dur =
      g.name === "wave" ? WAVE_DUR : g.name === "spin" ? SPIN_DUR : g.name === "explain" ? EXPLAIN_DUR : g.name === "nod" ? NOD_DUR : BURST_DUR;
    const p = g.name === "idle" ? 0 : Math.min(1, (t - g.start) / dur);
    if (g.name !== "idle" && p >= 1) active.current = { name: "idle", start: t };

    // ── Body: yaw fraction follows the cursor; gestures add motion on top ──
    if (group.current) {
      const sway = Math.sin(t * 0.6) * 0.16;
      let yaw = spinBase.current + sway + clamp(evaCursor.nx, -1, 1) * 0.22;
      let yLift = 0;
      let tiltX = dragging ? 0.22 : 0;
      let tiltZ = dragging ? Math.sin(t * 3) * 0.08 : 0;
      if (g.name === "spin") {
        const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        yaw += ease * Math.PI * 2;
        if (p >= 1) spinBase.current += Math.PI * 2;
      }
      if (g.name === "burst") yLift = Math.sin(p * Math.PI) * 0.22;
      if (g.name === "nod") tiltX += Math.sin(p * Math.PI * 3) * 0.16;
      group.current.rotation.y = yaw;
      group.current.rotation.x = tiltX;
      group.current.rotation.z = tiltZ;
      group.current.position.y = yLift;
    }

    // ── Head: strong cursor tracking + talking bob ──
    if (head.current) {
      const targetYaw = clamp(evaCursor.nx, -1, 1) * 0.5;
      const targetPitch = clamp(-evaCursor.ny, -1, 1) * 0.3;
      head.current.rotation.y += (targetYaw - head.current.rotation.y) * Math.min(1, delta * 6);
      head.current.rotation.x += (targetPitch - head.current.rotation.x) * Math.min(1, delta * 6);
      head.current.rotation.z = Math.sin(t * 0.8) * 0.04;
      head.current.position.y = 1.02 + (talking ? Math.sin(t * 7.2) * 0.018 : 0);
    }

    // ── Eyes: shift toward cursor + blink on a random schedule ──
    if (t > blink.current.next) {
      blink.current.until = t + 0.13;
      blink.current.next = t + 2.2 + Math.random() * 3.2;
    }
    const blinking = t < blink.current.until;
    for (const eye of [eyeL.current, eyeR.current]) {
      if (!eye) continue;
      const ex = eye.userData.baseX as number;
      eye.position.x = ex + clamp(evaCursor.nx, -1, 1) * 0.045;
      eye.position.y = 0.05 + clamp(-evaCursor.ny, -1, 1) * 0.035;
      const talkSquint = talking ? (Math.sin(t * 7.2) > 0.55 ? 0.55 : 1) : 1;
      const sy = blinking ? 0.1 : talkSquint;
      eye.scale.y += (sy - eye.scale.y) * Math.min(1, delta * 18);
    }

    // ── Mouth: shapes itself while talking, rests as a small smile ──
    if (mouth.current) {
      const open = talking ? 0.35 + Math.abs(Math.sin(t * 8.4)) * 1.15 : 0.5;
      mouth.current.scale.y += (open - mouth.current.scale.y) * Math.min(1, delta * 16);
      mouth.current.scale.x = talking ? 1.1 : 1.25;
    }

    // ── Arms: zero-g sway, right arm waves, left gestures while explaining ──
    const swayL = Math.sin(t * 1.3) * 0.1;
    const swayR = Math.sin(t * 1.3 + 1.4) * 0.1;
    if (armL.current) {
      let rz = -(0.55 + swayL);
      if (holding) rz = -(0.95 + Math.sin(t * 1.1) * 0.06); // cradles the tablet
      if (g.name === "explain") {
        const lift = Math.sin(Math.min(1, p * 1.2) * Math.PI * 0.5) * (1 - p * 0.25);
        rz = -(0.9 + lift * 0.5 + Math.sin(p * Math.PI * 6) * 0.22);
        armL.current.rotation.x = lift * 0.3;
      } else {
        armL.current.rotation.x = Math.sin(t * 0.9) * 0.08;
      }
      armL.current.rotation.z = rz;
    }
    if (armR.current) {
      let rz = 0.55 + swayR;
      if (g.name === "wave") {
        const lift = Math.sin(Math.min(1, p * 1.25) * Math.PI * 0.5);
        const wag = Math.sin(p * Math.PI * 7) * 0.38 * (1 - p * 0.3);
        rz = 0.55 + lift * (2.35 + wag);
        armR.current.rotation.x = lift * 0.25;
      } else if (g.name === "explain") {
        rz = 0.75 + Math.sin(p * Math.PI * 4 + 1) * 0.2;
      } else {
        armR.current.rotation.x = Math.sin(t * 0.9 + 2) * 0.08;
      }
      armR.current.rotation.z = rz;
    }

    // ── Visor + beacon pulse (talking = brighter chatter) ──
    if (visor.current) {
      const chatter = talking ? Math.abs(Math.sin(t * 6.5)) * 0.25 : 0;
      visor.current.emissiveIntensity =
        0.18 + Math.sin(t * 1.8) * 0.06 + chatter + (g.name === "burst" ? p * 0.4 : 0);
    }
    if (beacon.current && beacon.current.userData.stage2) {
      beacon.current.emissiveIntensity = 0.9 + Math.abs(Math.sin(t * 5)) * 2.2;
    }

    // ── Thruster boost eases out; dragging keeps it lit ──
    boost.current = Math.max(0, boost.current - delta * 1.6);
    if (dragging) boost.current = 0.75;
    if (g.name === "burst" && p < 0.4) boost.current = 1;
  });

  return (
    <Float
      speed={dragging ? 0.8 : 2.1}
      rotationIntensity={dragging ? 0.04 : 0.14}
      floatIntensity={dragging ? 0.4 : 0.9}
    >
      <group ref={group} scale={1.02} rotation={[0.04, 0.35, 0.03]}>
        {/* Torso */}
        <mesh>
          <capsuleGeometry args={[0.4, 0.42, 6, 20]} />
          <meshStandardMaterial color={SUIT} roughness={0.62} />
        </mesh>

        {/* Chest control panel */}
        <mesh position={[0, 0.18, 0.4]}>
          <boxGeometry args={[0.3, 0.24, 0.07]} />
          <meshStandardMaterial color={PANEL} roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[-0.08, 0.24, 0.445]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[0, 0.24, 0.445]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.08, 0.24, 0.445]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color="#8ab17d" emissive="#8ab17d" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 0.12, 0.445]}>
          <boxGeometry args={[0.22, 0.04, 0.02]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.35} />
        </mesh>

        {stage >= 1 && <MissionPatch />}

        {/* Neck ring — the helmet visibly sits on top of the suit */}
        <mesh position={[0, 0.64, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.05, 10, 24]} />
          <meshStandardMaterial color={RUST} roughness={0.5} metalness={0.3} />
        </mesh>

        {/* ── The HEAD: helmet + earcaps + visor rim + a face inside ── */}
        <group ref={head} position={[0, 1.02, 0]}>
          {/* Helmet shell */}
          <mesh>
            <sphereGeometry args={[0.38, 28, 28]} />
            <meshStandardMaterial color={SUIT} roughness={0.5} />
          </mesh>
          {/* Earcaps — the classic suit "headphones" */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.37, 0.02, 0]} rotation={[0, 0, s * Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.13, 0.13, 0.07, 18]} />
                <meshStandardMaterial color={SUIT_DARK} roughness={0.6} />
              </mesh>
              <mesh position={[0, s * 0.045, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 0.02, 18]} />
                <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.35} />
              </mesh>
            </group>
          ))}
          {/* Face inside the helmet */}
          <mesh position={[0, 0.01, 0.06]} scale={[0.86, 0.9, 0.82]}>
            <sphereGeometry args={[0.33, 22, 22]} />
            <meshStandardMaterial color={FACE} roughness={0.8} />
          </mesh>
          {/* Visor rim — gold ring framing the face */}
          <mesh position={[0, 0.02, 0.22]} scale={[1, 0.95, 0.6]}>
            <torusGeometry args={[0.29, 0.03, 10, 32]} />
            <meshStandardMaterial color={GOLD} metalness={0.65} roughness={0.3} />
          </mesh>
          {/* Eyes — big ember eyes that track the cursor (pupils ride along) */}
          <mesh ref={eyeL} position={[-0.085, 0.05, 0.3]} userData={{ baseX: -0.085 }}>
            <sphereGeometry args={[0.052, 14, 14]} />
            <meshStandardMaterial color={EYE} emissive={EYE} emissiveIntensity={2.2} toneMapped={false} />
            <mesh position={[0, 0, 0.04]}>
              <sphereGeometry args={[0.026, 10, 10]} />
              <meshStandardMaterial color={INK} roughness={0.4} />
            </mesh>
          </mesh>
          <mesh ref={eyeR} position={[0.085, 0.05, 0.3]} userData={{ baseX: 0.085 }}>
            <sphereGeometry args={[0.052, 14, 14]} />
            <meshStandardMaterial color={EYE} emissive={EYE} emissiveIntensity={2.2} toneMapped={false} />
            <mesh position={[0, 0, 0.04]}>
              <sphereGeometry args={[0.026, 10, 10]} />
              <meshStandardMaterial color={INK} roughness={0.4} />
            </mesh>
          </mesh>
          {/* Mouth — animated while talking, resting as a small smile */}
          <mesh ref={mouth} position={[0, -0.12, 0.318]} scale={[1.25, 0.5, 1]}>
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshStandardMaterial color={INK} roughness={0.5} />
          </mesh>
          {/* Cheeks — two warm dots for charm */}
          {[-0.16, 0.16].map((x) => (
            <mesh key={x} position={[x, -0.05, 0.29]} scale={[1, 0.6, 0.5]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.35} transparent opacity={0.7} />
            </mesh>
          ))}
          {/* Clear glass over the face */}
          <mesh position={[0, 0.02, 0.1]} scale={[0.97, 0.9, 0.78]}>
            <sphereGeometry args={[0.375, 24, 24]} />
            <meshStandardMaterial
              ref={visor}
              color={GOLD}
              emissive={GOLD}
              emissiveIntensity={0.18}
              metalness={0.55}
              roughness={0.12}
              transparent
              opacity={0.24}
            />
          </mesh>
          {/* Gear stage 5 — curator's laurel */}
          {stage >= 5 && (
            <mesh position={[0, 0.12, 0]} rotation={[1.25, 0, 0.2]}>
              <torusGeometry args={[0.45, 0.02, 10, 40]} />
              <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.6} metalness={0.6} roughness={0.3} />
            </mesh>
          )}
        </group>

        {/* Backpack (grows into an MMU at stage 3) */}
        <mesh position={[0, 0.22, -0.4]}>
          <boxGeometry args={[0.56, 0.66, 0.24]} />
          <meshStandardMaterial color={RUST} roughness={0.7} />
        </mesh>
        {stage >= 3 && (
          <>
            <mesh position={[0, 0.36, -0.46]}>
              <boxGeometry args={[0.6, 0.16, 0.14]} />
              <meshStandardMaterial color={SUIT_DARK} roughness={0.6} />
            </mesh>
            {[-0.14, 0.14].map((x) => (
              <group key={x} position={[x, -0.16, -0.44]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                  <cylinderGeometry args={[0.045, 0.06, 0.12, 12]} />
                  <meshStandardMaterial color={PANEL} metalness={0.5} roughness={0.4} />
                </mesh>
                <JetFlame x={x} boostRef={boost} />
              </group>
            ))}
          </>
        )}

        {/* Antenna on the backpack */}
        <mesh position={[0.2, 0.72, -0.44]} rotation={[0, 0, -0.15]}>
          <cylinderGeometry args={[0.012, 0.012, 0.5, 8]} />
          <meshStandardMaterial color={SUIT_DARK} metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0.235, 0.96, -0.44]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial
            ref={beacon}
            color={GOLD}
            emissive={GOLD}
            emissiveIntensity={1.4}
            userData={{ stage2: stage >= 2 }}
          />
        </mesh>
        {/* Gear stage 2 — shoulder beacon */}
        {stage >= 2 && (
          <mesh position={[-0.36, 0.5, 0.08]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial
              color={ORANGE}
              emissive={ORANGE}
              emissiveIntensity={1.6}
              userData={{ stage2: true }}
            />
          </mesh>
        )}

        {/* Arms + gloves */}
        <Arm side={-1} armRef={armL} holding={stage >= 4} />
        <Arm side={1} armRef={armR} />

        {/* Legs */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.18, -0.52, 0]} rotation={[0, 0, s * -0.14]}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.115, 0.3, 4, 12]} />
              <meshStandardMaterial color={SUIT} roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.42, 0.05]}>
              <sphereGeometry args={[0.13, 14, 14]} />
              <meshStandardMaterial
                color={stage >= 5 ? GOLD : RUST}
                metalness={stage >= 5 ? 0.5 : 0}
                roughness={0.55}
              />
            </mesh>
          </group>
        ))}

        {/* Gear stage 5 — aura of museum dust */}
        {stage >= 5 && <Aura />}

        {/* Jet puffs under the pack */}
        <ThrusterPuffs puffsRef={puffs} boostRef={boost} />
      </group>
    </Float>
  );
}

// Stage-3 jetpack flames, brighter while dragging / bursting.
function JetFlame({
  x,
  boostRef,
}: {
  x: number;
  boostRef: React.MutableRefObject<number>;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const b = boostRef.current;
    const s = 0.6 + b * 0.9 + Math.abs(Math.sin(t * 14 + x * 10)) * 0.35;
    ref.current.scale.set(1, s, 1);
    const mat = ref.current.material as THREE.MeshStandardMaterial;
    mat.opacity = 0.5 + b * 0.45;
  });
  return (
    <mesh ref={ref} position={[0, -0.16, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.045, 0.3, 10]} />
      <meshStandardMaterial
        color={ORANGE}
        emissive={ORANGE}
        emissiveIntensity={2.2}
        transparent
        opacity={0.6}
        toneMapped={false}
      />
    </mesh>
  );
}
