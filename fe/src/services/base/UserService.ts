import BaseApiService from "./BaseApiService";
import { logout } from "@/services/Auth";

class UserService {
  isAuthenticated(): boolean {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("userRole");

    return !!(token && userId && userRole);
  }

  /**
   * ✅ Kullanıcı bilgilerini localStorage'dan getirir
   */
  getStoredUserInfo() {
    return {
      token: localStorage.getItem("token"),
      userId: localStorage.getItem("userId"),
      userRole: localStorage.getItem("userRole"),
      username: localStorage.getItem("username"),
    };
  }

  async updateUserProfile(data: Record<string, unknown>): Promise<unknown> {
    try {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        throw new Error("User ID not found");
      }

      const baseApi = new BaseApiService();

      const response = await baseApi.update(
        `/personnel/personnelUpdateProfile`,
        parseInt(userId),
        data,
      );
      return response;
    } catch (error: unknown) {
      console.error("Error updating user profile:", error);
      throw error;
    }
  }

  async getUserProfile(): Promise<unknown> {
    try {
      const username = localStorage.getItem("username");

      if (!username) {
        console.warn(
          "UserService.getUserProfile: Username not found in localStorage",
        );
        return null;
      }

      console.log(
        "UserService.getUserProfile: Fetching profile for username:",
        username,
      );
      const baseApi = new BaseApiService();
      const response = await baseApi.get(`/auth/getprofile/${username}`);
      const responseAsJson = await response.json();

      console.log(
        "UserService.getUserProfile: Response received:",
        responseAsJson,
      );

      if (responseAsJson) {
        return responseAsJson;
      } else {
        console.warn("UserService.getUserProfile: Response is empty/falsy");
        return null;
      }
    } catch (error: unknown) {
      console.error(
        "UserService.getUserProfile: Error loading user profile:",
        error,
      );
      return null;
    }
  }

  // Candidate results API metodu
  async getCandidateResults(candidateId: string | number): Promise<unknown> {
    try {
      if (!candidateId) {
        throw new Error("Candidate ID is required");
      }

      const baseApi = new BaseApiService();
      const response = await baseApi.getAll(
        `/evaluation-item-result/candidateResults/${candidateId}`,
      );

      if (response.success) {
        console.log("Candidate results fetched successfully:", response.data);
        return response;
      } else {
        throw new Error(
          response.message || "Failed to fetch candidate results",
        );
      }
    } catch (error: unknown) {
      console.error("Error fetching candidate results:", error);
      throw error;
    }
  }

  redirectToLogin(router: unknown): void {
    // Use centralized logout to clear keys and redirect
    try {
      logout(router as any);
    } catch (err) {
      // fallback
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("userRole");
      localStorage.removeItem("userId");
      localStorage.removeItem("username");
      try {
        (router as any).push("/login");
      } catch {
        window.location.href = "/login";
      }
    }
  }

  // ✅ Diğer mevcut metodları da ekleyin buraya (login, logout vs.)
}

export default new UserService();
