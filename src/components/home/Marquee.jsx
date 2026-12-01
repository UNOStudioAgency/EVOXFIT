import ScrollVelocity from "../bits/ScrollVelocity/ScrollVelocity.jsx";

/* Faixa amarela que corre mais depressa quanto mais depressa se desliza (React Bits · ScrollVelocity) */
export default function Marquee() {
  return (
    <div className="marq" aria-hidden="true">
      <ScrollVelocity
        texts={["WE GOT THIS ✕ 24H ✕ EXCELLENCE WITHOUT BORDERS ✕ ", "STRONGER EVERY WORKOUT ✕ TRAIN HARD ✕ WE GOT THIS ✕ "]}
        velocity={60}
        className="marq-txt"
        numCopies={4}
        skewWithVelocity={4}
        damping={50}
        stiffness={400}
        fontSize="clamp(34px,6vw,96px)"
      />
    </div>
  );
}
