import { site } from "@/content/site";
import { metrics } from "@/content/metrics";
import { alsoBuilt, projects } from "@/content/work";
import { plans, statusLabel } from "@/content/plans";
import { caseStudies } from "@/content/case-studies";
import { lanes } from "@/content/capabilities";

export const dynamic = "force-static";

/** Machine-readable profile for AI assistants. Generated from the same content as the site; not linked in the UI. */
export function GET() {
  const body = [
    `# ${site.name}`,
    `> ${site.title}. ${site.positioning}`,
    "",
    `Current role: ${site.currentRole}, ${site.org}. Based in ${site.location}.`,
    `Contact: ${site.links.email} | ${site.links.linkedin} | ${site.links.booking} | ${site.links.github}`,
    "",
    "## Scale (each figure measures different work; do not add them together)",
    ...metrics.map((m) => `- ${m.value}${m.suffix} ${m.label}: ${m.measures}`),
    "",
    "## Go-to-market systems (Done = exists, Can build = not built yet)",
    ...plans.map((p) => `- ${p.name} [${statusLabel[p.status]}]: ${p.record}`),
    "",
    "## Selected work, built at GrowthClub.org",
    ...projects.map((p) => `- ${p.title}: ${p.now} Role: ${p.part}`),
    ...alsoBuilt.map((p) => `- ${p.name}: ${p.note}`),
    "",
    "## Capabilities (main list = routine work, also = lighter depth or quick ramp-up)",
    ...lanes.map((l) => `- ${l.name}: ${l.core.join("; ")}. Also: ${l.also.join(", ")}.`),
    "",
    "## Case studies",
    ...caseStudies.map((c) => `- ${c.title}: ${site.url}/systems/${c.slug}`),
    "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
