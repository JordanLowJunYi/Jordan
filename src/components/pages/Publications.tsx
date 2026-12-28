import { PageShell } from './PageShell';
import { conferencePapers, papers } from '../../content/siteContent';
import { publicationsPage } from '../../content/pages';
import { PaperList } from './PaperList';

export default function Publications() {
  const link =
    'text-cyan-300 hover:text-cyan-200 transition-colors underline underline-offset-4 decoration-cyan-400/40';
  return (
    <PageShell title={publicationsPage.title}>
      <h1 className="text-4xl font-bold text-white sm:text-5xl">Publications</h1>
      <p className="mt-4 text-lg text-gray-300">
        Jordan Low Jun Yi publishes as Jordan Jun Yi Low (Low JJY in the lists below). See also{' '}
        <a href="https://orcid.org/0000-0003-1093-5777" target="_blank" rel="noopener noreferrer" className={link}>
          ORCID
        </a>{' '}
        and{' '}
        <a
          href="https://scholar.google.com/citations?hl=en&user=O6M8clAAAAAJ"
          target="_blank"
          rel="noopener noreferrer"
          className={link}
        >
          Google Scholar
        </a>
        .
      </p>

      <h2 className="mt-12 text-2xl font-bold text-white">Papers</h2>
      <PaperList items={papers} linkProjects />

      <h2 className="mt-14 text-2xl font-bold text-white">Earlier conference papers</h2>
      <PaperList items={conferencePapers} linkProjects />
    </PageShell>
  );
}
