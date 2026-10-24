"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, Image as ImageIcon, Plus } from "lucide-react";
import { uploadService } from "@/service/uploadService";

interface MultiImageUploadInputProps {
  value: string; // Comma separated URLs
  onChange: (value: string) => void;
  folder?: string;
  label?: string;
  helperText?: string;
}

export const MultiImageUploadInput: React.FC<MultiImageUploadInputProps> = ({
  value,
  onChange,
  folder = "gallery",
  label = "Gallery Images",
  helperText = "Add multiple photos for the popup modal gallery",
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Parse comma or newline separated list into array of trimmed strings
  const imageList = value
    ? value
        .split(/[,\n]/)
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean)
    : [];

  const updateImages = (newImages: string[]) => {
    onChange(newImages.join(", "));
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const updated = imageList.filter((_, idx) => idx !== indexToRemove);
    updateImages(updated);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    setIsUploading(true);
    setUploadError(null);

    try {
      const uploadedUrls = await uploadService.uploadImages(fileArray, folder);
      updateImages([...imageList, ...uploadedUrls]);
    } catch (err: any) {
      setUploadError(err?.message || "Failed to upload some images. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-semibold text-[#202124]">{label}</label>
          {helperText && <p className="text-[11px] text-[#5F6368]">{helperText}</p>}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFilesSelected}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="px-3 py-1.5 bg-[#E8F0FE] hover:bg-[#D2E3FC] text-[#1A73E8] border border-[#D2E3FC] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 shrink-0"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Uploading Images...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photos</span>
            </>
          )}
        </button>
      </div>

      {/* Thumbnails Grid */}
      {imageList.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {imageList.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative group rounded-lg overflow-hidden border border-[#DADCE0] bg-slate-100 aspect-video flex items-center justify-center shadow-xs"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Gallery photo ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors cursor-pointer"
                  title="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1 rounded">
                #{idx + 1}
              </span>
            </div>
          ))}

          {/* Add more button tile */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="border-2 border-dashed border-[#DADCE0] hover:border-[#1A73E8] rounded-lg aspect-video flex flex-col items-center justify-center text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#E8F0FE]/30 transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] font-medium">Add More</span>
          </button>
        </div>
      )}

      {/* Direct textarea input for advanced manual editing or pasting URLs */}
      <div>
        <label className="block text-[11px] text-[#5F6368] mb-1">
          Or paste image URLs directly (comma-separated):
        </label>
        <textarea
          rows={2}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://example.com/photo1.jpg, https://example.com/photo2.jpg"
          className="w-full text-xs font-mono px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
        />
      </div>

      {/* Error display */}
      {uploadError && (
        <div className="text-[11px] text-red-600 bg-red-50 border border-red-200 rounded px-2.5 py-1">
          {uploadError}
        </div>
      )}
    </div>
  );
};
