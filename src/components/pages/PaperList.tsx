import { Link } from 'react-router-dom';
import type { Paper } from '../../content/siteContent';
import { OWN_NAME, projects } from '../../content/pages';

const link =
  'text-cyan-300 hover:text-cyan-200 transition-colors underline underline-offset-4 decoration-cyan-400/40';

/** Papers as full citations. `linkProjects` adds a link to the project each one came from. */
export function PaperList({ items, linkProjects = false }: { items: Paper[]; linkProjects?: boolean }) {
  return (
    <ul className="mt-6 space-y-8">
      {items.map((p) => {
        const project = linkProjects && projects.find((c) => c.slug === p.project);
        return (
          <li key={p.title} className="border-l-2 border-pink-500/40 pl-5">
            <h3 className="text-lg font-semibold leading-snug text-white">{p.title}</h3>
            <p className="mt-2 text-gray-300">
              {p.authors.map((name, i) => (
                <span key={name + i}>
                  {i > 0 && ', '}
                  {name === OWN_NAME ? <strong className="font-bold text-white">{name}</strong> : name}
                </span>
              ))}
            </p>
            <p className="mt-1 text-pink-300/90">
              {[p.venue, p.year, p.detail, p.note].filter(Boolean).join(' · ')}
            </p>
            {p.doi && (
              <p className="mt-1">
                <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener noreferrer" className={`break-all ${link}`}>
                  doi.org/{p.doi}
                </a>
              </p>
            )}
            {project && (
              <p className="mt-1 text-gray-400">
                Project:{' '}
                <Link to={`/projects/${project.slug}`} className={link}>
                  {project.title}
                </Link>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
