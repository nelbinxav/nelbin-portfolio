import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy } from "@/content/case-studies";
import { ownershipDefinitions } from "@/content/ownership";
import { Arrow } from "@/components/ui/Arrow";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { CaseSubnav } from "@/components/case-study/CaseSubnav";
import { bookingHref } from "@/lib/links";

export const dynamicParams = false;
export const generateStaticParams = () => caseStudies.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const cs = getCaseStudy((await params).slug);
  if (!cs) return {};
  return {
    title: cs.title,
    description: cs.seoDescription,
    alternates: { canonical: `/systems/${cs.slug}` },
    openGraph: { title: cs.title, description: cs.statement, url: `/systems/${cs.slug}`, type: "article" },
    twitter: { title: cs.title, description: cs.statement },
  };
}

const sections = [
  { id: "problem", label: "Problem" },
  { id: "approach", label: "Approach" },
  { id: "architecture", label: "Architecture" },
  { id: "capability", label: "My part" },
  { id: "technologies", label: "Technologies" },
  { id: "results", label: "Results" },
];

function Head({ n, label, title }: { n: string; label: string; title: string }) {
  return (
    <>
      <p className="label"><span className="mono mr-2 text-[var(--fg-3)]">{n}</span>{label}</p>
      <h2 className="h2 mt-4">{title}</h2>
    </>
  );
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const cs = getCaseStudy((await params).slug);
  if (!cs) notFound();
  const o = cs.ownership;

  return (
    <article>
      <header className="pb-16 pt-[calc(var(--nav-h)+2.5rem)] md:pb-24">
        <div className="wrap">
          <Link href="/#work" className="label inline-flex items-center gap-2 transition-colors hover:text-[var(--ink)]">
            <Arrow direction="left" /> Back to work
          </Link>
          <p className="label mt-12 enter">{cs.eyebrow}</p>
          <h1 className="display mt-4 max-w-[18ch]">
            <span className="sr-only">{cs.title}: </span>
            {cs.statement.replace(/\.$/, "")}
          </h1>
          <dl className="mt-14 grid gap-x-10 gap-y-6 border-t border-[var(--ink)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {cs.facts.map((f) => (
              <div key={f.label}>
                <dt className="label">{f.label}</dt>
                <dd className="mt-1 text-[0.9375rem]">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <CaseSubnav items={sections} />

      <section id="problem" className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4" data-shift>
            <Head n="01" label="Problem" title="Systems that did not talk to each other" />
          </div>
          <div className="lg:col-span-7 lg:col-start-6" data-shift>
            <p className="lead !text-[var(--ink)]">{cs.problem.lead}</p>
            <ul className="mt-8">
              {cs.problem.points.map((p, i) => (
                <li key={p} className="flex gap-5 border-t border-[var(--line)] py-4">
                  <span className="mono pt-1 text-[var(--ink-3)]">{String(i + 1).padStart(2, "0")}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="approach" className="tone-surface section">
        <div className="wrap">
          <div data-shift><Head n="02" label="Approach" title="From the client's process to a system that runs" /></div>
          <ol className="steps mt-12" style={{ "--steps": 4 } as React.CSSProperties} data-shift>
            {cs.approach.map((a, i) => (
              <li key={a.step} className="flex gap-3">
                <span className="mono pt-[3px] text-[var(--ink-3)]">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-medium leading-snug">{a.step}</h3>
                  <p className="small mt-1 text-[var(--ink-2)]">{a.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="architecture" className="section">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end" data-shift>
            <div className="lg:col-span-6">
              <Head n="03" label="System architecture" title="One flow, from raw lead to CRM follow-up" />
            </div>
            <p className="lead lg:col-span-5 lg:col-start-8">{cs.architecture.intro}</p>
          </div>
          <div className="mt-12">
            <FlowDiagram nodes={cs.architecture.nodes} interactive label={`${cs.title}: ${cs.architecture.nodes.length} stages`} />
          </div>
          <p className="small mt-8 text-[var(--ink-2)]">{cs.architecture.connectedWith}</p>
        </div>
      </section>

      <section id="capability" className="tone-surface section">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5" data-shift>
            <Head n="04" label="My part" title="What I built" />
            <p className="mt-6 font-medium">{o.level}</p>
            <p className="small mt-1 text-[var(--ink-2)]">{ownershipDefinitions[o.level]}</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7" data-shift>
            <p className="lead !text-[var(--ink)]">{o.statement}</p>
            <ul className="mt-8">
              {o.did.map((d) => <li key={d} className="border-t border-[var(--line)] py-3 text-[0.9375rem]">{d}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section id="technologies" className="section">
        <div className="wrap">
          <div data-shift><Head n="05" label="Technologies" title="The tools, grouped by the job they do" /></div>
          <div className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4" data-shift>
            {cs.technologies.map((g) => (
              <div key={g.group} className="border-t border-[var(--ink)] py-5">
                <h3 className="label">{g.group}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {g.items.map((t) => <li key={t} className="tool-chip">{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="results" className="tone-surface section">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end" data-shift>
            <div className="lg:col-span-6"><Head n="06" label="Results" title={cs.results.intro.replace(/\.$/, "")} /></div>
            <p className="lead lg:col-span-5 lg:col-start-8">{cs.results.caveat}</p>
          </div>
          <ul className="mt-12 grid gap-4 lg:grid-cols-3" data-shift>
            {cs.results.outcomes.map((r) => (
              <li key={r.client} className="rounded-[20px] bg-[var(--card)] p-6 shadow-[inset_0_0_0_1px_var(--line)] md:p-8">
                <p className="label">{r.client}</p>
                <p className="figure mt-6">{r.value}</p>
                <p className="mt-4 text-[1.0625rem] leading-snug">{r.claim}</p>
                {r.attribution ? <p className="mono mt-4 text-[var(--ink-3)]">{r.attribution}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap flex flex-wrap items-end justify-between gap-8">
          <h2 className="h2 max-w-[18ch]">Want to talk through a system like this?</h2>
          <div className="flex flex-wrap items-center gap-3">
            <a href={bookingHref()} target="_blank" rel="noopener" className="btn btn-primary">Book a call <Arrow /></a>
            <Link href="/#work" className="btn btn-secondary">More work</Link>
          </div>
        </div>
      </section>
    </article>
  );
}
