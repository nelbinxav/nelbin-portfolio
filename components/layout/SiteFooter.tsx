import { site } from "@/content/site";
import { bookingHref, emailHref, linkedinHref, githubHref } from "@/lib/links";
import { Arrow } from "@/components/ui/Arrow";

/** Contact: one question, one main button. */
export function SiteFooter() {
  return (
    <footer id="contact" className="tone-ink section" aria-labelledby="contact-title">
      <div className="wrap">
        <div>
          <div>
            <h2 id="contact-title" className="display">What should I build for you?</h2>
            <p className="lead mt-8">
              Tell me who you want to reach and how you do it today. I&apos;ll tell you what I&apos;d build first, and why.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={bookingHref()} target="_blank" rel="noopener" className="btn btn-primary">Book a call <Arrow /></a>
              <a href={emailHref()} className="btn btn-secondary">{site.links.email}</a>
              <a href={linkedinHref()} target="_blank" rel="noopener" className="btn btn-secondary">LinkedIn</a>
            </div>
          </div>
        </div>
        <div className="mt-20 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-[var(--line)] pt-6 small text-[var(--fg-3)]">
          <span>© {new Date().getFullYear()} {site.name}, {site.location}</span>
          <a href={githubHref()} target="_blank" rel="noopener" className="transition-colors hover:text-[var(--fg)]">GitHub</a>
        </div>
      </div>
    </footer>
  );
}
