import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { TLink } from "../Nav.jsx";
import { Arrow, Pin } from "../Icons.jsx";
import { useLang } from "../../lib/i18n.jsx";
import { reduceMotion } from "../../lib/motion.js";
import { onIntro } from "../../lib/intro.js";
import { waLink } from "../../data/site.js";

const INTRO = 0.2;

export default function Hero3D({ club }) {
  const { lang, tr } = useLang();
  const root = useRef(null);
  const gl = useRef(null);
  const state = useRef({ idx: -2 });
  const entered = useRef(false);
  const sync = useRef(() => {});

  const steps = [
    { core: "24H", l: { pt: "acesso diário", en: "daily access" }, h: { pt: "Aberto 24 horas.", en: "Open 24 hours." }, a: { pt: "Todos os dias.", en: "Every day." }, p: { pt: "Entre a qualquer hora, sete dias por semana. A receção tem horário próprio e fora dele o acesso é autónomo.", en: "Come in at any hour, seven days a week. Reception has its own hours and outside them access is self-service." } },
    { core: "4", l: { pt: "zonas", en: "zones" }, h: { pt: "Quatro zonas.", en: "Four zones." }, a: { pt: "Um só clube.", en: "One club." }, p: { pt: "Entrada, máquinas, sala de aulas e sauna. Tudo debaixo do mesmo teto.", en: "Entrance, machines, class room and sauna. All under one roof." } },
    { core: tr({ pt: "AULAS", en: "CLASSES" }), l: { pt: "de grupo", en: "group" }, h: { pt: "Aulas de grupo.", en: "Group classes." }, a: { pt: "Todas as semanas.", en: "Every week." }, p: { pt: "Funcional, Pump, HIIT, Pilates e mais. O horário é atualizado pela própria equipa.", en: "Functional, Pump, HIIT, Pilates and more. The timetable is kept up to date by the team itself." }, to: "aulas", cta: { pt: "Ver horário", en: "See timetable" } },
    club.nota
      ? { core: String(club.nota).replace(".", ","), l: { pt: "no Google", en: "on Google" }, h: { pt: "Avaliado por", en: "Rated by" }, a: { pt: "quem treina.", en: "those who train." }, p: { pt: `Nota média dos sócios no Google, com ${club.avaliacoes} avaliações.`, en: `Average member rating on Google, from ${club.avaliacoes} reviews.` } }
      : { core: "QR", l: { pt: "entrada autónoma", en: "self-service entry" }, h: { pt: "Entre quando", en: "Come in when" }, a: { pt: "quiser.", en: "you want." }, p: { pt: "QR code na app, cartão ou pulseira. Sem esperar pela receção.", en: "App QR code, card or wristband. No waiting for reception." } },
    { core: "1.º", l: { pt: "primeiro passo", en: "first step" }, h: { pt: "Marque a sua", en: "Book your" }, a: { pt: "visita.", en: "visit." }, p: { pt: "Escolha o dia e a hora. Confirmamos por mensagem e recebemo-lo no ginásio.", en: "Pick the day and time. We confirm by message and welcome you at the gym." }, to: "marcar", cta: { pt: "Marcar visita", en: "Book a visit" } },
  ];
  const N = steps.length;
  const W = (1 - INTRO) / N;

  useEffect(() => {
    let stop, dead = false;
    import("../../lib/gym3d.js").then((m) => { if (!dead) stop = m.mountGym3D(root.current, gl.current, { club: club.cidade }); });
    return () => { dead = true; if (stop) stop(); };
  }, [club.cidade]);

  useGSAP(() => {
    const el = root.current;
    const caps = gsap.utils.toArray(".hero3d-cap");
    const intro = el.querySelector(".hero3d-intro");
    const core = el.querySelector(".hud-core");
    const label = el.querySelector(".hud-label");
    const dots = gsap.utils.toArray(".hud-steps i");
    gsap.set(caps, { autoAlpha: 0 });
    const show = (node) => node && gsap.fromTo(node, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", overwrite: true });
    const hide = (node) => node && gsap.to(node, { autoAlpha: 0, y: -26, duration: 0.35, ease: "power2.in", overwrite: true });
    const apply = (i) => {
      if (state.current.idx === i) return;
      const prev = state.current.idx;
      state.current.idx = i;
      if (prev === -1) hide(intro); else if (prev >= 0) hide(caps[prev]);
      if (i === -1) show(intro); else show(caps[i]);
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
      const s = i < 0 ? { core: club.cidade, l: "EVOXFIT · 24H" } : { core: steps[i].core, l: tr(steps[i].l) };
      gsap.timeline().to([core, label], { autoAlpha: 0, y: -14, duration: 0.2 }).add(() => { core.textContent = s.core; label.textContent = s.l; core.classList.toggle("long", s.core.length > 3); }).fromTo([core, label], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.05 });
    };
    const upd = (self) => { if (!entered.current) return; const p = self.progress; apply(p < INTRO ? -1 : Math.min(N - 1, Math.floor((p - INTRO) / W))); };
    const st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: upd });
    sync.current = () => { state.current.idx = -2; upd(st); };
    if (entered.current) sync.current();
  }, { scope: root, dependencies: [lang, club.id] });

  /* Entrada do hero: só começa quando as persianas da abertura abrem. */
  useGSAP(() => {
    const el = root.current;
    entered.current = false;
    state.current.idx = -2;
    const intro = el.querySelector(".hero3d-intro");
    const chars = [];
    const split = [...el.querySelectorAll(".hl-in")].map((n) => SplitText.create(n, { type: "chars" }));
    split.forEach((sp) => chars.push(...sp.chars));
    const finish = () => {
      entered.current = true;
      state.current.idx = -1;
      ScrollTrigger.refresh();
      const st = ScrollTrigger.getAll().find((t) => t.trigger === el);
      if (st && st.progress > INTRO) sync.current();
    };
    if (reduceMotion()) { finish(); return () => split.forEach((sp) => sp.revert()); }
    gsap.set(intro, { autoAlpha: 0 });
    gsap.set(el.querySelectorAll(".hero3d-tag, .hero3d-hint, .hero3d-hud"), { autoAlpha: 0 });
    let tl;
    const off = onIntro(() => {
      tl = gsap.timeline({ delay: 0.45, onComplete: finish });
      tl.set(intro, { autoAlpha: 1 }, 0)
        .from(el.querySelector(".hero3d-intro .eyebrow"), { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, 0)
        .from(chars, { yPercent: 125, rotate: 7, duration: 1.15, ease: "expo.out", stagger: 0.05 }, 0.1)
        .fromTo(el.querySelector(".hero-bar"), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.inOut" }, 0.5)
        .from(el.querySelectorAll(".hero3d-intro .btn-row > *"), { y: 34, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 1)
        .to(el.querySelectorAll(".hero3d-tag, .hero3d-hint"), { autoAlpha: 1, duration: 0.9, stagger: 0.15 }, 1.3)
        .fromTo(el.querySelector(".hero3d-hud"), { autoAlpha: 0, x: 70 }, { autoAlpha: 1, x: 0, duration: 1, ease: "power3.out" }, 0.9);
    });
    return () => { off(); tl?.kill(); split.forEach((sp) => sp.revert()); };
  }, { scope: root, dependencies: [club.id] });

  const base = `/${club.id}`;
  return (
    <section ref={root} className="hero3d" data-vs data-intro={INTRO} data-club={club.cidade} style={{ height: `calc(100svh * ${N + 2.6})` }} aria-label={`${club.nome}`}>
      <div className="hero3d-stick">
        <img className="hero3d-poster" src={club.img.hero} alt="" width="1920" height="1080" fetchPriority="high" />
        <div className="hero3d-gl" data-gl ref={gl} aria-hidden="true" />
        <div className="hero3d-shade" />
        <div className="sat" aria-hidden="true">
          <div className="sat-frame"><i /><i /><i /><i /><b /></div>
          <div className="sat-info">
            <span>{club.nome}</span>
            {club.lat != null && <span>{Math.abs(club.lat).toFixed(4)}° N · {Math.abs(club.lng).toFixed(4)}° W</span>}
            <span className="sat-alt">{tr({ pt: "Altitude", en: "Altitude" })} · </span>
          </div>
        </div>
        <span className="hero3d-tag"><i />{tr({ pt: "Visita virtual · ilustração", en: "Virtual tour · illustration" })}</span>

        <div className="hero3d-intro">
          <p className="eyebrow">Fitness Health Club · {club.cidade}</p>
          <h1 className="display" aria-label="We got this">
            <span className="hl" aria-hidden="true"><span className="hl-in">WE GOT</span></span>
            <span className="hl y" aria-hidden="true"><span className="hl-in">THIS.</span></span>
          </h1>
          <span className="hero-bar" aria-hidden="true" />
          <div className="btn-row">
            <TLink to={`${base}/marcar`} label={tr({ pt: "Marcar visita", en: "Book a visit" })} className="btn btn--y btn--big cursor-target">{tr({ pt: "Marcar visita", en: "Book a visit" })}<Arrow /></TLink>
            <TLink to={`${base}/pre-inscricao`} label={tr({ pt: "Pré-inscrição", en: "Pre-enrol" })} className="btn btn--big cursor-target">{tr({ pt: "Pré-inscrição", en: "Pre-enrol" })}</TLink>
          </div>
        </div>

        <ol className="hero3d-caps">
          {steps.map((s, i) => (
            <li className="hero3d-cap vs-step" key={i}>
              <span className="num">0{i + 1} / 0{N}</span>
              <h2 className="display">{tr(s.h)} <span className="y">{tr(s.a)}</span></h2>
              <p>{tr(s.p)}</p>
              {s.to && (
                <div className="btn-row">
                  <TLink to={`${base}/${s.to}`} label={tr(s.cta)} className="btn btn--y cursor-target">{tr(s.cta)}<Arrow /></TLink>
                  {s.to === "marcar" && <a className="btn cursor-target" href={club.rota} target="_blank" rel="noopener noreferrer"><Pin />{tr({ pt: "Como chegar", en: "Directions" })}</a>}
                </div>
              )}
            </li>
          ))}
        </ol>

        <div className="hero3d-hud" aria-hidden="true">
          <div className="hud-core">{club.cidade}</div>
          <div className="hud-label">EVOXFIT · 24H</div>
          <div className="hud-steps">{steps.map((_, i) => <i key={i} />)}</div>
        </div>
        <p className="hero3d-hint" aria-hidden="true"><span>{tr({ pt: "Deslize", en: "Scroll" })}</span><i /></p>
      </div>
    </section>
  );
}
