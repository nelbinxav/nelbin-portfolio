import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../../can.css";
import { caseStudies, getCaseStudy } from "@/content/case-studies";
import { results } from "@/content/metrics";
import { Steps } from "@/components/case-study/Steps";
import { Sitter } from "@/components/nelbin/Between";
import { Arrow } from "@/components/ui/Arrow";

export const dynamicParams = false;
export const generateStaticParams = () => caseStudies.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const cs = getCaseStudy((await params).slug);
  if (!cs) return {};
  return {
    title: cs.title,
    description: cs.seoDescription,
    alternates: { canonical: `/systems/${cs.slug}` },
    openGraph: { title: cs.title, description: cs.headline, url: `/systems/${cs.slug}`, type: "article" },
    twitter: { title: cs.title, description: cs.headline },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const cs = getCaseStudy((await params).slug);
  if (!cs) notFound();

  return (
    <article>
      <header className="case-top">
        <div className="wrap">
          <Link href="/#work" className="case-back"><Arrow direction="left" /> What I can do</Link>
          <h1>{cs.headline}</h1>
          <p className="lead">{cs.intro}</p>
        </div>
      </header>

      <section className="section" aria-labelledby="problem-title">
        <div className="wrap case-two">
          <h2 id="problem-title" className="h2">{cs.problem.title}</h2>
          <div>
            <p className="lead">{cs.problem.lead}</p>
            <ul className="case-list">{cs.problem.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="case-flow" aria-labelledby="flow-title">
        <div className="wrap">
          <h2 id="flow-title" className="h2">{cs.architecture.title}</h2>
          <p className="lead mt-6">{cs.architecture.intro}</p>
          <Steps nodes={cs.architecture.nodes} label={`${cs.title}: ${cs.architecture.nodes.length} steps`} />
          <p className="mt-8">{cs.architecture.connectedWith}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="mine-title">
        <div className="wrap case-two">
          <h2 id="mine-title" className="h2">{cs.mine.title}</h2>
          <div>
            <p className="lead">{cs.mine.lead}</p>
            <ul className="case-list">{cs.mine.did.map((d) => <li key={d}>{d}</li>)}</ul>
            <h3 className="h3 mt-14">What it runs on</h3>
            <dl className="kit">{cs.technologies.map((g) => <div key={g.group}><dt>{g.group}</dt><dd>{g.items.join(", ")}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      <section className="section led" aria-labelledby="results-title">
        <Sitter />
        <div className="wrap">
          <h2 id="results-title" className="h2">What came of it</h2>
          <ul>{results.map((r) => <li key={r.who}><p className="led-n">{r.value}</p><p className="h3">{r.claim}</p><p className="mt-2 text-[var(--fg-2)]">{r.who}</p></li>)}</ul>
          <p className="small mt-10 max-w-[44rem] text-[var(--fg-2)]">
            Three separate client programs run by GrowthClub.org, so the numbers aren&apos;t added together. I worked on the systems behind them as part of the team.
          </p>
        </div>
      </section>

      <section className="section with" aria-labelledby="approach-title">
        <div className="wrap">
          <h2 id="approach-title" className="h2">{cs.approach.title}</h2>
          <ol className="steps5 case-steps">{cs.approach.steps.map((a) => <li key={a.step}><h3 className="h3">{a.step}</h3><p>{a.note}</p></li>)}</ol>
        </div>
      </section>
    </article>
  );
}
