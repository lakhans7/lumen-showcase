import * as THREE from "three";

export const COLORWAYS: Record<string, number> = {
  slate: 0x8b93a1,
  champagne: 0xd8b984,
  graphite: 0x3a3d42,
};

const ACCENT = 0xd8b984;

interface ExplodePart {
  mesh: THREE.Object3D;
  rest: THREE.Vector3;
  exploded: THREE.Vector3;
  restRot: THREE.Euler;
  explodedRot: THREE.Euler;
}

export interface Hub {
  group: THREE.Group;
  metalMaterial: THREE.MeshPhysicalMaterial;
  glowRingMaterial: THREE.MeshStandardMaterial;
  dockPoint: THREE.Object3D;
  setExplode(t: number): void;
  setColor(hex: number): void;
  setGlowIntensity(v: number): void;
  setOpacity(v: number): void;
}

export function createHub(): Hub {
  const group = new THREE.Group();
  const parts: ExplodePart[] = [];
  const materials: THREE.Material[] = [];

  const metalMaterial = new THREE.MeshPhysicalMaterial({
    color: COLORWAYS.slate,
    metalness: 1,
    roughness: 0.28,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.3,
    transparent: true,
  });
  materials.push(metalMaterial);

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.05,
    transmission: 1,
    thickness: 0.6,
    ior: 1.45,
    clearcoat: 1,
    envMapIntensity: 1.6,
    transparent: true,
  });
  materials.push(glassMaterial);

  const glowRingMaterial = new THREE.MeshStandardMaterial({
    color: ACCENT,
    emissive: ACCENT,
    emissiveIntensity: 0.6,
    roughness: 0.4,
    metalness: 0.2,
    transparent: true,
  });
  materials.push(glowRingMaterial);

  const coilMaterial = new THREE.MeshStandardMaterial({
    color: 0xb87333,
    emissive: 0xb87333,
    emissiveIntensity: 0.15,
    roughness: 0.35,
    metalness: 0.8,
    transparent: true,
  });
  materials.push(coilMaterial);

  const pcbMaterial = new THREE.MeshStandardMaterial({
    color: 0x0d1f16,
    emissive: 0x0a3322,
    emissiveIntensity: 0.25,
    roughness: 0.6,
    metalness: 0.1,
    transparent: true,
  });
  materials.push(pcbMaterial);

  // --- body -----------------------------------------------------------
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.34, 0.6, 96, 1),
    metalMaterial
  );
  body.position.set(0, 0, 0);
  group.add(body);

  // --- glass cap --------------------------------------------------------
  const glassCap = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 96, 48, 0, Math.PI * 2, 0, Math.PI * 0.5),
    glassMaterial
  );
  glassCap.scale.set(1, 0.28, 1);
  glassCap.position.set(0, 0.3, 0);
  group.add(glassCap);
  parts.push({
    mesh: glassCap,
    rest: new THREE.Vector3(0, 0.3, 0),
    exploded: new THREE.Vector3(0, 1.05, 0),
    restRot: new THREE.Euler(0, 0, 0),
    explodedRot: new THREE.Euler(0, Math.PI * 0.4, 0),
  });

  // --- dock point (where the smart ring magnetically lands) --------------
  const dockPoint = new THREE.Object3D();
  dockPoint.position.set(0, 0.32, 0);
  group.add(dockPoint);

  // --- accent light ring ---------------------------------------------------
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.035, 16, 128), glowRingMaterial);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.set(0, -0.29, 0);
  group.add(glowRing);
  parts.push({
    mesh: glowRing,
    rest: new THREE.Vector3(0, -0.29, 0),
    exploded: new THREE.Vector3(0, -0.95, 0),
    restRot: new THREE.Euler(Math.PI / 2, 0, 0),
    explodedRot: new THREE.Euler(Math.PI / 2, 0, 0),
  });

  // --- coil -----------------------------------------------------------
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.085, 16, 64), coilMaterial);
  coil.rotation.x = Math.PI / 2;
  coil.position.set(0, -0.14, 0);
  group.add(coil);
  parts.push({
    mesh: coil,
    rest: new THREE.Vector3(0, -0.14, 0),
    exploded: new THREE.Vector3(0, -1.35, 0),
    restRot: new THREE.Euler(Math.PI / 2, 0, 0),
    explodedRot: new THREE.Euler(Math.PI / 2, 0, Math.PI * 0.25),
  });

  // --- pcb --------------------------------------------------------------
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.5), pcbMaterial);
  pcb.position.set(0, -0.05, 0);
  group.add(pcb);
  parts.push({
    mesh: pcb,
    rest: new THREE.Vector3(0, -0.05, 0),
    exploded: new THREE.Vector3(0, -1.75, 0),
    restRot: new THREE.Euler(0, 0, 0),
    explodedRot: new THREE.Euler(0, Math.PI * 0.15, 0),
  });

  // --- pins ---------------------------------------------------------------
  const pinCount = 6;
  for (let i = 0; i < pinCount; i++) {
    const angle = (i / pinCount) * Math.PI * 2;
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.3, 12),
      metalMaterial
    );
    const restPos = new THREE.Vector3(Math.cos(angle) * 1.0, -0.16, Math.sin(angle) * 1.0);
    const explodedPos = new THREE.Vector3(
      Math.cos(angle) * 2.1,
      -1.05,
      Math.sin(angle) * 2.1
    );
    pin.position.copy(restPos);
    group.add(pin);
    parts.push({
      mesh: pin,
      rest: restPos,
      exploded: explodedPos,
      restRot: new THREE.Euler(0, 0, 0),
      explodedRot: new THREE.Euler(Math.random() * 0.6, Math.random() * 0.6, Math.random() * 0.6),
    });
  }

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = false;
      obj.receiveShadow = false;
    }
  });

  function setExplode(t: number) {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    for (const part of parts) {
      part.mesh.position.lerpVectors(part.rest, part.exploded, clamped);
      part.mesh.rotation.set(
        THREE.MathUtils.lerp(part.restRot.x, part.explodedRot.x, clamped),
        THREE.MathUtils.lerp(part.restRot.y, part.explodedRot.y, clamped),
        THREE.MathUtils.lerp(part.restRot.z, part.explodedRot.z, clamped)
      );
    }
  }

  function setColor(hex: number) {
    metalMaterial.color.set(hex);
  }

  function setGlowIntensity(v: number) {
    glowRingMaterial.emissiveIntensity = v;
  }

  function setOpacity(v: number) {
    group.visible = v > 0.001;
    for (const mat of materials) {
      (mat as THREE.MeshStandardMaterial).opacity = v;
    }
  }

  return {
    group,
    metalMaterial,
    glowRingMaterial,
    dockPoint,
    setExplode,
    setColor,
    setGlowIntensity,
    setOpacity,
  };
}
