import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SceneBundle } from "../scene/Scene";

gsap.registerPlugin(ScrollTrigger);

interface Keyframe {
  cam: [number, number, number];
  look: [number, number, number];
  rotY: number;
  explode: number;
  ring: number;
  fov: number;
}

const KEYFRAMES: Keyframe[] = [
  // hero
  { cam: [0, 0.4, 5.4], look: [0, 0, 0], rotY: 0, explode: 0, ring: 0.5, fov: 32 },
  // design — orbit around, close in on the shell
  { cam: [2.7, 0.7, 3.1], look: [0, 0.1, 0], rotY: Math.PI * 0.55, explode: 0, ring: 0.4, fov: 28 },
  // inside — pull back and up, explode the parts
  { cam: [0.4, 1.7, 4.6], look: [0, -0.3, 0], rotY: Math.PI * 1.2, explode: 1, ring: 0.9, fov: 34 },
  // color — orbit to the other side
  { cam: [-2.8, 0.5, 3.2], look: [0, 0, 0], rotY: Math.PI * 1.85, explode: 0, ring: 0.5, fov: 28 },
  // glow — close, centered, ring breathing
  { cam: [0, 0.15, 2.9], look: [0, -0.05, 0], rotY: Math.PI * 2.4, explode: 0, ring: 1.6, fov: 30 },
  // preorder — settle back to hero-like framing, slightly wider
  { cam: [0, 0.35, 6.2], look: [0, 0, 0], rotY: Math.PI * 3, explode: 0, ring: 0.6, fov: 32 },
];

export function buildScrollTimeline(bundle: SceneBundle) {
  const { camera, product } = bundle;

  const state = {
    camX: KEYFRAMES[0].cam[0],
    camY: KEYFRAMES[0].cam[1],
    camZ: KEYFRAMES[0].cam[2],
    lookX: KEYFRAMES[0].look[0],
    lookY: KEYFRAMES[0].look[1],
    lookZ: KEYFRAMES[0].look[2],
    rotY: KEYFRAMES[0].rotY,
    explode: KEYFRAMES[0].explode,
    ring: KEYFRAMES[0].ring,
    fov: KEYFRAMES[0].fov,
  };

  const lookTarget = new THREE.Vector3();

  function applyState() {
    camera.position.set(state.camX, state.camY, state.camZ);
    lookTarget.set(state.lookX, state.lookY, state.lookZ);
    camera.lookAt(lookTarget);
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
    product.group.rotation.y = state.rotY;
    product.setExplode(state.explode);
    product.setRingIntensity(state.ring);
  }

  applyState();

  const master = gsap.timeline({
    scrollTrigger: {
      trigger: "#story",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.9,
    },
  });

  for (let i = 1; i < KEYFRAMES.length; i++) {
    const kf = KEYFRAMES[i];
    master.to(
      state,
      {
        camX: kf.cam[0],
        camY: kf.cam[1],
        camZ: kf.cam[2],
        lookX: kf.look[0],
        lookY: kf.look[1],
        lookZ: kf.look[2],
        rotY: kf.rotY,
        explode: kf.explode,
        ring: kf.ring,
        fov: kf.fov,
        duration: 1,
        ease: "none",
        onUpdate: applyState,
      },
      i - 1
    );
  }

  // gentle idle bob so the product never feels perfectly static
  gsap.to(product.group.position, {
    y: "+=0.06",
    duration: 3.2,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
  });

  return master;
}
