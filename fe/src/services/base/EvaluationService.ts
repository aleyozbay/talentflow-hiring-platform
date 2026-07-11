import { group } from "console";
import BaseApiService from "./BaseApiService";
import type {
  ApiResponse,
  PaginationParams,
  FilterParams,
} from "./BaseApiService";

export interface Evaluation {
  id: number;
  title: string;
  description?: string;
  evaluatorId: number;
  evaluatedId: number;
  evaluationType: string; // 'candidate' | 'personnel' | 'meeting' | 'exam'
  criteria?: EvaluationCriteria[];
  overallScore?: number;
  comments?: string;
  status: string;
  createdDate?: string;
  completedDate?: string;
}

export interface EvaluationCriteria {
  id: number;
  name: string;
  description?: string;
  score: number;
  maxScore: number;
  weight?: number;
  comments?: string;
}

export const checkDeleteControl = async (
  itemId: string | number,
): Promise<boolean> => {
  try {
    const api = new BaseApiService();
    const response = await api.get(`/evaluation-item/deleteControl/${itemId}`);

    if (response && typeof response === "object") {
      const typedResponse = response as any;
      return typedResponse.success === true && typedResponse.data === true;
    }
    return false;
  } catch (error) {
    console.error("Silme kontrolü hatası:", error);
    return false;
  }
};

export const checkDeleteControlForGroup = async (
  groupId: string | number,
): Promise<boolean> => {
  try {
    const api = new BaseApiService();
    const response = await api.get(
      `/evaluation-group/deleteControl/${groupId}`,
    );

    if (response && typeof response === "object") {
      const typedResponse = response as any;
      return typedResponse.success === true && typedResponse.data === true;
    }
    return false;
  } catch (error) {
    console.error("Grup silme kontrolü hatası:", error);
    return false;
  }
};

export const deleteEvaluationGroup = async (
  id: string | number,
): Promise<ApiResponse<boolean>> => {
  try {
    const api = new BaseApiService();
    const response = await api.delete(`/evaluation-group/delete`, id);
    return response;
  } catch (error: any) {
    console.error("Değerlendirme grubu silme hatası:", error);
    return {
      success: false,
      data: false,
      message: error.message || "Silme sırasında hata oluştu.",
    };
  }
};

export const deleteEvaluationItem = async (id: string | number) => {
  try {
    const api = new BaseApiService();
    const response = await api.delete(`/evaluation-item/delete`, id);
    return response;
  } catch (error) {
    console.error("Değerlendirme silme hatası:", error);
    throw error;
  }
};

// Değerlendirme grubunun silinebilir olup olmadığını kontrol et
export const checkGroupDeleteControl = async (
  id: number,
): Promise<ApiResponse<boolean>> => {
  const api = new BaseApiService();
  return api.getAll<boolean>(`/evaluation-group/deleteControl/${id}`) as any;
};

export interface EvaluationTemplate {
  id: number;
  name: string;
  description?: string;
  criteria: Partial<EvaluationCriteria>[];
  evaluationType: string;
  isActive: boolean;
}

class EvaluationService extends BaseApiService {
  private evaluationEndpoint = "/evaluation";
  private evaluationGroupEndpoint = "/evaluation-group";
  private evaluationItemEndpoint = "/evaluation-item";

  constructor() {
    super();
  }

  getAllEvaluations(
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<Evaluation[]>> {
    return this.getAll<Evaluation>(
      `${this.evaluationEndpoint}/readAllItems`,
      pagination,
      filters,
    );
  }

  getEvaluationById(id: string | number): Promise<ApiResponse<Evaluation>> {
    return this.getById<Evaluation>(`${this.evaluationEndpoint}/read`, id);
  }

  createEvaluation(
    data: Partial<Evaluation>,
  ): Promise<ApiResponse<Evaluation>> {
    return this.create<Evaluation>(`${this.evaluationEndpoint}/create`, data);
  }

  updateEvaluation(
    id: string | number,
    data: Partial<Evaluation>,
  ): Promise<ApiResponse<Evaluation>> {
    return this.update<Evaluation>(
      `${this.evaluationEndpoint}/update`,
      id,
      data,
    );
  }

  deleteEvaluation(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.evaluationEndpoint}/delete`, id);
  }

  completeEvaluation(
    id: string | number,
    data: { criteria: EvaluationCriteria[]; comments?: string },
  ): Promise<ApiResponse<Evaluation>> {
    return this.post<Evaluation>(`${this.evaluationEndpoint}/complete`, {
      id,
      ...data,
    });
  }

  getEvaluationsByUser(
    userId: string | number,
  ): Promise<ApiResponse<Evaluation[]>> {
    // Backend'de personnel için hazır endpoint var: /evaluation-item-result/personnel/{personnelId}
    return this.getAll<Evaluation>(
      `/evaluation-item-result/personnel/${userId}`,
    );
  }

  getEvaluationsByEvaluator(
    evaluatorId: string | number,
  ): Promise<ApiResponse<Evaluation[]>> {
    return this.getAll<Evaluation>(
      `${this.evaluationEndpoint}/byEvaluator`,
      undefined,
      { evaluatorId },
    );
  }

  getTemplates(type?: string): Promise<ApiResponse<EvaluationTemplate[]>> {
    const filters = type ? { evaluationType: type } : undefined;
    return this.getAll<EvaluationTemplate>(
      `${this.evaluationEndpoint}/templates`,
      undefined,
      filters,
    );
  }

  createTemplate(
    data: Partial<EvaluationTemplate>,
  ): Promise<ApiResponse<EvaluationTemplate>> {
    return this.create<EvaluationTemplate>(
      `${this.evaluationItemEndpoint}/create`,
      data,
    );
  }

  updateTemplate(
    id: string | number,
    data: Partial<EvaluationTemplate>,
  ): Promise<ApiResponse<EvaluationTemplate>> {
    return this.update<EvaluationTemplate>(
      `${this.evaluationItemEndpoint}/update`,
      id,
      data,
    );
  }

  deleteTemplate(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.evaluationItemEndpoint}/delete`, id);
  }

  createFromTemplate(
    templateId: string | number,
    data: { evaluatedId: number; evaluatorId: number },
  ): Promise<ApiResponse<Evaluation>> {
    return this.post<Evaluation>(
      `${this.evaluationEndpoint}/createFromTemplate`,
      { templateId, ...data },
    );
  }

  getStats(filters?: FilterParams): Promise<ApiResponse<any>> {
    return this.getAll<any>(
      `${this.evaluationEndpoint}/stats`,
      undefined,
      filters,
    );
  }

  getReport(id: string | number): Promise<ApiResponse<any>> {
    return this.getById<any>(`${this.evaluationEndpoint}/report`, id);
  }

  // Değerlendirme gruplarını getir
  getAllEvaluationGroups(): Promise<ApiResponse<any[]>> {
    return this.getAll<any[]>(`${this.evaluationGroupEndpoint}/readAll`);
  }

  // Değerlendirme itemlerini getir
  getAllEvaluationItems(): Promise<ApiResponse<any[]>> {
    return this.getAll<any[]>(`${this.evaluationItemEndpoint}/readAll`);
  }

  // Gruba göre soruları getir - YENİ FONKSİYON
  getQuestionsByGroupId(groupId: number): Promise<ApiResponse<any[]>> {
    return this.getAll<any[]>(
      `${this.evaluationGroupEndpoint}/readItemsById/${groupId}`,
    );
  }
  getQuestionsByGroupIdForCandidate(
    groupId: number,
    candidateId: number,
  ): Promise<ApiResponse<any[]>> {
    const personnelId = localStorage.getItem("userId");
    if (!personnelId) throw new Error("Personnel ID bulunamadı.");
    return this.getAll<any[]>(
      `${this.evaluationGroupEndpoint}/readItemsById/${groupId}/candidate/${candidateId}/personnel/${personnelId}`,
    );
  }
  // Belirli bir meeting'e ait kaydedilmiş değerlendirmeleri getir
  getEvaluationsByMeetingId(
    meetingId: string | number,
  ): Promise<ApiResponse<any[]>> {
    return this.getAll<any[]>(
      `${this.evaluationEndpoint}/meeting/${meetingId}`,
    );
  }

  // Değerlendirme sonucunu kaydet - DÜZELTİLDİ
  saveEvaluation(evaluationData: any): Promise<ApiResponse<any>> {
    return this.create<any>(`/evaluation-item-result/create`, evaluationData);
  }
  getCandidateResults(
    candidateId: string | number,
    meetingId: string | number,
  ): Promise<ApiResponse<any[]>> {
    const userId = localStorage.getItem("userId");
    if (!userId) throw new Error("Kullanıcı ID bulunamadı.");
    return this.getAll<any[]>(
      `/evaluation-item-result/candidateResults/${candidateId}/${meetingId}/${userId}`,
    );
  }

  updateEvaluationItem(data: any): Promise<ApiResponse<any>> {
    return this.put<any>("/evaluation-item-result/updateResult", data);
  }

  getEvaluationItemById(itemId: number): Promise<ApiResponse<any>> {
    return this.getById<any>(`/evaluation-item/read`, itemId);
  }
  updateEvaluationWithoutId(
    data: Partial<Evaluation>,
  ): Promise<ApiResponse<Evaluation>> {
    // id parametresi olmadan update metodunu çağırıyoruz
    return this.updateMeet<Evaluation>(`/evaluation-item/updateItem`, data);
  }
  getEvaluationsWithPagination(
    p0: string,
    paginationParams: {
      page: number;
      size: number;
      sortBy?: string;
      sortDirection?: "asc" | "desc";
    },
    filters?: Record<string, string>,
  ): Promise<ApiResponse<Evaluation[]>> {
    const { page = 0, size = 10, sortBy, sortDirection } = paginationParams;
    return this.getAll<Evaluation>(
      `/evaluation-item/readAllWithPaginations`,
      { page, size, sortBy, sortDirection },
      filters,
    );
  }

  getEvaluationItemResultsWithPagination(
    userId: string | number,
    paginationParams: {
      page: number;
      size: number;
      sortBy?: string;
      sortDirection?: "asc" | "desc";
    },
    filters?: Record<string, string | number>,
  ): Promise<ApiResponse<any[]>> {
    const { page = 0, size = 10, sortBy, sortDirection } = paginationParams;
    return this.getAll<any>(
      `/evaluation-item-result/readAllWithPaginations/${userId}`,
      { page, size, sortBy, sortDirection },
      filters,
    );
  }

  // Değerlendirme grubunu sil
  deleteEvaluationGroup(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.evaluationGroupEndpoint}/delete`, id);
  }

  // Çoklu değerlendirme gruplarını sil
  deleteEvaluationGroupsInBulk(
    groupIds: number[],
  ): Promise<ApiResponse<boolean>> {
    return this.deleteWithBody<boolean>(
      `${this.evaluationGroupEndpoint}/deleteAll`,
      groupIds,
    );
  }
}

export default new EvaluationService();
