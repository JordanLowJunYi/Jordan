// GitHub Pages only has a real file for the home page. Every other address
// (/Tools, /Tools/2048, ...) used to be answered by 404.html: a "404 Not
// Found" page whose script bounced the browser back into the app. Visitors
// never noticed, but Google and link previews were told "page not found",
// so the arcade could never appear in search and shared links looked broken.
//
// This plugin writes a real HTML file for each page at build time (Tools.html,
// projects/kneedit.html, ...; GitHub Pages serves /Tools from Tools.html), each
// with its own title, description, canonical address and link-preview text. It
// also writes sitemap.xml listing every page. Add new arcade routes here as well
// as in src/App.tsx; project pages come from src/content/siteContent.tsx.
//
// The home, publications and project pages are also pre-rendered: their text is
// in the HTML itself, for search engines, AI assistants and link previews that do
// not run JavaScript, and for a faster first screen (see src/lib/prerendered.ts).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import react from '@vitejs/plugin-react-swc'
import { build, type Plugin } from 'vite'
import { SITE, type PageMeta } from './src/content/site'

/** What src/entry-prerender.tsx exports. */
interface Prerender {
  render: (path: string) => string
  homePage: PageMeta
  contentPages: PageMeta[]
}

// Titles match what each arcade page sets in the browser tab.
export const PAGES: PageMeta[] = [
  {
    path: 'Tools',
    title: "Jordan's Arcade",
    description:
      "Little browser games by Jordan Low Jun Yi: a pixel RPG of his room, 2048, a word search, a daily Wikipedia puzzle, a virtual guinea pig, a piano, a music visualiser and an indoor map maker.",
  },
  {
    path: 'Tools/Room',
    title: "Jordan's Room · Jordan's Arcade",
    description:
      "A cosy pixel RPG: wander Jordan's study and hallway, light the fire, pick lettuce for Latte, switch on the radio and find your way around his portfolio.",
  },
  {
    path: 'Tools/2048',
    title: "2048 · Jordan's Arcade",
    description: 'Play 2048 in your browser: slide and merge the tiles until you reach 2048.',
  },
  {
    path: 'Tools/WordSearch',
    title: "Word Search · Jordan's Arcade",
    description: 'A word search of biomedical, coding and liver-lab words. Drag across the letters to find them all.',
  },
  {
    path: 'Tools/Pedantle',
    title: "Pedantle · Jordan's Arcade",
    description: "Uncover today's hidden Wikipedia article one word at a time, then guess its title.",
  },
  {
    path: 'Tools/Piano',
    title: "Piano · Jordan's Arcade",
    description: 'Play the piano in your browser, train your ear, or play in the air with your hands on webcam.',
  },
  {
    path: 'Tools/Latte',
    title: "Latte · Jordan's Arcade",
    description: "Look after Latte, Jordan's guinea pig, in pixels: feed, pet, play, clean and let her nap.",
  },
  {
    path: 'Tools/Visualiser',
    title: "Visualiser · Jordan's Arcade",
    description: 'Watch music turn into pixels: bars, bursts and scopes from a demo song, your own file or your microphone.',
  },
  {
    path: 'Tools/Map',
    title: "Mapper · Jordan's Arcade",
    description: 'Draw multi-floor indoor maps by walking them, then find the shortest route between any two points.',
  },
]

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const JSON_LD = /<script type="application\/ld\+json">[\s\S]*?<\/script>/
const SPINNER = /<div class="app-loading" aria-hidden="true"><div class="app-spinner"><\/div><\/div>(?=\s*<\/div>)/
const NOSCRIPT = /\s*<noscript>[\s\S]*?<\/noscript>/

/** Replaces what `pattern` matches, and stops the build if index.html no longer has it. */
function swap(html: string, pattern: RegExp, to: (...groups: string[]) => string): string {
  if (!pattern.test(html)) throw new Error(`[static-pages] index.html has nothing matching ${pattern}`)
  return html.replace(pattern, (_m, ...groups: string[]) => to(...groups))
}

/** index.html with this page's title, description, canonical URL, previews and structured data. */
function pageHtml(html: string, page: PageMeta, outDir: string): string {
  const url = `${SITE}/${page.path}`
  const title = escapeAttr(page.title)
  const desc = escapeAttr(page.description)
  const meta = (attr: string, key: string) => new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`)
  const values: [RegExp, string][] = [
    [/(<title>)[^<]*(<\/title>)/, title],
    [meta('name', 'description'), desc],
    [/(<link rel="canonical" href=")[^"]*(")/, url],
    [meta('property', 'og:title'), title],
    [meta('property', 'og:description'), desc],
    [meta('property', 'og:url'), url],
    [meta('name', 'twitter:title'), title],
    [meta('name', 'twitter:description'), desc],
  ]
  if (page.image && existsSync(join(outDir, page.image))) {
    const image = `${SITE}/${page.image}`
    values.push([meta('property', 'og:image'), image], [meta('name', 'twitter:image'), image])
    values.push([meta('property', 'og:image:alt'), title])
  }
  let out = html
  for (const [pattern, value] of values) out = swap(out, pattern, (before, after) => before + value + after)
  // index.html's structured data describes the home page only.
  const data = page.data && JSON.stringify({ '@context': 'https://schema.org', ...page.data }).replace(/</g, '\\u003c')
  return swap(out, JSON_LD, () => (data ? `<script type="application/ld+json">${data}</script>` : ''))
}

/** Puts a page's finished HTML where the loading spinner was. React draws over it on load. */
const withContent = (html: string, content: string) => swap(swap(html, SPINNER, () => content), NOSCRIPT, () => '')

// No <lastmod>: the build date is not when a page changed, and search engines
// ignore dates they cannot trust.
function sitemap(pages: PageMeta[]): string {
  const urls = [`${SITE}/`, ...pages.map((p) => `${SITE}/${p.path}`)]
  const entries = urls.map((u) => `  <url>\n    <loc>${u}</loc>\n  </url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`
}

/** Compiles src/entry-prerender.tsx for Node, in memory, and loads it. */
async function loadPrerender(base: string): Promise<Prerender> {
  const result = await build({
    configFile: false,
    base,
    publicDir: false,
    logLevel: 'warn',
    plugins: [react()],
    ssr: { noExternal: true },
    build: {
      ssr: 'src/entry-prerender.tsx',
      write: false,
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
  })
  const { output } = (Array.isArray(result) ? result[0] : result) as { output: { type: string; code?: string }[] }
  const code = output.find((o) => o.type === 'chunk')!.code!
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)
}

export function staticPages(): Plugin {
  let outDir = 'dist'
  let base = '/'
  return {
    name: 'static-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
      base = config.base
    },
    async closeBundle() {
      const html = readFileSync(join(outDir, 'index.html'), 'utf8')
      const { render, homePage, contentPages } = await loadPrerender(base)
      if (!html.includes(`<title>${escapeAttr(homePage.title)}</title>`)) {
        throw new Error('[static-pages] the <title> in index.html differs from homePage.title in src/content/pages.ts')
      }
      if (!html.includes(`content="${escapeAttr(homePage.description)}"`)) {
        throw new Error('[static-pages] the description in index.html differs from homePage.description in src/content/pages.ts')
      }
      /** A page's finished HTML. Stops the build if src/entry-prerender.tsx has no route for it. */
      const content = (page: PageMeta) => {
        const out = render(page.path)
        if (!out.includes('<h1')) throw new Error(`[static-pages] /${page.path} rendered without a heading`)
        return out
      }

      // 'wx': never overwrite. The build starts from an empty output folder.
      const write = (path: string, text: string) => {
        const file = join(outDir, path)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, text, { flag: 'wx' })
      }
      for (const page of PAGES) write(`${page.path}.html`, pageHtml(html, page, outDir))
      for (const page of contentPages) {
        write(`${page.path}.html`, withContent(pageHtml(html, page, outDir), content(page)))
      }
      write('sitemap.xml', sitemap([...contentPages, ...PAGES]))
      writeFileSync(join(outDir, 'index.html'), withContent(html, content(homePage)))
      console.log(`[static-pages] wrote ${PAGES.length + contentPages.length} pages and sitemap.xml`)
    },
  }
}
