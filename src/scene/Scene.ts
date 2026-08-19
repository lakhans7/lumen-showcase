import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { createEnvironment } from "./environment";
import { createHub, type Hub } from "./Hub";
import { createRing, type Ring } from "./Ring";
import { createBlock, type Block } from "./Block";
import { createNotifications, type Notifications } from "./Notifications";
import { createJourney, type Journey } from "./Journey";

const vignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    darkness: { value: 1.15 },
    offset: { value: 1.15 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float darkness;
    uniform float offset;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec2 uv = (vUv - 0.5) * offset;
      float vignette = 1.0 - dot(uv, uv);
      vignette = clamp(pow(vignette, darkness), 0.0, 1.0);
      gl_FragColor = vec4(texel.rgb * vignette, texel.a);
    }
  `,
};

export interface SceneBundle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  hub: Hub;
  ring: Ring;
  block: Block;
  notifications: Notifications;
  journey: Journey;
  render(): void;
  resize(): void;
}

function createParticles(): THREE.Points {
  const count = 260;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = 4 + Math.random() * 6;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi) * 0.5;
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xd8b984,
    size: 0.014,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
  });
  return new THREE.Points(geometry, material);
}

export function createSceneBundle(canvas: HTMLCanvasElement): SceneBundle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08090b);
  scene.fog = new THREE.Fog(0x08090b, 8, 18);

  scene.environment = createEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(
    32,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.4, 5.4);
  camera.lookAt(0, 0, 0);

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 4, 3.5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xd8b984, 1.6);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  const fill = new THREE.AmbientLight(0x8a90a8, 0.35);
  scene.add(fill);

  const hub = createHub();
  scene.add(hub.group);

  const ring = createRing();
  ring.setOpacity(0);
  scene.add(ring.group);

  const block = createBlock();
  block.setOpacity(0);
  scene.add(block.group);

  const notifications = createNotifications();
  notifications.setOpacity(0);
  scene.add(notifications.group);

  const journey = createJourney();
  journey.setOpacity(0);
  scene.add(journey.group);

  const particles = createParticles();
  scene.add(particles);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.55,
    0.7,
    0.72
  );
  composer.addPass(bloom);

  const vignette = new ShaderPass(vignetteShader);
  composer.addPass(vignette);

  composer.addPass(new OutputPass());

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  }

  const clock = new THREE.Clock();

  function render() {
    const t = clock.getElapsedTime();
    particles.rotation.y = t * 0.015;
    notifications.update(t);
    composer.render();
  }

  window.addEventListener("resize", resize);

  return { renderer, scene, camera, hub, ring, block, notifications, journey, render, resize };
}
