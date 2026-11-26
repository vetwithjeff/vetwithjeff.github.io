import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function init(): void {
  const line = document.querySelector<HTMLElement>("[data-step-line]");
  const steps = document.querySelector<HTMLElement>(".steps");

  if (line && steps) {
    gsap.fromTo(
      line,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 1.2,
        ease: "power2.inOut",
        scrollTrigger: { trigger: steps, start: "clamp(top 80%)", once: true },
        onComplete() {
          line.classList.add("is-in");
          gsap.set(line, { clearProps: "transform" });
        },
      },
    );
  }

  ScrollTrigger.batch("[data-step]", {
    start: "clamp(top 90%)",
    once: true,
    onEnter: (els) =>
      gsap.fromTo(
        els,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          stagger: 0.18,
          overwrite: "auto",
          onComplete() {
            for (const el of els) el.classList.add("is-in");
            gsap.set(els, { clearProps: "opacity,transform" });
          },
        },
      ),
  });
}
