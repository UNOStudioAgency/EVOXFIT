import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { introState, startIntro } from "../lib/intro.js";
import { useLang } from "../lib/i18n.jsx";

/* Abertura "24 H": um relógio sobe de 00 a 24 entre duas fitas de aviso, o logótipo bate no ecrã
   e seis persianas abrem como a porta do ginásio, revelando a visita 3D. Uma vez por sessão; pode saltar-se. */
const UNITS = [...Array(10).keys(), ...Array(10).keys(), 0, 1, 2, 3, 4];
const TAPE = Array.from({ length: 14 }, (_, i) => i);

export default function Preloader({ onDone }) {
  const { tr } = useLang();
  const root = useRef(null);
  const tl = useRef(null);
  const [skip] = useState(() => introState.v === "go");
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (skip) { onDone?.(); return; }
    const el = root.current;
    const q = gsap.utils.selector(el);
    document.documentElement.classList.add("lenis-stopped");
    const H = () => el.querySelector(".reel b").getBoundingClientRect().height;
    const o = { p: 0 };
    const draw = () => {
      const h = H();
      const dec = Math.floor(o.p / 10), frac = o.p - dec * 10;
      const tens = dec + Math.min(1, Math.max(0, frac - 9));
      gsap.set(q(".reel--u .reel-in"), { y: -o.p * h });
      gsap.set(q(".reel--t .reel-in"), { y: -tens * h });
    };
    gsap.set(q(".pre-tape--a"), { rotation: -4 });
    gsap.set(q(".pre-tape--b"), { rotation: 4 });
    gsap.set(q(".pre-tape--a"), { xPercent: -110 });
    gsap.set(q(".pre-tape--b"), { xPercent: 110 });
    gsap.set(q(".pre-logo"), { autoAlpha: 0 });
    gsap.set(q(".pre-clock"), { autoAlpha: 0, scale: 0.9 });
    gsap.set(q(".pre-top, .pre-bot"), { autoAlpha: 0 });
    draw();

    const t = gsap.timeline({
      onComplete: () => {
        try { sessionStorage.setItem("evox-pre", "1"); } catch (e) {}
        document.documentElement.classList.remove("lenis-stopped");
        setGone(true);
        onDone?.();
      },
    });
    tl.current = t;
    t.to(q(".pre-tape--a"), { xPercent: 0, duration: 1, ease: "expo.out" }, 0)
      .to(q(".pre-tape--b"), { xPercent: 0, duration: 1, ease: "expo.out" }, 0.08)
      .to(q(".pre-top, .pre-bot"), { autoAlpha: 1, duration: 0.6 }, 0.2)
      .to(q(".pre-clock"), { autoAlpha: 1, scale: 1, duration: 0.7, ease: "power3.out" }, 0.15)
      .to(o, { p: 24, duration: 1.5, ease: "power3.inOut", onUpdate: draw }, 0.35)
      // 24: impacto
      .addLabel("hit", ">")
      .to(q(".pre-flash"), { opacity: 0.95, duration: 0.07 }, "hit")
      .to(q(".pre-flash"), { opacity: 0, duration: 0.5, ease: "power2.out" }, "hit+=.07")
      .to(q(".pre-clock"), { scale: 1.18, autoAlpha: 0.12, duration: 0.6, ease: "expo.out" }, "hit")
      .fromTo(q(".pre-logo"), { autoAlpha: 0, scale: 2.6, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.2)" }, "hit")
      .fromTo(q(".pre-in"), { x: 0 }, { keyframes: { x: [0, -14, 12, -8, 5, 0] }, duration: 0.4, ease: "none" }, "hit")
      .fromTo(q(".pre-slogan"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, "hit+=.2")
      // saída: persianas
      .addLabel("exit", "+=.45")
      .add(() => startIntro(), "exit+=.28")
      .to(q(".pre-in, .pre-top, .pre-bot"), { autoAlpha: 0, scale: 1.08, duration: 0.45, ease: "power2.in" }, "exit")
      .to(q(".pre-tape--a"), { xPercent: 115, duration: 0.7, ease: "power4.in" }, "exit")
      .to(q(".pre-tape--b"), { xPercent: -115, duration: 0.7, ease: "power4.in" }, "exit")
      .to(q(".pre-slats i"), { scaleY: 0, duration: 0.9, ease: "power4.inOut", stagger: { each: 0.07, from: "center" } }, "exit+=.2");

    return () => { t.kill(); document.documentElement.classList.remove("lenis-stopped"); };
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (skip) return;
    const k = (e) => { if (e.key === "Escape" || e.key === "Enter") saltar(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [skip]);

  const saltar = () => {
    const t = tl.current;
    if (!t || t.time() >= t.labels.exit) return;
    gsap.to(t, { time: t.labels.exit, duration: 0.35, ease: "power2.out" });
  };

  if (skip || gone) return null;
  return (
    <div className="pre" ref={root} role="status" aria-label={tr({ pt: "A carregar", en: "Loading" })}>
      <div className="pre-slats" aria-hidden="true">{TAPE.slice(0, 6).map((i) => <i key={i} style={{ transformOrigin: i % 2 ? "top" : "bottom" }} />)}</div>
      {["a", "b"].map((k) => (
        <div className={`pre-tape pre-tape--${k}`} key={k} aria-hidden="true">
          <div className="pre-tape-in">{TAPE.map((i) => <span key={i}>WE GOT THIS<em>✕</em></span>)}</div>
        </div>
      ))}
      <div className="pre-in">
        <div className="pre-clock" aria-hidden="true">
          <span className="reel reel--t"><span className="reel-in">{[0, 1, 2].map((n) => <b key={n}>{n}</b>)}</span></span>
          <span className="reel reel--u"><span className="reel-in">{UNITS.map((n, i) => <b key={i}>{n}</b>)}</span></span>
          <span className="pre-h">H</span>
        </div>
        <img className="pre-logo" src="/img/logo-evoxfit.webp" alt="EVOXFIT" width="320" height="192" />
        <p className="pre-slogan">{tr({ pt: "Aberto 24 horas", en: "Open 24 hours" })} · We got this</p>
      </div>
      <div className="pre-flash" aria-hidden="true" />
      <div className="pre-top"><span>EVOXFIT Fitness Health Club</span><button type="button" className="pre-skip" onClick={saltar}>{tr({ pt: "Saltar", en: "Skip" })} · Esc</button></div>
      <div className="pre-bot"><span>Maia · Aveiro</span><span>Excellence Without Borders</span></div>
    </div>
  );
}
