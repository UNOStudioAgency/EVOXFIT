import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";
import Noise from "./components/bits/Noise/Noise.jsx";
import TargetCursor from "./components/bits/TargetCursor/TargetCursor.jsx";
import ClickSpark from "./components/bits/ClickSpark/ClickSpark.jsx";
import Preloader from "./components/Preloader.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import { NavProvider, TLink } from "./components/Nav.jsx";
import { SmoothScroll } from "./lib/smooth.jsx";
import { useLang } from "./lib/i18n.jsx";
import { CLUBS } from "./data/site.js";
import Gate from "./pages/Gate.jsx";
import Home from "./components/home/Home.jsx";
const PlansPage = lazy(() => import("./pages/Plans.jsx"));
const ClassesPage = lazy(() => import("./pages/Classes.jsx"));
const TeamPage = lazy(() => import("./pages/Team.jsx"));
const PreEnrol = lazy(() => import("./pages/PreEnrol.jsx"));
const Visit = lazy(() => import("./pages/Visit.jsx"));
const ContactPage = lazy(() => import("./pages/Contact.jsx"));
const FaqPage = lazy(() => import("./pages/Faq.jsx"));
const TeamArea = lazy(() => import("./pages/TeamArea.jsx"));

const TITLES = { "": "", planos: "Planos", aulas: "Aulas", equipa: "Equipa", "pre-inscricao": "Pré-inscrição", marcar: "Marcar visita", contactos: "Contactos", faq: "Perguntas frequentes", "area-da-equipa": "Área da equipa" };

function Club({ page }) {
  const { club: id } = useParams();
  const club = CLUBS[id];
  useEffect(() => { document.title = club ? `${TITLES[page] ? TITLES[page] + " · " : ""}EVOXFIT ${club.cidade} · WE GOT THIS` : "EVOXFIT"; }, [club, page]);
  if (!club) return <NotFound />;
  const P = { "": Home, planos: PlansPage, aulas: ClassesPage, equipa: TeamPage, "pre-inscricao": PreEnrol, marcar: Visit, contactos: ContactPage, faq: FaqPage, "area-da-equipa": TeamArea }[page];
  return <Suspense fallback={<main style={{ minHeight: "100svh" }} />}><P club={club} /></Suspense>;
}

function NotFound() {
  const { tr } = useLang();
  return (
    <main className="gate" style={{ placeItems: "center", justifyContent: "center", textAlign: "center", gap: 24 }}>
      <h1 className="display h-xl">404</h1>
      <p className="lead" style={{ margin: "0 auto" }}>{tr({ pt: "Esta página não existe.", en: "This page does not exist." })}</p>
      <TLink to="/" label="EVOXFIT" className="btn btn--y cursor-target">{tr({ pt: "Voltar ao início", en: "Back to start" })}</TLink>
    </main>
  );
}

function Shell() {
  const loc = useLocation();
  const first = loc.pathname.split("/")[1];
  const clubId = CLUBS[first] ? first : null;
  return (
    <>
      <Header clubId={clubId} />
      <Routes>
        <Route path="/" element={<Gate />} />
        <Route path="/:club" element={<Club page="" />} />
        {Object.keys(TITLES).filter(Boolean).map((p) => <Route key={p} path={`/:club/${p}`} element={<Club page={p} />} />)}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {clubId && <Footer clubId={clubId} />}
    </>
  );
}

export default function App() {
  const { tr } = useLang();
  const [ready, setReady] = useState(false);
  return (
    <SmoothScroll>
      <NavProvider>
        <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.querySelector("main")?.focus?.(); }}>{tr({ pt: "Saltar para o conteúdo", en: "Skip to content" })}</a>
        <Preloader onDone={() => setReady(true)} />
        <Shell />
        <Noise opacity={0.06} fps={10} />
        <TargetCursor cursorColor="#ffd21f" targetSelector=".cursor-target" />
        <ClickSpark sparkColor="#ffd21f" />
      </NavProvider>
    </SmoothScroll>
  );
}
