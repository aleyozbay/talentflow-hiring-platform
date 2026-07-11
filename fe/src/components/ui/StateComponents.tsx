"use client";

import React from "react";

interface ErrorStateProps {
  error: string;
  onRetry?: () => void;
  className?: string;
  icon?: "network" | "data" | "generic";
}

export function ErrorState({
  error,
  onRetry,
  className = "",
  icon = "generic",
}: ErrorStateProps) {
  const getTitle = () => {
    if (error.toLowerCase().includes("network") || error.includes("fetch")) {
      return "Bağlantı Hatası";
    }
    if (
      error.toLowerCase().includes("not found") ||
      error.toLowerCase().includes("bulunamadı")
    ) {
      return "Veri Bulunamadı";
    }
    return "Bir Hata Oluştu";
  };

  return (
    <div className={`flex items-center justify-center p-8 ${className}`}>
      <div className="text-center max-w-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-2">{getTitle()}</h3>
        <p className="text-sm text-gray-700 mb-6">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-6 py-2 bg-blue-600 text-white text-sm font-semibold rounded border border-blue-700 hover:bg-blue-700 active:bg-blue-800 transition-colors cursor-pointer"
          >
            Yeniden Dene
          </button>
        )}
      </div>
    </div>
  );
}

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({
  message = "Yükleniyor...",
  className = "",
}: LoadingStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 ${className}`}
    >
      <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-sm text-gray-700">{message}</p>
    </div>
  );
}

interface EmptyStateProps {
  message?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  message = "Veri bulunamadı",
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 ${className}`}
    >
      <h3 className="text-lg font-bold text-gray-800 mb-2">ℹ️ {message}</h3>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
