import { http } from "./apiClient";

export interface Experience {
  id: string;
  slug: string;
  icon: string;
  title: string;
  description: string;
  badge?: string;
  imageUrl: string;
  galleryImages?: string;
  youtubeVideoUrl?: string;
  details?: string;
  targetLink?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExperienceFormData {
  slug?: string;
  icon: string;
  title: string;
  description: string;
  badge?: string;
  imageUrl: string;
  galleryImages?: string;
  youtubeVideoUrl?: string;
  details?: string;
  targetLink?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const experienceService = {
  async getAllExperiences(): Promise<Experience[]> {
    const res = await http.get<Experience[]>("/api/v1/admin/experiences");
    return res.data;
  },

  async getExperienceById(id: string): Promise<Experience> {
    const res = await http.get<Experience>(`/api/v1/admin/experiences/${id}`);
    return res.data;
  },

  async createExperience(data: ExperienceFormData): Promise<Experience> {
    const res = await http.post<Experience>("/api/v1/admin/experiences", data);
    return res.data;
  },

  async updateExperience(id: string, data: ExperienceFormData): Promise<Experience> {
    const res = await http.put<Experience>(`/api/v1/admin/experiences/${id}`, data);
    return res.data;
  },

  async deleteExperience(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/experiences/${id}`);
  },

  async toggleActive(id: string): Promise<Experience> {
    const res = await http.patch<Experience>(`/api/v1/admin/experiences/${id}/toggle-active`);
    return res.data;
  },

  async reorderExperiences(ids: string[]): Promise<void> {
    await http.put("/api/v1/admin/experiences/reorder", ids);
  },
};
