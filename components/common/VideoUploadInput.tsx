"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, Film, Check, AlertCircle } from "lucide-react";
import { uploadService } from "@/service/uploadService";

interface VideoUploadInputProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  helperText?: string;
  icon?: React.ReactNode;
  aspectRatioLabel?: string;
}

export const VideoUploadInput: React.FC<VideoUploadInputProps> = ({
  value,
  onChange,
  folder = "hero-videos",
  label = "Hero Video",
  required = false,
  placeholder = "https://... or upload video to R2",
  helperText,
  icon,
  aspectRatioLabel,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingFileName, setUploadingFileName] = useState<string | null>(null);
  const [uploadingFileSize, setUploadingFileSize] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + " KB";
    }
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith("video/")) {
      setUploadError("Please select a valid video file (MP4, WebM, MOV, etc.).");
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setUploadingFileName(file.name);
    setUploadingFileSize(formatFileSize(file.size));

    try {
      const url = await uploadService.uploadVideo(file, folder);
      onChange(url);
    } catch (err: any) {
      setUploadError(err?.message || "Failed to upload video to Cloudflare R2. Please try again.");
    } finally {
      setIsUploading(false);
      setUploadingFileName(null);
      setUploadingFileSize(null);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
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

  const isR2Url = value && (value.includes("r2.dev") || value.includes(".r2."));

  return (
    <div className="space-y-2">
      {/* Label, Aspect Ratio Badge & Helper */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-[#202124]">
          {icon || <Film className="w-4 h-4 text-[#1A73E8]" />}
          <span>{label}</span>
          {required && <span className="text-red-500">*</span>}
          {aspectRatioLabel && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F1F3F4] text-[#5F6368] border border-[#DADCE0] ml-1">
              {aspectRatioLabel}
            </span>
          )}
        </div>
        {isR2Url && (
          <span className="text-[10px] font-semibold text-[#188038] bg-[#E6F4EA] px-2 py-0.5 rounded-full border border-[#CEEAD6] flex items-center gap-1">
            <Check className="w-3 h-3" />
            <span>Cloudflare R2</span>
          </span>
        )}
      </div>

      {helperText && <p className="text-[11px] text-[#5F6368]">{helperText}</p>}

      {/* URL Input & Upload Action Button */}
      <div className="flex gap-2">
        <input
          type="url"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="flex-1 text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] bg-white"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          className="hidden"
          onChange={handleFileChange}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="px-3.5 py-2 bg-[#E8F0FE] hover:bg-[#D2E3FC] text-[#1A73E8] border border-[#D2E3FC] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0 shadow-xs"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Uploading to R2...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Video</span>
            </>
          )}
        </button>
      </div>

      {/* Active Uploading Progress Banner */}
      {isUploading && (
        <div className="p-3 bg-[#E8F0FE]/60 border border-[#C2E7FF] rounded-lg flex items-center justify-between text-xs text-[#1A73E8] animate-in fade-in">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <div>
              <span className="font-semibold">Uploading video directly to Cloudflare R2...</span>
              {uploadingFileName && (
                <span className="text-[11px] text-[#5F6368] block">
                  {uploadingFileName} ({uploadingFileSize})
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upload Error Banner */}
      {uploadError && (
        <div className="p-2.5 bg-[#FCE8E6] border border-[#FAD2CF] rounded-lg flex items-center justify-between text-xs text-[#C5221F]">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button type="button" onClick={() => setUploadError(null)} className="text-[#C5221F]">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Video Preview or Drag & Drop Area */}
      {value ? (
        <div className="relative rounded-xl border border-[#DADCE0] overflow-hidden bg-black shadow-inner group">
          <div className="w-full flex items-center justify-center aspect-video max-h-56 bg-black">
            <video
              key={value}
              src={value}
              controls
              muted
              playsInline
              className="w-full h-full object-contain"
            />
          </div>

          {/* Quick Actions Overlay (Top Right) */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="px-2 py-1 bg-black/60 hover:bg-black/80 text-white rounded text-[11px] font-medium backdrop-blur-xs flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="p-1 bg-black/60 hover:bg-red-600 text-white rounded backdrop-blur-xs cursor-pointer transition-colors"
              title="Remove video"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            dragActive
              ? "border-[#1A73E8] bg-[#E8F0FE]/40"
              : "border-[#DADCE0] hover:border-[#BDC1C6] bg-slate-50 hover:bg-white"
          }`}
        >
          <div className="flex flex-col items-center justify-center space-y-1.5">
            <div className="p-2.5 rounded-full bg-white border border-[#DADCE0] shadow-xs text-[#1A73E8]">
              <Upload className="w-4 h-4" />
            </div>
            <p className="text-xs font-semibold text-[#202124]">
              Click to upload or drag and drop video
            </p>
            <p className="text-[11px] text-[#5F6368]">
              MP4, WebM or MOV up to high-definition (stored securely in Cloudflare R2)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
