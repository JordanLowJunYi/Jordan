// Address, title, description and structured data of the home page, the
// publications page and every project page. The pages set their browser-tab title
// from here, and the build (vite.pages.ts) writes the same values into their HTML.
import { conferencePapers, hero, papers, sections } from './siteContent';
import type { Paper, ProjectCard } from './siteContent';
import { SITE } from './site';
import type { PageMeta } from './site';

export const homePage: PageMeta = {
  path: '',
  title: 'Jordan Low Jun Yi (Jordan Jun Yi Low) | Biomedical AI, NUS',
  description:
    'Jordan Low Jun Yi (publishing as Jordan Jun Yi Low) is a biomedical engineering student at NUS working on liver-imaging AI, UK Biobank genetics and medical devices.',
};

/** The Person described in full in index.html; other pages refer to it by @id. */
const ME = { '@type': 'Person', '@id': `${SITE}/#jordan`, name: 'Jordan Jun Yi Low', url: `${SITE}/` };

const crumbs = (name: string, path: string) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: hero.name, item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name, item: `${SITE}/${path}` },
  ],
});

/** How Jordan's own name appears in the author lists of `papers`. */
export const OWN_NAME = 'Low JJY';

const article = (p: Paper) => ({
  '@type': 'ScholarlyArticle',
  ...(p.doi ? { '@id': `https://doi.org/${p.doi}`, url: `https://doi.org/${p.doi}` } : {}),
  headline: p.title,
  name: p.title,
  author: p.authors.map((name) => (name === OWN_NAME ? ME : { '@type': 'Person', name })),
  isPartOf: { '@type': p.proceedings ? 'Book' : 'Periodical', name: p.venue },
  ...(p.detail === 'in press' ? { creativeWorkStatus: 'In press' } : { datePublished: p.year }),
});

export const publicationsPage: PageMeta = {
  path: 'publications',
  title: 'Publications | Jordan Jun Yi Low (Jordan Low Jun Yi)',
  description:
    'Papers by Jordan Jun Yi Low (Jordan Low Jun Yi), NUS: liver-imaging AI, MASLD and MASH, UK Biobank, myocardial infarction, lymphedema and liver organoids.',
  data: {
    '@graph': [crumbs('Publications', 'publications'), ...[...papers, ...conferencePapers].map(article)],
  },
};

export const projects: ProjectCard[] = sections.flatMap((s) => (s.kind === 'projects' ? s.cards : []));

export function projectPage(card: ProjectCard): PageMeta {
  const path = `projects/${card.slug}`;
  return {
    path,
    title: `${card.title} | ${hero.name}`,
    description: `${card.subtitle}. From the portfolio of ${hero.name}, biomedical engineering student at NUS.`,
    // 1200 x 630, the shape link previews want. Without one the build uses the default card.
    image: `images/previews/${card.slug}.jpg`,
    data: {
      '@graph': [
        crumbs(card.title, path),
        {
          '@type': 'CreativeWork',
          name: card.title,
          description: card.subtitle,
          url: `${SITE}/${path}`,
          contributor: ME,
        },
      ],
    },
  };
}

/** Papers that came out of a project. */
export const papersOf = (card: ProjectCard): Paper[] =>
  [...papers, ...conferencePapers].filter((p) => p.project === card.slug);

/** Pages with their own pre-rendered HTML, besides the home page. */
export const contentPages: PageMeta[] = [publicationsPage, ...projects.map(projectPage)];
