import { results, scale } from "@/content/metrics";

/** Results of the company's client programs, then the scale of the work. */
export function Proof() {
  return (
    <section id="proof" className="section" aria-labelledby="proof-title">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end" data-shift>
          <h2 id="proof-title" className="h2 lg:col-span-6">What the work led to</h2>
          <p className="lead lg:col-span-5 lg:col-start-8">
            These are results from GrowthClub.org&apos;s client programs. I worked on the systems behind them as part of the company&apos;s team.
          </p>
        </div>

        <ul className="proof-row mt-12" data-shift>
          {results.map((r) => (
            <li key={r.who}>
              <p className="figure">{r.value}</p>
              <p className="mt-4 max-w-[26ch] text-[1.0625rem] font-medium leading-snug">{r.claim}</p>
              <p className="small mt-2 text-[var(--ink-3)]">{r.who}</p>
            </li>
          ))}
        </ul>
        <p className="small text-[var(--ink-3)]">Three separate programs, so the numbers are not added together.</p>

        <div className="mt-14" data-shift>
          <h3 className="font-medium">The amount of work behind it</h3>
          <ul className="facts mt-3">
            {scale.map((f) => (
              <li key={f.label}>
                <span className="num text-[0.9375rem]">{f.value}</span>
                <span className="text-[0.9375rem]">{f.label}</span>
                <span className="small text-[var(--ink-3)] max-md:col-start-2">{f.scope}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
