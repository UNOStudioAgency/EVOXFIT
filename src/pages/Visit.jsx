import { useMemo, useRef, useState } from "react";
import PageHero from "../components/PageHero.jsx";
import { Wa, Arrow } from "../components/Icons.jsx";
import { useLang } from "../lib/i18n.jsx";
import { useScrollFx } from "../lib/motion.js";
import { DIAS, DIAS_ABB, toMinutes, waLink } from "../data/site.js";

const pad = (n) => String(n).padStart(2, "0");
const slots = (a, b) => { const out = []; for (let m = toMinutes(a); m + 30 <= toMinutes(b); m += 30) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`); return out; };

/* Marcar visita: escolhe o dia e a hora dentro do horário da receção; confirma por WhatsApp */
export default function Visit({ club }) {
  const { lang, tr } = useLang();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  const days = useMemo(() => Array.from({ length: 10 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; }), []);
  const [di, setDi] = useState(0);
  const [hour, setHour] = useState("");
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [bad, setBad] = useState(false);
  const day = days[di];
  const slot = club.rececao[day.getDay()];
  const now = new Date();
  const hours = (slot ? slots(slot[0], slot[1]) : []).filter((h) => di > 0 || toMinutes(h) > now.getHours() * 60 + now.getMinutes() + 30);
  const when = `${DIAS[lang][day.getDay()]} ${pad(day.getDate())}/${pad(day.getMonth() + 1)}${hour ? ` · ${hour}` : ""}`;
  const msg = tr({
    pt: `Olá! Gostava de marcar uma visita ao EVOXFIT ${club.cidade}.\nQuando: ${when}\nNome: ${nome}\nTelemóvel: ${tel}`,
    en: `Hello! I'd like to book a visit to EVOXFIT ${club.cidade}.\nWhen: ${when}\nName: ${nome}\nPhone: ${tel}`,
  });
  const ok = hour && nome.trim().length >= 3 && /^\+?[\d\s]{9,15}$/.test(tel.trim());

  return (
    <main>
      <PageHero club={club} crumb={{ pt: "Marcar visita", en: "Book a visit" }} title={{ pt: "Marcar", en: "Book a" }} accent={{ pt: "visita.", en: "visit." }} img={club.img.espaco}
        lead={{ pt: "Escolha um dia e uma hora dentro do horário da receção. Confirmamos por mensagem.", en: "Pick a day and time within reception hours. We confirm by message." }} />
      <section ref={ref} className="sec">
        <div className="wrap" style={{ maxWidth: 980 }}>
          <div className="form rv">
            <div className="field"><label>{tr({ pt: "Dia", en: "Day" })}</label>
              <div className="days" role="group">
                {days.map((d, i) => { const closed = !club.rececao[d.getDay()]; return (
                  <button key={i} type="button" className="cursor-target" aria-pressed={di === i} disabled={closed} onClick={() => { setDi(i); setHour(""); }}>
                    <small>{DIAS_ABB[lang][d.getDay()]}</small><b>{pad(d.getDate())}</b><small>{pad(d.getMonth() + 1)}</small>
                  </button>); })}
              </div></div>
            <div className="field"><label>{tr({ pt: "Hora", en: "Time" })}</label>
              {hours.length ? <div className="hours-pick" role="group">{hours.map((h) => <button key={h} type="button" className="cursor-target" aria-pressed={hour === h} onClick={() => setHour(h)}>{h}</button>)}</div>
                : <p className="small">{tr({ pt: "Sem horários disponíveis neste dia. Escolha outro dia.", en: "No times available this day. Pick another day." })}</p>}</div>
            <div className="field"><label htmlFor="v-nome">{tr({ pt: "Nome", en: "Name" })}</label><input id="v-nome" className="input" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" /></div>
            <div className="field"><label htmlFor="v-tel">{tr({ pt: "Telemóvel", en: "Phone" })}</label><input id="v-tel" className="input" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} autoComplete="tel" /></div>
            <pre className="preview">{msg}</pre>
            {bad && !ok && <p className="err" style={{ display: "block" }}>{tr({ pt: "Escolha a hora e preencha o nome e o telemóvel.", en: "Choose a time and fill in your name and phone." })}</p>}
            <div className="btn-row">
              <a className="btn btn--y btn--big cursor-target" href={ok ? waLink(club, msg) : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!ok} onClick={(e) => { if (!ok) { e.preventDefault(); setBad(true); } }}><Wa />{tr({ pt: "Pedir por WhatsApp", en: "Request via WhatsApp" })}<Arrow /></a>
              <a className="btn btn--big cursor-target" href={`tel:${club.tel}`}>{tr({ pt: "Ou ligar", en: "Or call" })} {club.telShow}</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
