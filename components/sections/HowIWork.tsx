import { method } from "@/content/method";
import { story, timeline } from "@/content/experience";
import { site } from "@/content/site";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** How Nelbin works, then the person: the real photo standing on the green field. #journey is the background block. */
export function HowIWork() {
  return (
    <>
      <section id="process" className="section" aria-labelledby="process-title">
        <div className="wrap">
          <h2 id="process-title" className="h2" data-shift>I do it by hand before I automate it</h2>
          <ol className="steps mt-12" data-shift>
            {method.map((m) => (
              <li key={m.step}>
                <h3 className="h3">{m.step}</h3>
                <p className="mt-2 text-[var(--fg-2)]">{m.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="journey" aria-labelledby="journey-title">
        <div className="tone-green">
          <div className="wrap about">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
            <img className="about-photo" src={`${BASE}/photos/cutout.webp`} alt={`${site.name} in a black roll-neck`} width={1038} height={980} loading="lazy" />
            <div className="about-copy">
              <h2 id="journey-title" className="h2">I ran the campaigns before I built the systems</h2>
              <div className="lead mt-8 space-y-4">{story.map((p) => <p key={p}>{p}</p>)}</div>
            </div>
          </div>
        </div>
        <div className="wrap section !pb-0">
          <h3 className="h3">Where I&apos;ve worked and studied</h3>
          <ol className="timeline mt-5">
            {timeline.map((t) => (
              <li key={t.title + t.dates}>
                <p className="text-[var(--fg-3)]">{t.dates}</p>
                <div>
                  <h4 className="font-medium">{t.title}</h4>
                  <p className="small text-[var(--fg-3)]">{t.org}</p>
                </div>
                <p className="text-[var(--fg-2)]">{t.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
