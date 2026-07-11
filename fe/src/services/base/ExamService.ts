import BaseApiService from "./BaseApiService";
import type {
  ApiResponse,
  PaginationParams,
  FilterParams,
} from "./BaseApiService";

export interface Exam {
  id: number;
  title: string;
  name: string;
  examDescription?: string;
  duration: number;
  questionIds?: number[];
  totalScore?: number;
  status: string;
  type?: string;
  created_at?: string;
  startDate?: string;
  endDate?: string;
  passingScore?: number;
  totalQuestions?: number;
  assignedQuestions?: any[];
  questions?: any[];
  isCompleted?: boolean | null;
  score?: number | null;
}

interface CandidateExamDetail extends Exam {
  answers?: {
    questionId: number;
    selectedOption: string;
  }[];
  userId: number;
  questions?: any[];
  score?: number;
  totalQuestions?: number;
  completedAt?: string;
  timeSpent?: number;
  duration: number;
}

export interface Question {
  id: number;
  text: string;
  type: string;
  options?: string[];
  correctAnswer?: string;
  points?: number;
  examId?: number;
}

export interface ExamResult {
  id: number;
  examId: number;
  userId: number;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  completedAt?: string;
  timeSpent?: number;
  answers?: any[];
}

// Standalone delete control functions - EvaluationService'teki gibi
export const checkExamDeleteControl = async (
  examId: string | number,
): Promise<boolean> => {
  try {
    const api = new BaseApiService();
    const response = await api.getById<boolean>("/exam/deleteControl", examId);

    console.log("checkExamDeleteControl response:", response);

    // getById zaten ApiResponse<boolean> döndürür
    if (response && response.success) {
      // data field'ı boolean değerini içerir
      return response.data === true;
    }

    return false;
  } catch (error) {
    console.error("Sınav silme kontrolü hatası:", error);
    return false;
  }
};

// Assign control - sınav atanıp atanamayacağını kontrol et
export const checkExamAssignControl = async (
  examId: string | number,
): Promise<boolean> => {
  try {
    const api = new BaseApiService();
    const response = await api.post<boolean>(
      `/examAssignment/assign/ifValid/${examId}`,
    );

    console.log("checkExamAssignControl response:", response);

    // post metodu zaten ApiResponse<boolean> döndürür
    if (response && response.success) {
      // data field'ı boolean değerini içerir
      return response.data === true;
    }

    return false;
  } catch (error) {
    console.error("Sınav atama kontrolü hatası:", error);
    return false;
  }
};

export const deleteExamSafe = async (id: string | number) => {
  try {
    const api = new BaseApiService();
    const response = await api.delete(`/exam/delete`, id);
    return response;
  } catch (error) {
    console.error("Sınav silme hatası:", error);
    throw error;
  }
};

class ExamService extends BaseApiService {
  public examEndpoint = "/exam";
  private questionEndpoint = "/question";

  constructor() {
    super();
  }

  getAllExams(
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<Exam[]>> {
    return this.getAll<Exam>(
      `${this.examEndpoint}/readAll`,
      pagination,
      filters,
    );
  }

  getExamsWithPagination(
    pagination: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<any>> {
    return this.getAllWithPagination<Exam>(
      this.examEndpoint,
      pagination,
      filters,
    );
  }

  getExamById(id: string | number): Promise<ApiResponse<CandidateExamDetail>> {
    return this.getById<CandidateExamDetail>(`/exam/readQueWithExam`, id);
  }

  createExam(data: Partial<Exam>): Promise<ApiResponse<Exam>> {
    return this.create<Exam>(`${this.examEndpoint}/create`, data);
  }

  updateExam(
    id: string | number,
    data: Partial<Exam>,
  ): Promise<ApiResponse<Exam>> {
    const updateData = {
      id: Number(id),
      name: data.name,
      examDescription: data.examDescription,
      type: data.type,
      totalScore: data.totalScore,
      duration: data.duration,
      questions: (data.questions || []).map((q: any) => {
        if (typeof q === "object" && q !== null && "id" in q) {
          return q.id;
        }
        return q;
      }),
      passingScore: data.passingScore,
      startDate: data.startDate,
      endDate: data.endDate,
    };
    return this.put<Exam>(`${this.examEndpoint}/update`, updateData);
  }

  deleteExam(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.examEndpoint}/delete`, id);
  }

  // Delete control methods - EvaluationService'teki gibi
  checkDeletePermission(
    examId: string | number,
  ): Promise<ApiResponse<boolean>> {
    return this.getById<boolean>(`${this.examEndpoint}/deleteControl`, examId);
  }

  getQuestions(examId: string | number): Promise<ApiResponse<Question[]>> {
    return this.getById<Question[]>(`${this.examEndpoint}/questions`, examId);
  }

  addQuestion(
    examId: string | number,
    questionData: Partial<Question>,
  ): Promise<ApiResponse<Question>> {
    return this.post<Question>(`${this.examEndpoint}/addQuestion`, {
      examId,
      ...questionData,
    });
  }

  updateQuestion(
    questionId: string | number,
    data: Partial<Question>,
  ): Promise<ApiResponse<Question>> {
    return this.update<Question>(
      `${this.questionEndpoint}/update`,
      questionId,
      data,
    );
  }

  deleteQuestion(questionId: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.questionEndpoint}/delete`, questionId);
  }

  startExam(
    examId: string | number,
    userId: string | number,
  ): Promise<ApiResponse<any>> {
    return this.post<any>(`${this.examEndpoint}/start`, { examId, userId });
  }

  submitExam(
    examId: string | number,
    userId: string | number,
    answers: any[],
  ): Promise<ApiResponse<ExamResult>> {
    return this.post<ExamResult>(`${this.examEndpoint}/submit`, {
      examId,
      userId,
      answers,
    });
  }

  getResults(examId: string | number): Promise<ApiResponse<ExamResult[]>> {
    return this.getById<ExamResult[]>(`${this.examEndpoint}/results`, examId);
  }

  getUserResult(
    examId: string | number,
    userId: string | number,
  ): Promise<ApiResponse<ExamResult>> {
    return this.post<ExamResult>(`${this.examEndpoint}/userResult`, {
      examId,
      userId,
    });
  }

  publishExam(id: string | number): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.examEndpoint}/publish`, { id });
  }

  archiveExam(id: string | number): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.examEndpoint}/archive`, { id });
  }

  deleteQuestionLink(
    examId: string | number,
    questionId: string | number,
  ): Promise<ApiResponse<string>> {
    return this.deleteWithBody<string>(
      `${this.examEndpoint}/deleteQuestionLink`,
      {
        examId: Number(examId),
        questionId: Number(questionId),
      },
    );
  }

  // Sınava soru atama
  assignQuestions(
    examId: string | number,
    questions: any[],
  ): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.examEndpoint}/assignQuestions`, {
      examId,
      assignedQuestions: questions,
    });
  }

  updateAssignedQuestions(
    examId: string | number,
    questions: any[],
  ): Promise<ApiResponse<Exam>> {
    return this.update<Exam>(`${this.examEndpoint}/questions`, examId, {
      assignedQuestions: questions,
    });
  }

  addQuestions(
    examId: string | number,
    questionIds: number[],
  ): Promise<ApiResponse<Exam>> {
    return this.post<Exam>(`${this.examEndpoint}/addQuestions/${examId}`, {
      questionIds,
    });
  }

  markExamAsCompleted(
    candidateId: string | number,
    examId: string | number,
  ): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(
      `${this.examEndpoint}/submit/${candidateId}/${examId}`,
      {},
    );
  }

  async getQuestionGroups(): Promise<ApiResponse<any[]>> {
    try {
      const response = await this.get("/question-group/readAll");
      const result: ApiResponse<any[]> = await response.json();
      return result;
    } catch (error: any) {
      console.error("Soru grupları alınamadı:", error);
      return {
        success: false,
        message: error.message || "Soru grupları alınırken hata oluştu",
        data: [],
      };
    }
  }

  async getLabels(): Promise<ApiResponse<any[]>> {
    try {
      const response = await this.get("/labels/readAll");
      const result: ApiResponse<any[]> = await response.json();
      return result;
    } catch (error: any) {
      console.error("Etiketler alınamadı:", error);
      return {
        success: false,
        message: error.message || "Etiketler alınırken hata oluştu",
        data: [],
      };
    }
  }

  // Sınav durumunu getirir (başlangıç saati, kaydedilmiş cevaplar)
  async getExamState(
    examId: string | number,
    candidateId: string | number,
  ): Promise<ApiResponse<any>> {
    try {
      const response = await this.get(
        `${this.examEndpoint}/state/${examId}/${candidateId}`,
      );
      if (!response.ok) {
        // 404 veya 500 gibi hatalar için boş state döndür
        console.warn(
          `Sınav durumu alınamadı (${response.status}), boş state kullanılıyor`,
        );
        return {
          success: true,
          data: { startedAt: undefined, savedAnswers: {} },
          message: "No saved state",
        };
      }
      const data = await response.json();
      return {
        success: true,
        data: data,
        message: "Success",
      };
    } catch (error: any) {
      console.warn("Sınav durumu alınamadı, boş state kullanılıyor:", error);
      // Hata durumunda da boş state döndür, uygulama çalışmaya devam etsin
      return {
        success: true,
        data: { startedAt: undefined, savedAnswers: {} },
        message: "Error loading state, using empty state",
      };
    }
  }
}

export default new ExamService();
