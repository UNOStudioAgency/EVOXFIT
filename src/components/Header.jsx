import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import StaggeredMenu from "./bits/StaggeredMenu/StaggeredMenu.jsx";
import { TLink, useGo } from "./Nav.jsx";
import { useLang } from "../lib/i18n.jsx";
import { useLenis } from "../lib/smooth.jsx";
import { gsap } from "gsap";
import { introState, onIntro } from "../lib/intro.js";
import { CLUBS } from "../data/site.js";
import { Menu, Close, Swap } from "./Icons.jsx";

const LINKS = [
  { k: "", pt: "Início", en: "Home" },
  { k: "planos", pt: "Planos", en: "Plans" },
  { k: "aulas", pt: "Aulas", en: "Classes" },
  { k: "equipa", pt: "Equipa", en: "Team" },
  { k: "pre-inscricao", pt: "Pré-inscrição", en: "Pre-enrol" },
  { k: "contactos", pt: "Contactos", en: "Contact" },
];

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang cursor-target" role="group" aria-label={lang === "pt" ? "Idioma" : "Language"}>
      {["pt", "en"].map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}

export default function Header({ clubId }) {
  const { lang, tr } = useLang();
  const loc = useLocation();
  const go = useGo();
  const lenis = useLenis();
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const club = clubId ? CLUBS[clubId] : null;
  const other = clubId === "maia" ? CLUBS.aveiro : CLUBS.maia;

  // esconde ao descer, mostra ao subir
  useEffect(() => {
    if (!lenis) return;
    let last = 0;
    const f = (l) => {
      const y = l.scroll;
      setHide(y > 240 && y > last + 2 && !open);
      if (y < last - 2) setHide(false);
      last = y;
    };
    lenis.on("scroll", f);
    return () => lenis.off("scroll", f);
  }, [lenis, open]);

  useEffect(() => { setHide(false); }, [loc.pathname]);

  // o cabeçalho desce do topo quando a abertura termina
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const kids = document.querySelectorAll(".hdr > *");
    if (introState.v === "wait") gsap.set(kids, { autoAlpha: 0, y: -70 });
    return onIntro(() => gsap.fromTo(kids, { autoAlpha: 0, y: -70 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, delay: 0.9 }));
  }, []); // eslint-disable-line

  const toggle = () => wrap.current?.querySelector(".sm-toggle")?.click();
  useEffect(() => {
    const t = wrap.current?.querySelector(".sm-toggle");
    if (!t) return;
    const mo = new MutationObserver(() => {
      const o = t.getAttribute("aria-expanded") === "true";
      setOpen(o);
      if (o) lenis?.stop(); else lenis?.start();
    });
    mo.observe(t, { attributes: true, attributeFilter: ["aria-expanded"] });
    return () => mo.disconnect();
  }, [lenis]);

  const base = club ? `/${club.id}` : "";
  const items = club
    ? [
        ...LINKS.map((l) => ({ label: tr(l), link: `${base}/${l.k}`.replace(/\/$/, "") || base, onClick: () => go(`${base}/${l.k}`.replace(/\/$/, ""), tr(l)) })),
        { label: lang === "pt" ? `Ver ${other.cidade}` : `See ${other.cidade}`, link: `/${other.id}`, onClick: () => go(`/${other.id}`, other.cidade) },
      ]
    : [];

  return (
    <>
      <header className={"hdr" + (hide ? " hide" : "")} role="banner">
        <TLink to={club ? `/${club.id}` : "/"} className="brand cursor-target" aria-label="EVOXFIT" label="EVOXFIT">
          <img src="/img/logo-evoxfit-128.png" width="44" height="44" alt="" />
          {club && <span className="sub">{club.cidade}</span>}
        </TLink>
        <div className="hdr-r">
          {club && (
            <div className="hdr-pill">
              <nav className="hdr-nav" aria-label={lang === "pt" ? "Principal" : "Main"}>
                {LINKS.map((l) => {
                  const to = `${base}/${l.k}`.replace(/\/$/, "");
                  const cur = loc.pathname === to || (l.k === "" && loc.pathname === base);
                  return <TLink key={l.k} to={to} label={tr(l)} aria-current={cur ? "page" : undefined} className="cursor-target">{tr(l)}</TLink>;
                })}
              </nav>
              <TLink to={`/${other.id}`} className="lang cursor-target" label={other.cidade} aria-label={lang === "pt" ? `Mudar para ${other.cidade}` : `Switch to ${other.cidade}`} style={{ padding: "7px 12px", gap: 6, alignItems: "center", fontFamily: "var(--mono)", fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase" }}>
                <Swap width="14" height="14" style={{ marginRight: 6 }} />{other.cidade}
              </TLink>
              <LangSwitch />
              <TLink to={`${base}/marcar`} label={tr({ pt: "Marcar visita", en: "Book a visit" })} className="btn btn--y btn--sm hdr-cta cursor-target">{tr({ pt: "Marcar visita", en: "Book a visit" })}</TLink>
            </div>
          )}
          {!club && <LangSwitch />}
          {club && (
            <button className="menu-btn cursor-target" type="button" onClick={toggle} aria-label={open ? tr({ pt: "Fechar menu", en: "Close menu" }) : tr({ pt: "Abrir menu", en: "Open menu" })} aria-expanded={open}>
              {open ? <Close /> : <Menu />}
            </button>
          )}
        </div>
      </header>
      {club && (
        <div ref={wrap}>
          <StaggeredMenu
            position="right"
            isFixed
            items={items}
            socialItems={[
              { label: "WhatsApp", link: `https://wa.me/${club.wa}` },
              ...(club.ig ? [{ label: "Instagram", link: club.ig }] : []),
              { label: "Google Maps", link: club.ficha },
            ]}
            displaySocials
            displayItemNumbering
            colors={["#17171b", "#26262c"]}
            accentColor="#ffd21f"
            menuButtonColor="#fff"
            openMenuButtonColor="#fff"
            logoUrl="/img/logo-evoxfit-128.png"
            closeOnClickAway
          />
        </div>
      )}
    </>
  );
}
