import Link from "next/link";
import type { Project } from "@/content/work";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { Arrow } from "@/components/ui/Arrow";
import { RepliesExample, SearchExample } from "./Examples";

function Visual({ p }: { p: Project }) {
  if (!p.visual) return null;
  if (p.visual.kind === "search") return <SearchExample />;
  if (p.visual.kind === "replies") return <RepliesExample />;
  return <FlowDiagram nodes={p.visual.nodes} cols={p.visual.cols} short label={`${p.title}, stage by stage`} caption={p.visual.caption} />;
}

/** One project: how it was, how it is now, what it looks like, and how much of it was Nelbin's. */
export function ProjectTile({ p }: { p: Project }) {
  const words = (
    <>
      <h3 id={`${p.id}-title`} className="tile-title">{p.title}</h3>
      <p className="before mt-5 max-w-[42rem]"><span className="font-medium">Before.</span> {p.before}</p>
      <p className="mt-3 max-w-[42rem]"><span className="font-medium">Now.</span> {p.now}</p>
      {p.caseStudy ? (
        <Link href={`/systems/${p.caseStudy}`} className="btn btn-primary btn-sm mt-6">Read the case study <Arrow /></Link>
      ) : null}
    </>
  );

  return (
    <article id={p.id} className="tile" data-layout={p.layout} aria-labelledby={`${p.id}-title`}>
      {p.layout === "split" || p.layout === "split-reverse" ? (
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className={`lg:col-span-5 ${p.layout === "split-reverse" ? "lg:order-2" : ""}`}>{words}</div>
          <div className="lg:col-span-7"><Visual p={p} /></div>
        </div>
      ) : (
        <div className={p.layout === "half" ? "mb-8" : undefined}>
          {words}
          {p.visual ? <div className="mt-10"><Visual p={p} /></div> : null}
        </div>
      )}

      <div className="work-foot">
        {p.figure ? (
          <p>
            <span className="num block text-[1.75rem] leading-tight tracking-tight">{p.figure.value}</span>
            <span className="small text-[var(--ink-2)]">{p.figure.label}</span>
          </p>
        ) : null}
        <div>
          <p className="label">My part</p>
          <p className="mt-1 max-w-[38ch] text-[0.9375rem]">{p.part}</p>
        </div>
        <div>
          <p className="label">Tools</p>
          <p className="mt-1 text-[0.9375rem]">{p.tools.join(", ")}</p>
        </div>
      </div>
    </article>
  );
}
