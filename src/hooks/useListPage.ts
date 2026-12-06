import { useParams, useSearchParams } from 'react-router-dom';
import { listPageAlternates, listPageCount, listPagePath, type ListCounts, type ListSection } from '@/lib/listPages';

export function useListPage(section: ListSection, lang: 'en' | 'ko', counts: ListCounts, visibleCount: number) {
  const { page: pageParam } = useParams();
  const [searchParams] = useSearchParams();
  const page = Number(pageParam ?? 1);
  const lastPage = listPageCount(section, counts[lang]);
  const totalPages = listPageCount(section, visibleCount);
  const canonical = listPagePath(section, lang, page);
  const notFound = (pageParam !== undefined && !/^[1-9]\d*$/.test(pageParam)) || page > lastPage;
  const alternates = listPageAlternates(section, counts, page);

  // Keep inbound links to the old query-string pagination working via the SPA.
  const legacyPage = searchParams.get('page');
  let redirect: string | undefined;
  if (legacyPage !== null || pageParam === '1') {
    const nextSearch = new URLSearchParams(searchParams);
    nextSearch.delete('page');
    const legacyNumber = Number(legacyPage);
    const targetPage = pageParam === undefined && Number.isSafeInteger(legacyNumber)
      ? Math.min(Math.max(legacyNumber, 1), lastPage)
      : page;
    const query = nextSearch.toString();
    redirect = listPagePath(section, lang, targetPage) + (query ? `?${query}` : '');
  }

  return { page: Math.min(page, totalPages), canonical, alternates, totalPages, notFound, redirect };
}
