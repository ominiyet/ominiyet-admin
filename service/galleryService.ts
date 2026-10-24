import { http } from "./apiClient";

export interface GalleryImage {
  id: string;
  imageUrl: string;
  title?: string;
  category?: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryImageFormData {
  imageUrl: string;
  title?: string;
  category?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface GalleryBatchCreateData {
  imageUrls: string[];
  title?: string;
  category?: string;
}

export const galleryService = {
  async getAllImages(): Promise<GalleryImage[]> {
    const res = await http.get<GalleryImage[]>("/api/v1/admin/gallery");
    return res.data;
  },

  async getImageById(id: string): Promise<GalleryImage> {
    const res = await http.get<GalleryImage>(`/api/v1/admin/gallery/${id}`);
    return res.data;
  },

  async createImage(data: GalleryImageFormData): Promise<GalleryImage> {
    const res = await http.post<GalleryImage>("/api/v1/admin/gallery", data);
    return res.data;
  },

  async createBatchImages(data: GalleryBatchCreateData): Promise<GalleryImage[]> {
    const res = await http.post<GalleryImage[]>("/api/v1/admin/gallery/batch", data);
    return res.data;
  },

  async updateImage(id: string, data: GalleryImageFormData): Promise<GalleryImage> {
    const res = await http.put<GalleryImage>(`/api/v1/admin/gallery/${id}`, data);
    return res.data;
  },

  async deleteImage(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/gallery/${id}`);
  },

  async toggleActive(id: string): Promise<GalleryImage> {
    const res = await http.patch<GalleryImage>(`/api/v1/admin/gallery/${id}/toggle-active`);
    return res.data;
  },

  async reorderImages(imageIds: string[]): Promise<void> {
    await http.put("/api/v1/admin/gallery/reorder", imageIds);
  },
};
