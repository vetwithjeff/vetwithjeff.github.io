import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ST } from "gsap/ScrollTrigger";

export function initReveal(gsap: typeof Gsap, ScrollTrigger: typeof ST): void {
  ScrollTrigger.batch("[data-reveal]", {
    start: "clamp(top 92%)",
    once: true,
    onEnter: (els) =>
      gsap.to(els, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.08,
        overwrite: "auto",
        onComplete() {
          for (const el of els) {
            el.classList.add("is-revealed");
            gsap.set(el, { clearProps: "opacity,transform" });
          }
        },
      }),
  });
}
