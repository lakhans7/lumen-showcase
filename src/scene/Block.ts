import * as THREE from "three";

export interface Block {
  group: THREE.Group;
  setMachining(t: number): void;
  setOpacity(v: number): void;
}

function createChips(): THREE.Points {
  const count = 90;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.1 + Math.random() * 0.9;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 1.2;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xc9cdd3,
    size: 0.02,
    transparent: true,
    opacity: 0,
    sizeAttenuation: true,
  });
  return new THREE.Points(geometry, material);
}

export function createBlock(): Block {
  const group = new THREE.Group();

  const material = new THREE.MeshPhysicalMaterial({
    color: 0x6b6f76,
    metalness: 0.9,
    roughness: 0.7,
    clearcoat: 0,
    envMapIntensity: 0.9,
    transparent: true,
  });

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.0, 2.5, 4, 4, 4), material);
  group.add(mesh);

  const chips = createChips();
  group.add(chips);

  function setMachining(t: number) {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    mesh.scale.set(
      THREE.MathUtils.lerp(1, 1.04, clamped),
      THREE.MathUtils.lerp(1, 0.6, clamped),
      THREE.MathUtils.lerp(1, 1.04, clamped)
    );
    material.roughness = THREE.MathUtils.lerp(0.7, 0.3, clamped);
    // chip burst peaks mid-machining, settles at both ends
    const burst = Math.sin(clamped * Math.PI);
    (chips.material as THREE.PointsMaterial).opacity = burst * 0.7;
    chips.rotation.y = clamped * Math.PI * 0.6;
  }

  function setOpacity(v: number) {
    group.visible = v > 0.001;
    material.opacity = v;
  }

  return { group, setMachining, setOpacity };
}
