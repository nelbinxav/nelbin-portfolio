import { site } from "@/content/site";
import { hero } from "@/content/hero";
import { DotPortrait } from "@/components/dots/DotPortrait";
import { Arrow } from "@/components/ui/Arrow";

/** An orange poster: the claim, the dot portrait standing on the strip below it, and three strengths with their proof. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title">
      <div className="hero tone-orange">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <p className="font-medium">{hero.kicker}</p>
            <h1 id="hero-title" className="display mt-5">
              {/* keep hyphenated compounds on one line */}
              {hero.headline.split(/(\S+-\S+)/).map((part, i) => (part.includes("-") ? <span key={i} className="whitespace-nowrap">{part}</span> : part))}
            </h1>
            <p className="lead mt-6">{hero.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#plans" className="btn btn-primary">See what I can build <Arrow direction="down" /></a>
              <a href="#contact" className="btn btn-secondary">Get in touch</a>
            </div>
          </div>
        </div>
        <DotPortrait alt={`Portrait of ${site.name}, drawn from 5,000 dots`} />
      </div>
      <div className="tone-ink">
        <ul className="wrap strengths" aria-label="What I'm best at">
          {hero.strengths.map((s) => (
            <li key={s.title}>
              <h2 className="font-medium">{s.title}</h2>
              <p className="mt-1 max-w-[36ch] text-[var(--fg-2)]">{s.proof}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
