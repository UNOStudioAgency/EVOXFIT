import { useRef } from "react";
import SpotlightCard from "../bits/SpotlightCard/SpotlightCard.jsx";
import { TLink } from "../Nav.jsx";
import { Arrow } from "../Icons.jsx";
import { useLang } from "../../lib/i18n.jsx";
import { useScrollFx } from "../../lib/motion.js";
import { PLANOS } from "../../data/site.js";

const HOT = "mensal-sem-fidelizacao";

export default function Plans({ club, all = true }) {
  const { tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  return (
    <section ref={ref} className="sec sec--alt" aria-labelledby="planos-t">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="planos-t" className="display h-lg rv">{tr({ pt: "Formas de", en: "Ways to" })} <span className="y">{tr({ pt: "treinar.", en: "train." })}</span></h2>
          <p className="lead rv">{tr({ pt: "Do dia avulso ao plano para empresas. Os valores são confirmados pela receção: não mostramos preços que ainda não estejam fechados.", en: "From a single day to company plans. Prices are confirmed by reception: we don't show prices that are not final yet." })}</p>
        </div>
        <div className="plans">
          {PLANOS.map((p, i) => (
            <SpotlightCard key={p.id} className={`plan rv cursor-target${p.id === HOT ? " hot" : ""}`} spotlightColor="#ffd21f" intensity={0.18}>
              <div className="plan-in">
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{tr(p)}</h3>
                <p>{tr(p.d)}</p>
                <span className="price">{tr({ pt: "desde [a confirmar] €", en: "from [to be confirmed] €" })}</span>
                <div className="btn-row">
                  <TLink to={`/${club.id}/pre-inscricao?plano=${p.id}`} label={tr({ pt: "Pré-inscrição", en: "Pre-enrol" })} className="btn btn--sm btn--y cursor-target">{tr({ pt: "Pré-inscrição", en: "Pre-enrol" })}<Arrow /></TLink>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
