import { http } from "./apiClient";

export interface UnmissableSpot {
  id: string;
  spotNumber: string;
  tag: string;
  title: string;
  sub?: string;
  imageUrl: string;
  badgeText?: string;
  badgeColor?: string;
  link?: string;
  destinationSlug?: string;
  youtubeVideoUrl?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UnmissableSpotFormData {
  spotNumber: string;
  tag: string;
  title: string;
  sub?: string;
  imageUrl: string;
  badgeText?: string;
  badgeColor?: string;
  link?: string;
  destinationSlug?: string;
  youtubeVideoUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const unmissableSpotService = {
  /**
   * Fetch all spots (both active and inactive) for admin console.
   */
  async getAllSpots(): Promise<UnmissableSpot[]> {
    const res = await http.get<UnmissableSpot[]>("/api/v1/admin/unmissable-spots");
    return res.data;
  },

  /**
   * Fetch spot by ID.
   */
  async getSpotById(id: string): Promise<UnmissableSpot> {
    const res = await http.get<UnmissableSpot>(`/api/v1/admin/unmissable-spots/${id}`);
    return res.data;
  },

  /**
   * Create a new unmissable spot.
   */
  async createSpot(data: UnmissableSpotFormData): Promise<UnmissableSpot> {
    const res = await http.post<UnmissableSpot>("/api/v1/admin/unmissable-spots", data);
    return res.data;
  },

  /**
   * Update an existing spot.
   */
  async updateSpot(id: string, data: UnmissableSpotFormData): Promise<UnmissableSpot> {
    const res = await http.put<UnmissableSpot>(`/api/v1/admin/unmissable-spots/${id}`, data);
    return res.data;
  },

  /**
   * Delete a spot.
   */
  async deleteSpot(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/unmissable-spots/${id}`);
  },

  /**
   * Toggle spot active status.
   */
  async toggleActive(id: string): Promise<UnmissableSpot> {
    const res = await http.patch<UnmissableSpot>(`/api/v1/admin/unmissable-spots/${id}/toggle-active`);
    return res.data;
  },

  /**
   * Reorder spots.
   */
  async reorderSpots(orderedIds: string[]): Promise<void> {
    await http.put("/api/v1/admin/unmissable-spots/reorder", orderedIds);
  },
};
