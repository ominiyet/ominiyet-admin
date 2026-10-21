import { http, ApiResponse } from "./apiClient";

export interface TourPackageItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  categoryLabel?: string;
  badgeText?: string;
  badgeColor?: string;
  days: string;
  pax?: string;
  vehicleType?: string;
  price?: string | number;
  pricePer?: string;
  imageUrl: string;
  galleryImages?: string;
  youtubeVideoUrl?: string;
  route?: string;
  overview?: string;
  inclusions?: string;
  itinerary?: string;
  hotels?: string;

  // Geolocation
  locationName?: string;
  latitude?: number;
  longitude?: number;

  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TourPackageFormData {
  slug?: string;
  title: string;
  category: string;
  categoryLabel?: string;
  badgeText?: string;
  badgeColor?: string;
  days: string;
  pax?: string;
  vehicleType?: string;
  price?: string | number;
  pricePer?: string;
  imageUrl: string;
  galleryImages?: string;
  youtubeVideoUrl?: string;
  route?: string;
  overview?: string;
  inclusions?: string;
  itinerary?: string;
  hotels?: string;

  locationName?: string;
  latitude?: number;
  longitude?: number;

  displayOrder?: number;
  isActive?: boolean;
}

export const packageService = {
  /**
   * Fetch all tour packages (both active and inactive) for admin console.
   */
  async getAllPackages(): Promise<TourPackageItem[]> {
    const res = await http.get<TourPackageItem[]>("/api/v1/admin/packages");
    return res.data;
  },

  /**
   * Fetch package details by ID.
   */
  async getPackageById(id: string): Promise<TourPackageItem> {
    const res = await http.get<TourPackageItem>(`/api/v1/admin/packages/${id}`);
    return res.data;
  },

  /**
   * Create a new tour package.
   */
  async createPackage(data: TourPackageFormData): Promise<TourPackageItem> {
    const res = await http.post<TourPackageItem>("/api/v1/admin/packages", data);
    return res.data;
  },

  /**
   * Update an existing tour package.
   */
  async updatePackage(id: string, data: TourPackageFormData): Promise<TourPackageItem> {
    const res = await http.put<TourPackageItem>(`/api/v1/admin/packages/${id}`, data);
    return res.data;
  },

  /**
   * Delete a tour package.
   */
  async deletePackage(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/packages/${id}`);
  },

  /**
   * Toggle tour package active status.
   */
  async toggleActive(id: string): Promise<TourPackageItem> {
    const res = await http.patch<TourPackageItem>(`/api/v1/admin/packages/${id}/toggle-active`);
    return res.data;
  },

  /**
   * Reorder tour packages.
   */
  async reorderPackages(orderedIds: string[]): Promise<void> {
    await http.put("/api/v1/admin/packages/reorder", orderedIds);
  },
};
