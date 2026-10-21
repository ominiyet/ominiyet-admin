import { http } from "./apiClient";

export interface ProductCategoryItem {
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

export interface ProductCategoryFormData {
  slug?: string;
  name: string;
  description?: string;
  icon?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const productCategoryService = {
  /**
   * Fetch all product categories for admin console.
   */
  async getAllCategories(): Promise<ProductCategoryItem[]> {
    const res = await http.get<ProductCategoryItem[]>("/api/v1/admin/product-categories");
    return res.data;
  },

  /**
   * Fetch category details by ID.
   */
  async getCategoryById(id: string): Promise<ProductCategoryItem> {
    const res = await http.get<ProductCategoryItem>(`/api/v1/admin/product-categories/${id}`);
    return res.data;
  },

  /**
   * Create a new product category.
   */
  async createCategory(data: ProductCategoryFormData): Promise<ProductCategoryItem> {
    const res = await http.post<ProductCategoryItem>("/api/v1/admin/product-categories", data);
    return res.data;
  },

  /**
   * Update an existing product category.
   */
  async updateCategory(id: string, data: ProductCategoryFormData): Promise<ProductCategoryItem> {
    const res = await http.put<ProductCategoryItem>(`/api/v1/admin/product-categories/${id}`, data);
    return res.data;
  },

  /**
   * Delete a product category.
   */
  async deleteCategory(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/product-categories/${id}`);
  },

  /**
   * Toggle category active visibility.
   */
  async toggleActive(id: string): Promise<ProductCategoryItem> {
    const res = await http.patch<ProductCategoryItem>(`/api/v1/admin/product-categories/${id}/toggle-active`);
    return res.data;
  },

  /**
   * Reorder categories.
   */
  async reorderCategories(orderedIds: string[]): Promise<void> {
    await http.put("/api/v1/admin/product-categories/reorder", orderedIds);
  },
};
