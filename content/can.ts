import type { PlanStatus } from "./plans";

/**
 * The home page speaks about what Nelbin can do for the reader, in "I can" and "you".
 * `proof` is the honest part: what has been built, and how much of it was Nelbin's. Keep it true and short.
 * The company is named only as the credit under the results and in the work history.
 */
export const intro = {
  kicker: "GTM and AI automation engineer",
  headline: "I can build your go-to-market system, from first lead to paying customer",
  text: "Tell me how you want to win customers. I'll design the system, build it and teach your team to run it. If the right tool doesn't exist, I'll build that too.",
  strengths: [
    { title: "I can find the right people", note: "A search that took 30 to 60 minutes now takes about 30 seconds." },
    { title: "I can turn interest into sales calls", note: "Email, LinkedIn, webinars and content, with follow-up that fits what each person did." },
    { title: "I can make your tools work together", note: "AI, CRM, outreach and data in one flow, with custom code where you need it." },
  ],
};

export type DemoId = "search" | "webinar" | "replies" | "content" | "channels" | "tool";
export interface Ability { id: string; demo: DemoId; title: string; text: string; proof: string; caseStudy?: string }

export const abilities: Ability[] = [
  {
    id: "lead-list", demo: "search",
    title: "I can turn one sentence into a lead list",
    text: "Say who you want to reach, the way you'd say it to a colleague. I can build the search behind it, then clean the results and group them by fit.",
    proof: "I designed and built one. It returns a ready Apollo search in about 30 seconds.",
  },
  {
    id: "webinar-engine", demo: "webinar",
    title: "I can fill your webinar and follow up with everyone",
    text: "Invitations, reminders, attendance, then a different message for people who came and people who didn't. Nobody copies a list.",
    proof: "Set up for 9+ webinar programs. I did most of the hands-on build.",
    caseStudy: "webinar-automation",
  },
  {
    id: "linkedin-assistant", demo: "replies",
    title: "I can sort every reply and draft the answer",
    text: "AI reads what comes back, spots real interest and writes a first draft. A person takes over when there is a conversation to have.",
    proof: "I built part of a LinkedIn assistant that does this, with a team.",
  },
  {
    id: "content-engine", demo: "content",
    title: "I can keep you publishing without a full-time writer",
    text: "AI researches the topic and writes three drafts. You choose one. Nothing goes out until a person says yes.",
    proof: "I did most of the hands-on build of one.",
  },
  {
    id: "one-list", demo: "channels",
    title: "I can reach people on three channels without repeating the message",
    text: "Email, LinkedIn and WhatsApp work from the same list, so nobody gets the same message three times.",
    proof: "Built, and in end-to-end testing now. I led the work.",
  },
  {
    id: "hr-app", demo: "tool",
    title: "I can build the tool nobody sells",
    text: "Desktop apps, dashboards, scripts and connections between systems, made for the way your team already works.",
    proof: "I designed and built a desktop HR app on my own. It handles attendance, leave, payroll and letters, and it is live.",
  },
];

/** Nine ways to win customers, written to the reader. The stages and status come from content/plans.ts (matched by id). */
export const planLines: Record<string, { can: string; proof: string }> = {
  webinar: { can: "Fill a live session with the right people and turn the audience into sales calls", proof: "Set up for 9+ webinar programs." },
  outbound: { can: "Start conversations with companies that have never heard of you", proof: "Lead search, list cleaning and email campaigns, all done." },
  linkedin: { can: "Reach decision-makers where they already talk about their work", proof: "Done as part of a team. I built part of the assistant." },
  content: { can: "Publish often enough to be remembered", proof: "Built, with a person approving every post." },
  nurture: { can: "Stay useful to people who weren't ready the first time", proof: "Built in GoHighLevel. One program runs to about 60 emails." },
  multichannel: { can: "Reach one list by email, LinkedIn and WhatsApp", proof: "Built, and in end-to-end testing now. I led the work." },
  inbound: { can: "Answer people who come to you before they go somewhere else", proof: "Landing pages, booking flows and CRM pipelines are done. I can build the full flow." },
  accounts: { can: "Win a short list of companies you have already chosen", proof: "Scoring and grouping leads is done. I can build the full flow." },
  launch: { can: "Have the right people waiting on the day you go live", proof: "I haven't run one yet. It combines systems I have built, planned around a date." },
};

export const statusWord: Record<PlanStatus, string> = { done: "Built before", testing: "In testing", parts: "Parts built", can: "Can build" };
