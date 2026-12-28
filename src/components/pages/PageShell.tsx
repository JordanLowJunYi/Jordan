import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { hero } from '../../content/siteContent';

/** Frame shared by the publications page and the project pages: a way home, then the content. */
export function PageShell({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  const link =
    'text-orange-300 hover:text-orange-200 transition-colors underline underline-offset-4 decoration-orange-300/40';

  return (
    <div className="min-h-dvh bg-gradient-to-br from-gray-950 via-gray-900 to-black px-6 py-10 sm:py-14">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className="mx-auto max-w-4xl">
        <header>
          <nav aria-label="Site" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/" className={link}>
              <span aria-hidden="true">← </span>
              {hero.name}
            </Link>
            <Link to="/publications" className={link}>Publications</Link>
          </nav>
        </header>

        <main id="main-content" className="mt-10 break-words">
          {children}
        </main>

        <footer className="mt-16 border-t border-white/10 pt-6">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {hero.contacts.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={link}
                >
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </div>
  );
}
