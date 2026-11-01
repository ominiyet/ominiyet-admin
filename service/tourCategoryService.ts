import { http } from "./apiClient";

export interface TourCategoryItem {
  id: string;
  slug: string;
  name: string;
  description?: string;
  icon?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TourCategoryFormData {
  slug?: string;
  name: string;
  description?: string;
  icon?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const tourCategoryService = {
  /**
   * Fetch all tour categories for admin console from database with multi-tier fallback.
   */
  async getAllCategories(): Promise<TourCategoryItem[]> {
    // 1. Try Admin authenticated endpoint
    try {
      const res = await http.get<TourCategoryItem[]>("/api/v1/admin/tour-categories");
      if (Array.isArray(res?.data) && res.data.length > 0) {
        return normalizeCategories(res.data);
      }
    } catch (err) {
      console.warn("Admin tour-categories fetch failed, trying public endpoint...", err);
    }

    // 2. Try Public endpoint from current API base
    try {
      const pubRes = await http.get<TourCategoryItem[]>("/api/v1/public/tour-categories", { skipAuth: true });
      if (Array.isArray(pubRes?.data) && pubRes.data.length > 0) {
        return normalizeCategories(pubRes.data);
      }
    } catch (err) {
      console.warn("Local public tour-categories fetch failed, trying production API...", err);
    }

    // 3. Fallback to production live API (database)
    try {
      const prodRes = await fetch("https://api.ominiyet.com/api/v1/public/tour-categories", {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (prodRes.ok) {
        const json = await prodRes.json();
        if (Array.isArray(json?.data) && json.data.length > 0) {
          return normalizeCategories(json.data);
        }
      }
    } catch (err) {
      console.error("Failed to load tour categories from database fallback:", err);
    }

    return [];
  },

  /**
   * Fetch public tour categories directly.
   */
  async getPublicCategories(): Promise<TourCategoryItem[]> {
    try {
      const pubRes = await http.get<TourCategoryItem[]>("/api/v1/public/tour-categories", { skipAuth: true });
      if (Array.isArray(pubRes?.data) && pubRes.data.length > 0) {
        return normalizeCategories(pubRes.data);
      }
    } catch (e) {
      // ignore
    }

    try {
      const prodRes = await fetch("https://api.ominiyet.com/api/v1/public/tour-categories", {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (prodRes.ok) {
        const json = await prodRes.json();
        if (Array.isArray(json?.data)) {
          return normalizeCategories(json.data);
        }
      }
    } catch (e) {
      // ignore
    }

    return [];
  },

  /**
   * Fetch category details by ID.
   */
  async getCategoryById(id: string): Promise<TourCategoryItem> {
    const res = await http.get<TourCategoryItem>(`/api/v1/admin/tour-categories/${id}`);
    return res.data;
  },

  /**
   * Create a new tour category.
   */
  async createCategory(data: TourCategoryFormData): Promise<TourCategoryItem> {
    const res = await http.post<TourCategoryItem>("/api/v1/admin/tour-categories", data);
    return res.data;
  },

  /**
   * Update an existing tour category.
   */
  async updateCategory(id: string, data: TourCategoryFormData): Promise<TourCategoryItem> {
    const res = await http.put<TourCategoryItem>(`/api/v1/admin/tour-categories/${id}`, data);
    return res.data;
  },

  /**
   * Delete a tour category.
   */
  async deleteCategory(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/tour-categories/${id}`);
  },

  /**
   * Toggle category active status.
   */
  async toggleActive(id: string): Promise<TourCategoryItem> {
    const res = await http.patch<TourCategoryItem>(`/api/v1/admin/tour-categories/${id}/toggle-active`);
    return res.data;
  },

  /**
   * Reorder tour categories.
   */
  async reorderCategories(orderedIds: string[]): Promise<void> {
    await http.put("/api/v1/admin/tour-categories/reorder", orderedIds);
  },
};

function normalizeCategories(items: any[]): TourCategoryItem[] {
  return items.map((c, idx) => ({
    id: String(c.id || c.slug || `cat-${idx}`),
    slug: String(c.slug || "").trim(),
    name: String(c.name || c.slug || "").trim(),
    description: c.description || "",
    icon: c.icon || "",
    displayOrder: typeof c.displayOrder === "number" ? c.displayOrder : idx + 1,
    active: c.active !== undefined ? Boolean(c.active) : Boolean(c.isActive ?? true),
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  })).sort((a, b) => a.displayOrder - b.displayOrder);
}
