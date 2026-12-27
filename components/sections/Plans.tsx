import { Planner } from "@/components/plans/Planner";

export function Plans() {
  return (
    <section id="plans" className="tone-surface section" aria-labelledby="plans-title">
      <div className="wrap">
        <h2 id="plans-title" className="h2">Pick the plan. I can build the system</h2>
        <p className="lead mt-5">
          Companies win customers in different ways. The parts underneath are similar: the right people, the right message, good timing and follow-up that doesn&apos;t depend on memory.
        </p>
        <Planner />
        <p className="mt-12 max-w-[42rem] border-t border-[var(--line-strong)] pt-6 text-[var(--fg-2)]">
          Something that isn&apos;t here? Describe it. The parts are usually the same, and I can build the ones that aren&apos;t.
        </p>
      </div>
    </section>
  );
}
