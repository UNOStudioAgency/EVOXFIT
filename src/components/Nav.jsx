import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "../lib/smooth.jsx";

const Ctx = createContext({ go: () => {} });
export const useGo = () => useContext(Ctx).go;

/* Transição entre páginas: cortinas amarelas e pretas que varrem o ecrã (GSAP) */
export function NavProvider({ children }) {
  const navigate = useNavigate();
  const loc = useLocation();
  const lenis = useLenis();
  const wipe = useRef(null);
  const busy = useRef(false);
  const label = useRef("");

  const go = useCallback((to, text) => {
    if (busy.current) return;
    if (to === loc.pathname + loc.search) { lenis?.scrollTo(0, { duration: 1.2 }); return; }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = wipe.current;
    if (reduce || !el) { navigate(to); window.scrollTo(0, 0); return; }
    busy.current = true;
    label.current = text || "WE GOT THIS";
    const rows = el.querySelectorAll("i");
    const b = el.querySelector("b");
    b.textContent = label.current;
    gsap.set(el, { visibility: "visible" });
    gsap.set(rows, { scaleX: 0, transformOrigin: "left center" });
    gsap.timeline()
      .to(rows, { scaleX: 1, duration: 0.55, ease: "power4.inOut", stagger: 0.05 })
      .to(b, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, "-=.25")
      .add(() => {
        navigate(to);
        lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
      })
      .to({}, { duration: 0.3 })
      .set(rows, { transformOrigin: "right center" })
      .to(b, { opacity: 0, duration: 0.2 }, "<")
      .to(rows, { scaleX: 0, duration: 0.55, ease: "power4.inOut", stagger: 0.05 })
      .set(el, { visibility: "hidden" })
      .add(() => { busy.current = false; ScrollTrigger.refresh(); });
  }, [navigate, loc, lenis]);

  // se alguém chegar por voltar/avançar do browser
  useEffect(() => { ScrollTrigger.refresh(); }, [loc.pathname]);

  return (
    <Ctx.Provider value={{ go }}>
      {children}
      <div className="wipe" ref={wipe} aria-hidden="true">
        <i /><i /><i /><i /><i /><b />
      </div>
    </Ctx.Provider>
  );
}

/* Ligação interna com a transição */
export function TLink({ to, label, children, onClick, ...rest }) {
  const go = useGo();
  return (
    <a
      href={to}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(to, label);
      }}
    >
      {children}
    </a>
  );
}
