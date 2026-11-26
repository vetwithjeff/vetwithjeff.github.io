import gsap from "gsap";

const INTERACTIVE = "a, button, [data-magnetic], summary, select, input, textarea";

export function init(): void {
  if (document.getElementById("cursor")) return;
  const ring = document.createElement("div");
  ring.id = "cursor";
  ring.setAttribute("aria-hidden", "true");
  document.body.append(ring);
  gsap.set(ring, { xPercent: -50, yPercent: -50, x: -100, y: -100 });

  const moveX = gsap.quickTo(ring, "x", { duration: 0.35, ease: "power3.out" });
  const moveY = gsap.quickTo(ring, "y", { duration: 0.35, ease: "power3.out" });

  window.addEventListener(
    "pointermove",
    (e) => {
      ring.classList.add("is-visible");
      moveX(e.clientX);
      moveY(e.clientY);
    },
    { passive: true },
  );
  document.addEventListener("pointerover", (e) => {
    const hit = (e.target as Element | null)?.closest?.(INTERACTIVE);
    gsap.to(ring, { scale: hit ? 1.9 : 1, duration: 0.3, ease: "power2.out", overwrite: "auto" });
  });
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("is-visible"));
}
