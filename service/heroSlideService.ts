import { http, ApiResponse } from "./apiClient";

export interface HeroSlide {
  id: string;
  imageUrl: string;
  location: string;
  label: string;
  subTitle?: string;
  displayOrder: number;
  active: boolean;

  primaryButtonText: string;
  primaryButtonLink: string;
  showPrimaryButton: boolean;

  secondaryButtonText: string;
  secondaryButtonLink: string;
  showSecondaryButton: boolean;

  destinationName?: string;
  destinationImage?: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface HeroSlideFormData {
  imageUrl: string;
  location: string;
  label: string;
  subTitle?: string;
  displayOrder?: number;
  isActive?: boolean;

  primaryButtonText?: string;
  primaryButtonLink?: string;
  showPrimaryButton?: boolean;

  secondaryButtonText?: string;
  secondaryButtonLink?: string;
  showSecondaryButton?: boolean;

  destinationName?: string;
  destinationImage?: string;
}

export const heroSlideService = {
  /**
   * Get all slides (Admin)
   */
  async getAllSlides(): Promise<HeroSlide[]> {
    const res = await http.get<HeroSlide[]>("/api/v1/admin/hero-slides");
    return res.data;
  },

  /**
   * Get public active slides
   */
  async getPublicSlides(): Promise<HeroSlide[]> {
    const res = await http.get<HeroSlide[]>("/api/v1/public/hero-slides", {
      skipAuth: true,
    });
    return res.data;
  },

  /**
   * Create new slide
   */
  async createSlide(data: HeroSlideFormData): Promise<HeroSlide> {
    const res = await http.post<HeroSlide>("/api/v1/admin/hero-slides", data);
    return res.data;
  },

  /**
   * Update existing slide
   */
  async updateSlide(id: string, data: HeroSlideFormData): Promise<HeroSlide> {
    const res = await http.put<HeroSlide>(`/api/v1/admin/hero-slides/${id}`, data);
    return res.data;
  },

  /**
   * Delete slide
   */
  async deleteSlide(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/hero-slides/${id}`);
  },

  /**
   * Toggle active status
   */
  async toggleActive(id: string): Promise<HeroSlide> {
    const res = await http.patch<HeroSlide>(
      `/api/v1/admin/hero-slides/${id}/toggle-active`
    );
    return res.data;
  },

  /**
   * Reorder slides
   */
  async reorderSlides(orderedIds: string[]): Promise<void> {
    await http.post("/api/v1/admin/hero-slides/reorder", orderedIds);
  },
};
