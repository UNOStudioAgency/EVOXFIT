import ScrollReveal from "../bits/ScrollReveal/ScrollReveal.jsx";
import { useLang } from "../../lib/i18n.jsx";
import { BRAND } from "../../data/site.js";

/* Frase gigante que se revela palavra a palavra com o deslize (React Bits · ScrollReveal) */
export default function Manifesto() {
  const { tr } = useLang();
  return (
    <section className="manif">
      <div className="wrap">
        <p className="eyebrow">{tr({ pt: "Lema", en: "Motto" })}</p>
        <ScrollReveal baseOpacity={0.12} enableBlur blurStrength={6} baseRotation={2} stagger={0.06} containerClassName="manif-c" textClassName="manif-t">
          {tr(BRAND.lema)}
        </ScrollReveal>
      </div>
    </section>
  );
}
