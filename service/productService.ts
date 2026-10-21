import { http } from "./apiClient";

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName?: string;
  tag?: string;
  badge?: string;
  origin?: string;
  description: string;
  imageUrl: string;
  galleryImages?: string;
  inquiryMessage?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductFormData {
  slug?: string;
  name: string;
  categorySlug: string;
  categoryName?: string;
  tag?: string;
  badge?: string;
  origin?: string;
  description: string;
  imageUrl: string;
  galleryImages?: string;
  inquiryMessage?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const productService = {
  /**
   * Fetch all products for admin console.
   */
  async getAllProducts(): Promise<ProductItem[]> {
    const res = await http.get<ProductItem[]>("/api/v1/admin/products");
    return res.data;
  },

  /**
   * Fetch product details by ID.
   */
  async getProductById(id: string): Promise<ProductItem> {
    const res = await http.get<ProductItem>(`/api/v1/admin/products/${id}`);
    return res.data;
  },

  /**
   * Create a new product (no price).
   */
  async createProduct(data: ProductFormData): Promise<ProductItem> {
    const res = await http.post<ProductItem>("/api/v1/admin/products", data);
    return res.data;
  },

  /**
   * Update an existing product.
   */
  async updateProduct(id: string, data: ProductFormData): Promise<ProductItem> {
    const res = await http.put<ProductItem>(`/api/v1/admin/products/${id}`, data);
    return res.data;
  },

  /**
   * Delete a product.
   */
  async deleteProduct(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/products/${id}`);
  },

  /**
   * Toggle product active visibility.
   */
  async toggleActive(id: string): Promise<ProductItem> {
    const res = await http.patch<ProductItem>(`/api/v1/admin/products/${id}/toggle-active`);
    return res.data;
  },

  /**
   * Reorder products.
   */
  async reorderProducts(orderedIds: string[]): Promise<void> {
    await http.put("/api/v1/admin/products/reorder", orderedIds);
  },
};
