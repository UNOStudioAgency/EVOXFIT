import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useLang } from "../../lib/i18n.jsx";
import { FOTOS } from "../../data/site.js";
import { reduceMotion } from "../../lib/motion.js";

/* Faixa de fotografias da comunidade: desliza na horizontal com o scroll (scrub) */
export default function Community() {
  const { tr } = useLang();
  const root = useRef(null);
  const track = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    const move = () => -(track.current.scrollWidth - window.innerWidth + 40);
    gsap.fromTo(track.current, { x: 0 }, { x: move, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true } });
    gsap.utils.toArray(".comm-card", root.current).forEach((c, i) => gsap.fromTo(c, { "--r": "0deg", rotate: 0 }, { rotate: i % 2 ? 2.5 : -2.5, ease: "none", scrollTrigger: { trigger: c, start: "left right", end: "right left", scrub: true, horizontal: false } }));
  }, { scope: root });
  return (
    <section ref={root} className="sec comm" aria-labelledby="com-t">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="com-t" className="display h-lg">{tr({ pt: "A nossa", en: "Our" })} <span className="y">{tr({ pt: "comunidade.", en: "community." })}</span></h2>
          <p className="lead">{tr({ pt: "Cartazes e fotografias do EVOXFIT.", en: "EVOXFIT posters and photographs." })}</p>
        </div>
      </div>
      <div className="comm-track" ref={track}>
        {FOTOS.map((f, i) => (
          <figure className="comm-card cursor-target" key={f.src} style={{ "--r": `${i % 2 ? 1.5 : -1.5}deg` }}>
            <img src={f.src} alt={f.alt} loading="lazy" decoding="async" />
          </figure>
        ))}
      </div>
    </section>
  );
}
