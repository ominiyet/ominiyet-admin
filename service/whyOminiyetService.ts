import { http } from "./apiClient";

export interface WhyOminiyetSection {
  id?: string;
  tagline: string;
  heading: string;
  subheading: string;
  badgeYears: string;
  badgeTitle: string;
  badgeSubtitle: string;
  backImageUrl: string;
  frontImageUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface WhyOminiyetSectionFormData {
  tagline?: string;
  heading: string;
  subheading?: string;
  badgeYears?: string;
  badgeTitle?: string;
  badgeSubtitle?: string;
  backImageUrl?: string;
  frontImageUrl?: string;
}

export interface WhyOminiyetFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  displayOrder: number;
  active: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface WhyOminiyetFeatureFormData {
  title: string;
  description: string;
  icon: string;
  iconBg?: string;
  iconColor?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface WhyOminiyetResponse {
  section: WhyOminiyetSection;
  features: WhyOminiyetFeature[];
}

export const whyOminiyetService = {
  /**
   * Get complete Why Ominiyet configuration & features (Admin)
   */
  async getAdminData(): Promise<WhyOminiyetResponse> {
    const res = await http.get<WhyOminiyetResponse>("/api/v1/admin/why-ominiyet");
    return {
      section: res.data?.section || {
        tagline: "WHY OMINIYET",
        heading: "We Don't Just Book Trips. We Craft Memories.",
        subheading: "Trusted by travellers from 40+ countries, our team lives and breathes Sri Lanka — and it shows in every itinerary we create.",
        badgeYears: "10+",
        badgeTitle: "Years of",
        badgeSubtitle: "Island Expertise",
        backImageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80",
        frontImageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
      },
      features: Array.isArray(res.data?.features) ? res.data.features : [],
    };
  },

  /**
   * Get public active Why Ominiyet data (Guest portal)
   */
  async getPublicData(): Promise<WhyOminiyetResponse> {
    const res = await http.get<WhyOminiyetResponse>("/api/v1/public/why-ominiyet", {
      skipAuth: true,
    });
    return {
      section: res.data?.section,
      features: Array.isArray(res.data?.features) ? res.data.features : [],
    };
  },

  /**
   * Update section header, badge, and images
   */
  async updateSection(data: WhyOminiyetSectionFormData): Promise<WhyOminiyetSection> {
    const res = await http.put<WhyOminiyetSection>("/api/v1/admin/why-ominiyet/section", data);
    return res.data;
  },

  /**
   * Create a new feature item
   */
  async createFeature(data: WhyOminiyetFeatureFormData): Promise<WhyOminiyetFeature> {
    const res = await http.post<WhyOminiyetFeature>("/api/v1/admin/why-ominiyet/features", data);
    return res.data;
  },

  /**
   * Update existing feature item
   */
  async updateFeature(id: string, data: WhyOminiyetFeatureFormData): Promise<WhyOminiyetFeature> {
    const res = await http.put<WhyOminiyetFeature>(`/api/v1/admin/why-ominiyet/features/${id}`, data);
    return res.data;
  },

  /**
   * Delete feature item
   */
  async deleteFeature(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/why-ominiyet/features/${id}`);
  },

  /**
   * Toggle feature active status
   */
  async toggleFeatureActive(id: string): Promise<WhyOminiyetFeature> {
    const res = await http.patch<WhyOminiyetFeature>(`/api/v1/admin/why-ominiyet/features/${id}/toggle-active`);
    return res.data;
  },

  /**
   * Reorder features
   */
  async reorderFeatures(orderedIds: string[]): Promise<void> {
    await http.put("/api/v1/admin/why-ominiyet/features/reorder", orderedIds);
  },
};
