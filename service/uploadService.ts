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
   * Upload multiple image files safely with concurrent chunking & progress reporting.
   * Avoids proxy payload timeouts & body size limits when uploading large batches (e.g. 50+ photos).
   */
  async uploadImages(
    files: File[],
    folder: string = "gallery",
    onProgress?: (completed: number, total: number) => void
  ): Promise<string[]> {
    if (!files || files.length === 0) return [];

    const CONCURRENCY_LIMIT = 4;
    const urls: string[] = [];
    let completedCount = 0;

    // Process files with controlled concurrency
    const queue = [...files];
    const runWorker = async () => {
      while (queue.length > 0) {
        const file = queue.shift();
        if (!file) break;

        try {
          const url = await uploadService.uploadImage(file, folder);
          urls.push(url);
        } catch (err) {
          console.error(`Failed to upload ${file.name}:`, err);
        } finally {
          completedCount++;
          if (onProgress) {
            onProgress(completedCount, files.length);
          }
        }
      }
    };

    const workers = Array.from(
      { length: Math.min(CONCURRENCY_LIMIT, files.length) },
      () => runWorker()
    );
    await Promise.all(workers);

    if (urls.length === 0 && files.length > 0) {
      throw new Error("Failed to upload images. Please check your network and try again.");
    }

    return urls;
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
