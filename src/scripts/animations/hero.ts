import gsap from "gsap";

function done(els: Element[]): void {
  for (const el of els) el.classList.add("is-in");
  gsap.set(els, { clearProps: "opacity,transform" });
}

export function init(): void {
  const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]");
  const underline = document.querySelector<HTMLElement>("[data-hero-underline]");
  const badge = document.querySelector<HTMLElement>("[data-badge]");
  const frame = document.querySelector<HTMLElement>("[data-parallax]");

  const tl = gsap.timeline({ defaults: { ease: "power3.out", overwrite: "auto" } });
  if (lines.length) {
    tl.fromTo(
      lines,
      { opacity: 0, y: 48 },
      { opacity: 1, y: 0, duration: 0.9, stagger: 0.16, onComplete: () => done(lines) },
    );
  }
  if (underline) {
    tl.fromTo(
      underline,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.9, ease: "power2.inOut", onComplete: () => done([underline]) },
      "-=0.2",
    );
  }
  if (badge) {
    tl.fromTo(
      badge,
      { opacity: 0, scale: 0.6, y: 12 },
      { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: "back.out(1.8)", onComplete: () => done([badge]) },
      "-=0.4",
    );
  }

  // O retrato desce um pouco mais devagar que a pagina; so y, sem estourar a largura.
  if (frame) {
    gsap.fromTo(
      frame,
      { y: 0 },
      {
        y: 36,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      },
    );
  }
}
