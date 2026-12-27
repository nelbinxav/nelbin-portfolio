import { Planner } from "@/components/plans/Planner";

export function Plans() {
  return (
    <section id="plans" className="tone-ink section" aria-labelledby="plans-title">
      <div className="wrap">
        <div className="split-head">
          <h2 id="plans-title" className="h2">Pick the plan. I can build the system</h2>
          <p className="lead">
            Companies win customers in different ways. The parts underneath are similar: the right people, the right message, good timing and follow-up that doesn&apos;t depend on memory.
          </p>
        </div>
        <Planner />
      </div>
    </section>
  );
}
