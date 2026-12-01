import { useEffect, useRef, useState } from "react";
import PageHero from "../components/PageHero.jsx";
import { useLang } from "../lib/i18n.jsx";
import { useScrollFx } from "../lib/motion.js";
import { AULAS_EXEMPLO, DIAS_ABB, ORDEM_DIAS } from "../data/site.js";
import { loadLocal, saveLocal, resetLocal } from "../lib/timetable.js";

/* Área da equipa (demonstração): editar o horário de aulas. Nesta fase fica guardado só neste browser;
   em produção o horário vem de uma folha Google partilhada com os treinadores (ver README). */
export default function TeamArea({ club }) {
  const { lang, tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  const start = () => (loadLocal(club.id)?.rows || AULAS_EXEMPLO).map((r) => ({ ...r }));
  const [rows, setRows] = useState(start);
  const [toast, setToast] = useState("");
  useEffect(() => { setRows(start()); }, [club.id]); // eslint-disable-line
  const say = (t) => { setToast(t); setTimeout(() => setToast(""), 2400); };
  const upd = (i, k, v) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const sorted = [...rows].sort((a, b) => (ORDEM_DIAS.indexOf(+a.d) - ORDEM_DIAS.indexOf(+b.d)) || (a.t < b.t ? -1 : 1));

  return (
    <main>
      <PageHero club={club} crumb={{ pt: "Área da equipa", en: "Team area" }} title={{ pt: "Área da", en: "Team" }} accent={{ pt: "equipa.", en: "area." }} img={club.img.treino}
        lead={{ pt: "Para treinadores e receção: adicione, mude ou retire aulas. É uma demonstração; o plano de produção usa uma folha Google partilhada.", en: "For trainers and reception: add, change or remove classes. This is a demo; the production plan uses a shared Google Sheet." }} />
      <section ref={ref} className="sec">
        <div className="wrap" style={{ maxWidth: 900 }}>
          <div className="form rv">
            <span className="tag">{tr({ pt: "Demonstração · guarda só neste dispositivo", en: "Demo · saves on this device only" })}</span>
            <div className="ed">
              {sorted.map((r) => { const i = rows.indexOf(r); return (
                <div className="ed-row" key={i}>
                  <select className="input" aria-label="dia" value={r.d} onChange={(e) => upd(i, "d", +e.target.value)}>{ORDEM_DIAS.map((d) => <option key={d} value={d}>{DIAS_ABB[lang][d]}</option>)}</select>
                  <input className="input" type="time" aria-label="hora" value={r.t} onChange={(e) => upd(i, "t", e.target.value)} />
                  <input className="input" aria-label="aula" maxLength={40} value={r.n} onChange={(e) => upd(i, "n", e.target.value)} />
                  <button type="button" className="ed-del cursor-target" aria-label={tr({ pt: "Remover", en: "Remove" })} onClick={() => setRows((x) => x.filter((_, j) => j !== i))}>×</button>
                </div>); })}
            </div>
            <div className="btn-row">
              <button type="button" className="btn cursor-target" onClick={() => setRows((r) => [...r, { d: 1, t: "18:00", n: "" }])}>+ {tr({ pt: "Adicionar aula", en: "Add class" })}</button>
              <button type="button" className="btn btn--y cursor-target" onClick={() => say(saveLocal(club.id, rows) ? tr({ pt: "Horário guardado.", en: "Timetable saved." }) : tr({ pt: "Não foi possível guardar.", en: "Could not save." }))}>{tr({ pt: "Guardar horário", en: "Save timetable" })}</button>
              <button type="button" className="btn cursor-target" onClick={() => { resetLocal(club.id); setRows(AULAS_EXEMPLO.map((r) => ({ ...r }))); say(tr({ pt: "Horário reposto.", en: "Timetable reset." })); }}>{tr({ pt: "Repor exemplo", en: "Reset to sample" })}</button>
            </div>
          </div>
        </div>
      </section>
      <div className={`toast${toast ? " show" : ""}`} role="status">{toast}</div>
    </main>
  );
}
