import * as THREE from "three";

interface ExplodePart {
  mesh: THREE.Object3D;
  rest: THREE.Vector3;
  exploded: THREE.Vector3;
  restRot: THREE.Euler;
  explodedRot: THREE.Euler;
}

export interface Ring {
  group: THREE.Group;
  bandMaterial: THREE.MeshPhysicalMaterial;
  contactMaterial: THREE.MeshStandardMaterial;
  setExplode(t: number): void;
  setColor(hex: number): void;
  setOpacity(v: number): void;
  setChargeGlow(v: number): void;
}

export function createRing(): Ring {
  const group = new THREE.Group();
  const parts: ExplodePart[] = [];
  const materials: THREE.Material[] = [];

  const bandMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xd9dbe0,
    metalness: 1,
    roughness: 0.22,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.4,
    transparent: true,
  });
  materials.push(bandMaterial);

  const batteryMaterial = new THREE.MeshStandardMaterial({
    color: 0x1f6b4a,
    emissive: 0x0f4a30,
    emissiveIntensity: 0.3,
    roughness: 0.5,
    metalness: 0.3,
    transparent: true,
  });
  materials.push(batteryMaterial);

  const chipMaterial = new THREE.MeshStandardMaterial({
    color: 0x0d1f16,
    emissive: 0x0a3322,
    emissiveIntensity: 0.25,
    roughness: 0.55,
    metalness: 0.2,
    transparent: true,
  });
  materials.push(chipMaterial);

  const contactMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8b984,
    emissive: 0xd8b984,
    emissiveIntensity: 0,
    roughness: 0.35,
    metalness: 0.6,
    transparent: true,
  });
  materials.push(contactMaterial);

  // --- band -------------------------------------------------------------
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 32, 96), bandMaterial);
  group.add(band);

  // --- charging contact (inner face disc) --------------------------------
  const contact = new THREE.Mesh(new THREE.CircleGeometry(0.08, 32), contactMaterial);
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0, -0.09, 0.5);
  group.add(contact);

  // --- battery arc (hidden inside band at rest) --------------------------
  const batteryArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.05, 12, 48, Math.PI * 0.7),
    batteryMaterial
  );
  batteryArc.position.set(0, 0, 0);
  group.add(batteryArc);
  parts.push({
    mesh: batteryArc,
    rest: new THREE.Vector3(0, 0, 0),
    exploded: new THREE.Vector3(1.1, 0.35, 0),
    restRot: new THREE.Euler(0, 0, 0),
    explodedRot: new THREE.Euler(0, Math.PI * 0.3, 0.4),
  });

  // --- sensor chip --------------------------------------------------------
  const sensorChip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.1), chipMaterial);
  sensorChip.position.set(0, -0.08, 0.48);
  group.add(sensorChip);
  parts.push({
    mesh: sensorChip,
    rest: new THREE.Vector3(0, -0.08, 0.48),
    exploded: new THREE.Vector3(-1.1, -0.3, 0.4),
    restRot: new THREE.Euler(0, 0, 0),
    explodedRot: new THREE.Euler(0.3, Math.PI * 0.2, 0),
  });

  // --- outer shell half (splits away to reveal the above) -----------------
  const shellHalf = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.093, 16, 48, Math.PI),
    bandMaterial
  );
  shellHalf.rotation.y = Math.PI;
  group.add(shellHalf);
  parts.push({
    mesh: shellHalf,
    rest: new THREE.Vector3(0, 0, 0),
    exploded: new THREE.Vector3(0, 0.9, 0),
    restRot: new THREE.Euler(0, Math.PI, 0),
    explodedRot: new THREE.Euler(0, Math.PI, 0.5),
  });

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
    bandMaterial.color.set(hex);
  }

  function setOpacity(v: number) {
    group.visible = v > 0.001;
    for (const mat of materials) {
      (mat as THREE.MeshStandardMaterial).opacity = v;
    }
  }

  function setChargeGlow(v: number) {
    contactMaterial.emissiveIntensity = v;
  }

  return { group, bandMaterial, contactMaterial, setExplode, setColor, setOpacity, setChargeGlow };
}
