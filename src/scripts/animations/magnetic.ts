import gsap from "gsap";

const PULL = 0.28;

export function init(): void {
  for (const el of gsap.utils.toArray<HTMLElement>("[data-magnetic]")) {
    const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * PULL);
      y((e.clientY - (r.top + r.height / 2)) * PULL);
    });
    el.addEventListener("pointerleave", () => {
      x(0);
      y(0);
    });
  }
}
