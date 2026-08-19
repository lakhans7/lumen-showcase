export function runLoader(onDone: () => void) {
  const loader = document.getElementById("loader")!;
  const fill = loader.querySelector<HTMLDivElement>(".loader-bar-fill")!;
  const pct = loader.querySelector<HTMLSpanElement>(".loader-pct")!;

  let progress = 0;
  const start = performance.now();
  const duration = 1100;

  function tick(now: number) {
    const elapsed = now - start;
    progress = Math.min(1, elapsed / duration);
    // ease-out so the bar feels like it's "finding" its pace
    const eased = 1 - Math.pow(1 - progress, 3);
    const displayPct = Math.round(eased * 100);
    fill.style.width = `${displayPct}%`;
    pct.textContent = `${displayPct}%`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      loader.classList.add("hidden");
      window.setTimeout(onDone, 300);
    }
  }

  requestAnimationFrame(tick);
}
