import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import SplitText from "./bits/SplitText/SplitText.jsx";
import { TLink } from "./Nav.jsx";
import { useLang } from "../lib/i18n.jsx";
import { reduceMotion } from "../lib/motion.js";

/* Cabeçalho das páginas interiores: imagem em paralaxe, título gigante que sobe letra a letra (React Bits · SplitText) */
export default function PageHero({ club, crumb, title, accent, lead, img, children }) {
  const { tr } = useLang();
  const root = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.fromTo(".phero-bg img", { scale: 1.25 }, { scale: 1, duration: 2, ease: "power3.out" });
    gsap.fromTo(".phero-bg", { yPercent: 0 }, { yPercent: 14, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    gsap.from(".phero-in > *:not(h1)", { y: 30, opacity: 0, duration: 1, stagger: 0.12, delay: 0.5, ease: "power3.out" });
  }, { scope: root });
  return (
    <section className="phero" ref={root}>
      <div className="phero-bg" aria-hidden="true"><img src={img} alt="" width="1920" height="1080" fetchPriority="high" /></div>
      <div className="wrap phero-in">
        <nav className="crumb" aria-label={tr({ pt: "Navegação", en: "Breadcrumb" })}>
          <TLink to={`/${club.id}`} label={club.cidade}>{tr({ pt: "Início", en: "Home" })}</TLink><span>/</span><span>{tr(crumb)}</span>
        </nav>
        <h1 className="display" aria-label={tr(title) + " " + tr(accent)}>
          <SplitText text={tr(title)} tag="span" className="display h-xl" splitType="chars" textAlign="left" delay={28} duration={0.9} trigger="view" rootMargin="0px" threshold={0} />
          {accent && <SplitText text={tr(accent)} tag="span" className="display h-xl y" splitType="chars" textAlign="left" delay={28} duration={0.9} trigger="view" rootMargin="0px" threshold={0} color="#ffd21f" />}
        </h1>
        {lead && <p className="lead">{tr(lead)}</p>}
        {children}
      </div>
    </section>
  );
}
