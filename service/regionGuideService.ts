import { http } from "./apiClient";

export interface DestinationItem {
  name: string;
  category: string;
  image: string;
  hours: string;
  fee: string;
  duration: string;
  bestTime: string;
  dressCode?: string;
  description: string;
  highlights: string[];
  lat: number;
  lng: number;
}

export interface RegionGuide {
  id: string;
  slug: string;
  name: string;
  province: string;
  subtitle: string;
  days: string;
  icon: string;
  associatedDistrictIds?: string;
  associatedDistrictList?: string[];
  pinX?: number;
  pinY?: number;
  pinLabel?: string;
  overview?: string;
  tags?: string;
  tagsList?: string[];
  destinationsJson?: string;
  destinations?: DestinationItem[];
  youtubeVideoUrl?: string;
  displayOrder: number;
  active: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RegionGuideFormData {
  slug?: string;
  name: string;
  province: string;
  subtitle: string;
  days: string;
  icon: string;
  associatedDistrictIds?: string;
  pinX?: number;
  pinY?: number;
  pinLabel?: string;
  overview?: string;
  tags?: string;
  destinationsJson?: string;
  destinations?: DestinationItem[];
  youtubeVideoUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const regionGuideService = {
  async getAllRegionGuides(): Promise<RegionGuide[]> {
    const res = await http.get<RegionGuide[]>("/api/v1/admin/region-guides");
    return res.data;
  },

  async getRegionGuideById(id: string): Promise<RegionGuide> {
    const res = await http.get<RegionGuide>(`/api/v1/admin/region-guides/${id}`);
    return res.data;
  },

  async createRegionGuide(data: RegionGuideFormData): Promise<RegionGuide> {
    const res = await http.post<RegionGuide>("/api/v1/admin/region-guides", data);
    return res.data;
  },

  async updateRegionGuide(id: string, data: RegionGuideFormData): Promise<RegionGuide> {
    const res = await http.put<RegionGuide>(`/api/v1/admin/region-guides/${id}`, data);
    return res.data;
  },

  async deleteRegionGuide(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/region-guides/${id}`);
  },

  async toggleActive(id: string): Promise<RegionGuide> {
    const res = await http.patch<RegionGuide>(`/api/v1/admin/region-guides/${id}/toggle-active`);
    return res.data;
  },

  async reorderRegionGuides(ids: string[]): Promise<void> {
    await http.put("/api/v1/admin/region-guides/reorder", ids);
  },
};
