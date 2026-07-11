import BaseApiService from "./BaseApiService";
import type {
  ApiResponse,
  PaginationParams,
  FilterParams,
} from "./BaseApiService";

export interface ApplicationType {
  id: number;
  typeName: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Application {
  id: number;
  candidates?: string[];
  applicationType: string;
  typeId?: number;
  applicationStatus: string;
  applicationDate: string;
  applicationDetails?: string;
  createdAt?: string;
  updatedAt?: string;
  applicationTitle?: string; // yeni alan
}

// Standalone delete control function - ExamService'teki gibi
export const checkApplicationDeleteControl = async (
  applicationId: string | number,
): Promise<boolean> => {
  try {
    const api = new BaseApiService();
    const response = await api.get(
      `/application/deleteControl/${applicationId}`,
    );
    const controlResult = await response.json();
    return controlResult;
  } catch (error) {
    console.error("Başvuru silme kontrolü hatası:", error);
    return false;
  }
};

class ApplicationService extends BaseApiService {
  private base = "/application";
  private typeBase = "/application-type";

  constructor() {
    super();
  }

  // Application CRUD operations
  getAllApplications(
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<Application[]>> {
    return this.getAll<Application>(
      `${this.base}/readAll`,
      pagination,
      filters,
    );
  }

  getApplicationsWithPagination(
    pagination: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<any>> {
    return this.getAll<Application>(
      `${this.base}/readAllWithPaginations`,
      pagination,
      filters,
    );
  }

  getApplicationById(id: string | number): Promise<ApiResponse<Application>> {
    return this.getById<Application>(`${this.base}/readWithCandidates`, id);
  }

  createApplication(
    data: Partial<Application>,
  ): Promise<ApiResponse<Application>> {
    return this.create<Application>(`${this.base}/create`, data);
  }

  updateApplication(
    id: string | number,
    data: Partial<Application>,
  ): Promise<ApiResponse<Application>> {
    return this.update<Application>(`${this.base}/update`, id, data);
  }

  // ID gerektirmeyen update fonksiyonu - data içinde ID olmalı
  updateApplicationWithoutId(
    data: Partial<Application> & { id: number },
  ): Promise<ApiResponse<Application>> {
    return this.put<Application>(`${this.base}/update`, data);
  }

  deleteApplication(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.base}/delete`, id);
  }

  // Application types operations
  getAllApplicationTypes(
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<ApplicationType[]>> {
    return this.getAll<ApplicationType>(
      `${this.typeBase}/readAll`,
      pagination,
      filters,
    );
  }

  getApplicationTypeById(
    id: string | number,
  ): Promise<ApiResponse<ApplicationType>> {
    return this.getById<ApplicationType>(`${this.typeBase}/read`, id);
  }

  createApplicationType(
    data: Partial<ApplicationType>,
  ): Promise<ApiResponse<ApplicationType>> {
    return this.create<ApplicationType>(`${this.typeBase}/create`, data);
  }

  // ApplicationType update fonksiyonu - POST isteği ile
  updateApplicationType(
    data: Partial<ApplicationType> & { id: number },
  ): Promise<ApiResponse<ApplicationType>> {
    return this.post<ApplicationType>(`${this.typeBase}/update`, data);
  }

  // Delete control - başvuru silinebilir mi kontrolü
  checkDeletePermission(
    applicationId: string | number,
  ): Promise<ApiResponse<boolean>> {
    return this.getById<boolean>(`${this.base}/deleteControl`, applicationId);
  }

  deleteApplicationType(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.typeBase}/delete`, id);
  }

  // Application titles operations (uses dedicated backend endpoint)
  async getAllApplicationTitles(): Promise<
    ApiResponse<{ id: number; title: string }[]>
  > {
    const res = await this.getAll<any>(`${this.base}/readAllTitleAndId`);
    if (res.success && Array.isArray(res.data)) {
      const titles = res.data.map((a: any) => ({
        id: Number(a.applicationId),
        title: String(a.applicationTitle),
      }));

      return {
        ...res,
        data: titles,
      };
    }
    return res as any;
  }
}

export const applicationService = new ApplicationService();
export default applicationService;
