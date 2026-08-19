import * as THREE from "three";

interface Orbiter {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  radius: number;
  speed: number;
  phase: number;
  blinkPhase: number;
}

export interface Notifications {
  group: THREE.Group;
  setOpacity(v: number): void;
  setActivity(t: number): void;
  update(elapsed: number): void;
}

export function createNotifications(): Notifications {
  const group = new THREE.Group();
  const orbiters: Orbiter[] = [];

  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0xeef1ff,
    transparent: true,
    opacity: 1,
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 24), coreMaterial);
  group.add(core);

  const orbiterCount = 6;
  for (let i = 0; i < orbiterCount; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: 0xd8b984,
      transparent: true,
      opacity: 0,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), material);
    group.add(mesh);
    orbiters.push({
      mesh,
      material,
      radius: 0.45 + Math.random() * 0.25,
      speed: 0.3 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      blinkPhase: Math.random() * Math.PI * 2,
    });
  }

  let opacity = 1;
  let activity = 0;

  function setOpacity(v: number) {
    opacity = v;
    group.visible = v > 0.001;
    coreMaterial.opacity = v;
  }

  function setActivity(t: number) {
    activity = THREE.MathUtils.clamp(t, 0, 1);
  }

  function update(elapsed: number) {
    const speedMul = 1 + activity * 3;
    for (const o of orbiters) {
      const angle = o.phase + elapsed * o.speed * speedMul;
      o.mesh.position.set(
        Math.cos(angle) * o.radius,
        Math.sin(angle * 1.3) * o.radius * 0.35,
        Math.sin(angle) * o.radius
      );
      const blink = Math.max(0, Math.sin(elapsed * (1.5 + activity * 4) + o.blinkPhase));
      o.material.opacity = blink * (0.35 + activity * 0.65) * opacity;
    }
    coreMaterial.opacity = (0.7 + Math.sin(elapsed * 1.6) * 0.3 * (1 + activity)) * opacity;
  }

  return { group, setOpacity, setActivity, update };
}
