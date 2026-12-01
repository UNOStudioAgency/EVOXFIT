import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { useLang } from "../lib/i18n.jsx";
import { useTimetable } from "../lib/timetable.js";
import { DIAS_ABB, DIAS, ORDEM_DIAS, toMinutes } from "../data/site.js";

gsap.registerPlugin(Flip);

function stamp(at) {
  const d = new Date(at), p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/* Horário semanal de aulas de grupo: hoje destacado, aula a decorrer em amarelo, filtro por dia com animação Flip (GSAP) */
export default function Timetable({ club, filters = true }) {
  const { lang } = useLang();
  const { rows, source, at } = useTimetable(club);
  const [sel, setSel] = useState("all");
  const grid = useRef(null);
  const flipState = useRef(null);
  const now = new Date();
  const today = now.getDay();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const days = useMemo(
    () => ORDEM_DIAS.filter((d) => sel === "all" || String(d) === sel).map((d) => ({ d, items: rows.filter((r) => +r.d === d).sort((a, b) => (a.t < b.t ? -1 : 1)) })),
    [rows, sel]
  );

  const choose = (v) => {
    if (grid.current) flipState.current = Flip.getState(grid.current.children);
    setSel(v);
  };

  useLayoutEffect(() => {
    if (!flipState.current || !grid.current) return;
    Flip.from(flipState.current, {
      targets: grid.current.children,
      duration: 0.7,
      ease: "power3.inOut",
      absolute: true,
      scale: false,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: "power3.out" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.25 }),
    });
    flipState.current = null;
  }, [sel]);

  const label = { pt: ["Semana toda", "Dia", "Sem aulas", "hoje", "Atualizado pela equipa · ", "Horário de exemplo", "Atualizado a partir da folha · "], en: ["Whole week", "Day", "No classes", "today", "Updated by the team · ", "Sample timetable", "Updated from the sheet · "] }[lang];

  return (
    <div className="tt">
      <div className="tt-top">
        {filters ? (
          <div className="tt-chips" role="group" aria-label={label[1]}>
            {[["all", label[0]], ...ORDEM_DIAS.map((d) => [String(d), DIAS_ABB[lang][d]])].map(([v, t]) => (
              <button key={v} type="button" className="tt-chip cursor-target" aria-pressed={sel === v} onClick={() => choose(v)}>{t}</button>
            ))}
          </div>
        ) : <span />}
        <span className="tag">{source === "sheet" ? label[6] + stamp(at) : source === "team" ? label[4] + stamp(at) : label[5]}</span>
      </div>
      <div className={"tt-grid" + (sel !== "all" ? " one" : "")} ref={grid}>
        {days.map(({ d, items }) => (
          <section key={d} className={"tt-day" + (d === today ? " is-today" : "")} data-flip-id={"d" + d}>
            <h3>{sel === "all" ? DIAS_ABB[lang][d] : DIAS[lang][d]}{d === today && <small>{label[3]}</small>}</h3>
            <ul>
              {items.length === 0 && <li className="tt-none">{label[2]}</li>}
              {items.map((r) => {
                const m = toMinutes(r.t);
                const isNow = d === today && nowMin >= m && nowMin < m + 60;
                const past = d === today && nowMin >= m + 60;
                return (
                  <li key={r.t + r.n} className={isNow ? "now" : past ? "past" : ""}>
                    <time dateTime={r.t}>{r.t}</time><span>{r.n}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
