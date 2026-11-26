import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const rand = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

export function init(): void {
  for (const el of gsap.utils.toArray<HTMLElement>("[data-count]")) {
    const final = el.dataset.countFinal ?? el.textContent ?? "";
    const state = { p: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: "clamp(top 92%)",
      once: true,
      onEnter: () => {
        // Trava a caixa antes de trocar as letras: largura em px (atribuicao de estilo, nao tween).
        const prev = { display: el.style.display, minWidth: el.style.minWidth, whiteSpace: el.style.whiteSpace };
        if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
        el.style.minWidth = `${el.getBoundingClientRect().width}px`;
        el.style.whiteSpace = "nowrap";
        gsap.to(state, {
          p: 1,
          duration: 1.1,
          ease: "none",
          onUpdate() {
            const settled = Math.floor(state.p * final.length * 1.4);
            el.textContent = [...final].map((c, i) => (i < settled || c === " " ? c : rand())).join("");
          },
          onComplete() {
            el.textContent = final;
            el.style.display = prev.display;
            el.style.minWidth = prev.minWidth;
            el.style.whiteSpace = prev.whiteSpace;
          },
        });
      },
    });
  }
}
