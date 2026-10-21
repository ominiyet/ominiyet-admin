import { http, ApiResponse } from "./apiClient";

export interface WhySriLankaReason {
  id: string;
  title: string;
  badge?: string;
  icon: string;
  shortDescription: string;
  fullDescription?: string;
  propertyDetails?: string;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  videoUrl?: string;
  galleryImages?: string;
  bestTimeToVisit?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface WhySriLankaFormData {
  title: string;
  badge?: string;
  icon: string;
  shortDescription: string;
  fullDescription?: string;
  propertyDetails?: string;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  videoUrl?: string;
  galleryImages?: string;
  bestTimeToVisit?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const whySriLankaService = {
  /**
   * Get all reasons (Admin)
   */
  async getAllReasons(): Promise<WhySriLankaReason[]> {
    const res = await http.get<WhySriLankaReason[]>("/api/v1/admin/why-sri-lanka");
    return res.data;
  },

  /**
   * Get public active reasons
   */
  async getPublicReasons(): Promise<WhySriLankaReason[]> {
    const res = await http.get<WhySriLankaReason[]>("/api/v1/public/why-sri-lanka", {
      skipAuth: true,
    });
    return res.data;
  },

  /**
   * Create new reason
   */
  async createReason(data: WhySriLankaFormData): Promise<WhySriLankaReason> {
    const res = await http.post<WhySriLankaReason>("/api/v1/admin/why-sri-lanka", data);
    return res.data;
  },

  /**
   * Update existing reason
   */
  async updateReason(id: string, data: WhySriLankaFormData): Promise<WhySriLankaReason> {
    const res = await http.put<WhySriLankaReason>(`/api/v1/admin/why-sri-lanka/${id}`, data);
    return res.data;
  },

  /**
   * Delete reason
   */
  async deleteReason(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/why-sri-lanka/${id}`);
  },

  /**
   * Toggle active status
   */
  async toggleActive(id: string): Promise<WhySriLankaReason> {
    const res = await http.patch<WhySriLankaReason>(
      `/api/v1/admin/why-sri-lanka/${id}/toggle-active`
    );
    return res.data;
  },

  /**
   * Reorder reasons
   */
  async reorderReasons(orderedIds: string[]): Promise<void> {
    await http.post("/api/v1/admin/why-sri-lanka/reorder", orderedIds);
  },
};
