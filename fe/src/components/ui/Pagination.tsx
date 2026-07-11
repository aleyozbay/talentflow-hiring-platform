import React from "react";

export type PaginationColor = "primary" | "secondary" | "standard";
export type PaginationShape = "circular" | "rounded";
export type PaginationSize = "small" | "medium" | "large";
export type PaginationVariant = "text" | "outlined" | "contained";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalElements: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  showPageSizeSelector?: boolean;
  showInfo?: boolean;
  maxVisiblePages?: number;
  className?: string;
  color?: PaginationColor;
  shape?: PaginationShape;
  size?: PaginationSize;
  variant?: PaginationVariant;
  getItemAriaLabel?: (
    type: "page" | "first" | "last" | "next" | "previous",
    page: number,
    selected: boolean
  ) => string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  totalElements,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50, 100],
  showPageSizeSelector = true,
  showInfo = true,
  maxVisiblePages = 5,
  className = "",
  color = "primary",
  shape = "rounded",
  size = "medium",
  variant = "text",
  getItemAriaLabel,
}) => {
  const getVisiblePages = (): number[] => {
    const pages: number[] = [];
    const half = Math.floor(maxVisiblePages / 2);

    let start = Math.max(0, currentPage - half);
    let end = Math.min(totalPages - 1, currentPage + half);

    if (currentPage < half) {
      end = Math.min(totalPages - 1, maxVisiblePages - 1);
    }
    if (currentPage > totalPages - half - 1) {
      start = Math.max(0, totalPages - maxVisiblePages);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();
  const startItem = currentPage * pageSize + 1;
  const endItem = Math.min((currentPage + 1) * pageSize, totalElements);

  // Size classes
  const sizeClasses = {
    small: "px-2 py-1 min-w-[2rem] text-xs",
    medium: "px-3 py-1.5 min-w-[2.5rem] text-sm",
    large: "px-4 py-2 min-w-[3rem] text-base",
  };

  // Shape classes
  const shapeClasses = {
    circular: "rounded-full",
    rounded: "rounded-md",
  };

  // Color classes for different variants
  const colorClasses = {
    primary: {
      text: {
        active: "bg-[#6D28D9] text-white hover:bg-[#5B21B6]",
        inactive: "text-[#6D28D9] hover:bg-blue-50",
        disabled: "text-gray-400 cursor-not-allowed",
      },
      outlined: {
        active: "bg-[#6D28D9] text-white border-[#6D28D9] hover:bg-[#5B21B6]",
        inactive: "text-[#6D28D9] border-[#6D28D9] hover:bg-blue-50 border",
        disabled: "text-gray-400 border-gray-300 cursor-not-allowed border",
      },
      contained: {
        active: "bg-[#6D28D9] text-white hover:bg-[#5B21B6] shadow-md",
        inactive: "bg-[#e8eff7] text-[#6D28D9] hover:bg-[#d1dce8]",
        disabled: "bg-gray-200 text-gray-400 cursor-not-allowed",
      },
    },
    secondary: {
      text: {
        active: "bg-purple-600 text-white hover:bg-purple-700",
        inactive: "text-purple-600 hover:bg-purple-50",
        disabled: "text-gray-400 cursor-not-allowed",
      },
      outlined: {
        active:
          "bg-purple-600 text-white border-purple-600 hover:bg-purple-700",
        inactive: "text-purple-600 border-purple-600 hover:bg-purple-50 border",
        disabled: "text-gray-400 border-gray-300 cursor-not-allowed border",
      },
      contained: {
        active: "bg-purple-600 text-white hover:bg-purple-700 shadow-md",
        inactive: "bg-purple-100 text-purple-700 hover:bg-purple-200",
        disabled: "bg-gray-200 text-gray-400 cursor-not-allowed",
      },
    },
    standard: {
      text: {
        active: "bg-gray-800 text-white hover:bg-gray-900",
        inactive: "text-gray-700 hover:bg-gray-100",
        disabled: "text-gray-400 cursor-not-allowed",
      },
      outlined: {
        active: "bg-gray-800 text-white border-gray-800 hover:bg-gray-900",
        inactive: "text-gray-700 border-gray-300 hover:bg-gray-50 border",
        disabled: "text-gray-400 border-gray-300 cursor-not-allowed border",
      },
      contained: {
        active: "bg-gray-800 text-white hover:bg-gray-900 shadow-md",
        inactive: "bg-gray-100 text-gray-700 hover:bg-gray-200",
        disabled: "bg-gray-200 text-gray-400 cursor-not-allowed",
      },
    },
  };

  const getButtonClass = (isActive: boolean, isDisabled: boolean) => {
    const baseClass = `${sizeClasses[size]} ${shapeClasses[shape]} font-medium transition-all duration-200`;
    const variantColors = colorClasses[color][variant];

    if (isDisabled) return `${baseClass} ${variantColors.disabled}`;
    if (isActive) return `${baseClass} ${variantColors.active}`;
    return `${baseClass} ${variantColors.inactive}`;
  };

  const getAriaLabel = (
    type: "page" | "first" | "last" | "next" | "previous",
    page: number,
    selected: boolean
  ) => {
    if (getItemAriaLabel) {
      return getItemAriaLabel(type, page, selected);
    }
    const labels = {
      page: `${selected ? "Current page" : "Go to page"} ${page + 1}`,
      first: "Go to first page",
      last: "Go to last page",
      next: "Go to next page",
      previous: "Go to previous page",
    };
    return labels[type];
  };

  return (
    <div
      className={`bg-white border-t border-gray-200 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-4 z-[100] ${className}`}
    >
      {/* Info Section */}
      {showInfo && (
        <div className="text-sm text-gray-700">
          Gösterilen: <span className="font-medium">{startItem}</span> -{" "}
          <span className="font-medium">{endItem}</span> / Toplam:{" "}
          <span className="font-medium">{totalElements}</span>
        </div>
      )}

      {/* Page Navigation */}
      <div className="flex items-center gap-1">
        {/* First Page */}
        <button
          onClick={() => onPageChange(0)}
          disabled={currentPage === 0 || totalPages <= 1}
          className={getButtonClass(
            false,
            currentPage === 0 || totalPages <= 1
          )}
          aria-label={getAriaLabel("first", 0, false)}
          title="İlk sayfa"
        >
          «
        </button>

        {/* Previous Page */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0 || totalPages <= 1}
          className={getButtonClass(
            false,
            currentPage === 0 || totalPages <= 1
          )}
          aria-label={getAriaLabel("previous", currentPage - 1, false)}
          title="Önceki sayfa"
        >
          ‹
        </button>

        {/* Page Numbers */}
        {getVisiblePages().map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            disabled={totalPages <= 1}
            className={getButtonClass(page === currentPage, totalPages <= 1)}
            aria-label={getAriaLabel("page", page, page === currentPage)}
            aria-current={page === currentPage ? "page" : undefined}
          >
            {page + 1}
          </button>
        ))}

        {/* Next Page */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1 || totalPages <= 1}
          className={getButtonClass(
            false,
            currentPage >= totalPages - 1 || totalPages <= 1
          )}
          aria-label={getAriaLabel("next", currentPage + 1, false)}
          title="Sonraki sayfa"
        >
          ›
        </button>

        {/* Last Page */}
        <button
          onClick={() => onPageChange(totalPages - 1)}
          disabled={currentPage >= totalPages - 1 || totalPages <= 1}
          className={getButtonClass(
            false,
            currentPage >= totalPages - 1 || totalPages <= 1
          )}
          aria-label={getAriaLabel("last", totalPages - 1, false)}
          title="Son sayfa"
        >
          »
        </button>
      </div>

      {/* Page Size Selector */}
      {showPageSizeSelector && onPageSizeChange && (
        <div className="flex items-center gap-2">
          <label htmlFor="pageSize" className="text-sm text-gray-700">
            Sayfa başına:
          </label>
          <select
            id="pageSize"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9] pageSize-select"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};

export default Pagination;
