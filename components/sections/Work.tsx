import { alsoBuilt, projects } from "@/content/work";
import { ProjectTile } from "@/components/work/ProjectTile";

export function Work() {
  return (
    <section id="work" className="section !pt-0" aria-labelledby="work-title">
      <div className="wrap">
        <div data-shift>
          <h2 id="work-title" className="h2">Built at GrowthClub.org</h2>
          <p className="lead mt-5">Six systems that replaced work people did by hand. Each one says how much of it was mine.</p>
        </div>

        <div className="mt-12">
          {projects.filter((p) => p.layout !== "half").map((p) => <ProjectTile key={p.id} p={p} />)}
          <div className="halves">
            {projects.filter((p) => p.layout === "half").map((p) => <ProjectTile key={p.id} p={p} />)}
          </div>
        </div>

        <div className="mt-16" data-shift>
          <h3 className="h3">Also built</h3>
          <ul className="also mt-5">
            {alsoBuilt.map((a) => (
              <li key={a.name}>
                <h4 className="font-medium">{a.name}</h4>
                <p className="text-[var(--ink-2)]">{a.note}</p>
                <p className="small text-[var(--ink-3)]">{a.tools}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
