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
   * Fetch all tour categories for admin console.
   */
  async getAllCategories(): Promise<TourCategoryItem[]> {
    const res = await http.get<TourCategoryItem[]>("/api/v1/admin/tour-categories");
    return res.data;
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
