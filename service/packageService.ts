import { http } from "./apiClient";

export interface TourPackage {
  id: string;
  slug: string;
  title: string;
  category: string;
  badgeText?: string;
  badgeColor?: string;
  imageUrl: string;
  galleryImages?: string;
  meta: string;
  inclusions: string;
  description?: string;
  price: string;
  pricePer: string;
  youtubeVideoUrl?: string;
  itineraryDetails?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TourPackageFormData {
  slug?: string;
  title: string;
  category: string;
  badgeText?: string;
  badgeColor?: string;
  imageUrl: string;
  galleryImages?: string;
  meta: string;
  inclusions: string;
  description?: string;
  price: string;
  pricePer: string;
  youtubeVideoUrl?: string;
  itineraryDetails?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const packageService = {
  async getAllPackages(): Promise<TourPackage[]> {
    const res = await http.get<TourPackage[]>("/api/v1/admin/packages");
    return res.data;
  },

  async getPackageById(id: string): Promise<TourPackage> {
    const res = await http.get<TourPackage>(`/api/v1/admin/packages/${id}`);
    return res.data;
  },

  async createPackage(data: TourPackageFormData): Promise<TourPackage> {
    const res = await http.post<TourPackage>("/api/v1/admin/packages", data);
    return res.data;
  },

  async updatePackage(id: string, data: TourPackageFormData): Promise<TourPackage> {
    const res = await http.put<TourPackage>(`/api/v1/admin/packages/${id}`, data);
    return res.data;
  },

  async deletePackage(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/packages/${id}`);
  },

  async toggleActive(id: string): Promise<TourPackage> {
    const res = await http.patch<TourPackage>(`/api/v1/admin/packages/${id}/toggle-active`);
    return res.data;
  },

  async reorderPackages(ids: string[]): Promise<void> {
    await http.put("/api/v1/admin/packages/reorder", ids);
  },
};
