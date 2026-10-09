import { http, ApiResponse } from "./apiClient";

export interface Destination {
  id: string;
  slug: string;
  name: string;
  region: string;
  regionLabel: string;
  tag: string;
  sub: string;
  badgeText?: string;
  badgeIcon?: string;
  imageUrl: string;
  galleryImages?: string;
  youtubeVideoUrl?: string;
  isLarge: boolean;

  // Foreigner Travel Info
  overview?: string;
  bestMonths?: string;
  recommendedDuration?: string;
  distanceFromVilla?: string;
  ticketInfo?: string;
  dressCode?: string;
  packingTips?: string;
  highlights?: string;
  villaExperience?: string;

  // Geolocation
  locationName?: string;
  latitude?: number;
  longitude?: number;

  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DestinationFormData {
  slug?: string;
  name: string;
  region: string;
  regionLabel?: string;
  tag: string;
  sub: string;
  badgeText?: string;
  badgeIcon?: string;
  imageUrl: string;
  galleryImages?: string;
  youtubeVideoUrl?: string;
  isLarge?: boolean;

  overview?: string;
  bestMonths?: string;
  recommendedDuration?: string;
  distanceFromVilla?: string;
  ticketInfo?: string;
  dressCode?: string;
  packingTips?: string;
  highlights?: string;
  villaExperience?: string;

  locationName?: string;
  latitude?: number;
  longitude?: number;
  displayOrder?: number;
  isActive?: boolean;
}

export const destinationService = {
  /**
   * Fetch all destinations (both active and inactive) for admin console.
   */
  async getAllDestinations(): Promise<Destination[]> {
    const res = await http.get<Destination[]>("/api/v1/admin/destinations");
    return res.data;
  },

  /**
   * Fetch destination details by ID.
   */
  async getDestinationById(id: string): Promise<Destination> {
    const res = await http.get<Destination>(`/api/v1/admin/destinations/${id}`);
    return res.data;
  },

  /**
   * Create a new destination.
   */
  async createDestination(data: DestinationFormData): Promise<Destination> {
    const res = await http.post<Destination>("/api/v1/admin/destinations", data);
    return res.data;
  },

  /**
   * Update an existing destination.
   */
  async updateDestination(id: string, data: DestinationFormData): Promise<Destination> {
    const res = await http.put<Destination>(`/api/v1/admin/destinations/${id}`, data);
    return res.data;
  },

  /**
   * Delete a destination.
   */
  async deleteDestination(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/destinations/${id}`);
  },

  /**
   * Toggle destination active status.
   */
  async toggleActive(id: string): Promise<Destination> {
    const res = await http.patch<Destination>(`/api/v1/admin/destinations/${id}/toggle-active`);
    return res.data;
  },

  /**
   * Reorder destination cards.
   */
  async reorderDestinations(orderedIds: string[]): Promise<void> {
    await http.patch("/api/v1/admin/destinations/reorder", orderedIds);
  },
};
