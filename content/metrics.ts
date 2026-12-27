/** Each metric describes different work. They are never summed or merged. */
export interface Metric {
  id: string;
  value: number;
  suffix: string;
  label: string;
  measures: string;
  scope: string;
}

export const metrics: Metric[] = [
  {
    id: "lead-records",
    value: 5,
    suffix: "M+",
    label: "Lead records worked",
    measures:
      "Records handled across sourcing, cleaning, validation, segmentation, qualification and outreach, counted across all of my lead work.",
    scope: "Career total · many projects",
  },
  {
    id: "records-in-minutes",
    value: 500,
    suffix: "K+",
    label: "Records processed in minutes",
    measures:
      "What one automated cleaning workflow can process in minutes, under defined criteria. It describes capacity, not a client result.",
    scope: "One workflow · capacity",
  },
  {
    id: "domains",
    value: 300,
    suffix: "+",
    label: "Business domains managed",
    measures:
      "Domains whose DNS and email authentication I manage through Cloudflare, with scripts rather than by hand.",
    scope: "Infrastructure",
  },
  {
    id: "webinar-systems",
    value: 9,
    suffix: "+",
    label: "Webinar programs set up",
    measures:
      "GrowthClub.org client programs I have set up webinar systems for, from registration through to CRM follow-up.",
    scope: "GrowthClub.org programs",
  },
  {
    id: "paid-customers",
    value: 40,
    suffix: "+",
    label: "Paid customers through webinar-led programs",
    measures:
      "Paid customers for a UK fintech education network, through GrowthClub.org's webinar-led programs. Most of them came through webinars.",
    scope: "One GrowthClub.org program",
  },
];

/** Results of GrowthClub.org's client programs. Three separate programs, never added together. */
export const results = [
  { value: "40+", claim: "paid customers through webinar-led programs, most of them via webinars", who: "UK fintech education network" },
  { value: "25+", claim: "qualified sales calls by the fourth webinar", who: "UK growth consultancy" },
  { value: "6", claim: "qualified sales calls from the first webinar", who: "Sales training company" },
];

/** The scale of the work itself. Each line has its own scope. */
export const scale = [
  { value: "5M+", label: "Lead records worked with, from search to outreach", scope: "All my lead work" },
  { value: "500K+", label: "Records one cleaning workflow can handle in minutes", scope: "Capacity, not a result" },
  { value: "1,000+", label: "Business email accounts created, organised or managed", scope: "Sending setup" },
  { value: "~60", label: "Emails in one follow-up program", scope: "One program" },
];
