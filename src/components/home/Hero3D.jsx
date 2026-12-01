import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitText from "../bits/SplitText/SplitText.jsx";
import { TLink } from "../Nav.jsx";
import { Arrow, Pin } from "../Icons.jsx";
import { useLang } from "../../lib/i18n.jsx";
import { mountGym3D } from "../../lib/gym3d.js";
import { reduceMotion } from "../../lib/motion.js";
import { waLink } from "../../data/site.js";

const INTRO = 0.1;

export default function Hero3D({ club }) {
  const { lang, tr } = useLang();
  const root = useRef(null);
  const gl = useRef(null);
  const state = useRef({ idx: -2 });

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
    const stop = mountGym3D(root.current, gl.current, { club: club.cidade });
    return () => { if (stop) stop(); };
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
      const s = i < 0 ? { core: club.cidade, l: "EVOXFIT · 24 H" } : { core: steps[i].core, l: tr(steps[i].l) };
      gsap.timeline().to([core, label], { autoAlpha: 0, y: -14, duration: 0.2 }).add(() => { core.textContent = s.core; label.textContent = s.l; core.classList.toggle("long", s.core.length > 3); }).fromTo([core, label], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.05 });
    };
    ScrollTrigger.create({
      trigger: el, start: "top top", end: "bottom bottom",
      onUpdate: (self) => { const p = self.progress; apply(p < INTRO ? -1 : Math.min(N - 1, Math.floor((p - INTRO) / W))); },
    });
    apply(-1);
    if (!reduceMotion()) gsap.from(".hero3d-tag, .hero3d-hint", { opacity: 0, y: 14, duration: 1, delay: 1.1, stagger: 0.15 });
  }, { scope: root, dependencies: [lang, club.id] });

  const base = `/${club.id}`;
  return (
    <section ref={root} className="hero3d" data-vs data-intro={INTRO} data-club={club.cidade} style={{ height: `calc(100svh * ${N + 1.7})` }} aria-label={`${club.nome}`}>
      <div className="hero3d-stick">
        <img className="hero3d-poster" src={club.img.hero} alt="" width="1920" height="1080" fetchPriority="high" />
        <div className="hero3d-gl" data-gl ref={gl} aria-hidden="true" />
        <div className="hero3d-shade" />
        <span className="hero3d-tag"><i />{tr({ pt: "Visita virtual · ilustração", en: "Virtual tour · illustration" })}</span>

        <div className="hero3d-intro">
          <p className="eyebrow">Fitness Health Club · {club.cidade}</p>
          <h1 className="display" aria-label="We got this">
            <SplitText text="WE GOT" tag="span" className="display" splitType="chars" textAlign="left" delay={40} duration={1} trigger="view" rootMargin="0px" threshold={0} />
            <SplitText text="THIS." tag="span" className="display y" splitType="chars" textAlign="left" delay={40} duration={1} trigger="view" rootMargin="0px" threshold={0} color="#ffd21f" />
          </h1>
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
          <div className="hud-label">EVOXFIT · 24 H</div>
          <div className="hud-steps">{steps.map((_, i) => <i key={i} />)}</div>
        </div>
        <p className="hero3d-hint" aria-hidden="true"><span>{tr({ pt: "Deslize", en: "Scroll" })}</span><i /></p>
      </div>
    </section>
  );
}
