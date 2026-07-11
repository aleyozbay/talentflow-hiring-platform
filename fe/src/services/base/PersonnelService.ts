// services/PersonnelService.ts
import BaseApiService from "./BaseApiService";
import type {
  ApiResponse,
  PaginationParams,
  FilterParams,
} from "./BaseApiService";

export interface Personnel {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  department?: string;
  position?: string;
  status?: string;
  cvUrl?: string;
  note?: string;
  taskUrl?: string;
  userId?: number;
  kvkk?: boolean;
  result?: string;
}

class PersonnelService extends BaseApiService {
  private endpoint = "/personnel";

  constructor() {
    super();
  }
  getAllPersonnel(pagination?: PaginationParams, filters?: FilterParams) {
    return this.getAll<Personnel>(this.endpoint, pagination, filters);
  }

  acceptKvkk(id: string | number) {
    return this.post<boolean>(`${this.endpoint}/kvkk-accept`, { id });
  }

  addNote(id: string | number, note: string) {
    return this.post<boolean>(`${this.endpoint}/note`, { id, note });
  }

  getExams(
    id?: string | number,
    pagination?: PaginationParams,
    filters?: FilterParams,
  ) {
    if (id) {
      return this.getAll<any>(
        `${this.endpoint}/exams/${id}`,
        pagination,
        filters,
      );
    }
    return this.getAll<any>(`${this.endpoint}/exams`, pagination, filters);
  }

  getMeetings(
    id?: string | number,
    pagination?: PaginationParams,
    filters?: FilterParams,
  ) {
    if (id) {
      return this.getAll<any>(
        `/meetingUsers/getMeetingById/${id}`,
        pagination,
        filters,
      );
    }
    return this.getAll<any>(`${this.endpoint}/meetings`, pagination, filters);
  }

  getForms(id?: string | number) {
    if (id) {
      return this.getById<any[]>(`${this.endpoint}/forms`, id);
    }
    return this.getAll<any>(`${this.endpoint}/forms`);
  }

  // Personelin değerlendirmeleri
  async getEvaluations(id: string | number): Promise<ApiResponse<any[]>> {
    return this.getAll<any>(`/evaluation-item-result/personnel/${id}`);
  }

  // Değerlendirme sonuç detayı
  async getEvaluationResultDetail(
    itemId: string | number,
  ): Promise<ApiResponse<any>> {
    return this.getById<any>(`/evaluation-item-result/read`, itemId);
  }

  // Personel profil güncelleme
  async updateProfile(
    id: string | number,
    data: Partial<Personnel>,
  ): Promise<ApiResponse<Personnel>> {
    return this.update<Personnel>(
      `${this.endpoint}/personnelUpdateProfile`,
      id,
      data,
    );
  }

  // Yeni personel oluştur
  async createPersonnel(personnel: any): Promise<any | null> {
    const response = await this.post<any>(
      `${this.endpoint}/createPersonnel`,
      personnel,
    );

    if (response.success) {
      return response.data;
    } else {
      // Backend'den gelen hata mesajını fırlat
      throw new Error(response.message || "Personel oluşturulamadı");
    }
  }

  // Pagination ile personel getir
  async getPersonnelWithPagination(
    pagination: {
      page: number;
      size: number;
      sortBy?: string;
      sortDirection?: "asc" | "desc";
    },
    filters?: Record<string, any>,
  ): Promise<ApiResponse<any>> {
    return this.getAllWithPagination<Personnel>(
      this.endpoint,
      pagination,
      filters,
    );
  }

  // Şifre sıfırlama endpoint'ini döndür
  getResetPasswordEndpoint(
    userType: "candidate" | "personnel" | "admin",
    userId: string | number,
  ): string {
    if (!userId) {
      throw new Error("Kullanıcı ID gereklidir");
    }
    if (userType === "personnel") {
      return `/personnel/reset-password/${userId}`;
    }
    if (userType === "admin") {
      return `/personnel/reset-password/${userId}`;
    }
    return `/candidate/reset-password/${userId}`;
  }

  getMenuItemCounts(userId: string | number): Promise<ApiResponse<any>> {
    return this.getAll<any>(`${this.endpoint}/getMenuItemCounts/${userId}`);
  }

  // Admin yetkisi ver
  async setRole(personnelId: string | number): Promise<ApiResponse<any>> {
    return this.put<any>(`${this.endpoint}/setRole/${personnelId}`, {});
  }

  // Admin yetkisini geri al
  async removeAdminRole(
    personnelId: string | number,
  ): Promise<ApiResponse<any>> {
    return this.put<any>(`${this.endpoint}/removeAdminRole/${personnelId}`, {});
  }
}

export default new PersonnelService();
