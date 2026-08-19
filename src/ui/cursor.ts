export function initCursor() {
  const dot = document.querySelector<HTMLDivElement>(".cursor-dot");
  const ring = document.querySelector<HTMLDivElement>(".cursor-ring");
  if (!dot || !ring) return;

  const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const ringPos = { ...target };

  window.addEventListener("mousemove", (e) => {
    target.x = e.clientX;
    target.y = e.clientY;
  });

  function loop() {
    dot!.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
    ringPos.x += (target.x - ringPos.x) * 0.16;
    ringPos.y += (target.y - ringPos.y) * 0.16;
    ring!.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  const interactive = "a, button, .swatch";
  document.addEventListener("mouseover", (e) => {
    if ((e.target as HTMLElement).closest(interactive)) {
      document.body.classList.add("cursor-hover");
    }
  });
  document.addEventListener("mouseout", (e) => {
    if ((e.target as HTMLElement).closest(interactive)) {
      document.body.classList.remove("cursor-hover");
    }
  });
}
