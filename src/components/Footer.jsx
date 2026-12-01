import { TLink } from "./Nav.jsx";
import { useLang } from "../lib/i18n.jsx";
import { BRAND, CLUBS } from "../data/site.js";
import { Arrow } from "./Icons.jsx";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { reduceMotion } from "../lib/motion.js";

export default function Footer({ clubId }) {
  const { tr } = useLang();
  const club = clubId ? CLUBS[clubId] : CLUBS.maia;
  const base = clubId ? `/${clubId}` : "/maia";
  const other = club.id === "maia" ? CLUBS.aveiro : CLUBS.maia;
  const root = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    gsap.fromTo(".foot-giant", { xPercent: 8 }, { xPercent: -8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } });
  }, { scope: root });
  const links = [
    ["", { pt: "Início", en: "Home" }], ["planos", { pt: "Planos", en: "Plans" }], ["aulas", { pt: "Aulas", en: "Classes" }], ["equipa", { pt: "Equipa", en: "Team" }],
    ["pre-inscricao", { pt: "Pré-inscrição", en: "Pre-enrol" }], ["contactos", { pt: "Contactos", en: "Contact" }], ["faq", { pt: "Perguntas frequentes", en: "FAQ" }], ["marcar", { pt: "Marcar visita", en: "Book a visit" }],
  ];
  return (
    <footer className="foot" ref={root}>
      <div className="hazard" />
      <div className="foot-giant display outline" aria-hidden="true">WE GOT THIS · WE GOT THIS</div>
      <div className="wrap">
        <div className="foot-top">
          <div>
            <TLink to={base} className="brand cursor-target" label="EVOXFIT"><img src="/img/logo-evoxfit-128.png" width="44" height="44" alt="" /><span className="sub">{club.cidade}</span></TLink>
            <p style={{ marginTop: 18, fontFamily: "var(--display)", fontStyle: "italic", fontWeight: 800, fontSize: 30, textTransform: "uppercase" }}>{BRAND.slogan}</p>
            <p className="small">{BRAND.assinatura}</p>
            {club.morada && <p className="small" style={{ marginTop: 10 }}>{club.morada}, {club.cp}</p>}
          </div>
          <div>
            <h4>{tr({ pt: "Páginas", en: "Pages" })}</h4>
            <ul>{links.map(([k, l]) => <li key={k}><TLink to={`${base}/${k}`.replace(/\/$/, "")} label={tr(l)}>{tr(l)}</TLink></li>)}</ul>
          </div>
          <div>
            <h4>{tr({ pt: "Contactos", en: "Contact" })}</h4>
            <ul>
              <li><a href={`tel:${club.tel}`}>{tr({ pt: "Ligar", en: "Call" })} {club.telShow}</a></li>
              <li><a href={`https://wa.me/${club.wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              {club.ig && <li><a href={club.ig} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
              <li><a href={club.ficha} target="_blank" rel="noopener noreferrer">Google Maps</a></li>
              <li><TLink to={`/${other.id}`} label={other.cidade}>{tr({ pt: "Ver ", en: "See " })}{other.cidade}</TLink></li>
            </ul>
          </div>
          <div>
            <h4>{tr({ pt: "Mais", en: "More" })}</h4>
            <ul>
              <li className="soon">{tr({ pt: "Trabalhe connosco · em breve", en: "Careers · soon" })}</li>
              <li className="soon">{tr({ pt: "Dicas e artigos · em breve", en: "Tips and articles · soon" })}</li>
              <li><TLink to={`${base}/area-da-equipa`} label={tr({ pt: "Equipa", en: "Team" })}>{tr({ pt: "Área da equipa (demo)", en: "Team area (demo)" })}</TLink></li>
            </ul>
          </div>
        </div>
        <div className="uno">
          <span className="uno-big" aria-hidden="true">UNO.</span>
          <div>
            <p style={{ fontWeight: 700 }}>{tr({ pt: "Website criado pela ", en: "Website created by " })}<b>UNO Studio</b></p>
            <p className="small">{tr({ pt: "Estúdio de marketing digital. Estratégia, conteúdo, imagem e websites.", en: "Digital marketing studio. Strategy, content, image and websites." })}</p>
          </div>
          <a className="btn btn--sm cursor-target" href={BRAND.portfolio} target="_blank" rel="noopener noreferrer">{tr({ pt: "Ver o nosso portefólio", en: "See our portfolio" })}<Arrow /></a>
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} EVOXFIT Fitness Health Club · {tr({ pt: "Demo: cenas 3D e imagens ilustrativas; o que tem a etiqueta «exemplo» não é real.", en: "Demo: 3D scenes and images are illustrative; anything tagged “example” is not real." })}</span>
          <span>Built with GSAP · Lenis · React Bits</span>
        </div>
      </div>
    </footer>
  );
}
