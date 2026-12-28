import { type RefObject, useEffect, useState } from "react";
import type { Project } from "./projects";
import { Screen } from "./Screen";

export function ProjectGallery({ projects, root }: { projects: Project[]; root: RefObject<HTMLElement> }) {
  const [id, setId] = useState(projects[0].id);
  const open = projects.find((p) => p.id === id) ?? projects[0];

  // A shared address such as #exacta arrives through the stage.
  useEffect(() => {
    const page = root.current!;
    const pick = (event: Event) => {
      const wanted = (event as CustomEvent<string>).detail;
      if (projects.some((p) => p.id === wanted)) setId(wanted);
    };
    page.addEventListener("project", pick);
    return () => page.removeEventListener("project", pick);
  }, [projects, root]);

  return (
    <div className="projects">
      <div className="list">
        {projects.map((p) => (
          <button key={p.id} type="button" data-project={p.id} aria-pressed={p.id === open.id} onClick={() => setId(p.id)}>
            {p.short ? (
              <>
                <span className="long">{p.title}</span>
                <span className="brief">{p.short}</span>
              </>
            ) : (
              p.title
            )}
          </button>
        ))}
      </div>
      <figure aria-live="polite">
        <Screen project={open} root={root} />
        {open.sample && <p className="sample">{open.sample}</p>}
        <figcaption data-long={open.text.length > 160 || undefined}>
          <h3>{open.title}</h3>
          <p>{open.text}</p>
          {open.link && (
            <div className="visit">
              <a className="link" href={open.link} target="_blank" rel="noreferrer">
                Abrir {open.title}
              </a>
              {open.demo && <span className="tag">Demonstração</span>}
            </div>
          )}
        </figcaption>
      </figure>
    </div>
  );
}
