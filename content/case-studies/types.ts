import type { OwnershipLevel } from "../ownership";

export interface FlowNode {
  id: string;
  label: string;
  /** Shorter label for compact diagrams (the home-page tiles). The full label stays the source of truth. */
  short?: string;
  /** Second line: a real tool name or a short qualifier, set in mono. */
  tool?: string;
  /** The label itself is a product name, so it is set in mono. */
  mono?: boolean;
  /** The stage the diagram exists to point at. Drawn in orange. */
  highlight?: boolean;
  summary: string;
}

export interface Outcome {
  client: string;
  value: string;
  claim: string;
  attribution?: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  eyebrow: string;
  statement: string;
  seoDescription: string;
  facts: { label: string; value: string }[];
  problem: { lead: string; points: string[] };
  approach: { step: string; note: string }[];
  architecture: { intro: string; nodes: FlowNode[]; connectedWith: string };
  ownership: { level: OwnershipLevel; statement: string; did: string[]; didNot: string[] };
  technologies: { group: string; items: string[] }[];
  results: { intro: string; caveat: string; outcomes: Outcome[] };
}
