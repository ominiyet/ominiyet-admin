"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, Image as ImageIcon, Check } from "lucide-react";
import { uploadService } from "@/service/uploadService";

interface ImageUploadInputProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  helperText?: string;
}

export const ImageUploadInput: React.FC<ImageUploadInputProps> = ({
  value,
  onChange,
  folder = "uploads",
  label = "Featured Image",
  required = false,
  placeholder = "https://example.com/image.jpg or upload below",
  helperText,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid image file (JPG, PNG, WebP, etc.).");
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const url = await uploadService.uploadImage(file, folder);
      onChange(url);
    } catch (err: any) {
      setUploadError(err?.message || "Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-2">
      {/* Label & Requirement */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
        <label className="block text-xs font-semibold text-[#202124] shrink-0">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {helperText && (
          <span className="text-[11px] text-[#5F6368] leading-tight sm:text-right">
            {helperText}
          </span>
        )}
      </div>

      {/* URL Input with Upload Button */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="flex-1 text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] min-w-0"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="px-3 py-2 bg-[#E8F0FE] hover:bg-[#D2E3FC] text-[#1A73E8] border border-[#D2E3FC] rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Image</span>
            </>
          )}
        </button>
      </div>

      {/* Drag & Drop Zone or Live Preview */}
      {value ? (
        <div className="relative rounded-lg border border-[#DADCE0] overflow-hidden bg-slate-50 group">
          <div className="h-36 w-full flex items-center justify-center bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Uploaded Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLElement).style.display = "none";
              }}
            />
          </div>

          <div className="p-2 bg-white flex items-center justify-between border-t border-[#DADCE0] text-xs gap-2">
            <span className="text-[11px] text-[#5F6368] truncate max-w-[160px] sm:max-w-xs">{value}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="text-[11px] text-[#1A73E8] hover:underline cursor-pointer"
              >
                Change Image
              </button>
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-[11px] text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
            dragActive
              ? "border-[#1A73E8] bg-[#E8F0FE]/40"
              : "border-[#DADCE0] hover:border-[#1A73E8] hover:bg-slate-50"
          }`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center justify-center py-2 text-[#1A73E8]">
              <Loader2 className="w-6 h-6 animate-spin mb-1" />
              <p className="text-xs font-medium">Uploading image, please wait...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-2 text-[#5F6368]">
              <div className="w-9 h-9 rounded-full bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center mb-2">
                <ImageIcon className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-[#202124]">
                Click or drag & drop to upload an image
              </p>
              <p className="text-[11px] text-[#5F6368] mt-0.5">Supports PNG, JPG, WebP up to 20MB</p>
            </div>
          )}
        </div>
      )}

      {/* Error message */}
      {uploadError && (
        <div className="text-[11px] text-red-600 bg-red-50 border border-red-200 rounded px-2.5 py-1">
          {uploadError}
        </div>
      )}
    </div>
  );
};
