"use client";

import { useRef, useState } from "react";
import { plans, statusLabel } from "@/content/plans";
import { emailHref } from "@/lib/links";
import { DotStream } from "@/components/dots/DotStream";
import { Arrow } from "@/components/ui/Arrow";

/** Nine go-to-market plans, set as a poster. Choosing one runs the dots through its stages; orange is the stage to build first. */
export function Planner() {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = plans[i];
  const first = p.nodes.findIndex((n) => n.highlight);
  const shown = stage ?? first;

  const choose = (n: number) => { setI(n); setStage(null); };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + plans.length) % plans.length;
    choose(next);
    refs.current[next]?.focus();
  };

  const mail = `${emailHref()}?subject=${encodeURIComponent(`${p.name} system`)}&body=${encodeURIComponent(
    `Hi Nelbin,\n\nI'd like to talk about this: ${p.name} (${p.ask.toLowerCase()}).\n\nWho we want to reach:\nHow we do it today:\n`,
  )}`;

  return (
    <div className="mt-10">
      <div className="plan-list" role="radiogroup" aria-labelledby="plans-title">
        {plans.map((x, n) => (
          <button
            key={x.id}
            ref={(el) => { refs.current[n] = el; }}
            type="button"
            role="radio"
            aria-checked={n === i}
            tabIndex={n === i ? 0 : -1}
            className="plan-opt"
            onClick={() => choose(n)}
            onKeyDown={onKey}
          >
            {x.name}<span className="plan-status">{statusLabel[x.status]}</span>
          </button>
        ))}
      </div>

      <div className="plan-head">
        <h3 className="h3">{p.ask}</h3>
        <p className="text-[var(--fg-2)]"><span className="font-medium text-[var(--fg)]">{statusLabel[p.status]}.</span> {p.record}</p>
      </div>

      <div className="line" style={{ "--n": p.nodes.length } as React.CSSProperties}>
        <DotStream stages={p.nodes.length} first={first} active={stage} />
        <ol className="stages" aria-label={`${p.name} system, ${p.nodes.length} stages`}>
          {p.nodes.map((n, s) => (
            <li key={n.id}>
              <button type="button" className="stage" aria-pressed={s === shown} onClick={() => setStage(s)}>
                <span className="font-medium">{n.label}</span>
                <span className="small text-[var(--fg-3)]">{n.tool}</span>
                {s === first ? <span className="stage-first">Build first</span> : null}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="plan-foot">
        <div aria-live="polite">
          <p className="h3">{p.nodes[shown].label}</p>
          <p className="mt-3 max-w-[42rem] text-[var(--fg-2)]">
            {p.nodes[shown].summary}{shown === first ? ` I'd start here. ${p.first}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <a href={mail} className="btn btn-primary">Email me about this <Arrow /></a>
          {p.work ? <a href={`#${p.work}`} className="btn btn-secondary">See the real one <Arrow direction="down" /></a> : null}
        </div>
      </div>
      <p className="small mt-8 text-[var(--fg-3)]">The dots show the idea: some people drop out at every stage. The proportions are not real figures.</p>
    </div>
  );
}
