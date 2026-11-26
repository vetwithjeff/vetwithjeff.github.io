import type { gsap as Gsap } from "gsap";

export function initProgress(gsap: typeof Gsap): void {
  const bar = document.createElement("div");
  bar.id = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);
  gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
  gsap.to(bar, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: {
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
    },
  });
}
