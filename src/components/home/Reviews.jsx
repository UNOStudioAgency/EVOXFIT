import { useRef } from "react";
import { useScrollFx } from "../../lib/motion.js";
import { useLang } from "../../lib/i18n.jsx";
import { Star } from "../Icons.jsx";
import { VOZES, TEMAS } from "../../data/site.js";

export default function Reviews({ club }) {
  const { tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  if (!club.nota) return null;
  const total = Object.values(club.dist).reduce((a, b) => a + b, 0) || 1;
  return (
    <section ref={ref} className="sec" aria-labelledby="rev-t">
      <div className="wrap">
        <div className="rev">
          <div className="score rv" aria-label={`${club.nota} / 5`}><span data-count={club.nota} data-dec="1">{String(club.nota).replace(".", ",")}</span><small>/5</small></div>
          <div className="rv">
            <h2 id="rev-t" className="display h-md">{tr({ pt: "Avaliação no", en: "Rated on" })} <span className="y">Google.</span></h2>
            <p className="lead" style={{ marginTop: 14 }}>{club.avaliacoes} {tr({ pt: "avaliações", en: "reviews" })} · {tr(club.avData)}</p>
            <div className="dist" aria-hidden="true">
              {[5, 4, 3, 2, 1].map((s) => (
                <div key={s}><span><Star style={{ width: 12, height: 12 }} /> {s}</span><span className="b"><i data-bar={club.dist[s] / total} style={{ "--w": club.dist[s] / total }} /></span><span>{club.dist[s]}</span></div>
              ))}
            </div>
            <div className="btn-row" style={{ marginTop: 22 }}>
              {TEMAS.map((t) => <span className="chip" key={t.pt}>{tr(t)} <b>{t.n}</b></span>)}
            </div>
          </div>
        </div>
        <div className="voices">
          {VOZES.map((v, i) => <figure className="voice rv" key={i}><p>{tr(v)}</p><span>{tr({ pt: "Resumo de avaliação no Google", en: "Google review summary" })}</span></figure>)}
        </div>
      </div>
    </section>
  );
}
