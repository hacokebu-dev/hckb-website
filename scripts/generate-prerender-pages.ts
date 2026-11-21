import * as fs from 'fs';
import * as path from 'path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ArticleView from '../src/components/ArticleView';
import MarkdownBody from '../src/components/MarkdownBody';
import { contentDateToTimestamp } from '../src/lib/frontmatter';
import { SITE_URL, blogPostingJsonLd, projectJsonLd, toAbsoluteUrl } from '../src/lib/structuredData';
import { LIST_DESCRIPTION, SITE_DESCRIPTION } from '../src/lib/siteCopy';
import { readBody, readContentMeta, type Lang } from './lib/contentMeta';

/**
 * Writes a static entry HTML (route.html + route/index.html) for every route, so GitHub Pages
 * answers 200 with route-specific SEO tags and — for blog/project detail pages — the full
 * article HTML (rendered with the same components the app uses), for crawlers that don't run JS.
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
    /** Markup placed inside #root (detail pages) */
    rootHtml?: string;
    /** Crawlable link list for home / list pages */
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


function linkList(lang: Lang, heading: string, items: { href: string; label: string }[]): string {
    const lis = items.map((i) => `<li><a href="${i.href}">${escapeHtml(i.label)}</a></li>`).join('');
    return `<section><h2>${escapeHtml(heading)}</h2><ul>${lis}</ul></section>`;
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
            noscriptHtml: `<h1>HACO &amp; KEBU</h1><p>${escapeHtml(SITE_DESCRIPTION[lang])}</p>${linkList(lang, projectsHeading, projects)}${linkList(lang, blogHeading, posts.slice(0, 10))}`,
        });
        routes.push({
            path: withLang(lang, '/project/'),
            lang,
            title: lang === 'ko' ? '프로젝트 | HACO&KEBU' : 'Projects | HACO&KEBU',
            description: LIST_DESCRIPTION.project[lang],
            type: 'website',
            image: DEFAULT_IMAGE,
            alternates: { en: '/project/', ko: '/ko/project/' },
            noscriptHtml: `<h1>${projectsHeading}</h1>${linkList(lang, projectsHeading, projects)}`,
        });
        routes.push({
            path: withLang(lang, '/blog/'),
            lang,
            title: lang === 'ko' ? '블로그 | HACO&KEBU' : 'Blog | HACO&KEBU',
            description: LIST_DESCRIPTION.blog[lang],
            type: 'website',
            image: DEFAULT_IMAGE,
            alternates: { en: '/blog/', ko: '/ko/blog/' },
            noscriptHtml: `<h1>${blogHeading}</h1>${linkList(lang, blogHeading, posts)}`,
        });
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
        extra.push(`<link data-rh="true" rel="alternate" hreflang="${lang}" href="${SITE_URL}${altPath}" />`);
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

function writeRoute(routePath: string, html: string): void {
    const cleanRoute = routePath.replace(/^\//, '').replace(/\/$/, '');
    if (!cleanRoute) {
        fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html, 'utf-8');
        return;
    }
    const htmlPath = path.join(DIST_DIR, `${cleanRoute}.html`);
    const indexPath = path.join(DIST_DIR, cleanRoute, 'index.html');
    fs.mkdirSync(path.dirname(indexPath), { recursive: true });
    fs.writeFileSync(htmlPath, html, 'utf-8');
    fs.writeFileSync(indexPath, html, 'utf-8');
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
        writeRoute(route.path, renderRoute(baseHtml, route));
    }
    console.log(`✅ Prerendered ${routes.length} routes (${routes.filter((r) => r.rootHtml).length} with full article HTML).`);
}

main();
