import BaseApiService from "./BaseApiService";
import type {
  ApiResponse,
  PaginationParams,
  FilterParams,
} from "./BaseApiService";
import { API_BASE_URL } from "../../constants/ApiFields";

export interface Candidate {
  userid: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  status?: string;
  cvUrl?: string;
  kvkk?: boolean;
  note?: string;
  taskUrl?: string;
  userId?: number;
  result?: string;
  applicationTitle?: string;
  applicationType?: string | number;
}

class CandidateService extends BaseApiService {
  private endpoint = "/candidate";
  private currentUserId?: string | null;

  constructor() {
    super();
    if (typeof window !== "undefined") {
      this.currentUserId = localStorage.getItem("userId");
    }
  }

  async acceptKvkk(id: string | number): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.endpoint}/kvkk-accept`, { id });
  }

  async addNote(
    id: string | number,
    note: string,
  ): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.endpoint}/note`, { id, note });
  }

  async acceptCandidate(candidateId: number): Promise<ApiResponse<any>> {
    try {
      const response = await this.get(
        `${this.endpoint}/acceptCandidate/${candidateId}`,
      );
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      return {
        success: true,
        data: data,
        message: "Success",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Aday kabul edilemedi",
        data: null,
      };
    }
  }

  async rejectCandidate(candidateId: number): Promise<ApiResponse<any>> {
    try {
      const response = await this.get(
        `${this.endpoint}/rejectCandidate/${candidateId}`,
      );
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      return {
        success: true,
        data: data,
        message: "Success",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Aday reddedilemedi",
        data: null,
      };
    }
  }

  // ID ile atanan sınavları getirir
  async getExams(
    id?: string | number,
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<any[]>> {
    if (id) {
      return this.getAll<any>(
        `/examAssignment/candidate/${id}`,
        pagination,
        filters,
      );
    }
    return this.getAll<any>(`${this.endpoint}/exams`);
  }

  // ID ile toplantıları getirir
  async getMeetings(
    id?: string | number,
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<any[]>> {
    if (id) {
      return this.getAll<any>(
        `/meetingUsers/getMeetingById/${id}`,
        pagination,
        filters,
      );
    }
    return this.getAll<any>(`${this.endpoint}/meetings`);
  }

  async getForms(id?: string | number): Promise<ApiResponse<any[]>> {
    if (id) {
      return this.getById<any[]>(`${this.endpoint}/forms`, id);
    }
    return this.getAll<any>(`${this.endpoint}/forms`);
  }

  async getEvaluations(id: string | number): Promise<ApiResponse<any[]>> {
    return this.getById<any[]>(`/evaluation/getResultsByCandidateId`, id);
  }

  async assignExam(
    candidateId: string,
    examId: string,
  ): Promise<ApiResponse<any>> {
    try {
      return await this.post<any>("/examAssignment/create", {
        candidateId,
        examId,
      });
    } catch (error: any) {
      console.error("Sınav atama hatası:", error);
      return {
        success: false,
        message: error.message || "Sınav atanamadı",
        data: null,
      };
    }
  }

  async assignExamIfValid(
    candidateId: string,
    examId: string,
  ): Promise<ApiResponse<any>> {
    try {
      return await this.post<any>(`/examAssignment/assign/ifValid`, {
        candidateId: Number(candidateId),
        examId: Number(examId),
      });
    } catch (error: any) {
      console.error("Sınav atama hatası:", error);
      return {
        success: false,
        message: error.message || "Sınav atanamadı",
        data: null,
      };
    }
  }

  async getExamAnswers(
    examId: string,
    candidateId: string,
  ): Promise<ApiResponse<any>> {
    try {
      const response = await this.get(
        `/exam/readQueWithRealAndSelectedAnswers/${examId}/${candidateId}`,
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();

      return {
        success: true,
        data: data,
        message: "Success",
      };
    } catch (error) {
      console.error("Exam answers hatası:", error);
      return { success: false, message: "Exam answers alınamadı", data: null };
    }
  }
  async getExamScore(
    examId: string | number,
    candidateId: string | number,
  ): Promise<ApiResponse<any>> {
    try {
      const response = await this.get(
        `/exam/evaluate-candidate/${examId}/${candidateId}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();

      return {
        success: true,
        data: data,
        message: "Success",
      };
    } catch (error: any) {
      console.error("Sınav puanı alınamadı:", error);
      return {
        success: false,
        message: error.message || "Sınav puanı alınamadı",
        data: null,
      };
    }
  }

  async uploadCv(
    file: File,
    id: number,
  ): Promise<ApiResponse<{ fileName: string }>> {
    const formData = new FormData();
    formData.append("file", file);

    return this.postForm<{ fileName: string }>(
      `/uploadFile/upload/${id}`,
      formData,
    );
  }

  // CandidateService.ts dosyasında, class içine ekle:
  async updateProfile(
    id: number,
    data: Partial<Candidate>,
  ): Promise<ApiResponse<Candidate>> {
    return this.update<Candidate>(`/candidate/updateProfile`, id, data);
  }

  async viewCv(userId: string | number): Promise<ApiResponse<{ url: string }>> {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const response = await fetch(
        `${API_BASE_URL}/uploadFile/view/${userId}`,
        {
          method: "GET",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        },
      );

      if (!response.ok) {
        throw new Error(
          `HTTP Error: ${response.status} - ${response.statusText}`,
        );
      }

      if (response.status === 204) {
        return {
          success: false,
          data: { url: "" },
          message: "Adaya ait CV bulunamadı",
        };
      }

      // İçerik tipini kontrol et
      const contentType = response.headers.get("content-type") || "";

      if (contentType.includes("application/json")) {
        const data = await response.json();

        // Backend'ten { url: "...cv link..." } formatında döndüğünü varsayıyoruz
        if (data && data.url) {
          return {
            success: true,
            data: { url: data.url },
            message: "CV bulundu",
          };
        } else {
          return {
            success: false,
            data: { url: "" },
            message: "CV bulunamadı",
          };
        }
      } else if (
        contentType.includes("application/pdf") ||
        contentType.includes("application/octet-stream") ||
        contentType.includes("text/plain") ||
        contentType.includes("application/msword") ||
        contentType.includes(
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ) ||
        contentType.includes("image/")
      ) {
        // Dosya direkt dönüyorsa blob olarak al
        const blob = await response.blob();
        if (blob.size === 0) {
          return {
            success: false,
            data: { url: "" },
            message: "Adaya ait CV bulunamadı",
          };
        }
        const fileUrl = URL.createObjectURL(blob);

        return {
          success: true,
          data: { url: fileUrl },
          message: "CV bulundu",
        };
      } else {
        // Bilinmeyen içerik tipi için blob olarak değerlendir
        console.warn(
          `Bilinmeyen içerik tipi: ${contentType}. Blob olarak işleniyor.`,
        );
        const blob = await response.blob();
        if (blob.size === 0) {
          return {
            success: false,
            data: { url: "" },
            message: "Adaya ait CV bulunamadı",
          };
        }
        const fileUrl = URL.createObjectURL(blob);

        return {
          success: true,
          data: { url: fileUrl },
          message: "CV bulundu",
        };
      }
    } catch (error: any) {
      console.error("CV görüntüleme hatası:", error);
      return {
        success: false,
        data: { url: "" },
        message: error.message || "CV bulunamadı",
      };
    }
  }
  async deleteCV(candidateId: number): Promise<ApiResponse<any>> {
    try {
      const result = await this.delete("/uploadFile/deleteCv", candidateId);
      if (!result.success) {
        throw new Error(result.message || "CV silinemedi");
      }
      return {
        success: true,
        message: "CV başarıyla silindi",
        data: null,
      };
    } catch (error: any) {
      console.error("CV silme hatası:", error);
      return {
        success: false,
        message: error.message || "CV silinemedi",
        data: null,
      };
    }
  }

  async submitCandidateAnswers(
    candidateId: number,
    examId: number,
    answers: any[],
    isTimeUp: boolean = false,
  ): Promise<ApiResponse<any>> {
    try {
      const results = [];

      for (let i = 0; i < answers.length; i++) {
        const answer = answers[i];
        const selectedOptionValue = Array.isArray(answer.selectedOptions)
          ? answer.selectedOptions[0]
          : answer.selectedOptions;

        const payload: any = {
          candidateId,
          examId,
          questionId: answer.questionId,
          isSelected: true,
        };

        if (typeof selectedOptionValue === "number") {
          payload.answerId = selectedOptionValue;
        } else if (
          typeof selectedOptionValue === "string" &&
          !isNaN(Number(selectedOptionValue))
        ) {
          payload.answerId = Number(selectedOptionValue);
        } else if (typeof selectedOptionValue === "string") {
          payload.textAnswer = selectedOptionValue;
          payload.answerId = null;
        }

        try {
          const result = await this.post<any>(
            "/candidate-answer/create",
            payload,
          );
          results.push(result);

          if (!result.success) {
            console.error(`${i + 1}. cevap başarısız:`, result.message);
            return {
              success: false,
              message: `Soru ${answer.questionId} için cevap kaydedilemedi: ${result.message}`,
              data: null,
            };
          }
        } catch (error) {
          console.error(`${i + 1}. cevap API hatası:`, error);
          return {
            success: false,
            message: `Soru ${answer.questionId} için API hatası: ${error}`,
            data: null,
          };
        }

        // API çağrıları arasında 300ms bekle
        if (i < answers.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      }

      return {
        success: true,
        message: "Tüm cevaplar başarıyla kaydedildi",
        data: {
          savedAnswers: results.length,
          correctCount: 0,
          wrongCount: 0,
          score: 0,
          totalPoints: 100,
          percentage: 0,
        },
      };
    } catch (error: any) {
      console.error("Genel aday cevap kaydetme hatası:", error);
      return {
        success: false,
        message: error.message || "Cevaplar kaydedilemedi",
        data: null,
      };
    }
  }
  // Gerçek sınav cevaplarını getir
  async getCandidateExamAnswers(
    candidateId: string | number,
    examId: string | number,
  ): Promise<ApiResponse<any>> {
    try {
      // DOĞRU endpoint: evaluation-item-result/resultsCandidate/{candidateId}
      const response = await this.get(
        `/evaluation-item-result/resultsCandidate/${candidateId}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();

      // examId ile filtrele (eğer birden fazla sınav varsa)
      const filteredResults = Array.isArray(data)
        ? data.filter(
            (result: any) =>
              result.examId === parseInt(examId.toString()) ||
              result.exam?.id === parseInt(examId.toString()),
          )
        : [];

      return {
        success: true,
        data: filteredResults,
        message: "Success",
      };
    } catch (error: any) {
      console.error("Sınav cevapları alınamadı:", error);
      return {
        success: false,
        message: error.message || "Sınav cevapları alınamadı",
        data: null,
      };
    }
  }

  async getEvaluationResults(
    candidateId: string,
    evaluationId?: string,
  ): Promise<ApiResponse<any[]>> {
    const endpoint = evaluationId
      ? `/evaluation-item-result/resultsCandidate/${candidateId}/${evaluationId}`
      : `/evaluation-item-result/resultsCandidate/${candidateId}`;

    return this.getAll<any>(endpoint);
  }

  async unassignExam(
    candidateId: string,
    examId: number,
  ): Promise<ApiResponse<any>> {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const response = await fetch(
        `${API_BASE_URL}/examAssignment/delete/${candidateId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            examId: examId,
          }),
        },
      );

      const contentType = response.headers.get("content-type");
      const data = contentType?.includes("application/json")
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        throw new Error(
          (data as any)?.message || `HTTP Error: ${response.status}`,
        );
      }

      if (typeof data === "object" && "data" in data && "success" in data) {
        return data as ApiResponse<any>;
      }

      return {
        data,
        success: true,
        message: (data as any)?.message || "Sınav başarıyla kaldırıldı",
      };
    } catch (error: any) {
      console.error("Sınav kaldırma hatası:", error);
      return {
        success: false,
        message: error.message || "Sınav kaldırılamadı",
        data: null,
      };
    }
  }

  async removeExamAssignment(
    candidateId: string | number,
    examId: number,
  ): Promise<ApiResponse<any>> {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const response = await fetch(
        `${API_BASE_URL}/examAssignment/candidate/${candidateId}/exam/${examId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      return {
        success: true,
        data: null,
        message: "Sınav başarıyla kaldırıldı",
      };
    } catch (error: any) {
      console.error("Sınav atama kaldırma hatası:", error);
      return {
        success: false,
        message: error.message || "Sınav ataması kaldırılamadı",
        data: null,
      };
    }
  }

  // Pagination ile adayları getir
  async getCandidatesWithPagination(
    pagination: {
      page: number;
      size: number;
      sortBy?: string;
      sortDirection?: "asc" | "desc";
    },
    filters?: Record<string, any>,
  ): Promise<ApiResponse<any>> {
    return this.getAllWithPagination<Candidate>(
      this.endpoint,
      pagination,
      filters,
    );
  }
  async getApplicationTypeWithPagination(
    pagination: {
      page: number;
      size: number;
      sortBy?: string;
      sortDirection?: "asc" | "desc";
    },
    filters?: Record<string, any>,
  ): Promise<ApiResponse<any>> {
    return this.getAllWithPagination<Candidate>(
      `/application-type`,
      pagination,
      filters,
    );
  }
  async updateCandidate(
    id: string | number,
    data: Partial<Candidate>,
  ): Promise<ApiResponse<Candidate>> {
    return this.update<Candidate>(`${this.endpoint}/updateCandidate`, id, data);
  }
}

export default new CandidateService();
