import Link from "next/link";
import "./can.css";
import { abilities, intro, planLines, statusWord } from "@/content/can";
import { timeline } from "@/content/experience";
import { method } from "@/content/method";
import { results } from "@/content/metrics";
import { plans } from "@/content/plans";
import { site } from "@/content/site";
import { skills } from "@/content/skills";
import { toolGroups } from "@/content/tools";
import { Demo } from "@/components/can/Demos";
import { Studio } from "@/components/can/Studio";
import { CoffeeRun } from "@/components/coffee-run/CoffeeRun";
import { Offcuts, PaperWalk, Sitter } from "@/components/nelbin/Between";
import { Arrow } from "@/components/ui/Arrow";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const keep = (s: string) => s.split(/(\S+-\S+)/).map((p, i) => (p.includes("-") ? <span key={i} className="whitespace-nowrap">{p}</span> : p));

export default function Home() {
  return (
    <>
      {/* The whole photo, never cropped. Its studio backdrop carries on across the page on both sides. */}
      <section className="studio" aria-labelledby="hero-title">
        <Studio>
          <div className="wrap">
            <div className="studio-copy">
              <p className="studio-kicker">{intro.kicker}</p>
              <h1 id="hero-title">{keep(intro.headline)}</h1>
              <p className="studio-text">{intro.text}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#work" className="btn studio-btn">See what I can do <Arrow direction="down" /></a>
                <a href="#contact" className="btn studio-btn-2">Get in touch</a>
              </div>
            </div>
          </div>
          <div className="studio-photo">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
            <img src={`${BASE}/photos/profile-1050.webp`} width={1050} height={1400} alt={`${site.name}, in a black roll-neck against a grey studio backdrop`} fetchPriority="high" />
          </div>
        </Studio>
        <ul className="wrap strong" aria-label="What I'm best at">
          {intro.strengths.map((s) => <li key={s.title}><h2>{s.title}</h2><p>{s.note}</p></li>)}
        </ul>
      </section>

      <section id="work" aria-label="What I can do for you">
        {abilities.map((a, i) => (
          <article key={a.id} id={a.id} className="can" data-size={i === 0 ? "full" : i % 2 ? "right" : "left"} aria-labelledby={`${a.id}-t`}>
            <div className="can-copy">
              <h2 id={`${a.id}-t`}>{keep(a.title)}</h2>
              <div>
                <p className="lead">{a.text}</p>
                <p className="can-proof">{a.proof}</p>
                {a.caseStudy ? <p className="mt-5"><Link href={`/systems/${a.caseStudy}`} className="btn btn-secondary btn-sm">How that one works <Arrow /></Link></p> : null}
              </div>
            </div>
            <Demo id={a.demo} />
          </article>
        ))}
      </section>

      <PaperWalk />

      <section id="plans" className="section" aria-labelledby="plans-title">
        <div className="wrap">
          <h2 id="plans-title" className="h2 max-w-[18ch]">How do you want to win customers?</h2>
          <p className="lead mt-6 max-w-[42rem]">I can build a system for any of these. Open one to see its steps and where I&apos;d start.</p>
          <div className="ways">
            {plans.map((p) => {
              const first = p.nodes.find((n) => n.highlight)!;
              return (
                <details key={p.id} name="ways">
                  <summary><span className="way-name">{planLines[p.id].can}</span><span className="way-status">{statusWord[p.status]}</span></summary>
                  <div className="way-in">
                    <ol>{p.nodes.map((n, k) => <li key={n.id} data-first={n === first} style={{ "--k": k } as React.CSSProperties}>{n.label}</li>)}</ol>
                    <div>
                      <p><span className="font-medium">I&apos;d start with &ldquo;{first.label.toLowerCase()}&rdquo;.</span> {p.first}</p>
                      <p className="mt-3 text-[var(--fg-3)]">{planLines[p.id].proof}</p>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </section>

      <section id="proof" className="section led" aria-labelledby="proof-title">
        <Sitter />
        <div className="wrap">
          <h2 id="proof-title" className="h2">It has worked before</h2>
          <ul>
            {results.map((r) => <li key={r.who}><p className="led-n">{r.value}</p><p className="h3">{r.claim}</p><p className="mt-2 text-[var(--fg-2)]">{r.who}</p></li>)}
          </ul>
          <p className="small mt-10 max-w-[44rem] text-[var(--fg-2)]">
            Three separate client programs run by GrowthClub.org, so the numbers aren&apos;t added together. I worked on the systems behind them as part of the team.
          </p>
        </div>
      </section>

      <section id="services" className="section floor" aria-labelledby="do-title">
        <Offcuts />
        <div className="wrap">
          <h2 id="do-title" className="h2">Everything else I can do</h2>
          <div className="able">
            {skills.map((s) => <div key={s.name}><h3 className="h3">{s.name}</h3><ul>{s.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
          </div>
          <h3 className="h3 mt-20">Tools I can work with</h3>
          <dl className="kit">
            {toolGroups.map((g) => <div key={g.job}><dt>{g.job}</dt><dd>{g.tools.join(", ")}</dd></div>)}
          </dl>
          <p className="mt-5 max-w-[42rem] text-[var(--fg-2)]">I&apos;ve used Clay and HubSpot more lightly than the rest. If you already pay for something else, I&apos;ll learn it and work with it.</p>
        </div>
      </section>

      <section id="process" className="section with" aria-labelledby="process-title">
        <div className="wrap">
          <h2 id="process-title" className="h2 max-w-[16ch]">What working with me looks like</h2>
          <ol className="steps5">
            {method.map((m) => <li key={m.step}><h3 className="h3">{m.step}</h3><p>{m.note}</p></li>)}
          </ol>
          <div className="past">
            <div>
              <h3 className="h2">I did this work by hand first</h3>
              <p className="lead mt-6">I found the leads, cleaned the lists and sent the campaigns myself before I automated any of it. So I know which steps are worth automating, and which ones need a person.</p>
            </div>
            <ol aria-label="Where I've worked and studied">
              {timeline.map((t) => <li key={t.title + t.dates}><p>{t.dates}</p><div><h4 className="font-medium">{t.title}</h4><p>{t.org}</p></div></li>)}
            </ol>
          </div>
        </div>
      </section>

      <section id="play" className="play" aria-labelledby="play-title">
        <div className="wrap">
          <h2 id="play-title" className="h2">Fancy a coffee run?</h2>
          <p className="lead mt-6 max-w-[42rem]">Press space, click or tap to jump, and hold for a higher jump. Every bump costs a coffee. When the tray is empty, the run is over.</p>
        </div>
        <CoffeeRun />
      </section>
    </>
  );
}
