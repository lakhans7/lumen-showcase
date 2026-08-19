import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SceneBundle } from "../scene/Scene";

gsap.registerPlugin(ScrollTrigger);

interface Keyframe {
  cam: [number, number, number];
  look: [number, number, number];
  fov: number;

  hubRotY: number;
  hubExplode: number;
  hubGlow: number;
  hubOpacity: number;

  ringPos: [number, number, number];
  ringRotX: number;
  ringRotY: number;
  ringExplode: number;
  ringOpacity: number;
  ringChargeGlow: number;

  blockOpacity: number;
  blockMachining: number;

  notifOpacity: number;
  notifActivity: number;

  journeyOpacity: number;
  journeyProgress: number;

  scrim: number;
}

const DOCK_POS: [number, number, number] = [0, 0.64, 0];

// panel ids in the same order as KEYFRAMES — used to map each keyframe to its
// real DOM position instead of assuming every panel is exactly one viewport tall
const PANEL_IDS = [
  "hero", "scene-office", "scene-distraction", "scene-ring", "scene-question",
  "scene-research", "scene-journey", "scene-block", "scene-hub", "scene-dock",
  "scene-desk", "scene-philosophy", "scene-reveal",
];

// 0 hero, 1 office, 2 distraction, 3 ring, 4 question, 5 research,
// 6 journey, 7 block, 8 hub, 9 dock, 10 desk, 11 philosophy, 12 reveal
const KEYFRAMES: Keyframe[] = [
  {
    cam: [0, 0.4, 5.4], look: [0, 0, 0], fov: 32,
    hubRotY: 0, hubExplode: 0, hubGlow: 0.5, hubOpacity: 1,
    ringPos: [0, 0, 0], ringRotX: 0, ringRotY: 0, ringExplode: 0, ringOpacity: 0, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 0,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 0,
    scrim: 0,
  },
  {
    // office — hub fades away, a lone notification glow remains, darkness closes in
    cam: [0, 0.1, 2.2], look: [0, 0, 0], fov: 26,
    hubRotY: 0.4, hubExplode: 0, hubGlow: 0.2, hubOpacity: 0,
    ringPos: [0, 0, 0], ringRotX: 0, ringRotY: 0, ringExplode: 0, ringOpacity: 0, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 0,
    notifOpacity: 1, notifActivity: 0.1,
    journeyOpacity: 0, journeyProgress: 0,
    scrim: 0.55,
  },
  {
    // distraction — notification rhythm accelerates, then silence
    cam: [0, 0, 1.7], look: [0, 0, 0], fov: 24,
    hubRotY: 0.4, hubExplode: 0, hubGlow: 0.2, hubOpacity: 0,
    ringPos: [0, 0, 0], ringRotX: 0, ringRotY: 0, ringExplode: 0, ringOpacity: 0, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 0,
    notifOpacity: 1, notifActivity: 1,
    journeyOpacity: 0, journeyProgress: 0,
    scrim: 0.75,
  },
  {
    // the ring — a quiet close-up reveal
    cam: [1.4, 0.25, 2.7], look: [0, 0, 0], fov: 26,
    hubRotY: 0.4, hubExplode: 0, hubGlow: 0.2, hubOpacity: 0,
    ringPos: [0, 0, 0], ringRotX: 1.35, ringRotY: 0.6, ringExplode: 0, ringOpacity: 1, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 0,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 0,
    scrim: 0,
  },
  {
    // the question — ring floats high in frame, big statements below
    cam: [0, 0.75, 3.6], look: [0, -0.35, 0], fov: 26,
    hubRotY: 0.4, hubExplode: 0, hubGlow: 0.2, hubOpacity: 0,
    ringPos: [0, 0.1, 0], ringRotX: 1.2, ringRotY: 2.4, ringExplode: 0, ringOpacity: 1, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 0,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 0,
    scrim: 0,
  },
  {
    // research — ring explodes into its components
    cam: [1.9, 1.3, 3.3], look: [0, 0, 0], fov: 34,
    hubRotY: 0.4, hubExplode: 0, hubGlow: 0.2, hubOpacity: 0,
    ringPos: [0, 0.1, 0], ringRotX: 1.2, ringRotY: 4.2, ringExplode: 1, ringOpacity: 1, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 0,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 0,
    scrim: 0,
  },
  {
    // the journey — ring fades, a path travels across the world
    cam: [0, 0.5, 3.6], look: [0, 0.1, 0], fov: 30,
    hubRotY: 0.4, hubExplode: 0, hubGlow: 0.2, hubOpacity: 0,
    ringPos: [0, 0.1, 0], ringRotX: 1.2, ringRotY: 4.6, ringExplode: 1, ringOpacity: 0, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 0,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 1, journeyProgress: 1,
    scrim: 0,
  },
  {
    // one block — raw aluminum is machined into the hub
    cam: [0, 0.35, 3.1], look: [0, 0, 0], fov: 28,
    hubRotY: 1.0, hubExplode: 0, hubGlow: 0.2, hubOpacity: 1,
    ringPos: [0, 0.1, 0], ringRotX: 1.2, ringRotY: 4.6, ringExplode: 1, ringOpacity: 0, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 1,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 1,
    scrim: 0,
  },
  {
    // the hub — finished shell, exploded engineering view
    cam: [0.4, 1.7, 4.4], look: [0, -0.3, 0], fov: 34,
    hubRotY: 2.0, hubExplode: 1, hubGlow: 0.9, hubOpacity: 1,
    ringPos: [0, 0.1, 0], ringRotX: 1.2, ringRotY: 4.6, ringExplode: 0, ringOpacity: 0, ringChargeGlow: 0,
    blockOpacity: 0, blockMachining: 1,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 1,
    scrim: 0,
  },
  {
    // the ring meets the hub — magnetic dock, charging glow
    cam: [-2.4, 1.1, 4.4], look: [0, 0.2, 0], fov: 30,
    hubRotY: 2.6, hubExplode: 0, hubGlow: 0.6, hubOpacity: 1,
    ringPos: DOCK_POS, ringRotX: Math.PI / 2, ringRotY: 5.2, ringExplode: 0, ringOpacity: 1, ringChargeGlow: 1.2,
    blockOpacity: 0, blockMachining: 1,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 1,
    scrim: 0,
  },
  {
    // back to the desk — calm, wide, undisturbed
    cam: [0, 0.9, 6.4], look: [0, 0.1, 0], fov: 32,
    hubRotY: 2.9, hubExplode: 0, hubGlow: 0.4, hubOpacity: 1,
    ringPos: DOCK_POS, ringRotX: Math.PI / 2, ringRotY: 5.4, ringExplode: 0, ringOpacity: 1, ringChargeGlow: 0.6,
    blockOpacity: 0, blockMachining: 1,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 1,
    scrim: 0,
  },
  {
    // the philosophy — ecosystem rotates slowly, brighter
    cam: [0, 0.5, 3.4], look: [0, 0.15, 0], fov: 28,
    hubRotY: 4.2, hubExplode: 0, hubGlow: 0.7, hubOpacity: 1,
    ringPos: DOCK_POS, ringRotX: Math.PI / 2, ringRotY: 6.8, ringExplode: 0, ringOpacity: 1, ringChargeGlow: 0.8,
    blockOpacity: 0, blockMachining: 1,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 1,
    scrim: 0,
  },
  {
    // the reveal — final hero framing
    cam: [0, 0.35, 4.6], look: [0, 0.15, 0], fov: 30,
    hubRotY: 5.4, hubExplode: 0, hubGlow: 0.9, hubOpacity: 1,
    ringPos: DOCK_POS, ringRotX: Math.PI / 2, ringRotY: 7.6, ringExplode: 0, ringOpacity: 1, ringChargeGlow: 1,
    blockOpacity: 0, blockMachining: 1,
    notifOpacity: 0, notifActivity: 0,
    journeyOpacity: 0, journeyProgress: 1,
    scrim: 0,
  },
];

function stateFromKeyframe(kf: Keyframe) {
  return {
    camX: kf.cam[0], camY: kf.cam[1], camZ: kf.cam[2],
    lookX: kf.look[0], lookY: kf.look[1], lookZ: kf.look[2],
    fov: kf.fov,
    hubRotY: kf.hubRotY, hubExplode: kf.hubExplode, hubGlow: kf.hubGlow, hubOpacity: kf.hubOpacity,
    ringPosX: kf.ringPos[0], ringPosY: kf.ringPos[1], ringPosZ: kf.ringPos[2],
    ringRotX: kf.ringRotX, ringRotY: kf.ringRotY,
    ringExplode: kf.ringExplode, ringOpacity: kf.ringOpacity, ringChargeGlow: kf.ringChargeGlow,
    blockOpacity: kf.blockOpacity, blockMachining: kf.blockMachining,
    notifOpacity: kf.notifOpacity, notifActivity: kf.notifActivity,
    journeyOpacity: kf.journeyOpacity, journeyProgress: kf.journeyProgress,
    scrim: kf.scrim,
  };
}

export function buildScrollTimeline(bundle: SceneBundle) {
  const { camera, hub, ring, block, notifications, journey } = bundle;
  const scrimEl = document.getElementById("scrim");

  const state = stateFromKeyframe(KEYFRAMES[0]);
  const lookTarget = new THREE.Vector3();

  function applyState() {
    camera.position.set(state.camX, state.camY, state.camZ);
    lookTarget.set(state.lookX, state.lookY, state.lookZ);
    camera.lookAt(lookTarget);
    camera.fov = state.fov;
    camera.updateProjectionMatrix();

    hub.group.rotation.y = state.hubRotY;
    hub.setExplode(state.hubExplode);
    hub.setGlowIntensity(state.hubGlow);
    hub.setOpacity(state.hubOpacity);

    ring.group.position.set(state.ringPosX, state.ringPosY, state.ringPosZ);
    ring.group.rotation.set(state.ringRotX, state.ringRotY, 0);
    ring.setExplode(state.ringExplode);
    ring.setOpacity(state.ringOpacity);
    ring.setChargeGlow(state.ringChargeGlow);

    block.setMachining(state.blockMachining);

    notifications.setOpacity(state.notifOpacity);
    notifications.setActivity(state.notifActivity);

    journey.setOpacity(state.journeyOpacity);
    journey.setProgress(state.journeyProgress);

    if (scrimEl) scrimEl.style.opacity = String(state.scrim);
  }

  applyState();

  const storyEl = document.getElementById("story")!;
  const scrollableRange = storyEl.scrollHeight - window.innerHeight;
  // anchor each keyframe to the scroll position where its panel is vertically
  // centered in the viewport — not its top edge — so a scene's state has fully
  // settled by the time its text is centered on screen, and the morph into the
  // next scene happens across the boundary between the two, not across the
  // whole of the current panel
  const panelFractions = PANEL_IDS.map((id) => {
    const el = document.getElementById(id)!;
    const center = el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2;
    return THREE.MathUtils.clamp(center / scrollableRange, 0, 1);
  });

  const master = gsap.timeline({
    scrollTrigger: {
      trigger: "#story",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.9,
    },
  });

  for (let i = 1; i < KEYFRAMES.length; i++) {
    const from = panelFractions[i - 1];
    const to = panelFractions[i];
    master.to(
      state,
      {
        ...stateFromKeyframe(KEYFRAMES[i]),
        duration: Math.max(to - from, 0.0001),
        ease: "none",
        onUpdate: applyState,
      },
      from
    );
  }

  // the raw block fades in just ahead of its chapter, holds while it machines,
  // then fades back out as the finished hub takes over visually
  ScrollTrigger.create({
    trigger: "#scene-block",
    start: "top 70%",
    end: "bottom top",
    scrub: 0.9,
    onUpdate: (self) => {
      const p = self.progress;
      let v: number;
      if (p < 0.15) v = p / 0.15;
      else if (p < 0.7) v = 1;
      else v = 1 - (p - 0.7) / 0.3;
      block.setOpacity(THREE.MathUtils.clamp(v, 0, 1));
    },
  });

  return master;
}
