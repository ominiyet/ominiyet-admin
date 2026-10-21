import { http } from "./apiClient";

export interface IslandEvent {
  id: string;
  slug: string;
  title: string;
  dateText: string;
  eventDate?: string;
  endDate?: string;
  category?: string;
  badgeText?: string;
  icon: string;
  description: string;
  location: string;
  imageUrl?: string;
  youtubeVideoUrl?: string;
  details?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IslandEventFormData {
  slug?: string;
  title: string;
  dateText: string;
  eventDate?: string;
  endDate?: string;
  category?: string;
  badgeText?: string;
  icon: string;
  description: string;
  location: string;
  imageUrl?: string;
  youtubeVideoUrl?: string;
  details?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const eventService = {
  async getAllEvents(): Promise<IslandEvent[]> {
    const res = await http.get<IslandEvent[]>("/api/v1/admin/events");
    return res.data;
  },

  async getEventById(id: string): Promise<IslandEvent> {
    const res = await http.get<IslandEvent>(`/api/v1/admin/events/${id}`);
    return res.data;
  },

  async createEvent(data: IslandEventFormData): Promise<IslandEvent> {
    const res = await http.post<IslandEvent>("/api/v1/admin/events", data);
    return res.data;
  },

  async updateEvent(id: string, data: IslandEventFormData): Promise<IslandEvent> {
    const res = await http.put<IslandEvent>(`/api/v1/admin/events/${id}`, data);
    return res.data;
  },

  async deleteEvent(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/events/${id}`);
  },

  async toggleActive(id: string): Promise<IslandEvent> {
    const res = await http.patch<IslandEvent>(`/api/v1/admin/events/${id}/toggle-active`);
    return res.data;
  },

  async reorderEvents(ids: string[]): Promise<void> {
    await http.put("/api/v1/admin/events/reorder", ids);
  },

  async syncSriLankaCalendar(year: number = 2026): Promise<IslandEvent[]> {
    const res = await http.post<IslandEvent[]>(`/api/v1/admin/events/sync-sri-lanka-calendar?year=${year}`);
    return res.data;
  },
};

