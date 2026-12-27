import { metrics } from "@/content/metrics";

/**
 * The four worlds. Tools, stages and facts come from the portfolio's own content
 * (content/metrics.ts, content/capabilities.ts, content/case-studies/webinar-automation.ts).
 * Figures are pulled from metrics.ts with their scope line, never restated here.
 * In-game numbers (score, records collected) are game numbers and are labelled that way.
 */
export type ThemeId = "city" | "office" | "data" | "infra" | "boss";
export type PickupKind = "lead" | "ticket" | "row" | "packet" | "draft";
export type IconId =
  | "search" | "network" | "plane" | "crm"
  | "screen" | "bell" | "mail" | "calendar"
  | "terminal" | "table" | "sheet" | "funnel"
  | "cloud" | "shield" | "spark" | "globe";

/** Chunk patterns the spawner can lay down. Each world uses a subset. */
export type Pattern =
  | "single" | "double" | "tall" | "flyLow" | "flyHigh" | "stream"
  | "dupes" | "bump" | "stomp" | "gap" | "platform" | "arc";

export interface ModuleDef { id: string; label: string; icon: IconId }

export interface LevelDef {
  id: "growth" | "webinar" | "data" | "infra";
  world: number;
  name: string;
  /** What this world represents, in one sentence. */
  blurb: string;
  /** How the mechanics map to the real work: shown on the intro card. */
  how: string[];
  fact?: { value: string; label: string; scope: string };
  theme: ThemeId;
  pickup: PickupKind;
  pickupName: string;
  stages: string[];
  modules: ModuleDef[];
  /** Hazard names, drawn on the obstacles. */
  hazards: { ground: string[]; tall: string; flyer: string; walker?: string };
  /** Patterns unlocked from the start, then the ones added as the world gets harder. */
  patterns: Pattern[];
  hardPatterns: Pattern[];
  speed: [number, number];
  length: number;
}

const fig = (id: string) => {
  const f = metrics.find((m) => m.id === id);
  return f ? { value: `${f.value}${f.suffix}`, label: f.label, scope: f.scope } : undefined;
};

export const LEVELS: LevelDef[] = [
  {
    id: "growth",
    world: 1,
    name: "Growth & GTM",
    blurb: "Lead generation and acquisition: from a first lead list to a booked conversation.",
    how: [
      "Collect lead records",
      "Jump over duplicate contacts. Validation counts every one you pick up",
      "Pass the validation checkpoint with clean data for a bonus",
      "Connect the outreach and CRM modules",
    ],
    theme: "city",
    pickup: "lead",
    pickupName: "Lead records",
    stages: ["SOURCE", "VALIDATE", "OUTREACH", "CRM"],
    modules: [
      { id: "apollo", label: "APOLLO", icon: "search" },
      { id: "linkedin", label: "LINKEDIN", icon: "network" },
      { id: "instantly", label: "INSTANTLY", icon: "plane" },
      { id: "ghl-crm", label: "GOHIGHLEVEL CRM", icon: "crm" },
    ],
    hazards: { ground: ["SPAM", "BOUNCE"], tall: "429", flyer: "BOUNCED" },
    patterns: ["single", "stream", "dupes", "flyLow"],
    hardPatterns: ["double", "tall", "dupes", "flyHigh"],
    speed: [128, 172],
    length: 6200,
  },
  {
    id: "webinar",
    world: 2,
    name: "Webinar Automation",
    blurb: "Registration, reminders, calendar invites, attendance and nurture, connected end to end.",
    how: [
      "Collect registrations",
      "Hit reminder blocks from below to send the reminders",
      "Connect the webinar platform, email and calendar",
      "Clear the attendance and nurture stages",
    ],
    fact: fig("webinar-systems"),
    theme: "office",
    pickup: "ticket",
    pickupName: "Registrations",
    stages: ["REGISTER", "REMIND", "ATTEND", "NURTURE"],
    modules: [
      { id: "webinargeek", label: "WEBINARGEEK", icon: "screen" },
      { id: "ghl-seq", label: "GOHIGHLEVEL SEQUENCES", icon: "bell" },
      { id: "email", label: "EMAIL", icon: "mail" },
      { id: "calendar", label: "GOOGLE CALENDAR", icon: "calendar" },
    ],
    hazards: { ground: ["CONFLICT", "NO-SHOW"], tall: "DOUBLE BOOKED", flyer: "MISSED" },
    patterns: ["single", "bump", "stream", "flyLow"],
    hardPatterns: ["double", "bump", "tall", "flyHigh"],
    speed: [138, 182],
    length: 6600,
  },
  {
    id: "data",
    world: 3,
    name: "Data Engineering",
    blurb: "Import, clean, validate, segment and qualify large lead lists into a campaign-ready export.",
    how: [
      "Import records",
      "Stomp dirty records from above to clean them",
      "Jump the missing-field gaps",
      "Pass validate, segment and qualify to reach the export",
    ],
    fact: fig("records-in-minutes"),
    theme: "data",
    pickup: "row",
    pickupName: "Records",
    stages: ["IMPORT", "CLEAN", "VALIDATE", "SEGMENT", "QUALIFY", "EXPORT"],
    modules: [
      { id: "python", label: "PYTHON", icon: "terminal" },
      { id: "csv", label: "CSV", icon: "table" },
      { id: "sheets", label: "GOOGLE SHEETS", icon: "sheet" },
      { id: "icp", label: "ICP CRITERIA", icon: "funnel" },
    ],
    hazards: { ground: ["NULL", "CORRUPT"], tall: "MISSING FIELD", flyer: "#REF!", walker: "DIRTY" },
    patterns: ["single", "stomp", "stream", "gap"],
    hardPatterns: ["stomp", "gap", "platform", "double", "flyLow"],
    speed: [146, 192],
    length: 7000,
  },
  {
    id: "infra",
    world: 4,
    name: "Infrastructure & AI",
    blurb: "Scripts, a dry run before every change, the Cloudflare API, and AI drafts that wait for a person.",
    how: [
      "Time the failing API connections, or jump them",
      "Pass the dry-run checkpoint: it shields the next change",
      "Configure DNS and connect the Cloudflare API",
      "Approve the AI draft at the human-review gate. Nothing ships without it",
    ],
    fact: fig("domains"),
    theme: "infra",
    pickup: "packet",
    pickupName: "API calls",
    stages: ["SCRIPTS", "DRY RUN", "API", "DNS", "AI DRAFT", "APPROVAL"],
    modules: [
      { id: "py-toolkit", label: "PYTHON TOOLKIT", icon: "terminal" },
      { id: "cf-api", label: "CLOUDFLARE API", icon: "cloud" },
      { id: "dns", label: "SPF · DKIM · DMARC", icon: "shield" },
      { id: "llm", label: "LLM WORKFLOWS", icon: "spark" },
    ],
    hazards: { ground: ["504", "TIMEOUT"], tall: "DNS ERROR", flyer: "500", walker: "UNVERIFIED" },
    patterns: ["single", "arc", "stream", "gap"],
    hardPatterns: ["arc", "platform", "double", "flyLow", "flyHigh"],
    speed: [154, 200],
    length: 7400,
  },
];

export const BOSS = {
  name: "THE MANUAL WORKFLOW",
  blurb:
    "Spreadsheets passed around by email, copy-paste between tools, follow-ups chased by hand. Connect the four systems you built to shut it down.",
  sockets: ["GROWTH", "WEBINARS", "DATA", "INFRA + AI"],
};

/** Shown on the final screen: the real work behind each world. */
export const GAME_NOTE =
  "A game, not a client result. The real systems, with their actual scope, are in the work section.";
