import {
  USE_DUMMY_LOGIN,
  USE_MOCK_USERS,
  USE_MOCK_KVKK,
  USE_MOCK_EXAMS,
  USE_MOCK_MEETINGS,
  USE_MOCK_EVALUATIONS,
  API_BASE_URL,
} from "@/constants/ApiFields";
import { logout } from "@/services/Auth";
import { ApiError, NetworkError, AuthError, TimeoutError } from "@/types/ApiErrors";

export interface ApiResponse<T> {
  [x: string]: any;
  data: T;
  success: boolean;
  message?: string;
  totalCount?: number;
  totalPages?: number;
  currentPage?: number;
}
export interface ApiResponseMeetings<T> {
  data: T | undefined;
  success: boolean;
  message?: string;
  totalCount?: number;
  totalPages?: number;
  currentPage?: number;
}
export interface PaginationParams {
  page: number;
  size: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
}
export interface FilterParams {
  [key: string]: string | number | boolean;
}

class BaseApiService {
  private baseURL: string;

  constructor(baseURL?: string) {
    this.baseURL = baseURL || API_BASE_URL || "";
  }

  protected getBaseURL(): string {
    return this.baseURL;
  }

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken =
        typeof window !== "undefined"
          ? localStorage.getItem("refreshToken")
          : null;
      if (!refreshToken) return false;
      const resp = await fetch(`${this.baseURL}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!resp.ok) return false;
      const body = await resp.json();
      // Support backend returning either { accessToken: '...' } or { token: '...' }
      const newAccess = body && (body.accessToken || body.token || body.token);
      if (newAccess) {
        // Keep the app convention: store token under 'token'
        localStorage.setItem("token", newAccess);
        // if backend returned a new refresh token, update it as well
        if (body.refreshToken) {
          localStorage.setItem("refreshToken", body.refreshToken);
        }
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  }

  private async fetchWithRefresh(
    url: string,
    options: RequestInit,
    retry = true,
  ): Promise<Response> {
    // attach auth header if token present
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers: HeadersInit = {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const opts: RequestInit = { ...options, headers };

    let response: Response;
    try {
      // Add timeout support using AbortController
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      console.log(`Fetching: ${url}`);
      try {
        response = await fetch(url, { ...opts, signal: controller.signal });
      } finally {
        clearTimeout(timeout);
      }
    } catch (error: any) {
      console.error(`Network error while fetching ${url}:`, error);
      console.error(`Base URL: ${this.baseURL}, API_BASE_URL: ${API_BASE_URL}`);

      if (error.name === "AbortError") {
        throw new TimeoutError("Request timeout - server not responding");
      } else if (
        error.message?.includes("Failed to fetch") ||
        error.name === "TypeError"
      ) {
        throw new NetworkError(
          "Network connection failed - check if backend server is running",
        );
      } else {
        throw new NetworkError(error?.message || "Unknown network error");
      }
    }

    if (response.status === 401) {
      const tokenExpired = response.headers.get("Token-Expired") === "true";
      const tokenRevoked = response.headers.get("Token-Revoked") === "true";

      if (tokenRevoked) {
        // force logout
        if (typeof window !== "undefined") {
          logout();
        }
        throw new AuthError("Token revoked");
      }

      if (tokenExpired && retry) {
        const ok = await this.refreshToken();
        if (ok) {
          // retry once with new token
          const newToken =
            typeof window !== "undefined"
              ? localStorage.getItem("token")
              : null;
          const newHeaders: HeadersInit = {
            ...(options.headers || {}),
            ...(newToken ? { Authorization: `Bearer ${newToken}` } : {}),
          };
          const newOpts: RequestInit = { ...options, headers: newHeaders };
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 30000);

            try {
              response = await fetch(url, {
                ...newOpts,
                signal: controller.signal,
              });
            } finally {
              clearTimeout(timeout);
            }
          } catch (error: any) {
            console.error(
              `Network error on retry while fetching ${url}:`,
              error,
            );
            throw new NetworkError(
              `Failed to fetch on retry from ${url}. Is backend server running?`,
            );
          }
          return response;
        } else {
          // refresh failed -> logout
          if (typeof window !== "undefined") {
            logout();
          }
          throw new AuthError("Refresh failed");
        }
      }

      // any other 401 -> logout
      if (response.status === 401) {
        if (typeof window !== "undefined") logout();
        throw new AuthError("Unauthorized");
      }
    }

    return response;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    let data: any;
    const contentType = response.headers.get("content-type");

    try {
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        data = await response.text();
      }
    } catch (e) {
      // If parsing fails for a non-ok response, use status text
      if (!response.ok) {
        throw new ApiError(
          `HTTP Error: ${response.status} - ${response.statusText}`,
          response.status,
        );
      }
    }

    if (!response.ok) {
      // Try to extract message from data if possible
      const message =
        (typeof data === "object" && data?.message) ||
        (typeof data === "string" ? data : undefined) ||
        `HTTP Error: ${response.status}`;

      if (response.status === 401)
        throw new AuthError(message || "Unauthorized");
      if (response.status === 403)
        throw new ApiError(message || "Forbidden", 403, data);
      if (response.status === 404)
        throw new ApiError(message || "Not Found", 404, data);

      throw new ApiError(message, response.status, data);
    }

    // Response format business logic check
    if (
      data &&
      typeof data === "object" &&
      "data" in data &&
      "success" in data
    ) {
      return data as ApiResponse<T>;
    }

    return {
      data: data as T,
      success: true,
      message: data?.message,
      totalCount: data?.totalCount,
      totalPages: data?.totalPages,
      currentPage: data?.currentPage,
    };
  }

  get(arg: string) {
    return this.fetchWithRefresh(`${this.baseURL}${arg}`, {
      method: "GET",
      headers: this.getAuthHeaders(),
    });
  }

  static exportExcelByType(arg0: string) {
    throw new Error("Method not implemented.");
  }
  static exportPdfByType(arg0: string) {
    throw new Error("Method not implemented.");
  }

  async exportPdfByType(
    type: string,
    fileName?: string,
    userId?: string,
  ): Promise<void> {
    const endpoint = userId
      ? `/export/pdf/${type}/custom/${userId}`
      : `/export/pdf/${type}`;
    const name =
      fileName || `${type.charAt(0).toUpperCase() + type.slice(1)}.pdf`;
    return this.downloadFile(endpoint, {}, name, "application/pdf", "GET");
  }

  async exportExcelByType(
    type: string,
    fileName?: string,
    userId?: string,
  ): Promise<void> {
    const endpoint = userId
      ? `/export/excel/${type}/custom/${userId}`
      : `/export/excel/${type}`;
    const name =
      fileName || `${type.charAt(0).toUpperCase() + type.slice(1)}.xlsx`;
    return this.downloadFile(
      endpoint,
      {},
      name,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "GET",
    );
  }

  async exportPdfByTypeCustom(
    type: string,
    fieldNames: string[],
    headers: string[],
    fileName?: string,
    userId?: string,
  ): Promise<void> {
    const endpoint = userId
      ? `/export/pdf/${type}/custom/${userId}`
      : `/export/pdf/${type}/custom`;
    const name =
      fileName || `${type.charAt(0).toUpperCase() + type.slice(1)}.pdf`;
    return this.downloadFile(
      endpoint,
      { fieldNames, headers },
      name,
      "application/pdf",
      "POST",
    );
  }

  async exportExcelByTypeCustom(
    type: string,
    fieldNames: string[],
    headers: string[],
    fileName?: string,
    userId?: string,
  ): Promise<void> {
    const endpoint = userId
      ? `/export/excel/${type}/custom/${userId}`
      : `/export/excel/${type}/custom`;
    const name =
      fileName || `${type.charAt(0).toUpperCase() + type.slice(1)}.xlsx`;
    return this.downloadFile(
      endpoint,
      { fieldNames, headers },
      name,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "POST",
    );
  }

  async downloadFile(
    endpoint: string,
    params: any = {},
    fileName: string,
    mimeType: string,
    method: "GET" | "POST" = "GET",
  ) {
    let url = `${this.baseURL}${endpoint}`;
    if (method === "GET" && params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, value.toString());
        }
      });
      url += `?${searchParams.toString()}`;
    }
    const response = await this.fetchWithRefresh(url, {
      method,
      headers: this.getAuthHeaders(),
      body: method === "POST" ? JSON.stringify(params) : undefined,
    });
    if (!response.ok) {
      throw new Error(`Dosya oluşturulamadı: ${response.statusText}`);
    }
    const blob = await response.blob();
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async getFilePreviewUrl(
    endpoint: string,
    params: any = {},
    method: "GET" | "POST" = "GET",
  ): Promise<string> {
    let url = `${this.baseURL}${endpoint}`;
    if (method === "GET" && params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, value.toString());
        }
      });
      url += `?${searchParams.toString()}`;
    }

    const response = await this.fetchWithRefresh(url, {
      method,
      headers: this.getAuthHeaders(),
      body: method === "POST" ? JSON.stringify(params) : undefined,
    });
    if (!response.ok) {
      throw new Error(`Dosya getirilemedi: ${response.statusText}`);
    }
    const blob = await response.blob();
    return window.URL.createObjectURL(blob);
  }

  async getFilePreviewUrlCustom(
    endpoint: string,
    fieldNames: string[],
    headers: string[],
  ): Promise<string> {
    const url = `${this.baseURL}${endpoint}?preview=true`;
    const response = await this.fetchWithRefresh(url, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ fieldNames, headers }),
    });
    if (!response.ok) {
      throw new Error(`Dosya getirilemedi: ${response.statusText}`);
    }
    const blob = await response.blob();
    return window.URL.createObjectURL(blob);
  }

  async exportPdf(
    endpoint: string,
    params?: any,
    fileName: string = "dosya.pdf",
  ): Promise<void> {
    return this.downloadFile(
      endpoint,
      params,
      fileName,
      "application/pdf",
      "POST",
    );
  }

  async exportExcel(
    endpoint: string,
    params?: any,
    fileName: string = "dosya.xlsx",
  ): Promise<void> {
    return this.downloadFile(
      endpoint,
      params,
      fileName,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "POST",
    );
  }

  // GET - Tüm kayıtları getir (pagination destekli)
  async getAll<T>(
    endpoint: string,
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<T[]>> {
    let url = `${this.baseURL}${endpoint}`;
    const params = new URLSearchParams();
    if (pagination) {
      params.append("page", pagination.page.toString());
      params.append("size", pagination.size.toString());
      if (pagination.sortBy) {
        params.append("sortBy", pagination.sortBy);
      }
      if (pagination.sortDirection) {
        params.append("sortDirection", pagination.sortDirection);
      }
    }
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value.toString());
        }
      });
    }
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    const response = await this.fetchWithRefresh(url, {
      method: "GET",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<T[]>(response);
  }

  // GET - Pagination ile veri getir (Spring Page formatı)
  async getAllWithPagination<T>(
    endpoint: string,
    pagination: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<any>> {
    let url = `${this.baseURL}${endpoint}/readAllWithPagination`;
    const params = new URLSearchParams();

    params.append("page", pagination.page.toString());
    params.append("size", pagination.size.toString());
    if (pagination.sortBy) {
      params.append("sortBy", pagination.sortBy);
    }
    if (pagination.sortDirection) {
      params.append("sortDirection", pagination.sortDirection);
    }

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value.toString());
        }
      });
    }

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await this.fetchWithRefresh(url, {
      method: "GET",
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse<any>(response);
  }

  // GET - ID ile tek kayıt getir
  async getById<T>(
    endpoint: string,
    id: string | number,
  ): Promise<ApiResponse<T>> {
    const response = await this.fetchWithRefresh(
      `${this.baseURL}${endpoint}/${id}`,
      {
        method: "GET",
        headers: this.getAuthHeaders(),
      },
    );
    return this.handleResponse<T>(response);
  }

  // POST - Yeni kayıt oluştur
  async create<T>(endpoint: string, data: Partial<T>): Promise<ApiResponse<T>> {
    const response = await this.fetchWithRefresh(`${this.baseURL}${endpoint}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(response);
  }

  // PUT - Kayıt güncelle
  async update<T>(
    endpoint: string,
    id: string | number,
    data: Partial<T>,
  ): Promise<ApiResponse<T>> {
    let url = `${this.baseURL}${endpoint}`;
    if (id !== undefined && id !== null && id !== "") {
      url += `/${id}`;
    }
    const response = await this.fetchWithRefresh(url, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(response);
  }

  async updateMeet<T>(
    endpoint: string,
    data: Partial<T>,
    id?: string | number,
  ): Promise<ApiResponse<T>> {
    let url = `${this.baseURL}${endpoint}`;

    // Eğer id tanımlıysa URL’ye ekle
    if (id !== undefined && id !== null && id !== "") {
      url += `/${id}`;
    }

    const response = await this.fetchWithRefresh(url, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return this.handleResponse<T>(response);
  }

  // DELETE - Kayıt sil
  async delete(
    endpoint: string,
    id: string | number,
  ): Promise<ApiResponse<boolean>> {
    const response = await this.fetchWithRefresh(
      `${this.baseURL}${endpoint}/${id}`,
      {
        method: "DELETE",
        headers: this.getAuthHeaders(),
      },
    );
    return this.handleResponse<boolean>(response);
  }

  // DELETE with body - Request body ile silme işlemi
  async deleteWithBody<T>(
    endpoint: string,
    data: any,
  ): Promise<ApiResponse<T>> {
    const response = await this.fetchWithRefresh(`${this.baseURL}${endpoint}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(response);
  }

  // Custom POST endpoint'ler için
  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.fetchWithRefresh(`${this.baseURL}${endpoint}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });
    return this.handleResponse<T>(response);
  }

  // POST - FormData (dosya yükleme için)
  async postForm<T>(
    endpoint: string,
    formData: FormData,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.fetchWithRefresh(
        `${this.baseURL}${endpoint}`,
        {
          method: "POST",
          headers: {
            ...(this.getAuthHeaders().Authorization
              ? { Authorization: this.getAuthHeaders().Authorization }
              : {}),
          },
          body: formData,
        },
      );

      return this.handleResponse<T>(response);
    } catch (err) {
      console.error("Fetch form error:", err);
      throw err;
    }
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.fetchWithRefresh(
        `${this.baseURL}${endpoint}`,
        {
          method: "PUT",
          headers: this.getAuthHeaders(),
          body: data ? JSON.stringify(data) : undefined,
        },
      );
      return this.handleResponse<T>(response);
    } catch (error: any) {
      if (
        error instanceof ApiError ||
        error instanceof NetworkError ||
        error instanceof AuthError ||
        error instanceof TimeoutError
      ) {
        throw error;
      }
      throw new ApiError(`API Error: ${error.message}`, 500);
    }
  }
}
export default BaseApiService;
