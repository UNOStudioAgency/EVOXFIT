import { lazy, Suspense } from "react";
const LightRays = lazy(() => import("../bits/LightRays/LightRays.jsx"));
import Magnet from "../bits/Magnet/Magnet.jsx";
import SplitText from "../bits/SplitText/SplitText.jsx";
import { TLink } from "../Nav.jsx";
import { Arrow, Wa } from "../Icons.jsx";
import { useLang } from "../../lib/i18n.jsx";
import { waLink } from "../../data/site.js";

/* Chamada final com raios de luz que seguem o rato (React Bits · LightRays) */
export default function FinalCTA({ club }) {
  const { tr } = useLang();
  const msg = tr({ pt: `Olá! Gostava de saber mais sobre o EVOXFIT ${club.cidade}.`, en: `Hello! I'd like to know more about EVOXFIT ${club.cidade}.` });
  return (
    <section className="cta" aria-labelledby="cta-t">
      <div className="rays" aria-hidden="true">
        <Suspense fallback={null}><LightRays raysOrigin="top-center" raysColor="#ffd21f" raysSpeed={0.8} lightSpread={0.6} rayLength={2.4} followMouse mouseInfluence={0.12} glow={0.7} /></Suspense>
      </div>
      <div className="wrap cta-in">
        <p className="eyebrow">EVOXFIT {club.cidade}</p>
        <h2 id="cta-t" className="display">
          <SplitText text="WE GOT" tag="span" className="display" splitType="chars" textAlign="center" delay={35} />
          <SplitText text="THIS." tag="span" className="display y" splitType="chars" textAlign="center" delay={35} color="#ffd21f" />
        </h2>
        <p className="lead">{tr({ pt: "Marque uma visita, faça a pré-inscrição ou fale connosco.", en: "Book a visit, pre-enrol or talk to us." })}</p>
        <div className="btn-row" style={{ justifyContent: "center" }}>
          <Magnet padding={60} magnetStrength={3}>
            <TLink to={`/${club.id}/marcar`} label={tr({ pt: "Marcar visita", en: "Book a visit" })} className="btn btn--y btn--big cursor-target">{tr({ pt: "Marcar visita", en: "Book a visit" })}<Arrow /></TLink>
          </Magnet>
          <Magnet padding={60} magnetStrength={3}>
            <a className="btn btn--big cursor-target" href={waLink(club, msg)} target="_blank" rel="noopener noreferrer"><Wa />WhatsApp</a>
          </Magnet>
        </div>
      </div>
    </section>
  );
}
