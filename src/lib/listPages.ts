type Lang = 'en' | 'ko';
export type ListSection = 'blog' | 'project';
export type ListCounts = Record<Lang, number>;

const PAGE_SIZE = { blog: 12, project: 20 };

// These archive URLs were published when projects were listed six per page.
export const LEGACY_PROJECT_PAGES = [2, 3];

export const listPageCount = (section: ListSection, itemCount: number) =>
  Math.max(1, Math.ceil(itemCount / PAGE_SIZE[section]));

export function listPageItems<T>(section: ListSection, items: T[], page: number) {
  const size = PAGE_SIZE[section];
  const start = (page - 1) * size;
  return items.slice(start, start + size);
}

export function listPagePath(section: ListSection, lang: Lang, page: number) {
  const base = `${lang === 'ko' ? '/ko' : ''}/${section}/`;
  return page === 1 ? base : `${base}page/${page}/`;
}

export function listPageAlternates(section: ListSection, counts: ListCounts, page: number) {
  return {
    en: page <= listPageCount(section, counts.en) ? listPagePath(section, 'en', page) : undefined,
    ko: page <= listPageCount(section, counts.ko) ? listPagePath(section, 'ko', page) : undefined,
  };
}
