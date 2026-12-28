// Imported by both the site and the build script (vite.pages.ts), so it must not
// import anything from the rest of src.

/** The public address. Canonical links and previews always point here, wherever the build is served. */
export const SITE = 'https://jordanlowjunyi.com';

/** What a page's HTML needs besides its content. */
export interface PageMeta {
  path: string;                     // no leading slash, '' for the home page
  title: string;
  description: string;
  image?: string;                   // 1200 x 630 link-preview JPEG, as a path under public/
  data?: object;                    // schema.org JSON-LD; the home page's lives in index.html
}
