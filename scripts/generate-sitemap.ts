import * as fs from 'fs';
import * as path from 'path';
import { contentDateToIso } from '../src/lib/frontmatter';
import { listPageAlternates, listPageCount, type ListSection } from '../src/lib/listPages';
import { readContentMeta, type Lang } from './lib/contentMeta';

const SITE_URL = 'https://hacokebu.com';
const LANGS: Lang[] = ['en', 'ko'];

interface UrlEntry {
  /** Site-relative path with trailing slash, per language (missing = no page in that language) */
  paths: Partial<Record<Lang, string>>;
  lastmod?: string;
  priority: string;
}

const withLang = (lang: Lang, p: string) => (lang === 'ko' ? `/ko${p}` : p);
const latest = (...dates: (string | undefined)[]) => dates.filter(Boolean).sort().pop();

function contentEntries(kind: 'blog' | 'projects', priority: string): UrlEntry[] {
  const segment = kind === 'blog' ? 'blog' : 'project';
  const byId = new Map<string, UrlEntry>();
  for (const lang of LANGS) {
    for (const entry of readContentMeta(kind, lang)) {
      const item = byId.get(entry.id) || { paths: {}, priority };
      item.paths[lang] = withLang(lang, `/${segment}/${entry.id}/`);
      // lastmod = last git commit touching either language's file (fallback: publish date)
      item.lastmod = latest(item.lastmod, entry.modified || contentDateToIso(entry.date));
      byId.set(entry.id, item);
    }
  }
  return [...byId.values()];
}

function renderEntry(entry: UrlEntry): string {
  const alternates = LANGS.filter((l) => entry.paths[l])
    .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}${entry.paths[l]}"/>`)
    .join('\n');
  const xDefault = entry.paths.en
    ? `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${entry.paths.en}"/>`
    : '';
  return LANGS.filter((l) => entry.paths[l])
    .map(
      (l) => `  <url>
    <loc>${SITE_URL}${entry.paths[l]}</loc>
${alternates}${xDefault}${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ''}
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join('\n');
}

function listEntries(section: ListSection, items: UrlEntry[], firstPageLastmod?: string): UrlEntry[] {
  const counts = {
    en: items.filter((item) => item.paths.en).length,
    ko: items.filter((item) => item.paths.ko).length,
  };
  const lastPage = listPageCount(section, Math.max(counts.en, counts.ko));
  return Array.from({ length: lastPage }, (_, index) => ({
    paths: listPageAlternates(section, counts, index + 1),
    lastmod: index === 0 ? firstPageLastmod : undefined,
    priority: '0.8',
  }));
}

function generateSitemap(): string {
  const blog = contentEntries('blog', '0.6');
  const projects = contentEntries('projects', '0.7');
  const newestBlog = latest(...blog.map((e) => e.lastmod));
  const newestProject = latest(...projects.map((e) => e.lastmod));

  // List pages change when their newest item changes; home shows both.
  const staticEntries: UrlEntry[] = [
    { paths: { en: '/', ko: '/ko/' }, lastmod: latest(newestBlog, newestProject), priority: '1.0' },
    ...listEntries('project', projects, newestProject),
    ...listEntries('blog', blog, newestBlog),
  ];

  const urls = [...staticEntries, ...projects, ...blog].map(renderEntry).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

const distDir = path.join(process.cwd(), 'dist');
fs.mkdirSync(distDir, { recursive: true });
const outputPath = path.join(distDir, 'sitemap.xml');
fs.writeFileSync(outputPath, generateSitemap());
console.log('✅ Sitemap generated:', outputPath);
