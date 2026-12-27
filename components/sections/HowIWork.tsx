import { method } from "@/content/method";
import { story, timeline } from "@/content/experience";

/** How Nelbin works, then the background. #process is the section, #journey the background block. */
export function HowIWork() {
  return (
    <section id="process" className="section" aria-labelledby="process-title">
      <div className="wrap">
        <h2 id="process-title" className="h2" data-shift>I do it by hand before I automate it</h2>
        <ol className="steps mt-10" style={{ "--steps": 5 } as React.CSSProperties} data-shift>
          {method.map((m, i) => (
            <li key={m.step} className="!block">
              <h3 className="font-medium"><span className="num mr-2 text-[var(--ink-3)]">{i + 1}</span>{m.step}</h3>
              <p className="mt-1 text-[0.9375rem] text-[var(--ink-2)]">{m.note}</p>
            </li>
          ))}
        </ol>

        <section id="journey" className="mt-24 grid gap-12 lg:grid-cols-12" aria-labelledby="journey-title">
          <div className="lg:col-span-5" data-shift>
            <h2 id="journey-title" className="h2">I ran the campaigns before I built the systems</h2>
            <div className="mt-6 space-y-4 text-[var(--ink-2)]">
              {story.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>

          <ol className="timeline lg:col-span-7" aria-label="Career timeline" data-shift>
            {timeline.map((t) => (
              <li key={t.title + t.dates}>
                <p className="small pt-0.5 text-[var(--ink-3)]">{t.dates}</p>
                <div>
                  <h3 className="text-[1.0625rem] font-medium leading-snug">{t.title}</h3>
                  <p className="small text-[var(--ink-2)]">{t.org}</p>
                  <p className="small mt-2 max-w-[52ch] text-[var(--ink-2)]">{t.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </section>
  );
}
