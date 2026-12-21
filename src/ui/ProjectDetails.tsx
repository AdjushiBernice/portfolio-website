import type { CaseStudySection, Project } from "../content";

export function ProjectDetails({ project }: { project: Project }) {
  const contributions = project.contribution
    ?.split(/\r?\n/)
    .map((item) => item.trim().replace(/^[-*]\s*/, ""))
    .filter(Boolean);

  if (
    !contributions?.length &&
    !project.engineering &&
    !project.technologies?.length
  )
    return null;

  return (
    <div className="project-details">
      {contributions && contributions.length > 0 && (
        <section className="project-detail">
          <h4>My contribution</h4>
          <ul>
            {contributions.map((item, index) => (
              <li key={`${index}-${item}`}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      {project.engineering && (
        <section className="project-detail">
          <h4>Engineering focus</h4>
          <p>{project.engineering}</p>
        </section>
      )}
      {project.technologies && project.technologies.length > 0 && (
        <section className="project-detail">
          <h4>Technologies</h4>
          <ul className="technology-list">
            {project.technologies.map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function CaseStudy({
  id,
  project,
  sections,
}: {
  id: string;
  project: Project;
  sections: CaseStudySection[];
}) {
  return (
    <section className="case-study" id={id} aria-labelledby={`${id}-title`}>
      <p className="eyebrow">{project.tag} · Case study</p>
      <h2 id={`${id}-title`}>{project.name}</h2>
      <p className="case-study-intro">{project.summary}</p>
      {project.url && (
        <div className="boot-actions">
          <a
            className="solid"
            href={project.url}
            target="_blank"
            rel="noreferrer"
          >
            Visit {project.name}
          </a>
        </div>
      )}
      <div className="case-study-grid">
        {sections.map((section) => (
          <article className="case-study-section" key={section.title}>
            <h3>{section.title}</h3>
            {section.text && <p>{section.text}</p>}
            {section.items && (
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
