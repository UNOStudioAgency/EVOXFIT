import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import SplitText from "../components/bits/SplitText/SplitText.jsx";
import { TLink } from "../components/Nav.jsx";
import { Arrow } from "../components/Icons.jsx";
import { useLang } from "../lib/i18n.jsx";
import { CLUBS, CLUB_IDS, resumoRececao } from "../data/site.js";
import { reduceMotion } from "../lib/motion.js";
import { onIntro } from "../lib/intro.js";

/* Entrada: escolha do clube */
export default function Gate() {
  const { lang, tr } = useLang();
  const root = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.set(".gate-panel", { clipPath: "inset(100% 0 0 0)" });
    gsap.set(".gate-info > *", { y: 40, opacity: 0 });
    return onIntro(() => {
      gsap.to(".gate-panel", { clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: "power4.out", stagger: 0.18, delay: 0.5 });
      gsap.to(".gate-info > *", { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, delay: 1.2, ease: "power3.out" });
    });
  }, { scope: root });
  return (
    <main className="gate" ref={root}>
      <div className="gate-top">
        <p className="eyebrow">EVOXFIT Fitness Health Club</p>
        <h1 className="display"><SplitText text={tr({ pt: "Escolha o seu clube.", en: "Choose your club." })} tag="span" className="display" splitType="words" textAlign="center" delay={60} trigger="view" rootMargin="0px" threshold={0} /></h1>
      </div>
      <div className="gate-panels">
        {CLUB_IDS.map((id) => {
          const c = CLUBS[id];
          return (
            <TLink key={id} to={`/${id}`} label={c.cidade} className="gate-panel cursor-target">
              <img src={c.img.fachada} alt="" />
              <div className="gate-info">
                <div className="gate-meta">
                  {c.exemplo ? <span className="tag">{tr({ pt: "Dados de exemplo", en: "Sample data" })}</span> : <span className="tag tag--ok">{tr({ pt: "Aberto 24 horas", en: "Open 24 hours" })}</span>}
                  <span>{tr(c.regiao)}</span>
                </div>
                <div className="gate-city display outline">{c.cidade}</div>
                <p className="small">{resumoRececao(c, lang)}</p>
                <span className="gate-go"><i><Arrow /></i>{tr({ pt: "Entrar", en: "Enter" })}</span>
              </div>
            </TLink>
          );
        })}
      </div>
    </main>
  );
}
