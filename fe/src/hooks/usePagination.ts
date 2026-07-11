import { useState, useCallback } from "react";
import { PaginationParams } from "@/types";

interface UsePaginationProps {
  initialPage?: number;
  initialSize?: number;
  initialSortBy?: string;
  initialSortDirection?: "asc" | "desc";
}

interface UsePaginationReturn {
  pagination: PaginationParams;
  currentPage: number;
  pageSize: number;
  sortBy: string;
  sortDirection: "asc" | "desc";
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSortBy: (sortBy: string) => void;
  setSortDirection: (direction: "asc" | "desc") => void;
  toggleSortDirection: () => void;
  resetPagination: () => void;
  nextPage: () => void;
  prevPage: () => void;
  goToFirstPage: () => void;
  goToLastPage: (totalPages: number) => void;
}

export function usePagination({
  initialPage = 0,
  initialSize = 10,
  initialSortBy = "id",
  initialSortDirection = "asc",
}: UsePaginationProps = {}): UsePaginationReturn {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSizeState] = useState(initialSize);
  const [sortBy, setSortByState] = useState(initialSortBy);
  const [sortDirection, setSortDirectionState] = useState<"asc" | "desc">(
    initialSortDirection
  );

  const setPage = useCallback((page: number) => {
    setCurrentPage(Math.max(0, page));
  }, []);

  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size);
    setCurrentPage(0); // Reset to first page when changing page size
  }, []);

  const setSortBy = useCallback((newSortBy: string) => {
    setSortByState(newSortBy);
  }, []);

  const setSortDirection = useCallback((direction: "asc" | "desc") => {
    setSortDirectionState(direction);
  }, []);

  const toggleSortDirection = useCallback(() => {
    setSortDirectionState((prev) => (prev === "asc" ? "desc" : "asc"));
  }, []);

  const resetPagination = useCallback(() => {
    setCurrentPage(initialPage);
    setPageSizeState(initialSize);
    setSortByState(initialSortBy);
    setSortDirectionState(initialSortDirection);
  }, [initialPage, initialSize, initialSortBy, initialSortDirection]);

  const nextPage = useCallback(() => {
    setCurrentPage((prev) => prev + 1);
  }, []);

  const prevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  }, []);

  const goToFirstPage = useCallback(() => {
    setCurrentPage(0);
  }, []);

  const goToLastPage = useCallback((totalPages: number) => {
    setCurrentPage(Math.max(0, totalPages - 1));
  }, []);

  const pagination: PaginationParams = {
    page: currentPage,
    size: pageSize,
    sortBy,
    sortDirection,
  };

  return {
    pagination,
    currentPage,
    pageSize,
    sortBy,
    sortDirection,
    setPage,
    setPageSize,
    setSortBy,
    setSortDirection,
    toggleSortDirection,
    resetPagination,
    nextPage,
    prevPage,
    goToFirstPage,
    goToLastPage,
  };
}
