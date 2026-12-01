import { createContext, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Ctx = createContext(null);
export const useLenis = () => useContext(Ctx);

/* Lenis (scroll suave) ligado ao ticker do GSAP, para o ScrollTrigger e o Lenis andarem sempre ao mesmo ritmo. */
export function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const l = new Lenis({
      duration: reduce ? 0.01 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.25,
    });
    ref.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (time) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    window.__lenis = l;
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      window.__lenis = null;
    };
  }, []);

  return <Ctx.Provider value={lenis}>{children}</Ctx.Provider>;
}
