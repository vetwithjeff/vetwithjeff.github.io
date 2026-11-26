import gsap from "gsap";

export function init(): void {
  const words = gsap.utils.toArray<HTMLElement>("[data-statement-word]");
  const host = document.querySelector<HTMLElement>(".statement");
  if (!words.length || !host) return;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: host, start: "top 80%", end: "bottom 55%", scrub: 0.6 },
    onComplete: () => {
      gsap.set(words, { clearProps: "opacity,transform" });
    },
  });
  tl.fromTo(
    words,
    { opacity: 0.12, y: 36 },
    { opacity: 1, y: 0, duration: 1, stagger: 0.12 },
  );
}
