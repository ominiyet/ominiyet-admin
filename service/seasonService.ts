import { http } from "./apiClient";

export interface MonthSeason {
  id: string;
  monthCode: string;
  monthName: string;
  iconType: string;
  temp: string;
  rain: string;
  status: string;
  badge?: string;
  climateGuide?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MonthSeasonFormData {
  monthCode: string;
  monthName: string;
  iconType: string;
  temp: string;
  rain: string;
  status: string;
  badge?: string;
  climateGuide?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const seasonService = {
  async getAllSeasons(): Promise<MonthSeason[]> {
    const res = await http.get<MonthSeason[]>("/api/v1/admin/seasons");
    return res.data;
  },

  async getSeasonById(id: string): Promise<MonthSeason> {
    const res = await http.get<MonthSeason>(`/api/v1/admin/seasons/${id}`);
    return res.data;
  },

  async createSeason(data: MonthSeasonFormData): Promise<MonthSeason> {
    const res = await http.post<MonthSeason>("/api/v1/admin/seasons", data);
    return res.data;
  },

  async updateSeason(id: string, data: MonthSeasonFormData): Promise<MonthSeason> {
    const res = await http.put<MonthSeason>(`/api/v1/admin/seasons/${id}`, data);
    return res.data;
  },

  async deleteSeason(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/seasons/${id}`);
  },

  async toggleActive(id: string): Promise<MonthSeason> {
    const res = await http.patch<MonthSeason>(`/api/v1/admin/seasons/${id}/toggle-active`);
    return res.data;
  },

  async reorderSeasons(ids: string[]): Promise<void> {
    await http.put("/api/v1/admin/seasons/reorder", ids);
  },
};
