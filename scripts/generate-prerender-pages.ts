import * as fs from 'fs';
import * as path from 'path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ArticleView from '../src/components/ArticleView';
import MarkdownBody from '../src/components/MarkdownBody';
import { contentDateToTimestamp } from '../src/lib/frontmatter';
import { SITE_URL, blogPostingJsonLd, projectJsonLd, toAbsoluteUrl } from '../src/lib/structuredData';
import { LIST_DESCRIPTION, SITE_DESCRIPTION } from '../src/lib/siteCopy';
import { LEGACY_PROJECT_PAGES, listPageAlternates, listPageCount, listPageItems, listPagePath, type ListSection } from '../src/lib/listPages';
import { readBody, readContentMeta, type Lang } from './lib/contentMeta';

/**
 * Writes a static entry HTML (route.html + route/index.html) for every route, so GitHub Pages
 * serves route-specific HTML at canonical URLs and redirects extensionless archive
 * and article aliases to the version with a trailing slash.
 * Head tags carry data-rh="true" so react-helmet-async replaces them after the app boots;
 * src/lib/prerender.ts reuses the article markup while the app loads.
 *
 * Run with: tsx --tsconfig tsconfig.app.json scripts/generate-prerender-pages.ts
 */

const DIST_DIR = path.join(process.cwd(), 'dist');
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;
const LANGS: Lang[] = ['en', 'ko'];

interface RouteEntry {
    /** Site-relative path with trailing slash */
    path: string;
    lang: Lang;
    title: string;
    description: string;
    type: 'website' | 'article';
    image: string;
    alternates: Partial<Record<Lang, string>>;
    jsonLd?: object;
    /** Markup placed inside #root (list and detail pages) */
    rootHtml?: string;
    /** Crawlable link list for the home page */
    noscriptHtml?: string;
}

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const withLang = (lang: Lang, p: string) => (lang === 'ko' ? `/ko${p}` : p);

const content = {
    blog: { en: readContentMeta('blog', 'en'), ko: readContentMeta('blog', 'ko') },
    projects: { en: readContentMeta('projects', 'en'), ko: readContentMeta('projects', 'ko') },
};
for (const lang of LANGS) {
    content.blog[lang].sort((a, b) => contentDateToTimestamp(b.date) - contentDateToTimestamp(a.date));
    content.projects[lang].sort((a, b) => parseInt(b.number) - parseInt(a.number));
}


type ListingItem = { href: string; label: string };

function linkList(heading: string, items: ListingItem[]): string {
    const lis = items.map((i) => `<li><a href="${i.href}">${escapeHtml(i.label)}</a></li>`).join('');
    return `<section><h2>${escapeHtml(heading)}</h2><ul>${lis}</ul></section>`;
}

function listRoute(
    section: ListSection, lang: Lang, page: number, heading: string, items: ListingItem[],
): RouteEntry {
    const routePath = listPagePath(section, lang, page);
    const lastPage = listPageCount(section, items.length);
    const source = section === 'project' ? content.projects : content.blog;
    const counts = { en: source.en.length, ko: source.ko.length };
    const links = listPageItems(section, items, page)
        .map(({ href, label }) => `<li><a href="${href}">${escapeHtml(label)}</a></li>`).join('');
    const previous = page > 1
        ? `<a href="${listPagePath(section, lang, page - 1)}">${lang === 'ko' ? '이전' : 'Previous'}</a>`
        : '';
    const next = page < lastPage
        ? `<a href="${listPagePath(section, lang, page + 1)}">${lang === 'ko' ? '다음' : 'Next'}</a>`
        : '';
    const pagination = previous || next
        ? `<nav aria-label="pagination" class="flex justify-center gap-4 mt-12">${previous}${next}</nav>`
        : '';

    return {
        path: routePath,
        lang,
        title: `${heading} | HACO&KEBU`,
        description: LIST_DESCRIPTION[section][lang],
        type: 'website',
        image: DEFAULT_IMAGE,
        alternates: listPageAlternates(section, counts, page),
        rootHtml: `<div class="min-h-screen bg-background"><main class="container-main pt-28 py-12" data-prerender-path="${routePath}"><h1 class="text-3xl mb-6">${escapeHtml(heading)}</h1><ul class="space-y-4">${links}</ul>${pagination}</main></div>`,
    };
}

function buildRoutes(): RouteEntry[] {
    const routes: RouteEntry[] = [];

    for (const lang of LANGS) {
        const projects = content.projects[lang].map((p) => ({ href: withLang(lang, `/project/${p.id}/`), label: p.title }));
        const posts = content.blog[lang].map((p) => ({ href: withLang(lang, `/blog/${p.id}/`), label: p.title }));
        const projectsHeading = lang === 'ko' ? '프로젝트' : 'Projects';
        const blogHeading = lang === 'ko' ? '블로그' : 'Blog';

        routes.push({
            path: withLang(lang, '/'),
            lang,
            title: 'HACO&KEBU',
            description: SITE_DESCRIPTION[lang],
            type: 'website',
            image: DEFAULT_IMAGE,
            alternates: { en: '/', ko: '/ko/' },
            noscriptHtml: `<h1>HACO &amp; KEBU</h1><p>${escapeHtml(SITE_DESCRIPTION[lang])}</p>${linkList(projectsHeading, projects)}${linkList(blogHeading, posts.slice(0, 10))}`,
        });
        for (const { section, heading, items } of [
            { section: 'project', heading: projectsHeading, items: projects },
            { section: 'blog', heading: blogHeading, items: posts },
        ] as const) {
            for (let page = 1; page <= listPageCount(section, items.length); page++) {
                routes.push(listRoute(section, lang, page, heading, items));
            }
        }
    }

    for (const kind of ['blog', 'projects'] as const) {
        const segment = kind === 'blog' ? 'blog' : 'project';
        const variant = kind === 'blog' ? 'blog' : 'project';
        const label = kind === 'blog' ? 'Blog' : 'Projects';
        for (const lang of LANGS) {
            for (const entry of content[kind][lang]) {
                const p = `/${segment}/${entry.id}/`;
                const routePath = withLang(lang, p);
                const alternates: Partial<Record<Lang, string>> = {};
                for (const other of LANGS) {
                    if (content[kind][other].some((e) => e.id === entry.id)) alternates[other] = withLang(other, p);
                }
                const description = entry.description || entry.excerpt;
                const jsonInput = {
                    lang,
                    title: entry.title,
                    description,
                    date: entry.date,
                    modified: entry.modified,
                    path: routePath,
                    image: entry.ogImage,
                };
                const jsonLd = 'number' in entry
                    ? projectJsonLd({ ...jsonInput, appType: entry.appType, appOs: entry.appOs, appCategory: entry.appCategory, appUrl: entry.appUrl })
                    : blogPostingJsonLd(jsonInput);

                const article = renderToStaticMarkup(
                    createElement(
                        ArticleView,
                        { variant, title: entry.title, date: entry.date, category: 'category' in entry ? entry.category : undefined },
                        createElement(MarkdownBody, { content: readBody(entry.file), variant }),
                    ),
                );

                routes.push({
                    path: routePath,
                    lang,
                    title: `${entry.title} | HACO & KEBU ${label}`,
                    description,
                    type: 'article',
                    image: entry.ogImage ? toAbsoluteUrl(entry.ogImage) : DEFAULT_IMAGE,
                    alternates,
                    jsonLd,
                    // Mirrors <Layout>'s wrapper so the swap to the live app doesn't shift the layout
                    rootHtml: `<div class="min-h-screen flex flex-col bg-background"><main class="flex-1 pt-16"><div data-prerender-path="${routePath}" style="display:contents">${article}</div></main></div>`,
                });
            }
        }
    }

    return routes;
}

function setMeta(html: string, attr: 'name' | 'property', key: string, value: string): string {
    const pattern = new RegExp(`<meta data-rh="true" ${attr}="${key.replace(':', '\\:')}" content="[^"]*" />`);
    if (!pattern.test(html)) throw new Error(`index.html is missing <meta data-rh="true" ${attr}="${key}">`);
    return html.replace(pattern, `<meta data-rh="true" ${attr}="${key}" content="${escapeHtml(value)}" />`);
}

function renderRoute(baseHtml: string, route: RouteEntry): string {
    const url = `${SITE_URL}${route.path}`;
    let html = baseHtml;

    html = html.replace(/<html lang="[^"]*">/, `<html lang="${route.lang}">`);
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);
    html = setMeta(html, 'name', 'description', route.description);
    html = setMeta(html, 'property', 'og:title', route.title);
    html = setMeta(html, 'property', 'og:description', route.description);
    html = setMeta(html, 'property', 'og:type', route.type);
    html = setMeta(html, 'property', 'og:url', url);
    html = setMeta(html, 'property', 'og:image', route.image);
    html = setMeta(html, 'name', 'twitter:title', route.title);
    html = setMeta(html, 'name', 'twitter:description', route.description);
    html = setMeta(html, 'name', 'twitter:image', route.image);

    const extra = [`<link data-rh="true" rel="canonical" href="${url}" />`];
    for (const [lang, altPath] of Object.entries(route.alternates)) {
        if (altPath) {
            extra.push(`<link data-rh="true" rel="alternate" hreflang="${lang}" href="${SITE_URL}${altPath}" />`);
        }
    }
    if (route.alternates.en) {
        extra.push(`<link data-rh="true" rel="alternate" hreflang="x-default" href="${SITE_URL}${route.alternates.en}" />`);
    }
    if (route.jsonLd) {
        // Escape "<" so content can never close the script tag
        const json = JSON.stringify(route.jsonLd).replace(/</g, '\\u003c');
        extra.push(`<script data-rh="true" type="application/ld+json">${json}</script>`);
    }
    html = html.replace('</head>', `  ${extra.join('\n  ')}\n</head>`);

    if (route.rootHtml) {
        html = html.replace('<div id="root"></div>', `<div id="root">${route.rootHtml}</div>`);
    }
    if (route.noscriptHtml) {
        html = html.replace('</body>', `  <noscript>${route.noscriptHtml}</noscript>\n</body>`);
    }

    return html;
}

function writeRoute(routePath: string, html: string, aliasHtml = html): void {
    const cleanRoute = routePath.replace(/^\//, '').replace(/\/$/, '');
    if (!cleanRoute) {
        fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html, 'utf-8');
        return;
    }
    const htmlPath = path.join(DIST_DIR, `${cleanRoute}.html`);
    const indexPath = path.join(DIST_DIR, cleanRoute, 'index.html');
    fs.mkdirSync(path.dirname(indexPath), { recursive: true });
    fs.writeFileSync(htmlPath, aliasHtml, 'utf-8');
    fs.writeFileSync(indexPath, html, 'utf-8');
}

function redirectHtml(target: string, lang: Lang, label: string): string {
    const href = escapeHtml(target);
    const title = escapeHtml(label);
    const scriptTarget = JSON.stringify(target).replace(/</g, '\\u003c');
    return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <script>
    if (location.search || location.hash) {
      location.replace(${scriptTarget} + location.search + location.hash);
    }
  </script>
  <meta http-equiv="refresh" content="0; url=${href}">
  <link rel="canonical" href="${SITE_URL}${href}">
  <title>${title}</title>
</head>
<body><a href="${href}">${title}</a></body>
</html>
`;
}

function writeLegacyProjectRedirects(routes: RouteEntry[]): void {
    const activePaths = new Set(routes.map(({ path }) => path));
    for (const lang of LANGS) {
        const target = listPagePath('project', lang, 1);
        const label = lang === 'ko' ? '프로젝트 목록' : 'Projects';
        for (const page of LEGACY_PROJECT_PAGES) {
            const legacyPath = listPagePath('project', lang, page);
            if (activePaths.has(legacyPath)) continue;
            writeRoute(legacyPath, redirectHtml(target, lang, label));
        }
    }
}

function main(): void {
    const indexHtmlPath = path.join(DIST_DIR, 'index.html');
    if (!fs.existsSync(indexHtmlPath)) {
        console.error('Error: dist/index.html not found. Run vite build first.');
        process.exit(1);
    }

    const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
    if (!baseHtml.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty <div id="root"></div>');

    const routes = buildRoutes();
    for (const route of routes) {
        const alias = route.path === '/ko/' || /^\/(?:ko\/)?(?:blog|project)\//.test(route.path)
            ? redirectHtml(route.path, route.lang, route.title)
            : undefined;
        writeRoute(route.path, renderRoute(baseHtml, route), alias);
    }
    writeLegacyProjectRedirects(routes);
    console.log(`✅ Prerendered ${routes.length} routes (${routes.filter((r) => r.rootHtml).length} with HTML in the app root).`);
}

main();
