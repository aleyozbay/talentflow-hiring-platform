import { ApiError, AuthError, NetworkError, TimeoutError } from "../types/ApiErrors";

/**
 * Hata mesajlarını formatla ve kullanıcı dostu hale getir
 */
export function formatErrorMessage(
  error: unknown,
  fallbackMessage: string = "Bir hata oluştu. Lütfen tekrar deneyin.",
): string {
  // String error
  if (typeof error === "string") {
    return error;
  }

  // Typed Errors
  if (error instanceof NetworkError) {
    return "Sunucu ile bağlantı kurulamadı. İnternet bağlantısını kontrol edin.";
  }

  if (error instanceof TimeoutError) {
    return "İstek zaman aşımına uğradı. Lütfen daha sonra tekrar deneyin.";
  }

  if (error instanceof AuthError) {
    return "Oturum süreniz dolmuş olabilir. Lütfen giriş yapın.";
  }

  if (error instanceof ApiError) {
    // Backend'den gelen mesajı kullan
    if (error.data && typeof error.data === "object" && error.data.message) {
      return error.data.message;
    }
    return error.message || fallbackMessage;
  }

  // Generic Javascript Error object
  if (error instanceof Error) {
    // Network errors (legacy check)
    if (error.message.includes("fetch") || error.message.includes("network")) {
      return "Sunucu ile bağlantı kurulamadı. İnternet bağlantısını kontrol edin.";
    }

    // CORS errors
    if (error.message.includes("CORS")) {
      return "Erişim izni reddedildi. Sunucu ayarlarını kontrol edin.";
    }

    // Timeout (legacy check)
    if (error.message.includes("timeout")) {
      return "İstek zaman aşımına uğradı. Lütfen tekrar deneyin.";
    }

    // HTTP errors
    if (error.message.includes("HTTP Error")) {
      return error.message;
    }

    // API Error
    if (error.message.includes("API Error")) {
      return error.message;
    }

    return error.message || fallbackMessage;
  }

  // Object with message property
  if (typeof error === "object" && error !== null) {
    const err = error as Record<string, any>;
    if (err.message) {
      return formatErrorMessage(err.message, fallbackMessage);
    }
    if (err.error) {
      return formatErrorMessage(err.error, fallbackMessage);
    }
  }

  return fallbackMessage;
}

/**
 * Hata tipini belirle (network, data, auth, server)
 */
export function getErrorType(
  error: unknown,
): "network" | "data" | "auth" | "server" | "unknown" {
  if (error instanceof NetworkError || error instanceof TimeoutError) return "network";
  if (error instanceof AuthError) return "auth";
  if (error instanceof ApiError) {
    if (error.status === 404) return "data";
    if (error.status === 401 || error.status === 403) return "auth";
    if (error.status >= 500) return "server";
  }

  const message = formatErrorMessage(error, "").toLowerCase();

  if (
    message.includes("bağlantı") ||
    message.includes("network") ||
    message.includes("fetch") ||
    message.includes("timeout")
  ) {
    return "network";
  }

  if (
    message.includes("bulunamadı") ||
    message.includes("not found") ||
    message.includes("404")
  ) {
    return "data";
  }

  if (
    message.includes("yetki") ||
    message.includes("unauthorized") ||
    message.includes("401") ||
    message.includes("403")
  ) {
    return "auth";
  }

  if (
    message.includes("sunucu") ||
    message.includes("server") ||
    message.includes("500")
  ) {
    return "server";
  }

  return "unknown";
}

/**
 * API response'dan hata mesajı çıkar
 */
export function extractErrorMessage(response: any): string {
  if (typeof response === "string") {
    return response;
  }

  if (typeof response === "object" && response !== null) {
    // Çeşitli API error format'larını destekle
    const candidates = [
      response.message,
      response.error,
      response.errorMessage,
      response.detail,
      response.msg,
    ];

    for (const msg of candidates) {
      if (typeof msg === "string" && msg.length > 0) {
        return msg;
      }
    }
  }

  return "Bilinmeyen hata";
}

/**
 * Safe API call wrapper - error handling ile
 */
export async function safeApiCall<T>(
  apiPromise: Promise<T>,
  fallbackError: string = "Bir hata oluştu",
): Promise<{ success: true; data: T } | { success: false; error: string }> {
  try {
    const data = await apiPromise;
    return { success: true, data };
  } catch (error) {
    const errorMessage = formatErrorMessage(error, fallbackError);
    console.error("API Error:", error);
    return { success: false, error: errorMessage };
  }
}
