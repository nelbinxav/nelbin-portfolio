import { site } from "@/content/site";
import { bookingHref, emailHref, linkedinHref, githubHref } from "@/lib/links";
import { Arrow } from "@/components/ui/Arrow";

export function SiteFooter() {
  return (
    <footer id="contact" className="tone-ink section" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 id="contact-title" className="h2 max-w-[20ch]">
              What go-to-market system should we talk about?
            </h2>
            <p className="lead mt-6">
              Tell me who the company wants to reach and how it does that today. I&apos;ll tell you what I would build first, and why.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end">
            <a href={bookingHref()} target="_blank" rel="noopener" className="btn btn-primary">Book a call <Arrow /></a>
            <a href={emailHref()} className="btn btn-secondary">{site.links.email}</a>
          </div>
        </div>

        <div className="mt-20 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-[var(--line)] pt-6 text-[0.875rem] text-[var(--fg-3)]">
          <span>© {new Date().getFullYear()} {site.name} · {site.currentRole}, {site.org}</span>
          <ul className="flex gap-6">
            <li><a href={linkedinHref()} target="_blank" rel="noopener" className="transition-colors hover:text-[var(--fg)]">LinkedIn</a></li>
            <li><a href={githubHref()} target="_blank" rel="noopener" className="transition-colors hover:text-[var(--fg)]">GitHub</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
