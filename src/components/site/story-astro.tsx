"use client";

// ── EVA-1, in person — the Story Vault's on-set narrator ────────────────────
// The Extravehicular Archivist walks every reel: she travels each act's
// blocking path (zero-g drift or surface hops), faces the viewer while a
// line is speaking, gestures per cue, and talks with the same expressive
// face the gallery guide uses. Motion is driven entirely by the film clock
// (reelClock), so pause, resume and seek are frame-exact.

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import AstronautModel from "@/components/site/astronaut-model";
import { activeStory, reelClock, type AstroGesture, type V3 } from "@/lib/story-vault";
import { narrationSpeaking } from "@/lib/story-narration";
import { evaCursor } from "@/lib/eva-store";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const clamp01 = (x: number) => clamp(x, 0, 1);
const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};

/** Ping-pong helper for the preview loop. */
function tri(t: number, period: number) {
  const ph = t % period;
  return ph < period / 2 ? smooth((ph / period) * 2) : smooth(((period - ph) / period) * 2);
}

export function StoryAstro() {
  const root = useRef<THREE.Group>(null);
  const [gesture, setGesture] = useState<AstroGesture>("explain");
  const [signal, setSignal] = useState(0);
  const [talking, setTalking] = useState(false);

  // Re-trigger EVA-1's gesture whenever the cue (and thus its `g`) changes.
  useEffect(() => {
    let lastKey = "";
    const id = window.setInterval(() => {
      const story = activeStory();
      if (!story) return;
      if (reelClock.mode === "preview") {
        if (lastKey !== "preview") {
          lastKey = "preview";
          setGesture("explain");
          setSignal((s) => s + 1);
        }
        return;
      }
      const act = story.acts[reelClock.act];
      const cue = act && reelClock.cue >= 0 ? act.cues[reelClock.cue] : undefined;
      const key = `${reelClock.film}:${reelClock.act}:${reelClock.cue}`;
      if (key !== lastKey) {
        lastKey = key;
        setGesture(cue?.g ?? "explain");
        setSignal((s) => s + 1);
      }
    }, 120);
    return () => window.clearInterval(id);
  }, []);

  // Talking flag follows the real audio gate (mouth + head bob).
  useEffect(() => {
    let last = false;
    const id = window.setInterval(() => {
      const now =
        reelClock.mode === "film" && reelClock.cue >= 0 && narrationSpeaking();
      if (now !== last) {
        last = now;
        setTalking(now);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  useFrame(({ camera, clock }) => {
    const story = activeStory();
    const g = root.current;
    if (!story || !g) return;

    const preview = reelClock.mode === "preview";
    const act = story.acts[preview ? 0 : reelClock.act] ?? story.acts[0];
    const lt = preview ? reelClock.previewT : reelClock.lt;
    const dur = preview ? 12 : Math.max(6, reelClock.actDur);

    // ── travel along the act's blocking path ────────────────────────────────
    // Blocking is authored camera-side of the look point; pull it a little
    // closer to the set and (in zero-g) keep EVA-1's head well inside frame.
    const look = act.cam.look;
    const drift = act.astro.mode === "drift";
    const eff = (v: V3): V3 => [
      look[0] + (v[0] - look[0]) * 0.78,
      drift ? look[1] + Math.max(-0.25, Math.min(v[1] - look[1], 0.5)) : v[1],
      look[2] + (v[2] - look[2]) * 0.78,
    ];
    const ef = eff(act.astro.from);
    const et = eff(act.astro.to);
    const p = preview ? tri(lt, 12) : smooth(Math.min(1, lt / dur));
    const x = ef[0] + (et[0] - ef[0]) * p;
    const z = ef[2] + (et[2] - ef[2]) * p;
    const baseY = ef[1] + (et[1] - ef[1]) * p;
    const hop = act.astro.mode === "hop" ? Math.abs(Math.sin(lt * 2.2)) * 0.16 : 0;
    const sway = act.astro.mode === "drift" ? Math.sin(lt * 0.85) * 0.09 : 0;
    g.position.set(
      x + Math.sin(lt * 0.5) * 0.05,
      baseY + hop + sway,
      z + Math.cos(lt * 0.42) * 0.04,
    );

    // ── face the viewer while narrating, lean into travel while moving ─────
    const talkW = preview ? 0.9 : reelClock.cue >= 0 ? 0.85 : 0.45;
    const travelYaw = Math.atan2(et[0] - ef[0], et[2] - ef[2]) + (p > 0.5 ? Math.PI : 0);
    const camYaw = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z);
    let yaw = travelYaw + (camYaw - travelYaw) * talkW;
    if (p >= 0.999) yaw = camYaw;
    g.rotation.y = yaw;
    g.rotation.z = act.astro.mode === "drift" ? Math.sin(lt * 0.6) * 0.05 : 0;
    g.rotation.x = act.astro.mode === "hop" ? Math.sin(lt * 2.2) * 0.04 : 0;

    // ── steer the guide's gaze: head/eyes aim at the viewer ────────────────
    const world = new THREE.Vector3();
    g.getWorldPosition(world);
    const rel = new THREE.Vector3().copy(camera.position).sub(world);
    const c = Math.cos(-yaw);
    const s = Math.sin(-yaw);
    const lx = rel.x * c - rel.z * s;
    const lz = rel.x * s + rel.z * c;
    const dist = Math.max(0.9, Math.hypot(lx, lz));
    evaCursor.nx = clamp(lx / dist, -1, 1);
    evaCursor.ny = clamp(rel.y / dist, -1, 1) * 0.85;
  });

  return (
    <group ref={root}>
      <AstronautModel gesture={gesture} signal={signal} stage={3} talking={talking} />
    </group>
  );
}
