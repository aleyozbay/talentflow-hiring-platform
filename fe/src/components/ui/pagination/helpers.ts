export const DEFAULT_ITEMS_PER_PAGE = 10;

export function paginateData<T>(data: T[], currentPage: number, itemsPerPage: number = DEFAULT_ITEMS_PER_PAGE): T[] {
  return data.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
} 