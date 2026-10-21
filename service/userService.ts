import { http, ApiResponse } from "./apiClient";

export interface UserItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber?: string;
  dialCode?: string;
  countryCode?: string;
  authProvider?: string;
  emailVerified: boolean;
  contactVerified: boolean;
  isActive: boolean;
  isDeleted: boolean;
  isLocked: boolean;
  lockedUntil?: string;
  status: "ACTIVE" | "INACTIVE" | "LOCKED" | "DELETED" | string;
  roles: string[];
  profilePictureUrl?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserCreateDto {
  firstName: string;
  lastName: string;
  email?: string;
  password?: string;
  contactNumber?: string;
  dialCode?: string;
  countryCode?: string;
  roles?: string[];
  isActive?: boolean;
}

export interface UserUpdateDto {
  firstName: string;
  lastName: string;
  email?: string;
  contactNumber?: string;
  dialCode?: string;
  countryCode?: string;
  roles?: string[];
  isActive?: boolean;
}

export interface PhoneInviteDto {
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  dialCode?: string;
  isoCode?: string;
  role?: string;
}

export interface PhoneInviteVerifyDto {
  phone: string;
  dialCode?: string;
  isoCode?: string;
  otp: string;
  role?: string;
}

export interface OtpSentResult {
  message: string;
  maskedTarget: string;
  expiresInSeconds: number;
  devOtp?: string;
}

export const userService = {
  /**
   * Initiate user addition via Phone OTP
   */
  async initiatePhoneInvite(dto: PhoneInviteDto): Promise<ApiResponse<OtpSentResult>> {
    return http.post<OtpSentResult>("/api/v1/users/phone-invite/initiate", dto);
  },

  /**
   * Verify Phone OTP and complete user addition
   */
  async verifyPhoneInvite(dto: PhoneInviteVerifyDto): Promise<ApiResponse<UserItem>> {
    return http.post<UserItem>("/api/v1/users/phone-invite/verify", dto);
  },
  /**
   * Fetch all users with optional filtering
   */
  async getAllUsers(params?: {
    search?: string;
    status?: string;
    role?: string;
  }): Promise<ApiResponse<UserItem[]>> {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set("search", params.search);
    if (params?.status && params.status !== "ALL") searchParams.set("status", params.status);
    if (params?.role && params.role !== "ALL") searchParams.set("role", params.role);

    const query = searchParams.toString();
    const endpoint = query ? `/api/v1/users?${query}` : `/api/v1/users`;
    return http.get<UserItem[]>(endpoint);
  },

  /**
   * Fetch a single user by ID
   */
  async getUserById(id: string): Promise<ApiResponse<UserItem>> {
    return http.get<UserItem>(`/api/v1/users/${id}`);
  },

  /**
   * Create a new user (Host / Admin / Manager / Staff)
   */
  async createUser(dto: UserCreateDto): Promise<ApiResponse<UserItem>> {
    return http.post<UserItem>("/api/v1/users", dto);
  },

  /**
   * Update an existing user
   */
  async updateUser(id: string, dto: UserUpdateDto): Promise<ApiResponse<UserItem>> {
    return http.put<UserItem>(`/api/v1/users/${id}`, dto);
  },

  /**
   * Update user status (ACTIVE, INACTIVE, LOCKED, UNLOCKED)
   */
  async updateUserStatus(
    id: string,
    status: "ACTIVE" | "INACTIVE" | "LOCKED" | "UNLOCKED",
    lockDurationMinutes?: number
  ): Promise<ApiResponse<UserItem>> {
    return http.patch<UserItem>(`/api/v1/users/${id}/status`, {
      status,
      lockDurationMinutes,
    });
  },

  /**
   * Update user roles
   */
  async updateUserRoles(id: string, roles: string[]): Promise<ApiResponse<UserItem>> {
    return http.patch<UserItem>(`/api/v1/users/${id}/role`, { roles });
  },

  /**
   * Reset user password
   */
  async resetPassword(id: string, password: string): Promise<ApiResponse<void>> {
    return http.post<void>(`/api/v1/users/${id}/reset-password`, { password });
  },

  /**
   * Soft-delete user
   */
  async deleteUser(id: string): Promise<ApiResponse<void>> {
    return http.delete<void>(`/api/v1/users/${id}`);
  },
};
