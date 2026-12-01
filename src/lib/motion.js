import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Efeitos de deslize reutilizáveis dentro de uma página.
   .rv             → sobe e aparece (em lotes)
   [data-parallax] → desloca-se suavemente ao deslizar (valor = % da altura)
   .mask-img       → imagem revelada por máscara + zoom a assentar
   [data-line]     → linha que se desenha (scaleX)
   [data-count]    → número que sobe (data-dec = casas decimais)   */
export function useScrollFx(ref, deps = []) {
  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const reduce = reduceMotion();
      if (reduce) { gsap.set(root.querySelectorAll(".rv"), { opacity: 1 }); return; }

      const rv = gsap.utils.toArray(root.querySelectorAll(".rv"));
      if (rv.length) {
        ScrollTrigger.batch(rv, {
          start: "top 90%",
          once: true,
          onEnter: (els) => gsap.fromTo(els, { y: 56, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "power3.out", stagger: 0.09, overwrite: true }),
        });
      }

      gsap.utils.toArray(root.querySelectorAll("[data-parallax]")).forEach((el) => {
        const v = parseFloat(el.dataset.parallax) || 10;
        gsap.fromTo(el, { yPercent: -v }, { yPercent: v, ease: "none", scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true } });
      });

      gsap.utils.toArray(root.querySelectorAll(".mask-img")).forEach((el) => {
        const img = el.querySelector("img");
        gsap.fromTo(el, { clipPath: "inset(14% 14% 14% 14% round 26px)" }, { clipPath: "inset(0% 0% 0% 0% round 26px)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: true } });
        if (img) gsap.fromTo(img, { scale: 1.35 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "bottom 30%", scrub: true } });
      });

      gsap.utils.toArray(root.querySelectorAll("[data-count]")).forEach((el) => {
        const to = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.dec || "0", 10);
        const o = { v: 0 };
        ScrollTrigger.create({
          trigger: el, start: "top 90%", once: true,
          onEnter: () => gsap.to(o, { v: to, duration: 1.8, ease: "power3.out", onUpdate: () => { el.textContent = o.v.toFixed(dec).replace(".", ","); } }),
        });
        el.textContent = (0).toFixed(dec).replace(".", ",");
      });

      gsap.utils.toArray(root.querySelectorAll("[data-bar]")).forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: parseFloat(el.dataset.bar), duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 95%", once: true } });
      });
    },
    { scope: ref, dependencies: deps, revertOnUpdate: true }
  );
}

/* O JS arranca antes de pintar: marca o <html> para o CSS esconder os .rv até o GSAP os mostrar */
if (typeof document !== "undefined") document.documentElement.classList.add("js");
