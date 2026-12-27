import type { FlowNode } from "./case-studies/types";
import { webinarAutomation } from "./case-studies/webinar-automation";

/**
 * Selected work, built at GrowthClub.org. `part` says how much of it was Nelbin's, in plain words.
 * Do not add results, tools or behaviour that are not true of the real system.
 */
export interface Project {
  id: string;
  title: string;
  before: string;
  now: string;
  part: string;
  tools: string[];
  figure?: { value: string; label: string };
  /** A workflow diagram, or one of the drawn examples in components/work/Examples.tsx. */
  visual: { kind: "flow"; nodes: FlowNode[]; cols: { sm: number; md: number; lg: number }; caption: string } | { kind: "search" } | { kind: "replies" } | { kind: "channels" } | { kind: "words"; words: string[] };
  /** Width on the board, out of 12. */
  size: 12 | 7 | 5;
  tone: "white" | "orange" | "ink" | "surface" | "green";
  caseStudy?: string;
}

export const projects: Project[] = [
  {
    id: "webinar-engine",
    title: "The webinar engine",
    before: "Webinar campaigns ran across separate tools, and people copied registrations, attendance and contacts from one to the next.",
    now: "Invitations, registration, reminders, attendance and sales follow-up run as one flow.",
    part: "I did most of the hands-on build, to a direction set by the company.",
    tools: ["Apollo", "LinkedIn", "Make.com", "n8n", "WebinarGeek", "GoHighLevel", "Apps Script"],
    figure: { value: "9+", label: "webinar programs set up" },
    visual: { kind: "flow", nodes: webinarAutomation.architecture.nodes, cols: { sm: 2, md: 3, lg: 6 }, caption: "The 11 stages, in the order a contact meets them" },
    size: 12,
    tone: "white",
    caseStudy: "webinar-automation",
  },
  {
    id: "lead-list",
    title: "From a sentence to a lead list",
    before: "Setting up one lead search meant 30 to 60 minutes of choosing filters by hand.",
    now: "Describe who you want to reach in plain English and a ready Apollo search comes back in about 30 seconds. A second workflow cleans, checks and groups the records.",
    part: "I designed and built the search. On the cleaning, I did most of the hands-on build.",
    tools: ["Apollo", "Python", "CSV", "Google Sheets"],
    figure: { value: "500K+", label: "records the cleaning workflow can handle in minutes" },
    visual: { kind: "search" },
    size: 7,
    tone: "orange",
  },
  {
    id: "linkedin-assistant",
    title: "The LinkedIn assistant",
    before: "Someone had to read every LinkedIn reply to find the few worth answering.",
    now: "AI reads the replies, decides which are worth pursuing and drafts the next message. It alerts the team when there is a real conversation to have.",
    part: "I built part of it, together with other people.",
    tools: ["Make.com", "Unipile", "OpenAI"],
    figure: { value: "50+", label: "Make.com modules in the workflow" },
    visual: { kind: "replies" },
    size: 5,
    tone: "ink",
  },
  {
    id: "content-engine",
    title: "The content engine",
    before: "Every post meant finding a topic, writing it and scheduling it by hand.",
    now: "It researches topics, writes three drafts for each and schedules the one a person approves. Nothing is published without that approval.",
    part: "I did most of the hands-on build, to a direction set by the company.",
    tools: ["LLM workflows", "News and RSS", "Cernio"],
    visual: {
      kind: "flow",
      cols: { sm: 2, md: 2, lg: 2 },
      caption: "Orange marks the step only a person can do",
      nodes: [
        { id: "research", label: "Research", tool: "News · RSS", summary: "Topics are researched from news and RSS sources." },
        { id: "draft", label: "Three drafts", tool: "LLM", summary: "An LLM writes three drafts for each topic." },
        { id: "review", label: "A person approves", tool: "Approval required", highlight: true, summary: "A person approves one draft." },
        { id: "publish", label: "Scheduled post", tool: "Cernio", summary: "Only the approved post is scheduled." },
      ],
    },
    size: 7,
    tone: "surface",
  },
  {
    id: "one-list",
    title: "One list, three channels",
    before: "Email, LinkedIn and WhatsApp campaigns each needed their own setup.",
    now: "One prospect list is worked across all three. It is built, and in end-to-end testing.",
    part: "I led the work and coordinated the people building it.",
    tools: ["Unipile", "Email APIs"],
    visual: { kind: "channels" },
    size: 5,
    tone: "white",
  },
  {
    id: "hr-app",
    title: "An HR app, because no tool fitted",
    before: "Attendance, leave, payroll calculations and HR letters were redone by hand every month.",
    now: "One desktop app handles all four, and it is live. It isn't GTM. It shows what I do when the right tool doesn't exist.",
    part: "I designed it and built it myself.",
    tools: ["Electron"],
    visual: { kind: "words", words: ["Attendance", "Leave", "Payroll", "HR letters"] },
    size: 12,
    tone: "green",
  },
];

/** Smaller pieces of work. One line each. */
export const alsoBuilt: { name: string; note: string; tools: string }[] = [
  { name: "Nurture program", note: "Educational and customer-story emails over 3, 5 and 7 days. Webinar attendees join automatically.", tools: "GoHighLevel" },
  { name: "Lead scoring", note: "Lead lists ranked against a buyer profile, and webinar attendees traced to the sales conversations they became.", tools: "Python · Sheets" },
  { name: "Calendar automation", note: "Invitations sent from a spreadsheet, without double-booking anyone or hitting Google's limits.", tools: "Python · Apps Script" },
  { name: "Course migration", note: "A 40+ video training course moved from WordPress, with picture, sound and subtitles re-edited.", tools: "GoHighLevel · Premiere Pro" },
  { name: "Tantra, GrowthClub's product", note: "Campaign testing, analytics, product feedback and QA, as part of the team.", tools: "Next.js" },
  { name: "Sending domains", note: "Email setup for 300+ domains managed with scripts, each change previewed before it is applied.", tools: "Python · Cloudflare" },
];
