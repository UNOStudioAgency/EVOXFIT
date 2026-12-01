import { useRef } from "react";
import Timetable from "../Timetable.jsx";
import { TLink } from "../Nav.jsx";
import { Arrow } from "../Icons.jsx";
import { useLang } from "../../lib/i18n.jsx";
import { useScrollFx } from "../../lib/motion.js";

/* Horário público: qualquer pessoa, inscrita ou não, vê as aulas da semana sem login */
export default function ClassesToday({ club }) {
  const { tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  return (
    <section ref={ref} className="sec" id="aulas" aria-labelledby="aulas-t">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="aulas-t" className="display h-lg rv">{tr({ pt: "Aulas desta", en: "This week's" })} <span className="y">{tr({ pt: "semana.", en: "classes." })}</span></h2>
          <div className="rv" style={{ display: "grid", gap: 20 }}>
            <p className="lead">{tr({ pt: "Horário aberto a todos, sem inscrição nem login. A aula de hoje está destacada e o horário é atualizado pela equipa do clube.", en: "Open to everyone, no sign-up or login. Today's class is highlighted and the timetable is kept up to date by the club's team." })}</p>
            <div className="btn-row"><TLink to={`/${club.id}/aulas`} label={tr({ pt: "Aulas", en: "Classes" })} className="btn btn--sm cursor-target">{tr({ pt: "Abrir página das aulas", en: "Open classes page" })}<Arrow /></TLink></div>
          </div>
        </div>
        <Timetable club={club} filters={false} />
      </div>
    </section>
  );
}
