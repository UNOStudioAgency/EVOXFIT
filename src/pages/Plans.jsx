import PageHero from "../components/PageHero.jsx";
import PlansSection from "../components/home/Plans.jsx";
import FinalCTA from "../components/home/FinalCTA.jsx";

export default function PlansPage({ club }) {
  return (
    <main>
      <PageHero club={club} crumb={{ pt: "Planos", en: "Plans" }} title={{ pt: "Planos", en: "Plans" }} accent={{ pt: "e preços.", en: "and prices." }} img={club.img.equip}
        lead={{ pt: "Oito formas de treinar. Os valores são confirmados pela receção, por isso mostramos «a confirmar» em vez de números inventados.", en: "Eight ways to train. Prices are confirmed by reception, so we show «to be confirmed» instead of invented numbers." }} />
      <PlansSection club={club} />
      <FinalCTA club={club} />
    </main>
  );
}
