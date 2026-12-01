import { useRef } from "react";
import { useScrollFx } from "../../lib/motion.js";
import { useLang } from "../../lib/i18n.jsx";

export default function Stats() {
  const { tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref);
  const items = [
    { n: 24, l: { pt: "horas, todos os dias", en: "hours, every day" } },
    { n: 4, l: { pt: "zonas de treino", en: "training zones" } },
    { n: 8, l: { pt: "formas de treinar", en: "ways to train" } },
    { n: 14, suf: "+", l: { pt: "idade mínima (com autorização)", en: "minimum age (with permission)" } },
  ];
  return (
    <section ref={ref} className="wrap" aria-label="EVOXFIT">
      <div className="stats">
        {items.map((s, i) => (
          <div className="stat rv" key={i}><b><span data-count={s.n}>{s.n}</span>{s.suf}</b><span>{tr(s.l)}</span></div>
        ))}
      </div>
    </section>
  );
}
