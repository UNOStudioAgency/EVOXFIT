import { useRef } from "react";
import PageHero from "../components/PageHero.jsx";
import FinalCTA from "../components/home/FinalCTA.jsx";
import { useLang } from "../lib/i18n.jsx";
import { useScrollFx } from "../lib/motion.js";
import { FAQ } from "../data/site.js";

export default function FaqPage({ club }) {
  const { tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  return (
    <main>
      <PageHero club={club} crumb={{ pt: "Perguntas frequentes", en: "FAQ" }} title={{ pt: "Perguntas", en: "Common" }} accent={{ pt: "frequentes.", en: "questions." }} img={club.img.ambiente} />
      <section ref={ref} className="sec">
        <div className="wrap" style={{ maxWidth: 980 }}>
          <div className="faq rv">
            {FAQ.map((f, i) => (
              <details key={i}><summary>{tr(f.q)}<i /></summary><div className="ans"><p>{tr(f.a)}</p></div></details>
            ))}
          </div>
        </div>
      </section>
      <FinalCTA club={club} />
    </main>
  );
}
