import { http, ApiResponse } from "./apiClient";
import {
  clearAuthCookies,
  getAccessToken,
  getUserRoles,
  saveAuthSession,
} from "./cookieService";

export interface HostUser {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  contactNumber?: string;
  dialCode?: string;
  roles: string[];
}

export const authService = {
  /**
   * Verify with backend if current token belongs to a verified HOST or ADMIN
   */
  async verifyHost(): Promise<boolean> {
    const token = getAccessToken();
    if (!token) return false;

    try {
      const res = await http.get<boolean>("/api/v1/auth/verify-host");
      return res.data === true;
    } catch (err: any) {
      // If endpoint is unreachable or 403, fallback to checking local cookie roles
      if (err?.status === 403) return false;
      const roles = getUserRoles();
      return roles.includes("HOST") || roles.includes("ADMIN");
    }
  },

  /**
   * Fetch current user profile details
   */
  async getProfile(): Promise<HostUser | null> {
    const token = getAccessToken();
    if (!token) return null;

    try {
      const res = await http.get<any>("/api/v1/users/me");
      if (res.data) {
        return {
          id: res.data.id,
          firstName: res.data.firstName,
          lastName: res.data.lastName,
          email: res.data.email,
          contactNumber: res.data.contactNumber,
          dialCode: res.data.dialCode,
          roles: res.data.roles || getUserRoles(),
        };
      }
      return null;
    } catch {
      return null;
    }
  },

  /**
   * Log out host user and redirect to Auth service
   */
  async logout(): Promise<void> {
    try {
      await http.post("/api/v1/auth/logout");
    } catch {
      // Ignore network errors during logout
    } finally {
      clearAuthCookies();
      const authUrl =
        process.env.NEXT_PUBLIC_AUTH_URL?.replace(/\/$/, "") || "http://localhost:3001";
      window.location.href = `${authUrl}/auth/login?app=admin&returnPath=/`;
    }
  },
};
