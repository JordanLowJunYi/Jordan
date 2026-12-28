import { Link, useParams } from 'react-router-dom';
import { PageShell } from './PageShell';
import { CardVisual } from '../elements/Sections/CardVisual';
import NotFound from './NotFound';
import { PaperList } from './PaperList';
import { papersOf, projectPage, projects } from '../../content/pages';

/** /projects/<slug>: the same text as the card's pop-up, at an address of its own. */
export default function Project() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return <NotFound />;
  const card = projects[index];
  const papers = papersOf(card);
  // The card links to its paper; here the full citation does that.
  const extraLink = card.link && !papers.some((p) => p.doi && card.link!.href.endsWith(p.doi)) ? card.link : undefined;
  const next = projects[(index + 1) % projects.length];

  const link =
    'text-pink-300 hover:text-pink-200 transition-colors underline underline-offset-4 decoration-pink-400/40';

  return (
    <PageShell title={projectPage(card).title}>
      <h1 className="text-4xl font-bold text-white sm:text-5xl">{card.title}</h1>
      <p className="mt-4 text-lg text-gray-300">{card.subtitle}</p>

      <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-3xl border border-pink-500/30">
        <CardVisual card={card} whole />
      </div>

      <ul className="mt-8 list-disc space-y-3 pl-5 text-lg leading-relaxed text-gray-300 marker:text-pink-400">
        {card.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      {papers.length > 0 && (
        <section>
          <h2 className="mt-12 text-2xl font-bold text-white">{papers.length > 1 ? 'Papers' : 'Paper'}</h2>
          <PaperList items={papers} />
        </section>
      )}

      {extraLink && (
        <p className="mt-8 text-lg">
          <a href={extraLink.href} target="_blank" rel="noopener noreferrer" className={link}>
            {extraLink.label}
          </a>
        </p>
      )}

      <p className="mt-12 text-gray-400">
        Next project:{' '}
        <Link to={`/projects/${next.slug}`} className={link}>
          {next.title}
        </Link>
      </p>
    </PageShell>
  );
}
