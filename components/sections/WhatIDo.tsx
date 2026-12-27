import { skills } from "@/content/skills";
import { lanes } from "@/content/capabilities";
import { toolGroups } from "@/content/tools";

/** Everything Nelbin can do, in plain words, then the tools. The technical list sits behind a disclosure. */
export function WhatIDo() {
  return (
    <section id="services" className="tone-surface section" aria-labelledby="do-title">
      <div className="wrap">
        <h2 id="do-title" className="h2">What I can do</h2>
        <div className="mt-10">
          {skills.map((s) => (
            <div key={s.name} className="skill">
              <h3 className="h3">{s.name}</h3>
              <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </div>
          ))}
        </div>

        <h3 id="tools-title" className="h2 mt-20">The plan picks the tools</h3>
        <dl className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {toolGroups.map((g) => (
            <div key={g.job} className="border-t border-[var(--line-strong)] py-5">
              <dt className="font-medium">{g.job}</dt>
              <dd className="mt-1 text-[var(--fg-2)]">{g.tools.join(", ")}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 max-w-[42rem] text-[var(--fg-2)]">
          I&apos;ve used Clay and HubSpot more lightly than the rest. If a team already pays for something else, I&apos;ll learn it and work with it.
        </p>

        <details className="more mt-10">
          <summary className="btn btn-secondary">
            The full technical list
            <svg className="chev" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <p className="mt-6 max-w-[56ch] text-[var(--fg-2)]">
            The main list is work I do routinely. &ldquo;Also&rdquo; is lighter experience, or something I can pick up quickly.
          </p>
          <div className="mt-8">
            {lanes.map((lane) => (
              <div key={lane.id} className="lane">
                <div>
                  <h4 className="h3">{lane.name}</h4>
                  <p className="mt-2 max-w-[28ch] text-[0.9375rem] text-[var(--fg-2)]">{lane.tagline}</p>
                </div>
                <div>
                  <ul className="lane-list">{lane.core.map((c) => <li key={c}>{c}</li>)}</ul>
                  {lane.also.length ? (
                    <p className="mt-5 text-[0.9375rem] text-[var(--fg-2)]">
                      <span className="mr-2 font-medium text-[var(--fg)]">Also</span>
                      {lane.also.join(", ")}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
