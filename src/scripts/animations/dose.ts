import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { formatDose } from "../../lib/format";

export function init(): void {
  const el = document.querySelector<HTMLElement>("[data-dose]");
  if (!el) return;
  const target = Number(el.dataset.doseTarget);
  if (!Number.isFinite(target)) return;
  const state = { v: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: "clamp(top 90%)",
    once: true,
    onEnter: () => {
      el.textContent = formatDose(0);
      gsap.to(state, {
        v: target,
        duration: 1.8,
        ease: "power2.out",
        onUpdate() {
          el.textContent = formatDose(state.v);
        },
        onComplete() {
          el.textContent = formatDose(target);
        },
      });
    },
  });
}
