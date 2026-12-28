import { useEffect } from 'react';
import { Link } from 'react-router-dom';

// Any other address (a mistyped or old link). Without this route the page
// rendered nothing at all, just the dark background.
export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found | Jordan Low Jun Yi';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.append(robots);
    return () => robots.remove();
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0a0f1c] px-6 text-center text-gray-200">
      <h1 className="text-3xl font-semibold text-white">Page not found</h1>
      <p className="text-gray-400">There is no page at this address.</p>
      <Link to="/" className="text-orange-300 underline underline-offset-4 hover:text-orange-200 transition-colors">
        Go to the home page
      </Link>
    </main>
  );
}
