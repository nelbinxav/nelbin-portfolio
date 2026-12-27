"use client";

import { useRef, useState } from "react";
import { plans, statusLabel } from "@/content/plans";
import { emailHref } from "@/lib/links";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { Arrow } from "@/components/ui/Arrow";

/** Nine go-to-market plans. Choosing one draws the system behind it; the orange stage is the one to build first. */
export function Planner() {
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = plans[i];
  const first = p.nodes.find((n) => n.highlight)!;

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + plans.length) % plans.length;
    setI(next);
    refs.current[next]?.focus();
  };

  const mail = `${emailHref()}?subject=${encodeURIComponent(`${p.name} system`)}&body=${encodeURIComponent(
    `Hi Nelbin,\n\nI'd like to talk about this: ${p.name} (${p.ask.toLowerCase()}).\n\nWho we want to reach:\nHow we do it today:\n`,
  )}`;

  return (
    <div className="planner">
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
            onClick={() => setI(n)}
            onKeyDown={onKey}
          >
            <span>{x.name}</span>
            <span className="plan-status" data-status={x.status}>{statusLabel[x.status]}</span>
          </button>
        ))}
      </div>

      <div className="plan-view">
        <div key={p.id}>
          <h3 className="h3 max-w-[34ch]">{p.ask}</h3>
          <p className="mt-3 text-[var(--ink-2)]">
            <span className="font-medium text-[var(--ink)]">{statusLabel[p.status]}.</span> {p.record}
          </p>
          <div className="mt-8">
            <FlowDiagram
              nodes={p.nodes}
              cols={{ sm: 2, md: 3, lg: p.nodes.length === 8 || p.nodes.length === 4 ? 4 : 3 }}
              interactive
              label={`${p.name} system, ${p.nodes.length} stages`}
              caption="Orange is the stage I would build first. Select any stage to see what it does."
              idle={
                <div>
                  <p className="font-medium">I&apos;d start with &ldquo;{first.label}&rdquo;</p>
                  <p className="mt-2 max-w-[42rem] text-[var(--ink-2)]">{p.first}</p>
                </div>
              }
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={mail} className="btn btn-primary">Email me about this <Arrow /></a>
            {p.work ? <a href={`#${p.work}`} className="btn btn-secondary">See the real one <Arrow direction="down" /></a> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
