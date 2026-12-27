/** Site-wide facts. Placeholders are resolved by lib/links.ts. */
export const contact = {
  email: "nelbin@growthclub.org",
  linkedin: "https://www.linkedin.com/in/nelbin-xav/",
  booking: "https://calendly.com/nelbin/xav",
  github: "https://github.com/nelbinxav",
} as const;

export const site = {
  name: "Nelbin Joseph",
  title: "GTM Systems & AI Automation Engineer",
  currentRole: "AI and Automation Engineer",
  org: "GrowthClub.org",
  positioning:
    "I build go-to-market systems, from first lead to paying customer.",
  description:
    "Nelbin Joseph builds go-to-market systems at GrowthClub.org: outbound, webinars, LinkedIn, content and follow-up, connected with AI, CRM and custom code.",
  /** Public URL on GitHub Pages. Change this if you later add a custom domain. */
  url: "https://nelbinxav.github.io/nelbin-portfolio",
  location: "Bengaluru, India",
  links: contact,
  /** Items with enabled:false are hidden until their page exists. */
  nav: [
    { label: "What I can build", href: "/#plans", enabled: true },
    { label: "Work", href: "/#work", enabled: true },
    { label: "Skills", href: "/#services", enabled: true },
    { label: "How I work", href: "/#process", enabled: true },
    { label: "Contact", href: "#contact", enabled: true },
  ],
} as const;
