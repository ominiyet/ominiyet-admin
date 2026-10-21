import { http } from "./apiClient";

export interface KidActivityItem {
  id: string;
  slug: string;
  title: string;
  subTitle?: string;
  category: string;
  ageGroup: string;
  duration: string;
  location: string;
  badge?: string;
  primaryImage: string;
  galleryImages?: string;
  galleryImageList?: string[];
  videoUrl?: string;
  features?: string;
  featureList?: string[];
  notAllowedThings?: string;
  notAllowedList?: string[];
  overview?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface KidActivityFormData {
  title: string;
  slug?: string;
  subTitle?: string;
  category: string;
  ageGroup: string;
  duration: string;
  location: string;
  badge?: string;
  primaryImage: string;
  galleryImages?: string;
  videoUrl?: string;
  features?: string;
  notAllowedThings?: string;
  overview?: string;
  displayOrder?: number;
  active?: boolean;
}

export const kidActivityService = {
  getAllActivities: async (): Promise<KidActivityItem[]> => {
    const res = await http.get<KidActivityItem[]>("/api/v1/admin/for-kids");
    return res.data || [];
  },

  getActivityById: async (id: string): Promise<KidActivityItem> => {
    const res = await http.get<KidActivityItem>(`/api/v1/admin/for-kids/${id}`);
    return res.data;
  },

  createActivity: async (data: KidActivityFormData): Promise<KidActivityItem> => {
    const res = await http.post<KidActivityItem>("/api/v1/admin/for-kids", data);
    return res.data;
  },

  updateActivity: async (id: string, data: KidActivityFormData): Promise<KidActivityItem> => {
    const res = await http.put<KidActivityItem>(`/api/v1/admin/for-kids/${id}`, data);
    return res.data;
  },

  deleteActivity: async (id: string): Promise<void> => {
    await http.delete(`/api/v1/admin/for-kids/${id}`);
  },

  toggleActive: async (id: string): Promise<KidActivityItem> => {
    const res = await http.patch<KidActivityItem>(`/api/v1/admin/for-kids/${id}/toggle-active`);
    return res.data;
  },

  reorderActivities: async (orderedIds: string[]): Promise<void> => {
    await http.put("/api/v1/admin/for-kids/reorder", orderedIds);
  },
};
