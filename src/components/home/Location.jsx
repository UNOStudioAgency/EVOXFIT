import { useRef } from "react";
import { useScrollFx } from "../../lib/motion.js";
import { useLang } from "../../lib/i18n.jsx";
import { Pin, Clock, Phone, Ig, Arrow } from "../Icons.jsx";
import { DIAS, ORDEM_DIAS, rececaoAgora, resumoRececao } from "../../data/site.js";

/* Toda a informação do Google Maps: morada, telefone, horários, estacionamento, mapa e rota */
export default function Location({ club }) {
  const { lang, tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  const today = new Date().getDay();
  const { aberta } = rececaoAgora(club);
  return (
    <section ref={ref} className="sec sec--alt" aria-labelledby="loc-t">
      <div className="wrap where">
        <div className="rv">
          <p className="eyebrow">{tr({ pt: "Onde estamos", en: "Find us" })}</p>
          <h2 id="loc-t" className="display h-md">EVOXFIT <span className="y">{club.cidade}.</span></h2>
          <ul className="info">
            <li><Pin /><div><b>{tr({ pt: "Morada", en: "Address" })}</b>{club.morada ? <>{club.morada}<br />{club.cp}</> : tr({ pt: "A confirmar", en: "To be confirmed" })}</div></li>
            <li><Phone /><div><b>{tr({ pt: "Telefone", en: "Phone" })}</b><a href={`tel:${club.tel}`}>{club.telShow}</a></div></li>
            {club.ig && <li><Ig /><div><b>Instagram</b><a href={club.ig} target="_blank" rel="noopener noreferrer">{club.igHandle}</a></div></li>}
            <li><Clock /><div><b>{tr({ pt: "Receção", en: "Reception" })}</b>{resumoRececao(club, lang)}<br /><span className={`live${aberta ? "" : " off"}`} style={{ marginTop: 8 }}><i />{aberta ? tr({ pt: "Receção aberta agora", en: "Reception open now" }) : tr({ pt: "Receção fechada · acesso autónomo 24 horas", en: "Reception closed · 24-hour self-service access" })}</span></div></li>
          </ul>
          <p className="small" style={{ color: "var(--muted)" }}>{tr(club.estacionamento)}</p>
          <div className="btn-row" style={{ marginTop: 22 }}>
            <a className="btn btn--y cursor-target" href={club.rota} target="_blank" rel="noopener noreferrer">{tr({ pt: "Como chegar", en: "Directions" })}<Arrow /></a>
            <a className="btn cursor-target" href={club.ficha} target="_blank" rel="noopener noreferrer">{tr({ pt: "Ver no Google Maps", en: "Open in Google Maps" })}</a>
          </div>
        </div>
        <div className="rv" style={{ display: "grid", gap: 18 }}>
          <div className="map">{club.mapa ? <iframe title={`${club.nome} · mapa`} src={club.mapa} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : <p style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "var(--muted)" }}>{tr({ pt: "Mapa disponível quando a morada estiver confirmada.", en: "Map available once the address is confirmed." })}</p>}</div>
          <div className="hours">
            {ORDEM_DIAS.map((d) => { const s = club.rececao[d]; return <div key={d} className={d === today ? "today" : ""}><span>{DIAS[lang][d]}</span><span>{s ? `${s[0]}–${s[1]}` : tr({ pt: "fechado", en: "closed" })}</span></div>; })}
          </div>
        </div>
      </div>
    </section>
  );
}
