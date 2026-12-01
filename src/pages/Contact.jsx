import PageHero from "../components/PageHero.jsx";
import Location from "../components/home/Location.jsx";
import FinalCTA from "../components/home/FinalCTA.jsx";

export default function ContactPage({ club }) {
  return (
    <main>
      <PageHero club={club} crumb={{ pt: "Contactos", en: "Contact" }} title={{ pt: "Fale", en: "Talk" }} accent={{ pt: "connosco.", en: "to us." }} img={club.img.fachada}
        lead={{ pt: "Telefone, WhatsApp, Instagram, morada, horários e como chegar.", en: "Phone, WhatsApp, Instagram, address, hours and directions." }} />
      <Location club={club} />
      <FinalCTA club={club} />
    </main>
  );
}
