"use client";
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/buttons/Button";
import { useClickAway } from "@/hooks/useClickAway";
import Modal from "@/components/modal/Modal";
import BaseApiService from "@/services/base/BaseApiService";
import { exportConfig } from "@/constants/TableConfig";

// Export fonksiyonu tipi
export type ButtonConfig = {
  show?: boolean;
  onClick?: (args?: any) => void;
  label?: string;
  typeKey?: string;
  exportConfigKey?: keyof typeof exportConfig;
  userId?: string; // Optional userId for export endpoints
};

export type FilterButtonConfig = {
  show?: boolean;
  onClick?: (filters?: Record<string, string>) => void;
  label?: string;
};

type CrudHeadersProps = {
  title?: string;
  addButton?: ButtonConfig;
  exportButton?: ButtonConfig;
  editButton?: ButtonConfig;
  filterButton?: FilterButtonConfig;
  showBack?: boolean;
  onBackClick?: () => void;
  children?: React.ReactNode;
  className?: string;
};

const CrudHeaders: React.FC<CrudHeadersProps> = ({
  title,
  addButton,
  exportButton,
  editButton,
  showBack = false,
  onBackClick,
  children,
  filterButton,
  className,
}) => {
  const router = useRouter();
  const handleBack = onBackClick || (() => router.back());

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null!);

  useClickAway(dropdownRef, () => setIsOpen(false));

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewFormat, setPreviewFormat] = useState<"pdf" | "excel" | null>(
    null,
  );

  async function handleExport(format: "pdf" | "excel") {
    const typeKey = exportButton?.typeKey;
    const configKey = exportButton?.exportConfigKey;

    if (!typeKey) {
      exportButton?.onClick?.(format);
      return;
    }

    const api = new BaseApiService();
    const userId = exportButton?.userId; // Get userId from exportButton props

    // Custom export logic
    if (configKey && exportConfig[configKey as keyof typeof exportConfig]) {
      const { fieldNames, headers } =
        exportConfig[configKey as keyof typeof exportConfig];

      // userId varsa endpoint'e ekle
      const endpoint = userId
        ? `/export/${format}/${typeKey}/custom/${userId}`
        : `/export/${format}/${typeKey}/custom`;

      console.log("Preview Custom Export - Endpoint:", endpoint);

      try {
        const url = await api.getFilePreviewUrlCustom(
          endpoint,
          fieldNames,
          headers,
        );
        setPreviewUrl(url);
        setPreviewFormat(format);
        setPreviewOpen(true);
      } catch (err) {
        console.error("Custom export preview error:", err);
      }
    } else {
      // Classic export logic
      const endpoint = userId
        ? `/export/${format}/${typeKey}/custom/${userId}`
        : `/export/${format}/${typeKey}`;

      try {
        const url = await api.getFilePreviewUrl(
          endpoint,
          { preview: true },
          "GET",
        );
        setPreviewUrl(url);
        setPreviewFormat(format);
        setPreviewOpen(true);
      } catch (err) {
        console.error("Classic export preview error:", err);
      }
    }
  }

  return (
    <div
      className={`flex items-center justify-between px-6 py-3 ${
        className ?? ""
      }`}
    >
      <div className="flex items-center gap-2">
        {/* Geri tuşu ve title - sadece showBack true olduğunda tıklanabilir */}
        {showBack ? (
          <div
            className="flex items-center gap-2 cursor-pointer group"
            onClick={handleBack}
            role="button"
            aria-label="Geri dön"
          >
            <img
              src="/icons/icon-arrow-left.png"
              alt="Geri"
              className="w-5 h-5 group-hover:opacity-80 transition-all duration-200"
            />
            {title && (
              <h2 className="text-2xl font-bold text-gray-900 group-hover:opacity-80 transition-all duration-200">
                {title}
              </h2>
            )}
          </div>
        ) : (
          // showBack false olduğunda sadece title, tıklanamaz
          title && <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        )}
      </div>

      <div className="flex items-center gap-3">
        {children}
        {/* Edit Button */}
        {editButton?.show && (
          <button
            onClick={() => editButton.onClick?.()}
            className="flex items-center justify-center px-4 py-2 min-w-[120px] h-[36px] text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 hover:shadow-lg rounded-md transition-all duration-200 shadow-sm"
          >
            {editButton.label ?? "Düzenle"}
          </button>
        )}

        {/* Filter Button - Artık CrudList'te gösteriliyor, burada gizliyoruz */}

        {/* Export Dropdown - İkon versiyonu */}
        {exportButton?.show && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center justify-center gap-0.5 px-2 h-9 border border-blue-800 text-blue-800 hover:bg-blue-800 hover:text-white rounded-md transition-all duration-200 shadow-sm"
              title={exportButton.label ?? "Dışa Aktar"}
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
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <svg
                className={`w-3 h-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Dropdown Menü */}
            {isOpen && (
              <div className="absolute right-0 mt-2 min-w-max bg-white border border-gray-200 rounded-md shadow-lg z-50">
                <div className="py-1">
                  <button
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                    onClick={() => {
                      handleExport("pdf");
                      setIsOpen(false);
                    }}
                  >
                    PDF'e Çıkar
                  </button>
                  <button
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                    onClick={() => {
                      handleExport("excel");
                      setIsOpen(false);
                    }}
                  >
                    Excel'e Çıkar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add Button - İkon versiyonu */}
        {addButton?.show && (
          <button
            onClick={() => addButton.onClick?.()}
            className="w-9 h-9 flex items-center justify-center text-white bg-blue-800 hover:bg-blue-900 hover:shadow-lg rounded-md transition-all duration-200 shadow-sm"
            title={addButton.label ?? "Ekle"}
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
                d="M12 4v16m8-8H4"
              />
            </svg>
          </button>
        )}
      </div>
      <Modal
        open={previewOpen}
        onClose={() => {
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setPreviewUrl("");
          setPreviewOpen(false);
          setPreviewFormat(null);
        }}
        title={previewFormat === "excel" ? "Excel Önizleme" : "PDF Önizleme"}
        className="max-w-5xl w-full"
      >
        <div className="flex flex-col gap-4">
          {previewFormat === "pdf" ? (
            <div className="h-[70vh]">
              {previewUrl ? (
                <iframe
                  src={previewUrl}
                  className="w-full h-full border rounded"
                  title="PDF Preview"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">
                  Önizleme yükleniyor...
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 text-gray-700">
              Excel dosyaları tarayıcıda önizlenemeyebilir. İndirmek için
              "İndir" butonunu kullanın.
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              className="px-4 py-2 bg-gray-200 rounded"
              onClick={() => {
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setPreviewUrl("");
                setPreviewOpen(false);
                setPreviewFormat(null);
              }}
              type="button"
            >
              Kapat
            </button>
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded"
              onClick={async () => {
                const typeKey = exportButton?.typeKey;
                const configKey = exportButton?.exportConfigKey;
                const userId = exportButton?.userId;
                if (!typeKey || !previewFormat) return;

                const api = new BaseApiService();

                // Custom export logic
                if (
                  configKey &&
                  exportConfig[configKey as keyof typeof exportConfig]
                ) {
                  const { fieldNames, headers } =
                    exportConfig[configKey as keyof typeof exportConfig];

                  console.log(
                    "Download Custom Export - typeKey:",
                    typeKey,
                    "userId:",
                    userId,
                  );

                  if (previewFormat === "pdf") {
                    await api.exportPdfByTypeCustom(
                      typeKey,
                      fieldNames,
                      headers,
                      undefined,
                      userId,
                    );
                  } else {
                    await api.exportExcelByTypeCustom(
                      typeKey,
                      fieldNames,
                      headers,
                      undefined,
                      userId,
                    );
                  }
                } else {
                  // Classic export logic
                  console.log(
                    "Download Classic Export - typeKey:",
                    typeKey,
                    "userId:",
                    userId,
                  );

                  if (previewFormat === "pdf") {
                    await api.exportPdfByType(typeKey, undefined, userId);
                  } else {
                    await api.exportExcelByType(typeKey, undefined, userId);
                  }
                }
              }}
              type="button"
            >
              İndir
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CrudHeaders;
