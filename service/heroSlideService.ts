import { http, ApiResponse } from "./apiClient";

export interface HeroSlide {
  id: string;
  imageUrl: string;
  mobileImageUrl?: string;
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

  whatsappText?: string;
  whatsappLink?: string;
  showWhatsapp?: boolean;

  telegramText?: string;
  telegramLink?: string;
  showTelegram?: boolean;

  destinationName?: string;
  destinationImage?: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface HeroSlideFormData {
  imageUrl: string;
  mobileImageUrl?: string;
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

  whatsappText?: string;
  whatsappLink?: string;
  showWhatsapp?: boolean;

  telegramText?: string;
  telegramLink?: string;
  showTelegram?: boolean;

  destinationName?: string;
  destinationImage?: string;
}

export interface HeroSetting {
  id?: string;
  heroMode: "SLIDER" | "VIDEO";
  videoDesktopUrl?: string;
  videoMobileUrl?: string;
  videoLocation?: string;
  videoTitle?: string;
  videoSubTitle?: string;
  videoPrimaryButtonText?: string;
  videoPrimaryButtonLink?: string;
  videoShowPrimaryButton?: boolean;
  videoSecondaryButtonText?: string;
  videoSecondaryButtonLink?: string;
  videoShowSecondaryButton?: boolean;
  videoWhatsappText?: string;
  videoWhatsappLink?: string;
  videoShowWhatsapp?: boolean;
  videoTelegramText?: string;
  videoTelegramLink?: string;
  videoShowTelegram?: boolean;
  createdAt?: string;
  updatedAt?: string;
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

  /**
   * Get Hero presentation mode (SLIDER vs VIDEO) and video settings (Admin)
   */
  async getHeroSetting(): Promise<HeroSetting> {
    const res = await http.get<HeroSetting>("/api/v1/admin/hero-settings");
    return res.data;
  },

  /**
   * Update Hero presentation mode and video settings (Admin)
   */
  async updateHeroSetting(data: Partial<HeroSetting>): Promise<HeroSetting> {
    const res = await http.put<HeroSetting>("/api/v1/admin/hero-settings", data);
    return res.data;
  },

  /**
   * Get Hero presentation mode and video settings (Public)
   */
  async getPublicHeroSetting(): Promise<HeroSetting> {
    const res = await http.get<HeroSetting>("/api/v1/public/hero-settings", {
      skipAuth: true,
    });
    return res.data;
  },
};
