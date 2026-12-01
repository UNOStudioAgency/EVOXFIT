import Hero3D from "./Hero3D.jsx";
import { lazy, Suspense } from "react";
const Marquee = lazy(() => import("./Marquee.jsx"));
import Manifesto from "./Manifesto.jsx";
import Stats from "./Stats.jsx";
import Zones from "./Zones.jsx";
import ClassesToday from "./ClassesToday.jsx";
import Plans from "./Plans.jsx";
import Community from "./Community.jsx";
import Reviews from "./Reviews.jsx";
import FinalCTA from "./FinalCTA.jsx";
import Location from "./Location.jsx";

export default function Home({ club }) {
  return (
    <main id="main" tabIndex={-1}>
      <Hero3D club={club} />
      <Suspense fallback={<div className="marq" />}><Marquee /></Suspense>
      <Manifesto />
      <Stats />
      <Zones club={club} />
      <ClassesToday club={club} />
      <Plans club={club} />
      <Community />
      <Reviews club={club} />
      <FinalCTA club={club} />
      <Location club={club} />
    </main>
  );
}
