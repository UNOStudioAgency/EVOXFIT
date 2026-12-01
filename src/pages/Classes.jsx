import { useRef } from "react";
import PageHero from "../components/PageHero.jsx";
import Timetable from "../components/Timetable.jsx";
import FinalCTA from "../components/home/FinalCTA.jsx";
import { TLink } from "../components/Nav.jsx";
import { Arrow } from "../components/Icons.jsx";
import { useLang } from "../lib/i18n.jsx";
import { useScrollFx } from "../lib/motion.js";

export default function ClassesPage({ club }) {
  const { tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  return (
    <main>
      <PageHero club={club} crumb={{ pt: "Aulas", en: "Classes" }} title={{ pt: "Aulas de", en: "Group" }} accent={{ pt: "grupo.", en: "classes." }} img={club.img.treino}
        lead={{ pt: "O horário é público: qualquer pessoa, inscrita ou não, pode consultá-lo sem login. O dia de hoje fica destacado e a aula a decorrer acende em amarelo.", en: "The timetable is public: anyone, enrolled or not, can see it without logging in. Today is highlighted and the class in progress lights up in yellow." }} />
      <section ref={ref} className="sec" aria-label={tr({ pt: "Horário de aulas", en: "Class timetable" })}>
        <div className="wrap">
          <Timetable club={club} />
          <div className="split rv" style={{ marginTop: "clamp(48px,7vw,100px)" }}>
            <div>
              <h2 className="display h-md">{tr({ pt: "Quer", en: "Want to" })} <span className="y">{tr({ pt: "experimentar?", en: "try one?" })}</span></h2>
              <p className="lead" style={{ marginTop: 14 }}>{tr({ pt: "Marque uma visita e experimente uma aula. As aulas incluídas dependem do plano (a confirmar); também há aulas avulsas.", en: "Book a visit and try a class. Included classes depend on the plan (to be confirmed); single classes are also available." })}</p>
            </div>
            <div className="btn-row" style={{ justifyContent: "flex-start" }}>
              <TLink to={`/${club.id}/marcar`} label={tr({ pt: "Marcar visita", en: "Book a visit" })} className="btn btn--y btn--big cursor-target">{tr({ pt: "Marcar visita", en: "Book a visit" })}<Arrow /></TLink>
              <TLink to={`/${club.id}/area-da-equipa`} label={tr({ pt: "Área da equipa", en: "Team area" })} className="btn btn--big cursor-target">{tr({ pt: "Sou da equipa", en: "I'm on the team" })}</TLink>
            </div>
          </div>
        </div>
      </section>
      <FinalCTA club={club} />
    </main>
  );
}
