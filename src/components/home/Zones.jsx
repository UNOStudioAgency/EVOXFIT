import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../../lib/i18n.jsx";
import { ZONAS } from "../../data/site.js";
import { reduceMotion } from "../../lib/motion.js";

/* Zonas do clube: a secção fica fixa e as cartas deslizam na horizontal enquanto se desce (GSAP ScrollTrigger pin + scrub) */
export default function Zones({ club }) {
  const { tr } = useLang();
  const root = useRef(null);
  const track = useRef(null);
  useGSAP(() => {
    if (reduceMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1px)", () => {
      const dist = () => Math.max(0, track.current.scrollWidth - window.innerWidth + 60);
      const tween = gsap.to(track.current, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.to(".zones-bar i", { scaleX: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: () => "+=" + dist(), scrub: true, invalidateOnRefresh: true } });
      gsap.utils.toArray(".zone img").forEach((img) => {
        gsap.fromTo(img, { xPercent: 0 }, { xPercent: -14, ease: "none", scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [club.id] });
  return (
    <section className="zones" ref={root} aria-labelledby="zonas-t">
      <div className="zones-pin">
        <div className="zones-head wrap" style={{ padding: "0 var(--gut)", maxWidth: "none" }}>
          <div>
            <p className="eyebrow">{tr({ pt: "O clube", en: "The club" })}</p>
            <h2 id="zonas-t" className="display h-lg">{tr({ pt: "Quatro zonas.", en: "Four zones." })} <span className="y">{tr({ pt: "Deslize.", en: "Keep going." })}</span></h2>
          </div>
          <p className="lead" style={{ maxWidth: 360 }}>{tr({ pt: "Continue a descer: o clube passa por si na horizontal.", en: "Keep scrolling: the club slides past you sideways." })}</p>
        </div>
        <div className="zones-track" ref={track}>
          {ZONAS.map((z) => (
            <article className="zone" key={z.id}>
              <img src={club.img[z.img]} alt="" loading="lazy" />
              <div className="zone-info">
                <span className="zone-n">{z.n} / 04</span>
                <h3 className="display">{tr(z)}</h3>
                <p>{tr(z.d)}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="zones-bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
