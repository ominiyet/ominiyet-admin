import { http, ApiResponse } from "./apiClient";

export interface RoomItem {
  id: string;
  slug: string;
  title: string;
  subTitle?: string;
  roomType?: string;
  price?: string;
  period?: string;
  guests?: string;
  maxAdults?: number;
  maxChildren?: number;
  size?: string;
  bedConfiguration?: string;
  primaryImage: string;
  galleryImages?: string;
  videoUrl?: string;
  features?: string;
  notAllowedThings?: string;
  overview?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RoomFormData {
  slug?: string;
  title: string;
  subTitle?: string;
  roomType?: string;
  price?: string;
  period?: string;
  guests?: string;
  maxAdults?: number;
  maxChildren?: number;
  size?: string;
  bedConfiguration?: string;
  primaryImage: string;
  galleryImages?: string;
  videoUrl?: string;
  features?: string;
  notAllowedThings?: string;
  overview?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const roomService = {
  async getAllRooms(): Promise<ApiResponse<RoomItem[]>> {
    return http.get<RoomItem[]>("/api/v1/admin/rooms");
  },

  async getRoomById(id: string): Promise<ApiResponse<RoomItem>> {
    return http.get<RoomItem>(`/api/v1/admin/rooms/${id}`);
  },

  async createRoom(data: RoomFormData): Promise<ApiResponse<RoomItem>> {
    return http.post<RoomItem>("/api/v1/admin/rooms", data);
  },

  async updateRoom(id: string, data: RoomFormData): Promise<ApiResponse<RoomItem>> {
    return http.put<RoomItem>(`/api/v1/admin/rooms/${id}`, data);
  },

  async deleteRoom(id: string): Promise<ApiResponse<void>> {
    return http.delete<void>(`/api/v1/admin/rooms/${id}`);
  },

  async toggleActive(id: string): Promise<ApiResponse<RoomItem>> {
    return http.patch<RoomItem>(`/api/v1/admin/rooms/${id}/toggle-active`);
  },

  async reorderRooms(orderedIds: string[]): Promise<ApiResponse<void>> {
    return http.put<void>("/api/v1/admin/rooms/reorder", orderedIds);
  },
};
