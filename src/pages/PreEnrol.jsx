import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { Wa, Arrow } from "../components/Icons.jsx";
import { useLang } from "../lib/i18n.jsx";
import { useScrollFx } from "../lib/motion.js";
import { PLANOS, waLink } from "../data/site.js";

/* Pré-inscrição sem pagamento: confirma os dados e abre o WhatsApp do clube com a mensagem pronta */
export default function PreEnrol({ club }) {
  const { tr } = useLang();
  const [qs] = useSearchParams();
  const ref = useRef(null);
  useScrollFx(ref, [club.id]);
  const [f, setF] = useState({ nome: "", tel: "", email: "", plano: qs.get("plano") || "", menor: false, aut: false, rgpd: false });
  const [bad, setBad] = useState({});
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const plano = PLANOS.find((p) => p.id === f.plano);

  const msg = useMemo(() => tr({
    pt: `Olá! Quero fazer a pré-inscrição no EVOXFIT ${club.cidade}.\nNome: ${f.nome}\nTelemóvel: ${f.tel}\nEmail: ${f.email || "—"}\nPlano: ${plano ? plano.pt : "a decidir"}${f.menor ? "\nTenho entre 14 e 17 anos e tenho autorização do encarregado de educação." : ""}`,
    en: `Hello! I'd like to pre-enrol at EVOXFIT ${club.cidade}.\nName: ${f.nome}\nPhone: ${f.tel}\nEmail: ${f.email || "—"}\nPlan: ${plano ? plano.en : "undecided"}${f.menor ? "\nI am 14 to 17 years old and have my guardian's permission." : ""}`,
  }), [f, plano, club, tr]);

  const submit = (e) => {
    e.preventDefault();
    const b = {};
    if (f.nome.trim().length < 3) b.nome = 1;
    if (!/^\+?[\d\s]{9,15}$/.test(f.tel.trim())) b.tel = 1;
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) b.email = 1;
    if (f.menor && !f.aut) b.aut = 1;
    if (!f.rgpd) b.rgpd = 1;
    setBad(b);
    if (!Object.keys(b).length) setDone(true);
  };

  return (
    <main>
      <PageHero club={club} crumb={{ pt: "Pré-inscrição", en: "Pre-enrol" }} title={{ pt: "Pré-", en: "Pre-" }} accent={{ pt: "inscrição.", en: "enrolment." }} img={club.img.entrada}
        lead={{ pt: "Sem pagamento nesta fase. Deixe os seus dados e a receção entra em contacto.", en: "No payment at this stage. Leave your details and reception will get in touch." }} />
      <section ref={ref} className="sec">
        <div className="wrap split" style={{ alignItems: "start" }}>
          <ol className="side-steps rv">
            <li><div><h3>{tr({ pt: "Dados", en: "Details" })}</h3><p>{tr({ pt: "Nome, telemóvel e plano de interesse.", en: "Name, phone and the plan you're interested in." })}</p></div></li>
            <li><div><h3>{tr({ pt: "Confirmação", en: "Confirmation" })}</h3><p>{tr({ pt: "Reveja a mensagem antes de a enviar.", en: "Review the message before sending it." })}</p></div></li>
            <li><div><h3>{tr({ pt: "Contacto", en: "Contact" })}</h3><p>{tr({ pt: "A receção responde e trata dos valores consigo.", en: "Reception replies and takes care of prices with you." })}</p></div></li>
          </ol>
          {!done ? (
            <form className="form rv" onSubmit={submit} noValidate>
              <div className={`field${bad.nome ? " bad" : ""}`}><label htmlFor="nome">{tr({ pt: "Nome completo", en: "Full name" })}</label><input id="nome" className="input" value={f.nome} onChange={set("nome")} autoComplete="name" /><span className="err">{tr({ pt: "Indique o nome.", en: "Please enter your name." })}</span></div>
              <div className={`field${bad.tel ? " bad" : ""}`}><label htmlFor="tel">{tr({ pt: "Telemóvel", en: "Phone" })}</label><input id="tel" className="input" inputMode="tel" value={f.tel} onChange={set("tel")} autoComplete="tel" /><span className="err">{tr({ pt: "Indique um número válido.", en: "Please enter a valid number." })}</span></div>
              <div className={`field${bad.email ? " bad" : ""}`}><label htmlFor="email">Email ({tr({ pt: "opcional", en: "optional" })})</label><input id="email" className="input" type="email" value={f.email} onChange={set("email")} autoComplete="email" /><span className="err">{tr({ pt: "Email inválido.", en: "Invalid email." })}</span></div>
              <div className="field"><label htmlFor="plano">{tr({ pt: "Plano", en: "Plan" })}</label>
                <select id="plano" className="input" value={f.plano} onChange={set("plano")}>
                  <option value="">{tr({ pt: "Ainda não decidi", en: "Not decided yet" })}</option>
                  {PLANOS.map((p) => <option key={p.id} value={p.id}>{tr(p)}</option>)}
                </select></div>
              <label className="check"><input type="checkbox" checked={f.menor} onChange={set("menor")} />{tr({ pt: "Tenho entre 14 e 17 anos.", en: "I am 14 to 17 years old." })}</label>
              {f.menor && <div className={`field${bad.aut ? " bad" : ""}`}><label className="check"><input type="checkbox" checked={f.aut} onChange={set("aut")} />{tr({ pt: "Tenho autorização escrita do encarregado de educação.", en: "I have written permission from my guardian." })}</label><span className="err">{tr({ pt: "A autorização é obrigatória para menores.", en: "Permission is required for minors." })}</span></div>}
              <div className={`field${bad.rgpd ? " bad" : ""}`}><label className="check"><input type="checkbox" checked={f.rgpd} onChange={set("rgpd")} />{tr({ pt: "Aceito que o EVOXFIT use estes dados apenas para me contactar sobre a inscrição.", en: "I agree that EVOXFIT uses these details only to contact me about my enrolment." })}</label><span className="err">{tr({ pt: "É necessário aceitar.", en: "Acceptance is required." })}</span></div>
              <button className="btn btn--y btn--big cursor-target" type="submit">{tr({ pt: "Rever e enviar", en: "Review and send" })}<Arrow /></button>
            </form>
          ) : (
            <div className="form rv" role="status">
              <h2 className="display h-md">{tr({ pt: "Quase", en: "Almost" })} <span className="y">{tr({ pt: "pronto.", en: "done." })}</span></h2>
              <pre className="preview">{msg}</pre>
              <div className="btn-row">
                <a className="btn btn--y btn--big cursor-target" href={waLink(club, msg)} target="_blank" rel="noopener noreferrer"><Wa />{tr({ pt: "Enviar por WhatsApp", en: "Send via WhatsApp" })}</a>
                <button className="btn btn--big cursor-target" type="button" onClick={() => setDone(false)}>{tr({ pt: "Editar", en: "Edit" })}</button>
              </div>
              <p className="small">{tr({ pt: "A mensagem só é enviada quando carregar em enviar no WhatsApp.", en: "The message is only sent when you press send in WhatsApp." })}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
