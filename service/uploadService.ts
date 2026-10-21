import { http } from "./apiClient";

export interface UploadImageResponse {
  url: string;
}

export interface UploadImagesResponse {
  urls: string[];
}

export const uploadService = {
  /**
   * Upload a single image file.
   * Returns the secure public URL of the uploaded image.
   */
  async uploadImage(file: File, folder: string = "why-sri-lanka"): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const res = await http.post<UploadImageResponse>("/api/v1/admin/uploads/image", formData);
    return res.data.url;
  },

  /**
   * Upload multiple image files at once.
   * Returns an array of public URLs of the uploaded images.
   */
  async uploadImages(files: File[], folder: string = "why-sri-lanka"): Promise<string[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("folder", folder);

    const res = await http.post<UploadImagesResponse>("/api/v1/admin/uploads/images", formData);
    return res.data.urls;
  },

  /**
   * Upload a video file to Cloudflare R2 storage.
   * Returns the secure public URL of the uploaded video.
   */
  async uploadVideo(file: File, folder: string = "hero-videos"): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    try {
      const res = await http.post<UploadImageResponse>("/api/v1/admin/uploads/video", formData);
      return res.data.url;
    } catch {
      const res = await http.post<UploadImageResponse>("/api/v1/admin/uploads/image", formData);
      return res.data.url;
    }
  },
};
