"use client";
import React, { useMemo } from "react";
import { CheckCircle, ListPlus, UserMinus, UserPlus } from "lucide-react";
import classNames from "classnames";
import TableCell from "./TableCell";
import { formatDate } from "@/utils/dateFormat";
export type CrudColumn<T> = {
  key: keyof T | string;
  label: string;
  className?: string;
  isDate?: boolean;
  render?: (value: any, item: T) => React.ReactNode;
  componentAction?: (item: T) => React.ReactNode;
  componentText?: (value: any, item: T) => string;
  componentIcon?: (value: any, item: T) => React.ReactNode;
  componentColor?: (value: any, item: T) => string;
};
export type FilterField = {
  name: string;
  label: string;
  type?: "text" | "select" | "date";
  options?: { value: string; label: string }[];
};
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
export type FilterButtonConfig = {
  show?: boolean;
  label?: string;
  onClick?: (filters?: Record<string, string>) => void;
};
interface CrudListProps<T> {
  columns: CrudColumn<T>[];
  data: T[];
  filters: Record<string, string>;
  setFilters: (filters: Record<string, string>) => void;
  filterConfig?: FilterField[];
  loading?: boolean;
  viewAction?: RowActionConfig<T>;
  joinAction?: RowActionConfig<T>;
  assignQuestionButton?: RowActionConfig<T>;
  editAction?: RowActionConfig<T>;
  deleteAction?: RowActionConfig<T>;
  setRoleAction?: RowActionConfig<T>;
  removeRoleAction?: RowActionConfig<T>;
  resetPasswordAction?: RowActionConfig<T>;
  renderActions?: (item: T) => React.ReactNode;
  serverSideFiltering?: boolean;
  filterButton?: FilterButtonConfig;
  getRowClassName?: (item: T) => string;
}
export default function CrudList<T extends Record<string, any>>({
  columns,
  data,
  filters,
  setFilters,
  filterConfig = [],
  loading = false,
  viewAction,
  joinAction,
  assignQuestionButton,
  editAction,
  deleteAction,
  setRoleAction,
  removeRoleAction,
  resetPasswordAction,
  renderActions,
  serverSideFiltering = false,
  filterButton,
  getRowClassName,
}: CrudListProps<T>) {
  const handleFilterChange = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
  };
  const handleClearFilters = () => {
    const clearedFilters = Object.fromEntries(
      (filterConfig || []).map((f) => [f.name, ""]),
    );
    setFilters(clearedFilters);
    if (filterButton?.onClick) {
      (filterButton.onClick as any)(clearedFilters);
    }
  };
  const filteredData = useMemo(() => {
    if (serverSideFiltering) {
      return data;
    }
    return data.filter((item) => {
      return (filterConfig || []).every((field) => {
        const value = filters[field.name]?.toLowerCase() || "";
        if (field.type === "select") {
          return (
            value === "" ||
            String(item[field.name] || "").toLowerCase() === value
          );
        }
        return (
          value === "" ||
          String(item[field.name] || "")
            .toLowerCase()
            .includes(value)
        );
      });
    });
  }, [data, filters, filterConfig]);
  const actionsEnabled =
    renderActions ||
    viewAction?.show ||
    joinAction?.show ||
    editAction?.show ||
    deleteAction?.show ||
    setRoleAction?.show ||
    removeRoleAction?.show ||
    assignQuestionButton?.show;

  const colSpan = columns.length + (actionsEnabled ? 1 : 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 w-full">
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto w-full">
          <thead>
            <tr className="bg-gray-50">
              {columns.map((col) => {
                const field = filterConfig?.find((f) => f.name === col.key);
                return (
                  <th
                    key={String(col.key)}
                    className={classNames(
                      "px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200",
                      col.className,
                    )}
                  >
                    <div className="mb-3 font-bold text-gray-700 text-xs">
                      {col.label}
                    </div>
                    {field && (
                      <div className="space-y-2">
                        {field.type === "select" && field.options ? (
                          <select
                            value={filters[field.name] || ""}
                            onChange={(e) =>
                              handleFilterChange(field.name, e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && filterButton?.onClick) {
                                (filterButton.onClick as any)(filters);
                              }
                            }}
                            className="w-full px-3 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                          >
                            {field.options.map((option, idx) => (
                              <option
                                key={`${field.name}-${idx}`}
                                value={option.value}
                              >
                                {option.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type === "date" ? "date" : "text"}
                            value={filters[field.name] || ""}
                            onChange={(e) =>
                              handleFilterChange(field.name, e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && filterButton?.onClick) {
                                (filterButton.onClick as any)(filters);
                              }
                            }}
                            className="w-full px-3 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder=""
                          />
                        )}
                      </div>
                    )}
                  </th>
                );
              })}
              {actionsEnabled && (
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  <div className="mb-3 font-bold text-gray-700 text-xs text-right">
                    İŞLEMLER
                  </div>
                  <div className="flex gap-1 justify-end">
                    {filterButton?.show && (
                      <button
                        onClick={() => filterButton.onClick?.(filters)}
                        className="w-8 h-8 bg-white hover:bg-gray-50 text-blue-600 rounded-md transition-colors duration-200 border border-blue-600 flex items-center justify-center flex-shrink-0"
                        title="Filtrele"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                          />
                        </svg>
                      </button>
                    )}
                    <button
                      onClick={handleClearFilters}
                      className="w-8 h-8 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition-colors duration-200 border border-gray-300 flex items-center justify-center flex-shrink-0"
                      title="Filtreleri Temizle"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <g>
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 6l12 12"
                          />
                        </g>
                      </svg>
                    </button>
                  </div>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td
                  colSpan={colSpan}
                  className="px-6 py-8 text-center text-gray-500"
                >
                  <div className="inline-flex items-center gap-2 text-sm">
                    <span className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></span>
                    Yükleniyor...
                  </div>
                </td>
              </tr>
            ) : filteredData.length > 0 ? (
              filteredData.map((item, idx) => {
                const customRowClass = getRowClassName?.(item) || "";
                return (
                  <tr
                    key={(item as any).uniqueKey || (item as any).id || idx}
                    className={`hover:opacity-90 transition-all duration-150 ${customRowClass}`}
                  >
                    {columns.map((col) => {
                      const rawValue = item[col.key as keyof T];
                      let displayValue =
                        typeof rawValue === "string"
                          ? rawValue
                          : String(rawValue);
                      if (col.isDate && typeof rawValue === "string") {
                        displayValue = formatDate(rawValue);
                      }
                      const content =
                        col.componentAction?.(item) ??
                        col.render?.(rawValue, item) ??
                        (() => {
                          const text =
                            col.componentText?.(displayValue, item) ??
                            displayValue;
                          const icon = col.componentIcon?.(displayValue, item);
                          const colorClass =
                            col.componentColor?.(displayValue, item) ?? "";
                          return (
                            <div
                              className={`flex items-center gap-2 ${colorClass}`}
                            >
                              {icon && <span>{icon}</span>}
                              <span className="text-sm text-gray-900">
                                {text}
                              </span>
                            </div>
                          );
                        })();
                      return (
                        <TableCell key={String(col.key)}>{content}</TableCell>
                      );
                    })}
                    {(renderActions ||
                      viewAction?.show ||
                      joinAction?.show ||
                      editAction?.show ||
                      deleteAction?.show ||
                      setRoleAction?.show ||
                      removeRoleAction?.show ||
                      assignQuestionButton?.show) && (
                        <TableCell>
                          {renderActions
                            ? renderActions(item)
                            : (() => {
                              const buttons = [
                                assignQuestionButton?.show && (
                                  <button
                                    key="assign"
                                    disabled={(item as any).totalScore >= 100}
                                    className={`w-8 h-8 flex items-center justify-center border rounded-md transition-colors duration-200 ${(item as any).totalScore >= 100
                                        ? "border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
                                        : "border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
                                      }`}
                                    onClick={() => {
                                      if ((item as any).totalScore < 100) {
                                        assignQuestionButton.onClick?.(item);
                                      }
                                    }}
                                    title={
                                      (item as any).totalScore >= 100
                                        ? "Soru Atandı"
                                        : "Soru Ata"
                                    }
                                  >
                                    {(item as any).totalScore >= 100 ? (
                                      <CheckCircle size={16} />
                                    ) : (
                                      <ListPlus size={16} />
                                    )}
                                  </button>
                                ),
                                setRoleAction?.show &&
                                (item as any).role !== "ROLE_ADMIN" && (
                                  <button
                                    key="setRole"
                                    className="w-8 h-8 flex items-center justify-center border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white rounded-md transition-colors duration-200"
                                    onClick={() =>
                                      setRoleAction.onClick?.(item)
                                    }
                                    title={
                                      setRoleAction.label ??
                                      "Admin Yetkisi Ver"
                                    }
                                  >
                                    <UserPlus size={16} />
                                  </button>
                                ),
                                removeRoleAction?.show &&
                                (item as any).role === "ROLE_ADMIN" && (
                                  <button
                                    key="removeRole"
                                    className="w-8 h-8 flex items-center justify-center border border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white rounded-md transition-colors duration-200"
                                    onClick={() =>
                                      removeRoleAction.onClick?.(item)
                                    }
                                    title={
                                      removeRoleAction.label ??
                                      "Admin Yetkisini Geri Al"
                                    }
                                  >
                                    <UserMinus size={16} />
                                  </button>
                                ),
                                viewAction?.show && (
                                  <button
                                    key="view"
                                    className="w-8 h-8 flex items-center justify-center border border-[#6D28D9] text-[#6D28D9] hover:bg-[#6D28D9] hover:text-white rounded-md transition-colors duration-200"
                                    onClick={() => viewAction.onClick?.(item)}
                                    title={viewAction.label ?? "Görüntüle"}
                                  >
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                      />
                                    </svg>
                                  </button>
                                ),
                                editAction?.show && (
                                  <button
                                    key="edit"
                                    className="px-3 py-2 text-xs border border-yellow-600 text-yellow-600 hover:bg-yellow-600 hover:text-white rounded-md transition-colors duration-200 flex-1"
                                    onClick={() => editAction.onClick?.(item)}
                                  >
                                    {editAction.label ?? "Düzenle"}
                                  </button>
                                ),
                                joinAction?.show && (
                                  <button
                                    key="join"
                                    className="w-8 h-8 flex items-center justify-center border border-green-600 text-green-600 hover:bg-green-600 hover:text-white rounded-md transition-colors duration-200"
                                    onClick={() => joinAction.onClick?.(item)}
                                    title={joinAction.label ?? "Katıl"}
                                  >
                                    {joinAction.icon}
                                  </button>
                                ),
                                deleteAction?.show && (
                                  <button
                                    key="delete"
                                    className="w-8 h-8 flex items-center justify-center border border-[#B91C1C] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white rounded-md transition-colors duration-200"
                                    onClick={() => deleteAction.onClick?.(item)}
                                    disabled={
                                      deleteAction.loadingId ===
                                      (item as any).id
                                    }
                                    title={deleteAction.label ?? "Sil"}
                                  >
                                    {deleteAction.loadingId ===
                                      (item as any).id ? (
                                      <svg
                                        className="animate-spin h-4 w-4"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                      >
                                        <circle
                                          className="opacity-25"
                                          cx="12"
                                          cy="12"
                                          r="10"
                                          stroke="currentColor"
                                          strokeWidth="4"
                                        ></circle>
                                        <path
                                          className="opacity-75"
                                          fill="currentColor"
                                          d="M4 12a8 8 0 018-8v8z"
                                        ></path>
                                      </svg>
                                    ) : (
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                        />
                                      </svg>
                                    )}
                                  </button>
                                ),
                              ].filter(Boolean);

                              return (
                                <div
                                  className={classNames(
                                    "flex gap-1 justify-end",
                                  )}
                                >
                                  {buttons}
                                </div>
                              );
                            })()}
                        </TableCell>
                      )}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={colSpan}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  <div className="flex flex-col items-center gap-2">
                    <svg
                      className="w-8 h-8 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <span className="text-sm">Kayıt bulunamadı.</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
