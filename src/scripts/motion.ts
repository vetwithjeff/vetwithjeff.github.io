type MediaWin = { matchMedia: (q: string) => { matches: boolean } };

declare global {
  interface Window {
    __motionReady?: boolean;
  }
}

export function shouldAnimate(win: MediaWin): boolean {
  return !win.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCoarsePointer(win: MediaWin): boolean {
  return win.matchMedia("(pointer: coarse)").matches;
}

export function initMotion(): void {
  if (typeof window === "undefined" || !shouldAnimate(window)) return;
  void start();
}

const jsOn = () => document.documentElement.classList.contains("js");

async function start(): Promise<void> {
  // Sem a classe `js` (timeout de seguranca ja expirou) a pagina fica estatica e visivel.
  if (!jsOn()) return;
  const [
    { default: gsap },
    { ScrollTrigger },
    { default: Lenis },
    { initProgress },
    { initReveal },
    hero,
    counters,
    statement,
    process,
    dose,
    cursor,
    magnetic,
  ] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("lenis"),
    import("./animations/progress"),
    import("./animations/reveal"),
    import("./animations/hero"),
    import("./animations/counters"),
    import("./animations/statement"),
    import("./animations/process"),
    import("./animations/dose"),
    import("./animations/cursor"),
    import("./animations/magnetic"),
  ]);
  if (!jsOn()) return;
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  initProgress(gsap);
  initReveal(gsap, ScrollTrigger);
  hero.init();
  counters.init();
  statement.init();
  process.init();
  dose.init();
  if (!isCoarsePointer(window)) {
    cursor.init();
    magnetic.init();
  }

  window.__motionReady = true;
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);
  void document.fonts?.ready.then(refresh);
  refresh();
}

initMotion();
