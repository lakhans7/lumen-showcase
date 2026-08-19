import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createSceneBundle } from "./scene/Scene";
import { buildScrollTimeline } from "./scroll/timeline";
import { runLoader } from "./ui/loader";
import { initCursor } from "./ui/cursor";
import { initReveals, initNav } from "./ui/reveal";
import { initColorPicker } from "./ui/colorPicker";

gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("scene-canvas") as HTMLCanvasElement;
const bundle = createSceneBundle(canvas);

const lenis = new Lenis({
  duration: 1.1,
  smoothWheel: true,
});
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
  bundle.render();
});
gsap.ticker.lagSmoothing(0);

buildScrollTimeline(bundle);
initCursor();
initReveals();
initNav(lenis);
initColorPicker(bundle.hub, bundle.ring);

runLoader(() => {
  ScrollTrigger.refresh();
});

window.addEventListener("resize", () => {
  bundle.resize();
});
