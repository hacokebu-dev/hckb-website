// Prerendered pages (scripts/generate-prerender-pages.ts) ship the article HTML inside #root
// so crawlers that don't run JS (e.g. Naver) still see the full content. createRoot() replaces it,
// so we snapshot it first and reuse it while the route chunk / markdown body are loading.

interface Snapshot {
  path: string;
  rootHtml: string;
  bodyHtml: string;
}

let snapshot: Snapshot | null = null;

if (typeof document !== 'undefined') {
  const root = document.getElementById('root');
  const marker = root?.querySelector<HTMLElement>('[data-prerender-path]');
  const body = root?.querySelector<HTMLElement>('.markdown-content');
  if (root && marker) {
    snapshot = {
      path: marker.dataset.prerenderPath || '',
      rootHtml: root.innerHTML,
      bodyHtml: body?.innerHTML || '',
    };
  }
}

const normalize = (p: string) => (p.endsWith('/') ? p : `${p}/`);

/** Prerendered root markup for the given path (used as the Suspense fallback). */
export const getPrerenderedRoot = (pathname: string) =>
  snapshot && normalize(snapshot.path) === normalize(pathname) ? snapshot.rootHtml : null;

/** Prerendered article body for the given path (shown until the markdown body loads). */
export const getPrerenderedBody = (pathname: string) =>
  snapshot && normalize(snapshot.path) === normalize(pathname) ? snapshot.bodyHtml : null;
