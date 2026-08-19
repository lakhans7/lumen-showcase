import * as THREE from "three";
import gsap from "gsap";
import { COLORWAYS, type Product } from "../scene/Product";

export function initColorPicker(product: Product) {
  const swatches = document.querySelectorAll<HTMLButtonElement>(".swatch");

  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      const key = swatch.dataset.color ?? "slate";
      const target = new THREE.Color(COLORWAYS[key] ?? COLORWAYS.slate);
      const from = { r: product.metalMaterial.color.r, g: product.metalMaterial.color.g, b: product.metalMaterial.color.b };

      gsap.to(from, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration: 0.7,
        ease: "power2.out",
        onUpdate: () => {
          product.metalMaterial.color.setRGB(from.r, from.g, from.b);
        },
      });

      swatches.forEach((s) => s.classList.remove("active"));
      swatch.classList.add("active");
    });
  });
}
