import BaseApiService from "./BaseApiService";
import type {
  ApiResponse,
  PaginationParams,
  FilterParams,
} from "./BaseApiService";

// Define Answer interface if not imported from elsewhere
export interface Answer {
  id: number;
  text?: string;
  isCorrect?: boolean;
  answerText?: string;
  [key: string]: any;
}

export interface QuestionPool {
  id: number;
  title: string;
  description?: string;
  category: string;
  difficulty: string; // 'easy' | 'medium' | 'hard'
  isActive: boolean;
  createdDate?: string;
  questionCount?: number;
}

export interface PoolQuestion {
  id: number;
  text?: string;
  questionText?: string;
  points?: number;
  questionPoint?: number;
  type?: string;
  questionType?: string;
  difficulty?: string;
  level?: string;
  category?: string;
  questionGroup?: string;
  questionGroupName?: string;
  questionGroupId?: number | string;
  label?: string;
  labelNames?: string[];
  tags?: string[];
  labelIds?: number[];
  answers?: Answer[];
  examId?: number;
  isAssignedToExam?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionCategory {
  id: number;
  name: string;
  description?: string;
  parentId?: number;
  isActive: boolean;
}

class QuestionPoolService extends BaseApiService {
  private poolBase = "/questionPool";
  private questionBase = "/question";
  private categoryBase = "/questionCategory";

  // Soru Havuzları
  getAllPools(
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<QuestionPool[]>> {
    return this.getAll<QuestionPool>(
      `${this.poolBase}/readAll`,
      pagination,
      filters,
    );
  }

  getPoolById(id: string | number): Promise<ApiResponse<QuestionPool>> {
    return this.getById<QuestionPool>(`${this.poolBase}/read`, id);
  }

  createPool(data: Partial<QuestionPool>): Promise<ApiResponse<QuestionPool>> {
    return this.create<QuestionPool>(`${this.poolBase}/create`, data);
  }

  updatePool(
    id: string | number,
    data: Partial<QuestionPool>,
  ): Promise<ApiResponse<QuestionPool>> {
    return this.update<QuestionPool>(`${this.poolBase}/update`, id, data);
  }

  deletePool(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.poolBase}/delete`, id);
  }

  getPoolQuestions(
    poolId: string | number,
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<PoolQuestion[]>> {
    return this.getAll<PoolQuestion>(
      `${this.poolBase}/${poolId}/questions`,
      pagination,
      filters,
    );
  }

  // Sorular
  getAllQuestions(
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<PoolQuestion[]>> {
    return this.getAll<PoolQuestion>(
      `${this.questionBase}/readAll`,
      pagination,
      filters,
    );
  }

  getQuestionById(id: string | number): Promise<ApiResponse<PoolQuestion>> {
    return this.getById<PoolQuestion>(`${this.questionBase}/read`, id);
  }

  createQuestion(
    data: Partial<PoolQuestion>,
  ): Promise<ApiResponse<PoolQuestion>> {
    return this.create<PoolQuestion>(`${this.questionBase}/create`, data);
  }

  createQuestionWithAnswers(data: any): Promise<ApiResponse<PoolQuestion>> {
    return this.create<PoolQuestion>(
      `${this.questionBase}/createWithAnswers`,
      data,
    );
  }

  updateQuestion(
    id: string | number,
    data: Partial<PoolQuestion>,
  ): Promise<ApiResponse<PoolQuestion>> {
    return this.update<PoolQuestion>(`${this.questionBase}/update`, id, data);
  }

  deleteQuestion(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.questionBase}/delete`, id);
  }

  // Havuz işlemleri
  addQuestionToPool(
    poolId: string | number,
    questionId: string | number,
  ): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.poolBase}/addQuestion`, {
      poolId,
      questionId,
    });
  }

  removeQuestionFromPool(
    poolId: string | number,
    questionId: string | number,
  ): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.poolBase}/removeQuestion`, {
      poolId,
      questionId,
    });
  }

  bulkAddQuestions(
    poolId: string | number,
    questionIds: (string | number)[],
  ): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.poolBase}/bulkAddQuestions`, {
      poolId,
      questionIds,
    });
  }

  getRandomQuestions(
    poolId: string | number,
    count: number,
    difficulty?: string,
  ): Promise<ApiResponse<PoolQuestion[]>> {
    return this.post<PoolQuestion[]>(`${this.poolBase}/randomQuestions`, {
      poolId,
      count,
      difficulty,
    });
  }

  // Import & Export
  importQuestions(
    poolId: string | number,
    file: File,
  ): Promise<ApiResponse<any>> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("poolId", poolId.toString());
    return this.post<any>(`${this.poolBase}/import`, formData);
  }

  exportQuestions(
    poolId: string | number,
    format: "excel" | "pdf" = "excel",
  ): Promise<ApiResponse<{ downloadUrl: string }>> {
    return this.post<{ downloadUrl: string }>(`${this.poolBase}/export`, {
      poolId,
      format,
    });
  }

  // Kategoriler
  getCategories(): Promise<ApiResponse<QuestionCategory[]>> {
    return this.getAll<QuestionCategory>(`${this.categoryBase}/readAll`);
  }

  createCategory(
    data: Partial<QuestionCategory>,
  ): Promise<ApiResponse<QuestionCategory>> {
    return this.create<QuestionCategory>(`${this.categoryBase}/create`, data);
  }

  updateCategory(
    id: string | number,
    data: Partial<QuestionCategory>,
  ): Promise<ApiResponse<QuestionCategory>> {
    return this.update<QuestionCategory>(
      `${this.categoryBase}/update`,
      id,
      data,
    );
  }

  deleteCategory(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.categoryBase}/delete`, id);
  }

  updateQuestionWithoutId(
    data: Partial<PoolQuestion>,
  ): Promise<ApiResponse<PoolQuestion>> {
    return this.put<PoolQuestion>(`${this.questionBase}/update`, data);
  }
}

export default new QuestionPoolService();
