import * as THREE from "three";
import gsap from "gsap";
import { COLORWAYS, type Hub } from "../scene/Hub";
import type { Ring } from "../scene/Ring";

export function initColorPicker(hub: Hub, ring: Ring) {
  const swatches = document.querySelectorAll<HTMLButtonElement>(".swatch");

  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      const key = swatch.dataset.color ?? "slate";
      const target = new THREE.Color(COLORWAYS[key] ?? COLORWAYS.slate);

      const hubFrom = {
        r: hub.metalMaterial.color.r,
        g: hub.metalMaterial.color.g,
        b: hub.metalMaterial.color.b,
      };
      const ringFrom = {
        r: ring.bandMaterial.color.r,
        g: ring.bandMaterial.color.g,
        b: ring.bandMaterial.color.b,
      };

      gsap.to(hubFrom, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration: 0.7,
        ease: "power2.out",
        onUpdate: () => hub.metalMaterial.color.setRGB(hubFrom.r, hubFrom.g, hubFrom.b),
      });
      gsap.to(ringFrom, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration: 0.7,
        ease: "power2.out",
        onUpdate: () => ring.bandMaterial.color.setRGB(ringFrom.r, ringFrom.g, ringFrom.b),
      });

      swatches.forEach((s) => s.classList.remove("active"));
      swatch.classList.add("active");
    });
  });
}
