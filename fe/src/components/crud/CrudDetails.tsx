"use client";

import React from "react";
import CrudHeaders, { ButtonConfig } from "./CrudHeaders";
import {
  ErrorState,
  LoadingState,
  EmptyState,
} from "@/components/ui/StateComponents";

export type CrudDetailsAction = {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "danger" | "success";
  loading?: boolean;
  disabled?: boolean;
};

export type CrudDetailsProps = {
  title?: string;
  showBack?: boolean;
  onBackClick?: () => void;
  headerProps?: {
    addButton?: ButtonConfig;
    exportButton?: ButtonConfig;
    editButton?: ButtonConfig;
  };
  headerActions?: React.ReactNode;
  loading?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  className?: string;
  contentClassName?: string;
  actionButtons?: CrudDetailsAction[];
  messageBar?: {
    text: string;
    tone?: "error" | "success" | "info";
  };
  editState?: {
    mode: "view" | "edit";
    onEdit?: () => void;
    onSave?: () => void;
    onCancel?: () => void;
    viewButtons?: CrudDetailsAction[];
    editButtons?: CrudDetailsAction[];
    includeDefaultCancelButton?: boolean; // Yeni: Vazgeç butonunu otomatik ekle
    includeDefaultSaveButton?: boolean; // Yeni: Kaydet butonunu otomatik ekle
    hasChanges?: boolean; // Değişiklik olup olmadığını gösterir
  };
  isEmpty?: boolean;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
  loadingText?: string;
  card?: {
    title?: string;
    headerRight?: React.ReactNode;
    className?: string;
    bodyClassName?: string;
  };
  children?: React.ReactNode;
};

const buttonStyles: Record<
  NonNullable<CrudDetailsAction["variant"]>,
  string
> = {
  primary:
    "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed",
  secondary:
    "bg-gray-500 text-white hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed",
  danger:
    "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed",
  success:
    "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed",
};

const CrudDetails: React.FC<CrudDetailsProps> = ({
  title,
  showBack = true,
  onBackClick,
  headerProps,
  headerActions,
  loading = false,
  errorMessage,
  onRetry,
  className,
  contentClassName,
  actionButtons,
  messageBar,
  editState,
  isEmpty = false,
  emptyMessage,
  emptyAction,
  loadingText,
  card,
  children,
}) => {
  const { addButton, exportButton, editButton } = headerProps || {};

  const renderState = () => {
    if (loading) {
      return <LoadingState message={loadingText || "Yükleniyor..."} />;
    }

    if (errorMessage) {
      return <ErrorState error={errorMessage} onRetry={onRetry} />;
    }

    if (isEmpty) {
      return (
        <EmptyState
          message={emptyMessage || "Gösterilecek kayıt bulunmuyor."}
          action={emptyAction}
        />
      );
    }

    return (
      <>
        {messageBar?.text ? (
          <div
            className={`mb-4 p-2 rounded text-center ${
              messageBar.tone === "error"
                ? "bg-red-100 text-red-700"
                : messageBar.tone === "success"
                  ? "bg-green-100 text-green-700"
                  : "bg-blue-100 text-blue-800"
            }`}
          >
            {messageBar.text}
          </div>
        ) : null}
        {children}
      </>
    );
  };

  const renderActions = () => {
    if (!actionButtons || actionButtons.length === 0) return null;

    return (
      <div className="mb-4 flex flex-wrap gap-3 justify-end">
        {actionButtons.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            disabled={action.disabled || action.loading}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              buttonStyles[action.variant || "primary"]
            } flex items-center gap-2`}
          >
            {action.loading && (
              <span className="w-4 h-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
            )}
            {action.label}
          </button>
        ))}
      </div>
    );
  };

  const renderCardHeaderActions = () => {
    if (!editState && !card?.headerRight) return null;

    const currentButtons = (() => {
      if (!editState) return undefined;
      if (editState.mode === "edit") {
        let buttons = editState.editButtons;

        if (!buttons) {
          // Default butonlar
          return [
            {
              label: "Vazgeç",
              variant: "secondary" as const,
              onClick: editState.onCancel || (() => {}),
            },
            {
              label: "Kaydet",
              variant: "primary" as const,
              onClick: editState.onSave || (() => {}),
              disabled: editState.hasChanges === false,
            },
          ];
        }

        // Eğer editButtons verilmişse ve default butonlar isteniyorsa
        const result = [...buttons];

        // Default vazgeç butonunu başa ekle
        if (editState.includeDefaultCancelButton) {
          result.unshift({
            label: "Vazgeç",
            variant: "secondary" as const,
            onClick: editState.onCancel || (() => {}),
          });
        }

        // Default kaydet butonunu sona ekle
        if (editState.includeDefaultSaveButton) {
          result.push({
            label: "Kaydet",
            variant: "primary" as const,
            onClick: editState.onSave || (() => {}),
            disabled: editState.hasChanges === false,
          });
        }

        return result;
      }
      return (
        editState.viewButtons || [
          {
            label: "Düzenle",
            variant: "secondary",
            onClick: editState.onEdit || (() => {}),
          },
        ]
      );
    })();

    return (
      <div className="flex items-center gap-3">
        {card?.headerRight}
        {currentButtons && currentButtons.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {currentButtons.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={btn.onClick}
                disabled={btn.disabled || btn.loading}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors min-w-[100px] ${
                  buttonStyles[btn.variant || "primary"]
                } flex items-center justify-center gap-2`}
              >
                {btn.loading && (
                  <span className="w-4 h-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
                )}
                {btn.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <main className={`flex-1 flex flex-col ${className ?? ""}`}>
      <CrudHeaders
        title={title}
        showBack={showBack}
        onBackClick={onBackClick}
        addButton={addButton}
        exportButton={exportButton}
        editButton={editButton}
      >
        {headerActions}
      </CrudHeaders>

      <div className="px-4 w-full overflow-x-auto mt-4">
        {renderActions()}
        {card ? (
          <div
            className={`border border-gray-300 rounded-md bg-white min-h-[300px] ${
              card.className ?? ""
            }`}
          >
            <div
              className={`p-6 flex flex-col gap-4 ${
                card.bodyClassName ?? contentClassName ?? ""
              }`}
            >
              {(card.title || card.headerRight || editState) && (
                <div className="flex items-center gap-3">
                  {card.title ? (
                    <h2 className="text-lg font-semibold text-gray-900">
                      {card.title}
                    </h2>
                  ) : null}
                  <div className="ml-auto flex items-center">
                    {renderCardHeaderActions()}
                  </div>
                </div>
              )}
              {renderState()}
            </div>
          </div>
        ) : (
          <div className={contentClassName}>{renderState()}</div>
        )}
      </div>
    </main>
  );
};

export default CrudDetails;
