"use client";

import { useState } from "react";
import type { FlowNode } from "@/content/case-studies/types";

/** The whole system as one line of steps on a sheet of paper. Choosing a step says what it does. */
export function Steps({ nodes, label }: { nodes: FlowNode[]; label: string }) {
  const [at, setAt] = useState(0);
  const n = nodes[at];
  return (
    <div className="sheet case-sheet">
      <ol aria-label={label}>
        {nodes.map((x, i) => (
          <li key={x.id} data-past={i < at}>
            <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.label}</button>
          </li>
        ))}
      </ol>
      <div className="case-now" aria-live="polite">
        <div key={n.id}>
          <h3 className="h3">{n.label}</h3>
          <p className="lead mt-4">{n.summary}</p>
          {n.tool ? <p className="mt-4 text-[var(--ink-3)]">{n.tool.replace(" · ", " and ")}</p> : null}
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAt((at + 1) % nodes.length)}>{at === nodes.length - 1 ? "Start again" : "Next step"}</button>
      </div>
    </div>
  );
}
