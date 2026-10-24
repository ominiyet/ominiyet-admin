"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  galleryService,
  GalleryImage,
} from "../../service/galleryService";
import { uploadService } from "../../service/uploadService";
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  Upload,
  Copy,
  Check,
  ImageIcon,
  Maximize2,
  Filter,
} from "lucide-react";

export const GalleryManager: React.FC = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Bulk Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ completed: number; total: number } | null>(null);
  const [uploadCategory, setUploadCategory] = useState("Villa Sanctuary");

  // Single edit / preview modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const data = await galleryService.getAllImages();
      setImages(data);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load gallery images.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4500);
  };

  // Drag & drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const validFiles = Array.from(e.dataTransfer.files).filter((file) =>
        file.type.startsWith("image/")
      );
      if (validFiles.length === 0) {
        showStatus("error", "Please select valid image files (JPG, PNG, WebP).");
        return;
      }
      setPendingFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const validFiles = Array.from(e.target.files).filter((file) =>
        file.type.startsWith("image/")
      );
      setPendingFiles((prev) => [...prev, ...validFiles]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Upload many images at once
  const handleUploadPendingFiles = async () => {
    if (pendingFiles.length === 0) return;

    try {
      setIsUploading(true);
      setUploadProgress({ completed: 0, total: pendingFiles.length });

      // 1. Upload images in bulk safely with concurrency & progress tracking
      const uploadedUrls = await uploadService.uploadImages(
        pendingFiles,
        "gallery",
        (completed, total) => {
          setUploadProgress({ completed, total });
        }
      );

      if (uploadedUrls.length === 0) {
        throw new Error("No images could be uploaded. Please verify image formats.");
      }

      // 2. Batch create gallery records in database
      await galleryService.createBatchImages({
        imageUrls: uploadedUrls,
        category: uploadCategory,
      });

      showStatus("success", `Successfully uploaded and added ${uploadedUrls.length} photos to the gallery!`);
      setPendingFiles([]);
      setUploadProgress(null);
      await fetchImages();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to upload images. Please try again.");
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  // Toggle image active state
  const handleToggleActive = async (id: string) => {
    try {
      const updated = await galleryService.toggleActive(id);
      setImages((prev) => prev.map((img) => (img.id === id ? updated : img)));
      showStatus("success", `Image is now ${updated.active ? "visible" : "hidden"} on the website.`);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to toggle status.");
    }
  };

  // Delete image
  const handleDelete = async (id: string) => {
    try {
      await galleryService.deleteImage(id);
      setImages((prev) => prev.filter((img) => img.id !== id));
      setDeleteConfirmId(null);
      showStatus("success", "Gallery image deleted successfully.");
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to delete image.");
    }
  };

  // Reordering
  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const newImages = [...images];
    const temp = newImages[index];
    newImages[index] = newImages[targetIndex];
    newImages[targetIndex] = temp;

    setImages(newImages);
    try {
      await galleryService.reorderImages(newImages.map((img) => img.id));
    } catch (err: any) {
      showStatus("error", "Failed to persist new order.");
      fetchImages();
    }
  };

  // Copy URL
  const handleCopyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtering
  const filteredImages = images.filter((img) => {
    const matchesSearch =
      (img.title && img.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (img.category && img.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      img.imageUrl.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      selectedCategory === "all" ||
      (img.category && img.category.toLowerCase() === selectedCategory.toLowerCase());
    return matchesSearch && matchesCat;
  });

  const categories = Array.from(
    new Set(images.map((img) => img.category).filter(Boolean) as string[])
  );

  return (
    <div className="space-y-6">
      {/* ── Top Header Strip ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#E8F0FE] text-[#1A73E8]">
                <ImageIcon className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-[#202124]">Gallery Media Manager</h1>
            </div>
            <p className="text-xs text-[#5F6368]">
              Upload multiple high-resolution photos at once to power the scroll-down masonry collage on Ominiyet web.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchImages}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#3C4043] bg-white border border-[#DADCE0] rounded-lg hover:bg-[#F1F3F4] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <div className="px-3 py-1.5 rounded-lg bg-[#F8F9FA] border border-[#E8EAED] text-xs font-semibold text-[#3C4043]">
              Total Photos: <span className="text-[#1A73E8]">{images.length}</span>
            </div>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div
            className={`mt-4 p-3 rounded-lg text-xs font-medium flex items-center justify-between transition-all ${
              statusMessage.type === "success"
                ? "bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6]"
                : "bg-[#FCE8E6] text-[#C5221F] border border-[#FAD2CF]"
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* ── Multi-Image Bulk Uploader Box ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#1A73E8]" />
              Upload Many Images at Once
            </h2>
            <p className="text-xs text-[#5F6368]">
              Select multiple photos from your device or drag and drop them below.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-[#5F6368]">Default Category:</label>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="text-xs bg-white border border-[#DADCE0] rounded-lg px-2.5 py-1.5 font-medium text-[#3C4043] focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
            >
              <option value="Villa Sanctuary">Villa Sanctuary</option>
              <option value="Ocean & Coastline">Ocean & Coastline</option>
              <option value="Wildlife & Safari">Wildlife & Safari</option>
              <option value="Highlands & Mist">Highlands & Mist</option>
              <option value="Culture & Heritage">Culture & Heritage</option>
              <option value="Dining & Cuisine">Dining & Cuisine</option>
            </select>
          </div>
        </div>

        {/* Drag and drop surface */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            dragActive
              ? "border-[#1A73E8] bg-[#E8F0FE]/40"
              : "border-[#DADCE0] hover:border-[#1A73E8]/70 hover:bg-[#F8F9FA]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileInputChange}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#E8F0FE] flex items-center justify-center text-[#1A73E8]">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-[#202124]">
              Drag & Drop multiple images here, or <span className="text-[#1A73E8] underline">browse</span>
            </p>
            <p className="text-xs text-[#5F6368]">
              Supports PNG, JPG, JPEG, WebP, GIF • Unlimited simultaneous files
            </p>
          </div>
        </div>

        {/* Selected files preview tray */}
        {pendingFiles.length > 0 && (
          <div className="mt-5 pt-5 border-t border-[#DADCE0] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#202124]">
                {pendingFiles.length} {pendingFiles.length === 1 ? "Image" : "Images"} Ready to Upload
              </span>
              <button
                onClick={() => setPendingFiles([])}
                className="text-xs text-[#C5221F] hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>

            {/* Thumbnail carousel */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {pendingFiles.map((file, idx) => {
                const objectUrl = URL.createObjectURL(file);
                return (
                  <div
                    key={idx}
                    className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden border border-[#DADCE0] group bg-stone-100"
                  >
                    <img
                      src={objectUrl}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removePendingFile(idx);
                      }}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[9px] text-white truncate px-1 text-center">
                      {(file.size / 1024).toFixed(0)} KB
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Real-time upload progress indicator */}
            {isUploading && uploadProgress && (
              <div className="p-3.5 rounded-xl bg-[#E8F0FE] border border-[#C2E7FF] space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#1A73E8]">
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Uploading photos to Cloudflare R2 storage...
                  </span>
                  <span>
                    {uploadProgress.completed} of {uploadProgress.total} ({Math.round((uploadProgress.completed / Math.max(1, uploadProgress.total)) * 100)}%)
                  </span>
                </div>
                <div className="w-full bg-[#C2E7FF] h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#1A73E8] h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round((uploadProgress.completed / Math.max(1, uploadProgress.total)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Upload Button */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleUploadPendingFiles}
                disabled={isUploading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold shadow-xs cursor-pointer disabled:opacity-50 transition-colors"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Uploading ({uploadProgress?.completed || 0}/{uploadProgress?.total || pendingFiles.length})...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Start Uploading {pendingFiles.length} Photos
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Search and Filter Controls ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by caption, tag, or URL..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F8F9FA] border border-[#DADCE0] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#1A73E8] text-[#202124]"
          />
        </div>

        {categories.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                selectedCategory === "all"
                  ? "bg-[#1A73E8] text-white font-semibold"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All ({images.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? "bg-[#1A73E8] text-white font-semibold"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Gallery Images Grid ── */}
      {loading ? (
        <div className="p-16 text-center bg-white border border-[#DADCE0] rounded-xl shadow-xs">
          <RefreshCw className="w-8 h-8 text-[#1A73E8] animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#5F6368]">Loading gallery collection...</p>
        </div>
      ) : filteredImages.length === 0 ? (
        <div className="p-16 text-center bg-white border border-[#DADCE0] rounded-xl shadow-xs">
          <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#202124] mb-1">No Gallery Images Found</h3>
          <p className="text-xs text-[#5F6368] max-w-sm mx-auto mb-4">
            Upload multiple images above to populate the high-resolution photo collage on the public web.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredImages.map((img, idx) => (
            <div
              key={img.id}
              className={`bg-white border rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group ${
                img.active ? "border-[#DADCE0]" : "border-amber-300 bg-amber-50/20 opacity-80"
              }`}
            >
              {/* Photo Box */}
              <div className="relative h-48 w-full bg-stone-900 overflow-hidden cursor-pointer">
                <img
                  src={img.imageUrl}
                  alt={img.title || "Gallery image"}
                  onClick={() => setPreviewImage(img.imageUrl)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Status Badge */}
                <div className="absolute top-2 left-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${
                      img.active
                        ? "bg-emerald-600/90 backdrop-blur-md text-white"
                        : "bg-amber-600/90 backdrop-blur-md text-white"
                    }`}
                  >
                    {img.active ? "Active" : "Hidden"}
                  </span>
                </div>

                {/* Category Badge */}
                {img.category && (
                  <div className="absolute top-2 right-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-black/60 backdrop-blur-md text-white">
                      {img.category}
                    </span>
                  </div>
                )}

                {/* Hover overlay preview button */}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 pointer-events-none">
                  <span className="p-2 rounded-full bg-white/20 text-white backdrop-blur-md">
                    <Maximize2 className="w-5 h-5" />
                  </span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-3 flex flex-col justify-between flex-1 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#202124] truncate pr-2">
                    {img.title || "Untitled Photo"}
                  </span>
                  <span className="text-[10px] text-gray-400">#{idx + 1}</span>
                </div>

                {/* Quick actions strip */}
                <div className="flex items-center justify-between pt-2 border-t border-[#F1F3F4]">
                  {/* Reordering */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, "up")}
                      title="Move up"
                      className="p-1 rounded text-gray-500 hover:text-[#1A73E8] hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => handleMove(idx, "down")}
                      title="Move down"
                      className="p-1 rounded text-gray-500 hover:text-[#1A73E8] hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Actions: Copy URL, Toggle Visibility, Delete */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(img.id, img.imageUrl)}
                      title="Copy URL"
                      className="p-1.5 rounded text-gray-500 hover:text-gray-800 hover:bg-gray-100 cursor-pointer"
                    >
                      {copiedId === img.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(img.id)}
                      title={img.active ? "Hide on website" : "Show on website"}
                      className={`p-1.5 rounded cursor-pointer ${
                        img.active
                          ? "text-gray-500 hover:text-amber-600 hover:bg-gray-100"
                          : "text-amber-600 hover:bg-amber-100"
                      }`}
                    >
                      {img.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(img.id)}
                      title="Delete photo"
                      className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Lightbox Preview Modal ── */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-xs"
        >
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImage}
            alt="Full size preview"
            className="max-w-full max-h-[85vh] rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteConfirmId && (
        <div
          onClick={() => setDeleteConfirmId(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl max-w-sm w-full p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center gap-3 text-red-600">
              <span className="p-2 rounded-full bg-red-100">
                <Trash2 className="w-5 h-5" />
              </span>
              <h3 className="text-sm font-bold text-[#202124]">Delete Gallery Image?</h3>
            </div>
            <p className="text-xs text-[#5F6368] leading-relaxed">
              Are you sure you want to remove this photo from the gallery? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 rounded-lg border border-[#DADCE0] text-xs font-semibold text-[#3C4043] hover:bg-[#F1F3F4] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-1.5 rounded-lg bg-[#C5221F] hover:bg-[#A51D24] text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
