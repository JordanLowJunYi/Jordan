// Built and run once by vite.pages.ts to turn pages into HTML. It never reaches
// the browser. The arcade is left out: its games only make sense with JavaScript.
import { renderToString } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import Doux from './components/Doux';
import Publications from './components/pages/Publications';
import Project from './components/pages/Project';

/** `path` has no leading slash; '' is the home page. */
export const render = (path: string) =>
  renderToString(
    <StaticRouter basename={import.meta.env.BASE_URL} location={import.meta.env.BASE_URL + path}>
      <Routes>
        <Route path="/" element={<Doux />} />
        <Route path="/publications" element={<Publications />} />
        <Route path="/projects/:slug" element={<Project />} />
      </Routes>
    </StaticRouter>,
  );

export { contentPages, homePage } from './content/pages';
