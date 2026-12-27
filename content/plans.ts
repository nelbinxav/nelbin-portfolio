import type { FlowNode } from "./case-studies/types";

/**
 * "Pick the plan": nine ways a company can win customers, and the system behind each.
 * status is a promise to the reader. "done" = this exists and ran. "testing" = built, not proven yet. "parts" = pieces of it exist.
 * "can" = the skill is there, the exact system has not been built yet. Never blur them.
 * In each plan, the node with highlight:true is the one to build first; `first` says why.
 */
export type PlanStatus = "done" | "testing" | "parts" | "can";
export const statusLabel: Record<PlanStatus, string> = { done: "Done", testing: "In testing", parts: "Parts done", can: "Can build" };

export interface Plan {
  id: string;
  name: string;
  /** What the company is really asking for. */
  ask: string;
  status: PlanStatus;
  /** What exactly is done, and what is not. */
  record: string;
  nodes: FlowNode[];
  first: string;
  /** Id of the project in content/work.ts that shows it. */
  work?: string;
}

export const plans: Plan[] = [
  {
    id: "webinar",
    name: "Webinar-led",
    ask: "Fill a live session with the right people, then turn the audience into sales calls",
    status: "done",
    record: "Set up for 9+ webinar programs at GrowthClub.org.",
    work: "webinar-engine",
    first: "People who registered and didn't come already said yes once. They need a different message from the people who stayed to the end.",
    nodes: [
      { id: "find", label: "Find the audience", tool: "Apollo · LinkedIn", summary: "Build a list of the people the session is meant for." },
      { id: "clean", label: "Clean the list", tool: "Python · Sheets", summary: "Remove duplicates and bad records before anyone is contacted." },
      { id: "invite", label: "Invite", tool: "Email · LinkedIn", summary: "Send invitations by email and on LinkedIn." },
      { id: "register", label: "Register", tool: "WebinarGeek", summary: "A registration moves into the CRM by itself, with no copying." },
      { id: "remind", label: "Remind", tool: "GoHighLevel · Calendar", summary: "A calendar invitation and timed reminders go to everyone who registered." },
      { id: "attend", label: "Record who came", tool: "WebinarGeek", summary: "Attendance comes back after the session, so nobody has to check a list." },
      { id: "follow", label: "Two follow-ups", tool: "GoHighLevel", highlight: true, summary: "People who came get one sequence. People who missed it get another." },
      { id: "call", label: "Sales call", tool: "CRM · Calendar", summary: "The sales conversation starts with each contact's history in one place." },
    ],
  },
  {
    id: "outbound",
    name: "Cold outbound",
    ask: "Start conversations with companies that have never heard of us",
    status: "done",
    record: "Lead search, list cleaning and email campaigns, done at GrowthClub.org.",
    work: "lead-list",
    first: "Good writing can't save a bad list. When the right people are on it, the message has a chance.",
    nodes: [
      { id: "define", label: "Define the buyer", tool: "ICP criteria", summary: "Agree on who is worth contacting, and who isn't, before any search." },
      { id: "search", label: "Search", tool: "Apollo", summary: "Turn that description into search filters." },
      { id: "clean", label: "Clean and group", tool: "Python", highlight: true, summary: "Remove duplicates, check the records and split the list by fit." },
      { id: "send", label: "Send", tool: "Instantly · Smartlead", summary: "Send in daily batches from warmed-up accounts." },
      { id: "reply", label: "Sort the replies", tool: "OpenAI · Claude", summary: "AI reads each reply and separates real interest from everything else." },
      { id: "book", label: "Book the call", tool: "Calendar · CRM", summary: "Interested people get a booking link, and the CRM keeps the record." },
    ],
  },
  {
    id: "linkedin",
    name: "LinkedIn-led",
    ask: "Reach decision-makers where they already talk about their work",
    status: "done",
    record: "Done as part of a team. I built part of the assistant.",
    work: "linkedin-assistant",
    first: "The connection request is the easy part. Conversations get lost when a reply waits two days for an answer.",
    nodes: [
      { id: "list", label: "Build the list", tool: "Sales Navigator", summary: "Find people by role, company and activity." },
      { id: "connect", label: "Connect", tool: "Expandi · Unipile", summary: "Send connection requests at a pace a person could keep." },
      { id: "message", label: "First message", tool: "Unipile", summary: "Open with something relevant to that person's job." },
      { id: "read", label: "Read the reply", tool: "OpenAI", highlight: true, summary: "AI decides whether the reply is worth pursuing and drafts the next message." },
      { id: "alert", label: "Alert a person", tool: "Slack", summary: "When there is a real conversation to have, a person takes over." },
      { id: "call", label: "Sales call", tool: "Calendar · CRM", summary: "The call is booked and the conversation is saved against the contact." },
    ],
  },
  {
    id: "content",
    name: "Content-led",
    ask: "Publish often enough to be remembered, without someone writing all week",
    status: "done",
    record: "Built at GrowthClub.org, with a person approving every post.",
    work: "content-engine",
    first: "AI can draft all day. Deciding what deserves the company's name on it is a person's job, so I design around that step.",
    nodes: [
      { id: "research", label: "Research", tool: "News · RSS", summary: "Collect topics worth writing about." },
      { id: "draft", label: "Three drafts", tool: "LLM", summary: "Write three versions for each topic." },
      { id: "approve", label: "A person approves", tool: "Approval required", highlight: true, summary: "Someone picks one, or rejects all three. Without that, nothing moves." },
      { id: "publish", label: "Schedule", tool: "Cernio", summary: "Only the approved version is scheduled." },
    ],
  },
  {
    id: "nurture",
    name: "Nurture and win-back",
    ask: "Stay useful to people who weren't ready the first time",
    status: "done",
    record: "Built in GoHighLevel. One program runs to about 60 emails.",
    first: "Everyone in one long sequence gets the wrong email sooner or later. Grouping people first keeps the later emails relevant.",
    nodes: [
      { id: "enter", label: "Enter by itself", tool: "GoHighLevel", summary: "A webinar attendee or a quiet lead is enrolled without anyone adding them." },
      { id: "group", label: "Group", tool: "CRM tags", highlight: true, summary: "Sort people by what they did, not only by who they are." },
      { id: "teach", label: "Teach", tool: "3, 5 or 7 days", summary: "Short educational emails that are useful even if they never buy." },
      { id: "show", label: "Show proof", tool: "Customer stories", summary: "Stories from people who had the same problem." },
      { id: "hand", label: "Back to sales", tool: "CRM", summary: "When someone shows interest again, sales sees it with the full history." },
    ],
  },
  {
    id: "multichannel",
    name: "Multi-channel",
    ask: "Reach one list by email, LinkedIn and WhatsApp without stepping on ourselves",
    status: "testing",
    record: "Built, and now in end-to-end testing. I led the work.",
    work: "one-list",
    first: "Three tools with three copies of the list will contact the same person three times. One list has to be in charge.",
    nodes: [
      { id: "list", label: "One list", tool: "Shared source", highlight: true, summary: "Every channel reads from the same list of prospects." },
      { id: "email", label: "Email", tool: "Email APIs", summary: "The first channel, for people with a checked address." },
      { id: "linkedin", label: "LinkedIn", tool: "Unipile", summary: "The same person, on LinkedIn." },
      { id: "whatsapp", label: "WhatsApp", tool: "Unipile", summary: "A third channel, where it is appropriate to use it." },
      { id: "reply", label: "One conversation", tool: "CRM", summary: "Wherever the reply arrives, a person can see the whole exchange." },
    ],
  },
  {
    id: "inbound",
    name: "Inbound",
    ask: "Answer people who come to us before they go somewhere else",
    status: "parts",
    record: "Landing pages, booking flows and CRM pipelines are done. I can build the full flow.",
    first: "Someone who fills in a form is interested now. The alert is a small thing to build and it shortens the wait.",
    nodes: [
      { id: "page", label: "Landing page", tool: "Next.js · GoHighLevel", summary: "One page, one offer, one thing to do." },
      { id: "form", label: "Form", tool: "Webhook", summary: "Ask only what sales needs to prepare for the call." },
      { id: "sort", label: "Sort", tool: "ICP criteria", summary: "Check how well the company fits before anyone spends time on it." },
      { id: "alert", label: "Alert the right person", tool: "Slack", highlight: true, summary: "The right salesperson hears about it straight away, with the details." },
      { id: "book", label: "Book", tool: "Calendar", summary: "Good fits can choose a time without waiting for a reply." },
      { id: "crm", label: "CRM record", tool: "GoHighLevel · HubSpot", summary: "The contact and where they came from are saved." },
    ],
  },
  {
    id: "accounts",
    name: "Target accounts",
    ask: "Win a short list of companies we have already chosen",
    status: "parts",
    record: "Scoring and grouping leads is done. I can build the full flow.",
    first: "A target list is only useful if it's short. Scoring forces the decision about who gets real attention.",
    nodes: [
      { id: "choose", label: "Choose companies", tool: "Apollo", summary: "Start with the companies worth a custom approach." },
      { id: "score", label: "Score and group", tool: "Python · Sheets", highlight: true, summary: "Rank them by fit, then split them into groups." },
      { id: "people", label: "Find the people", tool: "Sales Navigator", summary: "Work out who decides, who influences and who uses it." },
      { id: "research", label: "Research", tool: "Claude", summary: "AI gathers what is public about each company. A person checks it." },
      { id: "reach", label: "Different approach", tool: "Email · LinkedIn", summary: "Top companies get a personal message. The rest get one written for their group." },
      { id: "track", label: "Track by company", tool: "CRM", summary: "See progress for the whole company, not one contact at a time." },
    ],
  },
  {
    id: "launch",
    name: "Product launch",
    ask: "Have the right people waiting on the day it goes live",
    status: "can",
    record: "I haven't run one yet. It combines systems I have built, planned around a date.",
    first: "A launch with nobody waiting is only an announcement. The list needs the most time, so it starts first.",
    nodes: [
      { id: "date", label: "Work back from the date", tool: "Plan", summary: "Set the date, then decide what must be ready each week before it." },
      { id: "wait", label: "Waiting list", tool: "Landing page · CRM", highlight: true, summary: "Collect interested people early and learn what they want." },
      { id: "warm", label: "Warm up", tool: "Content · Email", summary: "Show the problem and the product in small pieces." },
      { id: "live", label: "Live session", tool: "WebinarGeek", summary: "Show it working and take questions." },
      { id: "open", label: "Open", tool: "Email · LinkedIn", summary: "The waiting list hears first, then everyone else." },
      { id: "after", label: "Follow up", tool: "GoHighLevel", summary: "Buyers get help starting. People who hesitated get answers." },
    ],
  },
];
