import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

interface ListPaginationProps {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  className: string;
}

export default function ListPagination({ page, totalPages, hrefFor, className }: ListPaginationProps) {
  if (totalPages <= 1) return null;

  const pageNumbers = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);

  return (
    <Pagination className={className}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={page > 1 ? hrefFor(page - 1) : undefined} />
        </PaginationItem>
        {pageNumbers.map((number, index) => (
          <PaginationItem key={number} className="flex items-center">
            {index > 0 && number > pageNumbers[index - 1] + 1 && <PaginationEllipsis />}
            <PaginationLink href={hrefFor(number)} isActive={number === page}>{number}</PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href={page < totalPages ? hrefFor(page + 1) : undefined} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
