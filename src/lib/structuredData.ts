// JSON-LD builders shared by the detail pages and scripts/generate-prerender-pages.ts
// (pure: no DOM / Node APIs, relative imports only).
import { contentDateToIso } from './frontmatter';

export const SITE_URL = 'https://hacokebu.com';

export const toAbsoluteUrl = (url: string) =>
  /^https?:\/\//.test(url) ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;

type Lang = 'en' | 'ko';

const organization = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'HACO & KEBU',
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png` },
};

interface BaseInput {
  lang: Lang;
  title: string;
  description: string;
  date: string;
  /** YYYY-MM-DD from git, optional */
  modified?: string;
  /** Site-relative canonical path with trailing slash */
  path: string;
  image?: string;
}

function breadcrumb(lang: Lang, section: 'blog' | 'project', title: string, path: string) {
  const prefix = lang === 'ko' ? '/ko' : '';
  const sectionName =
    section === 'blog' ? (lang === 'ko' ? '블로그' : 'Blog') : lang === 'ko' ? '프로젝트' : 'Projects';
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'HACO & KEBU', item: `${SITE_URL}${prefix}/` },
      { '@type': 'ListItem', position: 2, name: sectionName, item: `${SITE_URL}${prefix}/${section}/` },
      { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}${path}` },
    ],
  };
}

export function blogPostingJsonLd(input: BaseInput) {
  const url = `${SITE_URL}${input.path}`;
  const published = contentDateToIso(input.date);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: input.title,
        description: input.description,
        ...(published && { datePublished: published }),
        ...((input.modified || published) && { dateModified: input.modified || published }),
        author: organization,
        publisher: organization,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        url,
        inLanguage: input.lang,
        ...(input.image && { image: toAbsoluteUrl(input.image) }),
      },
      breadcrumb(input.lang, 'blog', input.title, input.path),
    ],
  };
}

export interface AppInfo {
  appType?: string;
  appOs?: string;
  appCategory?: string;
  appUrl?: string;
}

export function projectJsonLd(input: BaseInput & AppInfo) {
  const url = `${SITE_URL}${input.path}`;
  const published = contentDateToIso(input.date);
  const isApp = Boolean(input.appType);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': isApp ? input.appType : 'CreativeWork',
        name: input.title,
        description: input.description,
        ...(published && { datePublished: published }),
        ...(input.modified && { dateModified: input.modified }),
        ...(isApp && input.appOs && { operatingSystem: input.appOs }),
        ...(isApp && input.appCategory && { applicationCategory: input.appCategory }),
        ...(input.appUrl && { sameAs: input.appUrl, installUrl: input.appUrl }),
        creator: organization,
        ...(isApp && { author: organization }),
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        url,
        inLanguage: input.lang,
        ...(input.image && { image: toAbsoluteUrl(input.image) }),
      },
      breadcrumb(input.lang, 'project', input.title, input.path),
    ],
  };
}
