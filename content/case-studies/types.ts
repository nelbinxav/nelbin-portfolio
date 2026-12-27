export interface FlowNode {
  id: string;
  label: string;
  /** Second line: a real tool name or a short qualifier. */
  tool?: string;
  /** The stage to start with. */
  highlight?: boolean;
  summary: string;
}

/** The results shown on the page come from content/metrics.ts. */
export interface CaseStudy {
  slug: string;
  title: string;
  headline: string;
  intro: string;
  seoDescription: string;
  problem: { title: string; lead: string; points: string[] };
  architecture: { title: string; intro: string; nodes: FlowNode[]; connectedWith: string };
  mine: { title: string; lead: string; did: string[] };
  approach: { title: string; steps: { step: string; note: string }[] };
  technologies: { group: string; items: string[] }[];
}
