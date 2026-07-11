import BaseApiService from "./BaseApiService";
import type {
  ApiResponse,
  PaginationParams,
  FilterParams,
  ApiResponseMeetings,
} from "./BaseApiService";

export interface Meeting {
  id: number;
  title?: string;
  date?: string;
  description?: string;
  attendeeIds?: number[];
  attendeeNames?: string;
  status?: string;
  meetingUrl?: string;
  duration?: number;
  location?: string;
  meetingDate?: string;
  meetingNote?: string;
  personnelList?: any[];
  created_at?: string | null;
  updated_at?: string | null;
  created_by?: string | null;
  updated_by?: string | null;
  version?: number | null;
  deleted?: boolean;
}

class MeetingService extends BaseApiService {
  private endpoint = "/meeting";

  constructor() {
    super();
  }

  // GET isteği için yardımcı metod (BaseApiService içinde yoksa buraya özel ekledik)
  private async meetingsGet<T>(url: string): Promise<ApiResponseMeetings<T>> {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

      return { success: true, data: data as T };
    } catch (error: any) {
      console.error("GET isteğinde hata:", error);
      return { success: false, message: error.message, data: undefined };
    }
  }

  // 1. Yeni toplantı oluşturma (generateMeeting)
  generateMeeting(meetingRequest: {
    title: string;
    description: string;
    location: string;
  }): Promise<ApiResponse<string>> {
    return this.post<string>(`${this.endpoint}/generate`, meetingRequest);
  }

  // 2. Kullanıcının toplantılarını getirme
  getMeetingsByUser(userId: string | number): Promise<ApiResponse<Meeting[]>> {
    return this.getById<Meeting[]>(`${this.endpoint}/user/${userId}`, userId);
  }

  // 3. Toplantıya katılım URL'sini alma
  getMeetingUrl(
    meetingId: string | number,
  ): Promise<ApiResponseMeetings<string>> {
    const url = `${this.getBaseURL()}${this.endpoint}/${meetingId}/url`;
    return this.meetingsGet<string>(url);
  }

  // Diğer metodlar
  // Get all meetings with pagination and filters
  getAllMeetings(
    pagination?: PaginationParams,
    filters?: FilterParams,
  ): Promise<ApiResponse<Meeting[]>> {
    return this.getAll<Meeting>(
      `${this.endpoint}/readAll`,
      pagination,
      filters,
    );
  }

  // Get all meetings with pagination (Spring Boot Page format)
  getMeetingsWithPagination(
    paginationParams: {
      page: number;
      size: number;
      sortBy?: string;
      sortDirection?: "asc" | "desc";
    },
    filters?: Record<string, string>,
  ): Promise<ApiResponse<Meeting[]>> {
    const { page = 0, size = 10, sortBy, sortDirection } = paginationParams;
    return this.getAll<Meeting>(
      `${this.endpoint}/readAllWithPaginations`,
      { page, size, sortBy, sortDirection },
      filters,
    );
  }

  // Get meeting by ID
  getMeetingById(id: string | number): Promise<ApiResponse<Meeting>> {
    return this.getById<Meeting>(`${this.endpoint}/read`, id);
  }

  // Create a new meeting
  createMeeting(data: Partial<Meeting>): Promise<ApiResponse<Meeting>> {
    return this.create<Meeting>(`${this.endpoint}/create`, data);
  }

  // Update an existing meeting without sending ID in URL
  updateMeeting(data: Partial<Meeting>): Promise<ApiResponse<Meeting>> {
    // id parametresi olmadan update metodunu çağırıyoruz
    return this.updateMeet<Meeting>(`${this.endpoint}/update`, data);
  }

  // Delete a meeting
  deleteMeeting(id: string | number): Promise<ApiResponse<boolean>> {
    return this.delete(`${this.endpoint}/delete`, id);
  }

  // Assign users to a meeting
  assignUsers(
    meetingId: number,
    userIds: number[],
  ): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.endpoint}/meetingUsers/assign`, {
      meetingId,
      userIds,
    });
  }

  // Start a meeting
  startMeeting(id: string | number): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.endpoint}/start`, { id });
  }

  // End a meeting
  endMeeting(id: string | number): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.endpoint}/end`, { id });
  }

  // Archive a meeting
  archiveMeeting(id: string | number): Promise<ApiResponse<boolean>> {
    return this.post<boolean>(`${this.endpoint}/archive`, { id });
  }

  // Get attendees of a meeting
  getAttendees(id: string | number): Promise<ApiResponse<any[]>> {
    return this.getById<any[]>(`${this.endpoint}/attendees`, id);
  }

  // New function to get meeting info, if needed for other purposes
  getMeetingInfo(id: string | number): Promise<ApiResponse<any>> {
    return this.getById<any>(`${this.endpoint}/info`, id);
  }
}

export default new MeetingService();
