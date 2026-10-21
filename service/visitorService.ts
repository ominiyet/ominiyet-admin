import { http } from "./apiClient";

export interface Visitor {
  id: string;
  ipAddress: string;
  latitude?: number | null;
  longitude?: number | null;
  accuracy?: number | null;
  city?: string | null;
  country?: string | null;
  countryCode?: string | null;
  pageUrl?: string | null;
  referrer?: string | null;
  userAgent?: string | null;
  device?: string | null;
  visitedAt: string;
}

export interface VisitorStats {
  totalVisits: number;
  todayVisits: number;
  withCoordinatesCount: number;
  uniqueVisitorsCount: number;
}

export const visitorService = {
  /**
   * Fetch recent visitors for admin console.
   */
  async getRecentVisitors(limit: number = 100): Promise<Visitor[]> {
    const res = await http.get<Visitor[]>(`/api/v1/admin/visitors?limit=${limit}`);
    return res.data;
  },

  /**
   * Fetch visitor statistics.
   */
  async getVisitorStats(): Promise<VisitorStats> {
    const res = await http.get<VisitorStats>("/api/v1/admin/visitors/stats");
    return res.data;
  },

  /**
   * Delete a single visitor log.
   */
  async deleteVisitor(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/visitors/${id}`);
  },

  /**
   * Clear all visitor logs.
   */
  async clearAllVisitors(): Promise<void> {
    await http.delete("/api/v1/admin/visitors/all");
  },
};
