import Link from "next/link";
import type { Project } from "@/content/work";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { Arrow } from "@/components/ui/Arrow";
import { ChannelsDrawing, RepliesExample, SearchExample } from "./Examples";

function Visual({ p }: { p: Project }) {
  switch (p.visual.kind) {
    case "search": return <SearchExample />;
    case "replies": return <RepliesExample />;
    case "channels": return <ChannelsDrawing />;
    case "words": return <ul className="tile-words">{p.visual.words.map((w) => <li key={w}>{w}</li>)}</ul>;
    case "flow": return <FlowDiagram nodes={p.visual.nodes} cols={p.visual.cols} short label={`${p.title}, stage by stage`} caption={p.visual.caption} />;
  }
}

/** One project on its own colour field: how it was, how it is now, what it looks like, and how much of it was Nelbin's. */
export function ProjectTile({ p }: { p: Project }) {
  return (
    <article id={p.id} className={`tile tone-${p.tone}`} data-size={p.size} aria-labelledby={`${p.id}-title`}>
      <div className="tile-words-in">
        <h3 id={`${p.id}-title`} className="tile-title">{p.title}</h3>
        <div className="tile-story">
          <p className="text-[var(--fg-2)]"><span className="font-medium">Before.</span> {p.before}</p>
          <p><span className="font-medium">Now.</span> {p.now}</p>
        </div>
      </div>
      <div className="tile-visual"><Visual p={p} /></div>
      <div className="tile-foot">
        {p.figure ? <p><span className="font-medium">{p.figure.value}</span> {p.figure.label}</p> : null}
        <p><span className="font-medium">My part.</span> {p.part}</p>
        <p className="text-[var(--fg-2)]">{p.tools.join(", ")}</p>
        {p.caseStudy ? (
          <p><Link href={`/systems/${p.caseStudy}`} className="btn btn-primary btn-sm">Read the case study <Arrow /></Link></p>
        ) : null}
      </div>
    </article>
  );
}
