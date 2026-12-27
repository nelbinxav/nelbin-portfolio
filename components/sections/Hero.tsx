import { site } from "@/content/site";
import { hero } from "@/content/hero";
import { PhotoFrame } from "@/components/ui/PhotoFrame";
import { Arrow } from "@/components/ui/Arrow";

/** What Nelbin builds, then the three strengths with their proof, all on the first screen. */
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-top">
          <div>
            <p className="label enter">{hero.kicker}</p>
            <h1 id="hero-title" className="display mt-4">
              {/* keep hyphenated compounds on one line */}
              {hero.headline.split(/(\S+-\S+)/).map((part, i) => (part.includes("-") ? <span key={i} className="whitespace-nowrap">{part}</span> : part))}
            </h1>
            <p className="lead hero-lead mt-5 enter" style={{ "--d": "60ms" } as React.CSSProperties}>{hero.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#plans" className="btn btn-primary">See what I can build <Arrow direction="down" /></a>
              <a href="#contact" className="btn btn-secondary">Get in touch</a>
            </div>
          </div>
          <figure className="hero-photo">
            <PhotoFrame aspect="4 / 5" position="50% 14%" sizes="(min-width: 1024px) 288px, 160px" alt={`Portrait of ${site.name}`} priority />
          </figure>
        </div>
        <ul className="strengths" aria-label="What I'm best at">
          {hero.strengths.map((s) => (
            <li key={s.title}>
              <h2 className="font-medium">{s.title}</h2>
              <p className="mt-1 max-w-[36ch] text-[var(--ink-2)]">{s.proof}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
