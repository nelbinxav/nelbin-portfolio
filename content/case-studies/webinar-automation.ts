import type { CaseStudy } from "./types";

export const webinarAutomation: CaseStudy = {
  slug: "webinar-automation",
  title: "The webinar engine",
  headline: "I can run your webinar as one system, from first invitation to sales follow-up",
  intro:
    "This is one I've already worked on. It has been set up for 9+ webinar programs run by GrowthClub.org, and I did most of the hands-on build.",
  seoDescription:
    "How Nelbin Joseph can run your webinars as one system, from the first invitation to sales follow-up. Set up for 9+ programs.",
  problem: {
    title: "Before, people were the connection",
    lead: "Every webinar used several tools that didn't talk to each other. People moved the data between them by hand, and each time was a chance to lose somebody.",
    points: [
      "Lead lists, registrations and attendance sat in different tools",
      "Registration, reminders and CRM updates each had to be looked after separately",
      "Follow-up happened only if someone remembered to do it, and in what order",
    ],
  },
  architecture: {
    title: "Now each step starts the next one",
    intro: "Choose a step to see what it does.",
    connectedWith: "Connected with Make.com, n8n, webhooks, APIs, Google Sheets and Apps Script.",
    nodes: [
      { id: "sources", label: "Find the people", tool: "Apollo · LinkedIn", summary: "Prospect lists are sourced for the audience the webinar is meant to reach." },
      { id: "cleaning", label: "Clean the list", summary: "Duplicates and invalid records are removed against defined criteria before anyone is contacted." },
      { id: "outreach", label: "Invite by email and LinkedIn", summary: "Invitations go out to the cleaned list by email and on LinkedIn." },
      { id: "registration", label: "Register", summary: "People who accept register, and their details move on automatically instead of being copied across." },
      { id: "webinargeek", label: "Run the webinar", tool: "WebinarGeek", summary: "Hosts the live session and records who registered and who joined." },
      { id: "ghl", label: "Keep every contact in one CRM", tool: "GoHighLevel", summary: "Holds each contact and runs the automated sequences around the event." },
      { id: "calendar", label: "Add it to their calendar", summary: "Registrants receive a calendar invitation for the session." },
      { id: "reminders", label: "Send reminders", summary: "Automated reminders go out ahead of the session." },
      { id: "attendance", label: "Record who came", summary: "Attendance data comes back from the platform, so attendees and no-shows are known." },
      { id: "nurture", label: "Follow up two ways", summary: "Attendees and non-attendees get different follow-up, without anyone sending it by hand." },
      { id: "crm", label: "Hand over to sales", summary: "Sales follow-up happens from the CRM, with the whole history of each contact in one place." },
    ],
  },
  mine: {
    title: "What I did",
    lead: "The company set the direction. I did most of the hands-on build.",
    did: [
      "I built the automation and the connections between the tools",
      "I set up what keeps a monthly webinar running",
      "I tested the whole flow and wrote down how it works",
      "I trained the team to run it and fix it themselves",
    ],
  },
  approach: {
    title: "How I'd build yours",
    steps: [
      { step: "Learn how you sell", note: "Who you invite, and how your webinars run today." },
      { step: "Write down every step", note: "Each handoff goes on paper before I build anything." },
      { step: "Find what slows you down", note: "Where the manual work, delays and mistakes are." },
      { step: "Design the system", note: "What runs by itself, and what stays with a person." },
      { step: "Connect your tools", note: "The ones you already use, where they fit." },
      { step: "Test it end to end", note: "Before a real audience sees it." },
      { step: "Hand it over", note: "Written so other people can run it and fix it." },
      { step: "Improve it", note: "After each webinar, from what actually happened." },
    ],
  },
  technologies: [
    { group: "Finding and inviting people", items: ["Apollo", "LinkedIn"] },
    { group: "Automation", items: ["Make.com", "n8n", "APIs", "Webhooks"] },
    { group: "Webinar and CRM", items: ["WebinarGeek", "GoHighLevel"] },
    { group: "Google Workspace", items: ["Google Calendar", "Google Sheets", "Apps Script"] },
  ],
};
