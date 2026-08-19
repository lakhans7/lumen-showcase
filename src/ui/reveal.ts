import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export function initReveals() {
  const panels = document.querySelectorAll<HTMLElement>(".panel");

  panels.forEach((panel) => {
    const items = panel.querySelectorAll<HTMLElement>(".reveal");
    if (!items.length) return;

    gsap.to(items, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: {
        trigger: panel,
        start: "top 72%",
        toggleActions: "play none none reverse",
      },
    });
  });
}

export function initNav(lenis: Lenis) {
  document.querySelectorAll<HTMLAnchorElement>('.site-header nav a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const id = link.getAttribute("href");
      if (!id) return;
      const el = document.querySelector<HTMLElement>(id);
      if (el) lenis.scrollTo(el, { duration: 1.4 });
    });
  });
}
