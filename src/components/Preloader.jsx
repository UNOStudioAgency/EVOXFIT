import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { introState, startIntro } from "../lib/intro.js";
import { useLang } from "../lib/i18n.jsx";

/* Abertura: logótipo EVOXFIT e contagem 0→100 com a risca de aviso a encher, só uma vez por sessão.
   No fim a cortina amarela sobe e o site entra em cena (startIntro). */
export default function Preloader({ onDone }) {
  const { tr } = useLang();
  const root = useRef(null);
  const num = useRef(null);
  const bar = useRef(null);
  const [skip] = useState(() => introState.v === "go");
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (skip) { onDone?.(); return; }
    document.documentElement.classList.add("lenis-stopped");
    const o = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        try { sessionStorage.setItem("evox-pre", "1"); } catch (e) {}
        document.documentElement.classList.remove("lenis-stopped");
        setGone(true);
        onDone?.();
      },
    });
    tl.fromTo(".pre-logo", { y: 30, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" })
      .to(o, { v: 100, duration: 1.7, ease: "power2.inOut", onUpdate: () => { if (num.current) num.current.firstChild.nodeValue = String(Math.round(o.v)); } }, 0.1)
      .to(bar.current, { scaleX: 1, duration: 1.7, ease: "power2.inOut" }, 0.1)
      .to(".pre-in", { y: -40, opacity: 0, duration: 0.45, ease: "power2.in" }, "+=.1")
      .to(".pre-curtain", { yPercent: -101, duration: 0.7, ease: "power4.inOut" }, "<.1")
      .set(".pre-curtain", { yPercent: 0, y: 0 })
      .add("rise", "<")
      .to(root.current, { yPercent: -101, duration: 0.8, ease: "power4.inOut" }, "rise")
      .add(() => startIntro(), "rise+=.3");
    return () => { tl.kill(); document.documentElement.classList.remove("lenis-stopped"); };
    // eslint-disable-next-line
  }, []);

  if (skip || gone) return null;
  return (
    <div className="pre" ref={root} role="status" aria-label={tr({ pt: "A carregar", en: "Loading" })}>
      <div className="pre-curtain" />
      <div className="pre-in">
        <img className="pre-logo" src="/img/logo-evoxfit.webp" alt="EVOXFIT" width="200" height="120" />
        <div className="pre-count" aria-hidden="true"><span ref={num}>0</span><small>%</small></div>
        <div className="pre-bar"><i ref={bar} /></div>
        <div className="pre-line">We got this</div>
      </div>
    </div>
  );
}
