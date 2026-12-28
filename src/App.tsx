import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import Doux from './components/Doux';
import NotFound from './components/pages/NotFound';
import Project from './components/pages/Project';
import Publications from './components/pages/Publications';
import { SITE } from './content/site';
import { finishTakeover, isTakingOver } from './lib/prerendered';

// The arcade's pixel font. Its stylesheet is 30 KB (it covers Japanese), which
// used to hold up the home page, where nothing uses it.
let pixelFont = false;
function loadPixelFont() {
  if (pixelFont) return;
  pixelFont = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';
  document.head.append(link);
}

/** `lazy` for an arcade page, which also fetches the pixel font. */
const game = (load: Parameters<typeof lazy>[0]) =>
  lazy(() => {
    loadPixelFont();
    return load();
  });

// Each game is its own chunk, loaded only when someone opens it, so the
// portfolio page itself stays light.
const Tools = game(() => import('./components/elements/Tools/Tools'));
const Pedantle = game(() => import('./components/elements/Tools/pedantle/Pedantle'));
const Mapper = game(() => import('./components/elements/Tools/mapper/Map'));
const Room = game(() => import('./components/elements/Tools/room/Room'));
const Game2048 = game(() => import('./components/elements/Tools/twentyfortyeight/Game2048'));
const WordSearch = game(() => import('./components/elements/Tools/wordsearch/WordSearch'));
const Piano = game(() => import('./components/elements/Tools/piano/Piano'));
const Latte = game(() => import('./components/elements/Tools/latte/Latte'));
const Visualiser = game(() => import('./components/elements/Tools/visualiser/Visualiser'));

// Shown for the split second a game chunk is loading.
function Loading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#07060f] text-[#f5efe2]"
      style={{ fontFamily: '"DotGothic16", monospace' }}
    >
      LOADING…
    </div>
  );
}

const RELOAD_KEY = 'scroll:'; // index.html reads it too

/** Whether this page load was a reload, or Back/Forward from another site. */
function cameBack(): boolean {
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    return nav?.type === 'reload' || nav?.type === 'back_forward';
  } catch {
    return false;
  }
}

/** Where the visitor was when they last left this address, or null. */
function savedPosition(): number | null {
  try {
    const saved = sessionStorage.getItem(RELOAD_KEY + window.location.pathname);
    return saved === null ? null : Number(saved) || 0;
  } catch {
    return null; // storage blocked
  }
}

/** The scroll position that shows the section a #hash names, or null if there is none. */
function sectionTop(hash: string): number | null {
  // Section ids are plain ASCII, so there is nothing to decode (and decoding a
  // mangled link such as /#% throws, which blanked the page).
  const section = document.getElementById(hash.slice(1));
  if (!section) return null;
  const furthest = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(section.getBoundingClientRect().top + window.scrollY, furthest));
}

/**
 * Scroll to `y`, retrying for up to a second while the page is still too
 * short (a game's code may still be loading). Stops if the visitor scrolls.
 */
function scrollWhenReady(y: number) {
  let tries = 0;
  let stopped = false;
  const stop = () => {
    stopped = true;
  };
  const events = ['wheel', 'touchstart', 'keydown'] as const;
  events.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
  const done = () => events.forEach((e) => window.removeEventListener(e, stop));
  const step = () => {
    if (stopped) return done();
    window.scrollTo(0, y);
    if (Math.abs(window.scrollY - y) > 1 && ++tries < 60) requestAnimationFrame(step);
    else done();
  };
  step();
}

/**
 * New pages open at the top (otherwise a game opened from halfway down the
 * arcade started halfway down too). Back and Forward return to where you
 * were, and so does reloading the page. Links to a #section open there.
 */
function ScrollManager() {
  const { key, hash, pathname } = useLocation();
  const navType = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const current = useRef(key);
  const handled = useRef<string | null>(null);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const onScroll = () => positions.current.set(current.current, window.scrollY);
    // Remember the spot when leaving, so a reload can come back to it.
    const onLeave = () => {
      try {
        sessionStorage.setItem(RELOAD_KEY + window.location.pathname, String(Math.round(window.scrollY)));
      } catch {
        /* storage blocked: a reload just starts at the top */
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onLeave);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', onLeave);
    };
  }, []);

  // Phones share a page's canonical address, so it has to follow the visitor.
  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = SITE + (pathname.replace(/\/+$/, '') || '/');
  }, [pathname]);

  useLayoutEffect(() => {
    current.current = key;
    // Same history entry again (React runs effects twice in development):
    // nothing has changed, so leave the scroll alone.
    if (handled.current === key) return;
    const first = handled.current === null;
    handled.current = key;
    // The page was readable before this script ran. index.html has already scrolled
    // it to the right place, and the visitor may have moved on since: leave it.
    if (first && isTakingOver()) return;

    const before = first ? (cameBack() ? savedPosition() : null) : navType === 'POP' ? positions.current.get(key) : null;
    scrollWhenReady(before ?? sectionTop(hash) ?? 0);
  }, [key, hash, navType]);

  return null;
}

function App() {
  useEffect(finishTakeover, []);

  return (
    <Router basename={import.meta.env.BASE_URL}>
      <ScrollManager />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Doux />} />
          <Route path="/publications" element={<Publications />} />
          <Route path="/projects/:slug" element={<Project />} />

          <Route path="/Tools" element={<Tools />} />
          <Route path="/Tools/Room" element={<Room />} />
          <Route path="/Tools/2048" element={<Game2048 />} />
          <Route path="/Tools/WordSearch" element={<WordSearch />} />
          <Route path="/Tools/Piano" element={<Piano />} />
          <Route path="/Tools/Latte" element={<Latte />} />
          <Route path="/Tools/Visualiser" element={<Visualiser />} />
          <Route path="/Tools/Pedantle" element={<Pedantle />} />
          <Route path="/Tools/Map" element={<Mapper />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
