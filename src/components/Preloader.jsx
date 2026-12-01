import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

/* Abertura: contador 0→100 com a risca de aviso a encher, só uma vez por sessão */
export default function Preloader({ onDone }) {
  const root = useRef(null);
  const num = useRef(null);
  const bar = useRef(null);
  const [skip] = useState(() => {
    try { return sessionStorage.getItem("evox-pre") === "1" || window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  });

  useEffect(() => {
    if (skip) { onDone?.(); return; }
    document.documentElement.classList.add("lenis-stopped");
    const o = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        try { sessionStorage.setItem("evox-pre", "1"); } catch (e) {}
        document.documentElement.classList.remove("lenis-stopped");
        onDone?.();
      },
    });
    tl.fromTo(".pre-logo", { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .8, ease: "power3.out" })
      .to(o, { v: 100, duration: 1.7, ease: "power2.inOut", onUpdate: () => { if (num.current) num.current.firstChild.nodeValue = String(Math.round(o.v)); } }, 0.1)
      .to(bar.current, { scaleX: 1, duration: 1.7, ease: "power2.inOut" }, 0.1)
      .to(".pre-in", { y: -40, opacity: 0, duration: .45, ease: "power2.in" }, "+=.1")
      .to(".pre-curtain", { yPercent: -101, duration: .7, ease: "power4.inOut" }, "<.1")
      .set(".pre-curtain", { yPercent: 0, y: 0 })
      .to(root.current, { yPercent: -101, duration: .8, ease: "power4.inOut" }, "<");
    return () => tl.kill();
    // eslint-disable-next-line
  }, []);

  if (skip) return null;
  return (
    <div className="pre" ref={root} role="status" aria-label="A carregar">
      <div className="pre-curtain" />
      <div className="pre-in">
        <img className="pre-logo" src="/img/logo-evoxfit.png" alt="EVOXFIT" width="200" height="120" />
        <div className="pre-count" aria-hidden="true"><span ref={num}>0</span><small>%</small></div>
        <div className="pre-bar"><i ref={bar} /></div>
        <div className="pre-line">We got this</div>
      </div>
    </div>
  );
}
