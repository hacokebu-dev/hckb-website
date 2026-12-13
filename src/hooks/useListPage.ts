import { useParams, useSearchParams } from 'react-router-dom';
import { LEGACY_PROJECT_PAGES, listPageAlternates, listPageCount, listPagePath, type ListCounts, type ListSection } from '@/lib/listPages';

export function useListPage(section: ListSection, lang: 'en' | 'ko', counts: ListCounts, visibleCount: number) {
  const { page: pageParam } = useParams();
  const [searchParams] = useSearchParams();
  const page = Number(pageParam ?? 1);
  const lastPage = listPageCount(section, counts[lang]);
  const totalPages = listPageCount(section, visibleCount);
  const canonical = listPagePath(section, lang, page);
  const legacyProjectPage = section === 'project' && page > lastPage && LEGACY_PROJECT_PAGES.includes(page);
  const notFound = (pageParam !== undefined && !/^[1-9]\d*$/.test(pageParam)) || (page > lastPage && !legacyProjectPage);
  const alternates = listPageAlternates(section, counts, page);

  // Keep inbound links to legacy pagination working via the SPA.
  const legacyPage = searchParams.get('page');
  let redirect: string | undefined;
  if (legacyPage !== null || pageParam === '1' || legacyProjectPage) {
    const nextSearch = new URLSearchParams(searchParams);
    nextSearch.delete('page');
    const legacyNumber = Number(legacyPage);
    let targetPage = legacyProjectPage ? 1 : page;
    if (pageParam === undefined && Number.isSafeInteger(legacyNumber)) {
      targetPage = Math.min(Math.max(legacyNumber, 1), lastPage);
    }
    const query = nextSearch.toString();
    redirect = listPagePath(section, lang, targetPage) + (query ? `?${query}` : '');
  }

  return { page: Math.min(page, totalPages), canonical, alternates, totalPages, notFound, redirect };
}
