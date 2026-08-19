import * as THREE from "three";

export interface Journey {
  group: THREE.Group;
  setOpacity(v: number): void;
  setProgress(t: number): void;
}

export function createJourney(): Journey {
  const group = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.2, 0.4, -1.1),
    new THREE.Vector3(-1.4, 1.0, 0.6),
    new THREE.Vector3(0.4, 0.1, -0.6),
    new THREE.Vector3(1.9, -0.4, 0.9),
    new THREE.Vector3(3.3, 0.0, -0.3),
  ]);

  const tubeGeometry = new THREE.TubeGeometry(curve, 120, 0.006, 8, false);
  const lineMaterial = new THREE.MeshBasicMaterial({
    color: 0x8b8d92,
    transparent: true,
    opacity: 0.35,
  });
  const line = new THREE.Mesh(tubeGeometry, lineMaterial);
  group.add(line);

  const markerMaterial = new THREE.MeshBasicMaterial({
    color: 0xd8b984,
    transparent: true,
    opacity: 1,
  });
  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 20), markerMaterial);
  group.add(marker);
  marker.position.copy(curve.getPointAt(0));

  function setOpacity(v: number) {
    group.visible = v > 0.001;
    lineMaterial.opacity = v * 0.35;
    markerMaterial.opacity = v;
  }

  function setProgress(t: number) {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    marker.position.copy(curve.getPointAt(clamped));
  }

  return { group, setOpacity, setProgress };
}
