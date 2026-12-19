import type { Project } from "../content";

export function ProjectDetails({ project }: { project: Project }) {
  const contributions = project.contribution
    ?.split(/\r?\n/)
    .map((item) => item.trim().replace(/^[-*]\s*/, ""))
    .filter(Boolean);

  if (!contributions?.length && !project.engineering) return null;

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
    </div>
  );
}
