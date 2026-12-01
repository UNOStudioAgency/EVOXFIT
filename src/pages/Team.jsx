import { useRef } from "react";
import PageHero from "../components/PageHero.jsx";
import FinalCTA from "../components/home/FinalCTA.jsx";
import { User } from "../components/Icons.jsx";
import { useLang } from "../lib/i18n.jsx";
import { useScrollFx } from "../lib/motion.js";
import { EQUIPA } from "../data/site.js";

export default function TeamPage({ club }) {
  const { tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  return (
    <main>
      <PageHero club={club} crumb={{ pt: "Equipa", en: "Team" }} title={{ pt: "A nossa", en: "Our" }} accent={{ pt: "equipa.", en: "team." }} img={club.img.espaco}
        lead={{ pt: "Receção, personal trainers e gestão. Os nomes e as fotografias entram quando a equipa os enviar.", en: "Reception, personal trainers and management. Names and photographs go in once the team sends them." }} />
      <section ref={ref} className="sec">
        <div className="wrap">
          <div className="team">
            {EQUIPA.map((m, i) => (
              <article className="member rv cursor-target" key={i}>
                <div className="ph"><User /></div>
                <div className="tx">
                  <span className="tag">{tr({ pt: "exemplo", en: "sample" })}</span>
                  <h3>{tr({ pt: "Nome a confirmar", en: "Name to be confirmed" })}</h3>
                  <p className="small">{tr(m.role)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <FinalCTA club={club} />
    </main>
  );
}
