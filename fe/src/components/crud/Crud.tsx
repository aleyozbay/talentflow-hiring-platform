"use client";

import React from "react";
import CrudList, { FilterField } from "./CrudList";
import Pagination from "@/components/ui/Pagination";
import CrudHeaders, { ButtonConfig, FilterButtonConfig } from "./CrudHeaders";
import { ErrorState, LoadingState } from "@/components/ui/StateComponents";

export type RowActionConfig<T> = {
  show?: boolean;
  label?: string;
  icon?: React.ReactNode;
  onClick?: (item: T) => void;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  className?: string;
  loadingId?: number | null;
};

export type CrudProps<T extends Record<string, any>> = {
  title: string;
  columns: Array<{ key: keyof T | string; label: string }>;
  data: T[];
  filters: Record<string, string>;
  setFilters: (filters: Record<string, string>) => void;
  filterConfig?: FilterField[];
  paginationKey?: string;
  currentPage: number;
  totalPages: number;
  pageSize?: number;
  totalElements?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (sortBy: string, direction: "asc" | "desc") => void;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  addButton?: ButtonConfig;
  exportButton?: ButtonConfig;
  viewButton?: RowActionConfig<T>;
  joinButton?: RowActionConfig<T>;
  deleteButton?: RowActionConfig<T>;
  assignQuestionButton?: RowActionConfig<T>;
  resetPasswordButton?: RowActionConfig<T>;
  filterButton?: FilterButtonConfig;
  setRoleButton?: RowActionConfig<T>;
  removeRoleButton?: RowActionConfig<T>;
  renderActions?: (item: T) => React.ReactNode;
  getRowClassName?: (item: T) => string;
  children?: React.ReactNode;
  serverSideFiltering?: boolean;
};

export default function Crud<T extends Record<string, any>>({
  title,
  columns,
  data,
  filters,
  setFilters,
  filterConfig = [],
  paginationKey,
  currentPage,
  totalPages,
  pageSize = 10,
  totalElements = 0,
  onPageChange,
  onPageSizeChange,
  sortBy = "id",
  sortDirection = "asc",
  onSortChange,
  loading = false,
  error,
  onRetry,
  addButton,
  exportButton,
  assignQuestionButton,
  viewButton,
  joinButton,
  deleteButton,
  setRoleButton,
  removeRoleButton,
  resetPasswordButton,
  filterButton,
  renderActions,
  children,
  serverSideFiltering,
  getRowClassName,
}: CrudProps<T>) {
  // Loading state
  if (loading && data.length === 0) {
    return <LoadingState />;
  }

  // Error state
  if (error && data.length === 0) {
    return <ErrorState error={error} onRetry={onRetry} />;
  }

  const handlePageSizeChange = (newSize: number) => {
    if (onPageSizeChange) {
      onPageSizeChange(newSize);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 w-full">
      <CrudHeaders
        title={title}
        addButton={addButton}
        exportButton={exportButton}
        filterButton={filterButton}
      >
        {children}
      </CrudHeaders>

      <div className="px-4 w-full overflow-x-auto">
        <CrudList<T>
          columns={columns}
          data={data}
          filters={filters}
          setFilters={setFilters}
          filterConfig={filterConfig}
          loading={loading}
          viewAction={viewButton}
          joinAction={joinButton}
          deleteAction={deleteButton}
          setRoleAction={setRoleButton}
          removeRoleAction={removeRoleButton}
          resetPasswordAction={resetPasswordButton}
          renderActions={renderActions}
          assignQuestionButton={assignQuestionButton}
          serverSideFiltering={serverSideFiltering}
          filterButton={filterButton}
          getRowClassName={getRowClassName}
        />
      </div>

      <div className="px-4 pt-0.5">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalElements={totalElements}
          onPageChange={onPageChange}
          onPageSizeChange={handlePageSizeChange}
          showPageSizeSelector={true}
          showInfo={true}
          maxVisiblePages={5}
        />
      </div>
    </div>
  );
}
{
  /* <div className="flex-1 px-4 w-full overflow-y-auto pb-24"></div> */
}
