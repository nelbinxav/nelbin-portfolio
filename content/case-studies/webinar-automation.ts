import type { CaseStudy } from "./types";

export const webinarAutomation: CaseStudy = {
  slug: "webinar-automation",
  title: "The webinar engine",
  eyebrow: "Case study: built at GrowthClub.org",
  statement: "A webinar should not depend on someone remembering to copy a list",
  seoDescription:
    "How webinar campaigns at GrowthClub.org went from separate tools and copied lists to one flow, from the first invitation to sales follow-up, across 9+ programs.",
  facts: [
    { label: "Context", value: "GrowthClub.org's client programs. Client names are left out" },
    { label: "Scale", value: "9+ webinar programs" },
    { label: "Role", value: "Most of the hands-on build: automation, integrations and setup" },
    { label: "Stack", value: "11 tools, connected by APIs and webhooks" },
  ],
  problem: {
    lead:
      "Webinar campaigns ran across several disconnected systems. People moved data between them by hand, and every handoff was a place for something to go wrong.",
    points: [
      "Lead lists, registrations and attendance lived in different tools.",
      "Data moved between those tools manually.",
      "Registration, reminders and CRM updates each needed their own upkeep.",
      "Follow-up depended on someone remembering to do it, and in what order.",
    ],
  },
  approach: [
    { step: "Understand the client process", note: "How the client sells, who they invite and how webinars run today." },
    { step: "Map the workflow", note: "Every step and every handoff, written down before anything is built." },
    { step: "Identify bottlenecks", note: "Where manual work, delay or error is concentrated." },
    { step: "Design the automation", note: "Which steps become systems, and how they connect." },
    { step: "Implement integrations", note: "Build the connections between the tools." },
    { step: "Test", note: "Run it end to end before a real audience sees it." },
    { step: "Document", note: "So the system can be run and fixed by other people." },
    { step: "Improve", note: "Refine it after each webinar, using what actually happened." },
  ],
  architecture: {
    intro:
      "Eleven stages, one connected flow. Select a stage to see what it does and everything it feeds.",
    connectedWith:
      "Stages are connected with Make.com, n8n, webhooks, APIs, Google Sheets and Apps Script.",
    nodes: [
      { id: "sources", short: "Sources", label: "Lead Sources", tool: "Apollo · LinkedIn", summary: "Prospect lists are sourced for the audience the webinar is meant to reach." },
      { id: "cleaning", short: "Clean / Validate", label: "Lead Cleaning / Validation", summary: "Duplicates and invalid records are removed against defined criteria before anyone is contacted." },
      { id: "outreach", short: "Email + LinkedIn Outreach", label: "Email + LinkedIn Outreach", summary: "Invitations go out to the cleaned list by email and on LinkedIn." },
      { id: "registration", short: "Registration", label: "Webinar Registration", summary: "People who accept register, and their details move on automatically instead of being copied across." },
      { id: "webinargeek", short: "WebinarGeek", mono: true, label: "WebinarGeek", tool: "Webinar platform", summary: "Hosts the live session and records who registered and who joined." },
      { id: "ghl", short: "GoHighLevel", mono: true, label: "GoHighLevel", tool: "CRM + sequences", summary: "Holds each contact and runs the automated sequences around the event." },
      { id: "calendar", short: "Calendar", label: "Google Calendar", summary: "Registrants receive a calendar invitation for the session." },
      { id: "reminders", short: "Reminders", label: "Reminder Sequences", summary: "Automated reminders go out ahead of the session." },
      { id: "attendance", short: "Attendance", label: "Attendance", summary: "Attendance data comes back from the platform, so attendees and no-shows are known." },
      { id: "nurture", short: "Nurture", label: "Post-Webinar Nurture", summary: "Attendees and non-attendees get different follow-up, without anyone sending it by hand." },
      { id: "crm", short: "CRM", label: "CRM / Sales Follow-up", summary: "Sales follow-up happens from the CRM, with the whole history of each contact in one place." },
    ],
  },
  ownership: {
    level: "Implemented",
    statement:
      "The company set the direction. I did most of the hands-on build: the automation and connections between the tools, and the setup that keeps webinars running.",
    did: [
      "Built the automation and connections between the tools",
      "Set up the operations that keep a monthly webinar running",
      "Tested the whole flow and documented how it works",
      "Trained the team to run it and fix it themselves",
    ],
    didNot: [],
  },
  technologies: [
    { group: "Sourcing & outreach", items: ["Apollo", "LinkedIn"] },
    { group: "Automation", items: ["Make.com", "n8n", "APIs", "Webhooks"] },
    { group: "Webinar & CRM", items: ["WebinarGeek", "GoHighLevel"] },
    { group: "Google Workspace", items: ["Google Workspace", "Google Sheets", "Apps Script"] },
  ],
  results: {
    intro: "What the work led to",
    caveat:
      "Results of three separate GrowthClub.org programs. I worked on the systems behind them as part of the team, and the numbers are not added together.",
    outcomes: [
      {
        client: "UK growth consultancy",
        value: "25+",
        claim: "qualified sales calls by the fourth webinar",
        attribution: "Directly attributed to the webinars",
      },
      {
        client: "Sales training company",
        value: "6",
        claim: "qualified sales calls from the first webinar",
      },
      {
        client: "UK fintech education network",
        value: "40+",
        claim: "paid customers through webinar-led programs, most of them via webinars",
      },
    ],
  },
};
