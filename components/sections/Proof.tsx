import { results, scale } from "@/content/metrics";

/** Results of the company's client programs, counted out: one dot is one customer, or one call. */
export function Proof() {
  return (
    <section id="proof" className="section" aria-labelledby="proof-title">
      <div className="wrap">
        <div className="split-head" data-shift>
          <h2 id="proof-title" className="h2">What the work led to</h2>
          <p className="lead">
            Here a dot is one customer or one call. These are results from GrowthClub.org&apos;s client programs. I worked on the systems behind them as part of the company&apos;s team.
          </p>
        </div>

        <ul className="counts" data-shift>
          {results.map((r) => (
            <li key={r.who}>
              <p className="count-n">{r.value}</p>
              <div>
                <p className="h3 max-w-[24ch]">{r.claim}</p>
                <p className="mt-2 text-[var(--fg-3)]">{r.who}</p>
              </div>
              <div className="count-dots" aria-hidden="true">
                {Array.from({ length: parseInt(r.value, 10) }, (_, i) => <span key={i} />)}
              </div>
            </li>
          ))}
        </ul>
        <p className="small mt-4 text-[var(--fg-3)]">Three separate programs, so the numbers are not added together.</p>

        <dl className="scale" data-shift>
          {scale.map((f) => (
            <div key={f.label}>
              <dt className="text-[var(--fg-2)]">{f.label}<span className="small block text-[var(--fg-3)]">{f.scope}</span></dt>
              <dd className="scale-n">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
