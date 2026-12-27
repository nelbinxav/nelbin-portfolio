"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FlowNode } from "@/content/case-studies/types";

interface Edge {
  d: string;
  head: string;
}

export interface FlowCols {
  sm: number;
  md: number;
  lg: number;
}

interface Props {
  nodes: FlowNode[];
  /** Columns at phone / tablet / desktop widths. Rows snake, so every connector is a short straight run. */
  cols?: FlowCols;
  /** Use each node's short label (home-page tiles). */
  short?: boolean;
  /** Stages are buttons that show what each one does and what it feeds (case-study page). */
  interactive?: boolean;
  /** Accessible name for the list of stages. */
  label: string;
  caption?: string;
  /** Interactive only: what the panel says before a stage is selected. */
  idle?: React.ReactNode;
}

const STEP_MS = 1100;

/** Snake placement: even rows run left to right, odd rows right to left. */
const place = (i: number, cols: number) => {
  const row = Math.floor(i / cols);
  const col = row % 2 === 0 ? i % cols : cols - 1 - (i % cols);
  return { c: col + 1, r: row + 1 };
};

/**
 * One diagram component for every workflow on the site. Nodes are HTML on a CSS grid; the hairline
 * connectors are measured from the rendered boxes, so each breakpoint gets its own layout.
 *
 * A small orange running indicator steps through the stages while the diagram is on screen.
 * It stops off-screen, in a hidden tab, under reduced motion, and while a visitor has a stage selected.
 * Nothing is hidden at any point: the diagram is complete before and without any animation.
 */
export function FlowDiagram({ nodes, cols = { sm: 1, md: 2, lg: 4 }, short, interactive, label, caption = "Diagram of the workflow", idle }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const focus = interactive ? hover ?? selected : null;

  // --- connectors --------------------------------------------------------
  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const boxes = Array.from(wrap.querySelectorAll<HTMLElement>("[data-node]")).map((el) => ({
      x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight,
    }));
    const next: Edge[] = [];
    for (let i = 0; i < boxes.length - 1; i++) {
      const a = boxes[i], b = boxes[i + 1];
      const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
      if (Math.abs(bx - ax) > Math.abs(by - ay)) {
        const s = bx > ax ? 1 : -1;
        const x1 = ax + (s * a.w) / 2, x2 = bx - (s * b.w) / 2;
        next.push({ d: `M${x1} ${ay} L${x2} ${ay}`, head: `M${x2 - s * 6} ${ay - 4} L${x2} ${ay} L${x2 - s * 6} ${ay + 4}` });
      } else {
        const s = by > ay ? 1 : -1;
        const y1 = ay + (s * a.h) / 2, y2 = by - (s * b.h) / 2;
        next.push({ d: `M${ax} ${y1} L${ax} ${y2}`, head: `M${ax - 4} ${y2 - s * 6} L${ax} ${y2} L${ax + 4} ${y2 - s * 6}` });
      }
    }
    setEdges(next);
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  // --- running indicator ---------------------------------------------------
  const [canRun, setCanRun] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => setCanRun(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 });
    if (wrapRef.current) io.observe(wrapRef.current);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", sync);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const running = canRun && onScreen && tabVisible && focus === null;
  useEffect(() => {
    if (!running) return;
    // one extra tick where every stage reads as passed, then start over
    const id = window.setInterval(() => setStep((s) => (s + 1) % (nodes.length + 1)), STEP_MS);
    return () => window.clearInterval(id);
  }, [running, nodes.length]);

  const current = canRun && focus === null ? step : -1;

  // --- render --------------------------------------------------------------
  const node = focus === null ? null : nodes[focus];
  const downstream = focus === null ? 0 : nodes.length - 1 - focus;
  const style = { "--cols-sm": cols.sm, "--cols-md": cols.md, "--cols-lg": cols.lg } as React.CSSProperties;

  return (
    <figure className="flow-fig">
      <div ref={wrapRef} className="flow-wrap" onPointerLeave={() => setHover(null)}>
        <svg className="flow-svg" aria-hidden="true" focusable="false">
          {edges.map((e, i) => (
            <g key={i} className="flow-edge-g" data-down={focus !== null && i >= focus} data-passed={i < current}>
              <path className="flow-edge" d={e.d} />
              <path className="flow-head" d={e.head} />
            </g>
          ))}
        </svg>

        <ol className="flow" style={style} data-focus={focus !== null} aria-label={label}>
          {nodes.map((n, i) => {
            const m = place(i, cols.sm), t = place(i, cols.md), d = place(i, cols.lg);
            const pos = { "--c1": m.c, "--r1": m.r, "--c2": t.c, "--r2": t.r, "--c3": d.c, "--r3": d.r } as React.CSSProperties;
            const body = (
              <>
                <span className="flow-idx">{String(i + 1).padStart(2, "0")}</span>
                <span className="flow-title" data-mono={n.mono ?? false}>{short ? n.short ?? n.label : n.label}</span>
                {n.tool ? <span className="flow-tool">{n.tool}</span> : null}
                <span className="flow-run signal" data-running="true" aria-hidden="true" />
              </>
            );
            const shared = {
              "data-node": "",
              className: "flow-node",
              "data-highlight": n.highlight ?? false,
              "data-current": i === current,
              "data-passed": i < current,
              "data-down": focus !== null && i >= focus,
              "data-selected": focus === i,
            };
            return (
              <li key={n.id} className="flow-item" style={pos}>
                {interactive ? (
                  <button
                    type="button"
                    {...shared}
                    aria-pressed={selected === i}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                    onClick={() => setSelected(selected === i ? null : i)}
                  >
                    {body}
                  </button>
                ) : (
                  <div {...shared}>{body}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <figcaption className="flow-cap">{caption}</figcaption>

      {interactive ? (
        <div className="mt-8 min-h-[8.5rem] border-t border-[var(--line)] pt-6" aria-live="polite">
          {node ? (
            <div key={focus} className="flow-detail grid gap-3 md:grid-cols-12 md:gap-10">
              <p className="mono text-[var(--ink-3)] md:col-span-3">
                Stage {String((focus ?? 0) + 1).padStart(2, "0")} of {nodes.length}
              </p>
              <div className="md:col-span-6">
                <h3 className="h3">{node.label}</h3>
                <p className="mt-3 text-[var(--ink-2)]">{node.summary}</p>
              </div>
              <p className="mono text-[var(--ink-3)] md:col-span-3 md:text-right">
                {downstream > 0 ? `Feeds ${downstream} later ${downstream === 1 ? "stage" : "stages"}` : "Final stage"}
              </p>
            </div>
          ) : (
            idle ?? <p className="text-[var(--ink-2)]">Select any stage to see what it does and everything downstream of it.</p>
          )}
        </div>
      ) : null}
    </figure>
  );
}
