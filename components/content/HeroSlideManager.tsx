"use client";

import React, { useState, useEffect } from "react";
import {
  heroSlideService,
  HeroSlide,
  HeroSlideFormData,
  HeroSetting,
} from "../../service/heroSlideService";
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  ExternalLink,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  SlidersHorizontal,
  ChevronRight,
  HelpCircle,
  ArrowRight,
  MessageCircle,
  Video,
  Smartphone,
  Monitor,
  Play,
  Save,
  Film,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";
import { VideoUploadInput } from "../common/VideoUploadInput";
import ConfirmationModal from "../common/ConfirmationModal";

export function HeroSlideManager() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Hero Mode Setting (SLIDER vs VIDEO)
  const [heroSetting, setHeroSetting] = useState<HeroSetting>({
    heroMode: "SLIDER",
    videoDesktopUrl: "",
    videoMobileUrl: "",
    videoLocation: "",
    videoTitle: "",
    videoSubTitle: "",
    videoPrimaryButtonText: "",
    videoPrimaryButtonLink: "",
    videoShowPrimaryButton: true,
    videoSecondaryButtonText: "",
    videoSecondaryButtonLink: "",
    videoShowSecondaryButton: true,
  });
  const [isSavingSetting, setIsSavingSetting] = useState(false);

  // Modal State for Slide
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HeroSlide | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Preview Simulator State
  const [previewSlide, setPreviewSlide] = useState<HeroSlide | null>(null);
  const [previewVideoOpen, setPreviewVideoOpen] = useState(false);
  const [simulatorDevice, setSimulatorDevice] = useState<"desktop" | "mobile">("desktop");

  // Form State for Slide
  const [formData, setFormData] = useState<HeroSlideFormData>({
    imageUrl: "",
    mobileImageUrl: "",
    location: "",
    label: "",
    subTitle: "",
    displayOrder: 1,
    isActive: true,
    primaryButtonText: "",
    primaryButtonLink: "",
    showPrimaryButton: true,
    secondaryButtonText: "",
    secondaryButtonLink: "",
    showSecondaryButton: false,
    whatsappText: "WhatsApp",
    whatsappLink: "https://wa.me/94706459413",
    showWhatsapp: true,
    telegramText: "Telegram",
    telegramLink: "https://t.me/+94706459413",
    showTelegram: true,
  });

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [slidesData, settingData] = await Promise.all([
        heroSlideService.getAllSlides(),
        heroSlideService.getHeroSetting().catch(() => null),
      ]);
      setSlides(slidesData);
      if (settingData) {
        setHeroSetting(settingData);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load hero configurations from API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 5000);
  };

  // Switch between SLIDER and VIDEO mode
  const handleToggleMode = async (mode: "SLIDER" | "VIDEO") => {
    try {
      setIsSavingSetting(true);
      const updated = await heroSlideService.updateHeroSetting({ heroMode: mode });
      setHeroSetting((prev) => ({ ...prev, heroMode: updated.heroMode }));
      showToast(
        mode === "VIDEO"
          ? "Switched to Hero Video Mode (Cinematic Background Video)"
          : "Switched to Image Slider Mode (Multi-slide Carousel)"
      );
    } catch (err: any) {
      showError("Failed to update hero presentation mode: " + (err?.message || "Unknown error"));
    } finally {
      setIsSavingSetting(false);
    }
  };

  // Save video settings
  const handleSaveVideoSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingSetting(true);
      const updated = await heroSlideService.updateHeroSetting(heroSetting);
      setHeroSetting(updated);
      showToast("Hero Video configurations saved successfully!");
    } catch (err: any) {
      showError("Failed to save hero video settings: " + (err?.message || "Unknown error"));
    } finally {
      setIsSavingSetting(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingSlide(null);
    setFormData({
      imageUrl: "",
      mobileImageUrl: "",
      location: "",
      label: "",
      subTitle: "",
      displayOrder: slides.length + 1,
      isActive: true,
      primaryButtonText: "Browse Packages",
      primaryButtonLink: "#packages",
      showPrimaryButton: true,
      secondaryButtonText: "WhatsApp",
      secondaryButtonLink: "https://wa.me/94706459413",
      showSecondaryButton: true,
      whatsappText: "WhatsApp",
      whatsappLink: "https://wa.me/94706459413",
      showWhatsapp: true,
      telegramText: "Telegram",
      telegramLink: "https://t.me/+94706459413",
      showTelegram: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (slide: HeroSlide) => {
    setEditingSlide(slide);
    setFormData({
      imageUrl: slide.imageUrl,
      mobileImageUrl: slide.mobileImageUrl || "",
      location: slide.location,
      label: slide.label,
      subTitle: slide.subTitle || "",
      displayOrder: slide.displayOrder,
      isActive: slide.active,
      primaryButtonText: slide.primaryButtonText || "Browse Packages",
      primaryButtonLink: slide.primaryButtonLink || "#packages",
      showPrimaryButton: slide.showPrimaryButton,
      secondaryButtonText: slide.secondaryButtonText || "Chat on WhatsApp",
      secondaryButtonLink: slide.secondaryButtonLink || "https://wa.me/94706459413",
      showSecondaryButton: slide.showSecondaryButton,
      whatsappText: slide.whatsappText || slide.secondaryButtonText || "WhatsApp",
      whatsappLink: slide.whatsappLink || slide.secondaryButtonLink || "https://wa.me/94706459413",
      showWhatsapp: slide.showWhatsapp ?? slide.showSecondaryButton ?? true,
      telegramText: slide.telegramText || "Telegram",
      telegramLink: slide.telegramLink || "https://t.me/+94706459413",
      showTelegram: slide.showTelegram ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.imageUrl || !formData.location || !formData.label) {
      showError("Please enter Desktop Image URL, Location, and Headline.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingSlide) {
        await heroSlideService.updateSlide(editingSlide.id, formData);
        showToast(`Slide "${formData.label}" updated successfully!`);
      } else {
        await heroSlideService.createSlide(formData);
        showToast(`Slide "${formData.label}" created successfully!`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      showError("Error saving slide: " + (err?.message || "Unknown error"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await heroSlideService.deleteSlide(deleteTarget.id);
      showToast(`Slide "${deleteTarget.label}" removed.`);
      setDeleteTarget(null);
      await loadData();
    } catch (err: any) {
      showError("Error deleting slide: " + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    try {
      await heroSlideService.toggleActive(slide.id);
      showToast(`Slide status updated.`);
      await loadData();
    } catch (err: any) {
      showError("Error updating status: " + err.message);
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= slides.length) return;

    const reordered = [...slides];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const orderedIds = reordered.map((s) => s.id);
    try {
      await heroSlideService.reorderSlides(orderedIds);
      await loadData();
      showToast("Slide order updated.");
    } catch (err: any) {
      showError("Error updating order: " + err.message);
    }
  };

  return (
    <div className="space-y-5">
      {/* ── Subheader / Control Toolbar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#DADCE0]">
        <div>
          <h2 className="text-xl font-bold text-[#202124] tracking-tight">
            Hero Banner & Presentation Management
          </h2>
          <p className="text-xs text-[#5F6368] mt-0.5">
            Choose between an Image Slider or a Single Hero Video. Configure separate media streams for desktop and mobile screens.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2 rounded hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#202124] border border-[#DADCE0] transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>

          <a
            href={process.env.NEXT_PUBLIC_MAIN_URL || "https://ominiyet.com"}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded border border-[#DADCE0] hover:bg-[#F8F9FA] text-xs font-medium text-[#202124] flex items-center gap-1.5 transition-colors"
          >
            <span>View Website</span>
            <ExternalLink className="w-3 h-3 text-[#5F6368]" />
          </a>

          {heroSetting.heroMode === "SLIDER" && (
            <button
              onClick={handleOpenCreate}
              className="px-3.5 py-1.5 rounded bg-[#1A73E8] hover:bg-[#174EA6] text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Slide</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Success Toast Notification ── */}
      {successMessage && (
        <div className="p-3 rounded-lg bg-[#E6F4EA] border border-[#CEEAD6] text-[#137333] text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#188038]" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-[#137333]">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── Error Banner ── */}
      {error && (
        <div className="p-3 rounded-lg bg-[#FCE8E6] border border-[#FAD2CF] text-[#C5221F] text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#D93025]" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-[#C5221F]">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── MODE SELECTOR CARD ── */}
      <div className="bg-white rounded-xl border border-[#DADCE0] p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
                Public Hero Presentation Mode
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  heroSetting.heroMode === "VIDEO"
                    ? "bg-[#FEF7E0] text-[#B06000] border border-[#FEEFC3]"
                    : "bg-[#E8F0FE] text-[#1A73E8] border border-[#C2E7FF]"
                }`}
              >
                {heroSetting.heroMode === "VIDEO" ? "Active: Single Hero Video" : "Active: Image Slider"}
              </span>
            </div>
            <p className="text-xs text-[#5F6368] mt-1">
              Select how the main hero banner renders on the guest homepage.
            </p>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="inline-flex rounded-lg border border-[#DADCE0] p-1 bg-[#F8F9FA] self-start md:self-auto">
            <button
              type="button"
              disabled={isSavingSetting}
              onClick={() => handleToggleMode("SLIDER")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                heroSetting.heroMode === "SLIDER"
                  ? "bg-white text-[#1A73E8] shadow-xs border border-[#DADCE0]"
                  : "text-[#5F6368] hover:text-[#202124]"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>1. Image Slider Mode</span>
            </button>

            <button
              type="button"
              disabled={isSavingSetting}
              onClick={() => handleToggleMode("VIDEO")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                heroSetting.heroMode === "VIDEO"
                  ? "bg-white text-[#B06000] shadow-xs border border-[#DADCE0]"
                  : "text-[#5F6368] hover:text-[#202124]"
              }`}
            >
              <Film className="w-4 h-4" />
              <span>2. Hero Video Mode</span>
            </button>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          MODE 2 CONFIG: HERO VIDEO SETTINGS (Desktop & Mobile Video Streams)
         ═══════════════════════════════════════════════════════════════════════ */}
      {heroSetting.heroMode === "VIDEO" && (
        <div className="bg-white rounded-xl border border-[#DADCE0] shadow-xs overflow-hidden animate-in fade-in">
          <div className="px-5 py-3.5 bg-[#FEF7E0]/40 border-b border-[#FEEFC3] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-[#B06000]" />
              <h3 className="font-semibold text-xs text-[#202124]">
                Hero Video Configuration (Desktop & Mobile Video Streams)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setPreviewVideoOpen(true)}
              className="px-3 py-1 bg-white hover:bg-[#F8F9FA] text-[#202124] border border-[#DADCE0] rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[#1A73E8]" />
              <span>Live Video Simulator</span>
            </button>
          </div>

          <form onSubmit={handleSaveVideoSettings} className="p-5 space-y-5 text-xs font-sans">
            {/* Dual Video Inputs with Cloudflare R2 Upload: Desktop (16:9) & Mobile (9:16) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-[#DADCE0] bg-[#F8F9FA]">
              {/* Desktop Video Stream */}
              <div>
                <VideoUploadInput
                  label="Desktop View Video (16:9 Widescreen)"
                  aspectRatioLabel="16:9"
                  required
                  icon={<Monitor className="w-4 h-4 text-[#1A73E8]" />}
                  value={heroSetting.videoDesktopUrl || ""}
                  onChange={(url) => setHeroSetting({ ...heroSetting, videoDesktopUrl: url })}
                  folder="hero-videos/desktop"
                  placeholder="https://... or upload desktop video to R2"
                  helperText="Played on desktop and large screens (1920x1080 MP4 recommended). Uploads directly to Cloudflare R2."
                />
              </div>

              {/* Mobile Video Stream */}
              <div>
                <VideoUploadInput
                  label="Mobile View Video (9:16 Vertical / Smartphone)"
                  aspectRatioLabel="9:16"
                  icon={<Smartphone className="w-4 h-4 text-[#34A853]" />}
                  value={heroSetting.videoMobileUrl || ""}
                  onChange={(url) => setHeroSetting({ ...heroSetting, videoMobileUrl: url })}
                  folder="hero-videos/mobile"
                  placeholder="https://... or upload mobile video to R2"
                  helperText="Played on mobile devices & vertical screens. Uploads directly to Cloudflare R2 (falls back to desktop video if empty)."
                />
              </div>
            </div>

            {/* Video Overlay Text */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#202124] mb-1 font-semibold">
                  Location Eyebrow Tag
                </label>
                <input
                  type="text"
                  placeholder="e.g. UNAWATUNA · SRI LANKA"
                  value={heroSetting.videoLocation || ""}
                  onChange={(e) =>
                    setHeroSetting({ ...heroSetting, videoLocation: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none uppercase font-medium"
                />
              </div>

              <div>
                <label className="block text-[#202124] mb-1 font-semibold">
                  Main Headline / Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Barefoot Luxury by the Indian Ocean"
                  value={heroSetting.videoTitle || ""}
                  onChange={(e) =>
                    setHeroSetting({ ...heroSetting, videoTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#202124] mb-1 font-semibold">
                Subtitle Description
              </label>
              <textarea
                rows={2}
                placeholder="Wake to turquoise waters, golden sunsets, and private sanctuary at Ominiyet Villa."
                value={heroSetting.videoSubTitle || ""}
                onChange={(e) =>
                  setHeroSetting({ ...heroSetting, videoSubTitle: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none resize-none"
              />
            </div>

            {/* Video Call To Action Buttons (Primary, WhatsApp & Telegram) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Primary Button */}
              <div className="p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-[#202124]">Primary Action Button</span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[#5F6368]">
                    <input
                      type="checkbox"
                      checked={heroSetting.videoShowPrimaryButton}
                      onChange={(e) =>
                        setHeroSetting({ ...heroSetting, videoShowPrimaryButton: e.target.checked })
                      }
                      className="rounded text-[#1A73E8]"
                    />
                    <span>Show</span>
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="Button Text (e.g. Browse Packages)"
                  value={heroSetting.videoPrimaryButtonText || ""}
                  onChange={(e) =>
                    setHeroSetting({ ...heroSetting, videoPrimaryButtonText: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Target Link (e.g. #packages)"
                  value={heroSetting.videoPrimaryButtonLink || ""}
                  onChange={(e) =>
                    setHeroSetting({ ...heroSetting, videoPrimaryButtonLink: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white text-xs"
                />
              </div>

              {/* WhatsApp Contact Button */}
              <div className="p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#25D366]" />
                    <span className="font-semibold text-xs text-[#202124]">WhatsApp Contact</span>
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[#5F6368]">
                    <input
                      type="checkbox"
                      checked={heroSetting.videoShowWhatsapp ?? heroSetting.videoShowSecondaryButton ?? true}
                      onChange={(e) =>
                        setHeroSetting({
                          ...heroSetting,
                          videoShowWhatsapp: e.target.checked,
                          videoShowSecondaryButton: e.target.checked,
                        })
                      }
                      className="rounded text-[#25D366]"
                    />
                    <span>Show</span>
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="Button Text (e.g. WhatsApp)"
                  value={heroSetting.videoWhatsappText || heroSetting.videoSecondaryButtonText || ""}
                  onChange={(e) =>
                    setHeroSetting({
                      ...heroSetting,
                      videoWhatsappText: e.target.value,
                      videoSecondaryButtonText: e.target.value,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="WhatsApp URL (e.g. https://wa.me/94706459413)"
                  value={heroSetting.videoWhatsappLink || heroSetting.videoSecondaryButtonLink || ""}
                  onChange={(e) =>
                    setHeroSetting({
                      ...heroSetting,
                      videoWhatsappLink: e.target.value,
                      videoSecondaryButtonLink: e.target.value,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white text-xs"
                />
              </div>

              {/* Telegram Contact Button */}
              <div className="p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#229ED9]" />
                    <span className="font-semibold text-xs text-[#202124]">Telegram Contact</span>
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[#5F6368]">
                    <input
                      type="checkbox"
                      checked={heroSetting.videoShowTelegram ?? true}
                      onChange={(e) =>
                        setHeroSetting({ ...heroSetting, videoShowTelegram: e.target.checked })
                      }
                      className="rounded text-[#229ED9]"
                    />
                    <span>Show</span>
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="Button Text (e.g. Telegram)"
                  value={heroSetting.videoTelegramText ?? "Telegram"}
                  onChange={(e) =>
                    setHeroSetting({ ...heroSetting, videoTelegramText: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Telegram URL (e.g. https://t.me/+94706459413)"
                  value={heroSetting.videoTelegramLink ?? "https://t.me/+94706459413"}
                  onChange={(e) =>
                    setHeroSetting({ ...heroSetting, videoTelegramLink: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DADCE0]">
              <button
                type="submit"
                disabled={isSavingSetting}
                className="px-5 py-2 rounded-lg bg-[#1A73E8] hover:bg-[#174EA6] text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {isSavingSetting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save Hero Video Settings</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          MODE 1 SLIDE TABLE: IMAGE SLIDES (Desktop & Mobile Responsive Images)
         ═══════════════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-xl border border-[#DADCE0] overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 border-b border-[#DADCE0] bg-[#F8F9FA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#1A73E8]" />
            <h3 className="font-semibold text-xs text-[#202124]">
              Image Carousel Slides ({slides.length})
            </h3>
            {heroSetting.heroMode === "VIDEO" && (
              <span className="text-[11px] text-[#5F6368] italic">
                (Inactive on homepage while Hero Video Mode is enabled)
              </span>
            )}
          </div>
          <button
            onClick={handleOpenCreate}
            className="px-3 py-1.5 rounded bg-[#1A73E8] hover:bg-[#174EA6] text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[#5F6368]">
                <th className="py-2.5 px-3 font-semibold w-16 text-center">Order</th>
                <th className="py-2.5 px-3 font-semibold w-48">Media Preview (Desktop / Mobile)</th>
                <th className="py-2.5 px-3 font-semibold">Slide Details & Copy</th>
                <th className="py-2.5 px-3 font-semibold">Buttons & CTAs</th>
                <th className="py-2.5 px-3 font-semibold w-24 text-center">Status</th>
                <th className="py-2.5 pr-4 text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADCE0]">
              {slides.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                    No hero slides created yet. Click "Create New Slide" to add one.
                  </td>
                </tr>
              ) : (
                slides.map((slide, index) => (
                  <tr key={slide.id} className="hover:bg-[#F8F9FA] transition-colors">
                    {/* Order Controls */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex flex-col items-center justify-center gap-0.5">
                        <button
                          onClick={() => handleMoveOrder(index, "up")}
                          disabled={index === 0}
                          className="p-1 rounded hover:bg-[#E8EAED] disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3 h-3 text-[#5F6368]" />
                        </button>
                        <span className="font-bold text-xs text-[#202124]">{index + 1}</span>
                        <button
                          onClick={() => handleMoveOrder(index, "down")}
                          disabled={index === slides.length - 1}
                          className="p-1 rounded hover:bg-[#E8EAED] disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3 h-3 text-[#5F6368]" />
                        </button>
                      </div>
                    </td>

                    {/* Dual Media Preview */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {/* Desktop Image */}
                        <div
                          onClick={() => {
                            setPreviewSlide(slide);
                            setSimulatorDevice("desktop");
                          }}
                          className="relative w-24 h-14 rounded-lg overflow-hidden border border-[#DADCE0] bg-[#F1F3F4] cursor-pointer group shrink-0"
                          title="Click to preview desktop view"
                        >
                          <img
                            src={slide.imageUrl}
                            alt={slide.label}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] font-bold px-1 rounded">
                            16:9
                          </span>
                        </div>

                        {/* Mobile Image Indicator / Thumbnail */}
                        {slide.mobileImageUrl ? (
                          <div
                            onClick={() => {
                              setPreviewSlide(slide);
                              setSimulatorDevice("mobile");
                            }}
                            className="relative w-9 h-14 rounded-lg overflow-hidden border border-[#DADCE0] bg-[#F1F3F4] cursor-pointer group shrink-0"
                            title="Custom mobile portrait image configured! Click to preview."
                          >
                            <img
                              src={slide.mobileImageUrl}
                              alt="Mobile portrait"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <span className="absolute bottom-0.5 inset-x-0 bg-black/75 text-white text-[8px] font-bold text-center">
                              📱
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-[#80868B] px-1.5 py-0.5 rounded border border-dashed border-[#DADCE0]">
                            Auto Crop
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Slide Details */}
                    <td className="py-3 px-3">
                      <div className="space-y-1">
                        <span className="inline-block text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 rounded bg-[#E8F0FE] text-[#1A73E8]">
                          📍 {slide.location}
                        </span>
                        <div className="font-bold text-xs text-[#202124]">{slide.label}</div>
                        <p className="text-[#5F6368] text-[11px] line-clamp-1 max-w-md">
                          {slide.subTitle || "No subtitle"}
                        </p>
                      </div>
                    </td>

                    {/* Buttons */}
                    <td className="py-3 px-3">
                      <div className="space-y-1">
                        {slide.showPrimaryButton && (
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6500]" />
                            <span className="font-medium text-[#202124]">{slide.primaryButtonText}</span>
                            <span className="text-[#80868B]">({slide.primaryButtonLink})</span>
                          </div>
                        )}
                        {slide.showSecondaryButton && (
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]" />
                            <span className="font-medium text-[#202124]">{slide.secondaryButtonText}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Status Toggle Switch */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => handleToggleActive(slide)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          slide.active
                            ? "bg-[#E6F4EA] text-[#188038] hover:bg-[#CEEAD6]"
                            : "bg-[#F1F3F4] text-[#80868B] hover:bg-[#E8EAED]"
                        }`}
                        title="Click to toggle visibility"
                      >
                        {slide.active ? (
                          <>
                            <Eye className="w-3 h-3 text-[#188038]" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3 text-[#80868B]" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3 pr-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setPreviewSlide(slide);
                            setSimulatorDevice("desktop");
                          }}
                          className="p-1.5 rounded hover:bg-[#F1F3F4] text-[#5F6368] transition-colors cursor-pointer"
                          title="Preview in simulator"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(slide)}
                          className="p-1.5 rounded hover:bg-[#F1F3F4] text-[#1A73E8] transition-colors cursor-pointer"
                          title="Edit Slide"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(slide)}
                          className="p-1.5 rounded hover:bg-[#FCE8E6] text-[#D93025] transition-colors cursor-pointer"
                          title="Delete Slide"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Slide Simulator Modal (Interactive Desktop & Mobile View) ── */}
      {previewSlide && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`bg-[#1A1A2E] text-white rounded-2xl border border-white/20 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 transition-all ${
              simulatorDevice === "mobile" ? "max-w-xs w-full" : "max-w-3xl w-full"
            }`}
          >
            {/* Header with Device Switcher */}
            <div className="p-3.5 bg-black/50 border-b border-white/10 flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FF6500]" />
                Hero Simulator
              </span>

              {/* Device Toggle */}
              <div className="flex items-center bg-white/10 p-0.5 rounded-lg border border-white/20">
                <button
                  type="button"
                  onClick={() => setSimulatorDevice("desktop")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    simulatorDevice === "desktop" ? "bg-white text-[#202124]" : "text-white/70 hover:text-white"
                  }`}
                >
                  <Monitor className="w-3 h-3" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSimulatorDevice("mobile")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    simulatorDevice === "mobile" ? "bg-white text-[#202124]" : "text-white/70 hover:text-white"
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  <span>Mobile</span>
                </button>
              </div>

              <button
                onClick={() => setPreviewSlide(null)}
                className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Screen View */}
            <div
              className={`relative overflow-hidden ${
                simulatorDevice === "mobile" ? "h-[500px]" : "h-80 sm:h-96"
              }`}
            >
              <img
                src={
                  simulatorDevice === "mobile" && previewSlide.mobileImageUrl
                    ? previewSlide.mobileImageUrl
                    : previewSlide.imageUrl
                }
                alt={previewSlide.label}
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Full Page Gradient Overlay on Desktop */}
              {simulatorDevice === "desktop" && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(105deg, #1A1A2E 0%, rgba(26,26,46,0.70) 42%, rgba(26,26,46,0.18) 100%)",
                    zIndex: 2,
                  }}
                />
              )}
              <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-center max-w-lg z-10 pointer-events-none">
                <div
                  className={`pointer-events-auto ${
                    simulatorDevice === "mobile"
                      ? "rounded-2xl backdrop-blur-md border border-white/15 shadow-2xl p-[15px] bg-[#1A1A2E]/30 w-full"
                      : "w-fit"
                  }`}
                  style={{
                    maxWidth: 420,
                  }}
                >
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/30 w-fit mb-2 uppercase">
                    📍 {previewSlide.location}
                  </span>

                  <h2
                    className={`font-bold text-white leading-tight mb-2 ${
                      simulatorDevice === "mobile" ? "text-lg" : "text-xl sm:text-2xl"
                    }`}
                  >
                    {previewSlide.label}
                  </h2>

                  <div className="w-10 h-1 bg-[#FF6500] rounded-full mb-3" />

                  <p className="text-white/80 text-xs mb-4 line-clamp-2">
                    {previewSlide.subTitle}
                  </p>

                  <div className={`flex flex-wrap gap-2 ${simulatorDevice === "mobile" ? "w-full" : ""}`}>
                    {previewSlide.showPrimaryButton && (
                      <span className={`px-3 py-1.5 rounded-md bg-[#FF6500] text-white text-xs font-semibold shadow-sm text-center ${
                        simulatorDevice === "mobile" ? "w-full" : ""
                      }`}>
                        {previewSlide.primaryButtonText}
                      </span>
                    )}
                    {previewSlide.showSecondaryButton && (
                      <span className={`px-3 py-1.5 rounded-md bg-white/10 border border-white/30 text-white text-xs font-semibold text-center ${
                        simulatorDevice === "mobile" ? "w-full" : ""
                      }`}>
                        {previewSlide.secondaryButtonText}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Video Simulator Modal ── */}
      {previewVideoOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`bg-[#1A1A2E] text-white rounded-2xl border border-white/20 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 transition-all ${
              simulatorDevice === "mobile" ? "max-w-xs w-full" : "max-w-3xl w-full"
            }`}
          >
            <div className="p-3.5 bg-black/50 border-b border-white/10 flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Film className="w-4 h-4 text-[#B06000]" />
                Hero Video Simulator
              </span>

              {/* Device Toggle */}
              <div className="flex items-center bg-white/10 p-0.5 rounded-lg border border-white/20">
                <button
                  type="button"
                  onClick={() => setSimulatorDevice("desktop")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    simulatorDevice === "desktop" ? "bg-white text-[#202124]" : "text-white/70 hover:text-white"
                  }`}
                >
                  <Monitor className="w-3 h-3" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSimulatorDevice("mobile")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    simulatorDevice === "mobile" ? "bg-white text-[#202124]" : "text-white/70 hover:text-white"
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  <span>Mobile</span>
                </button>
              </div>

              <button
                onClick={() => setPreviewVideoOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`relative overflow-hidden ${
                simulatorDevice === "mobile" ? "h-[500px]" : "h-80 sm:h-96"
              }`}
            >
              <video
                src={
                  simulatorDevice === "mobile" && heroSetting.videoMobileUrl
                    ? heroSetting.videoMobileUrl
                    : heroSetting.videoDesktopUrl || ""
                }
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Full Page Gradient Overlay on Desktop */}
              {simulatorDevice === "desktop" && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(105deg, #1A1A2E 0%, rgba(26,26,46,0.70) 42%, rgba(26,26,46,0.18) 100%)",
                    zIndex: 2,
                  }}
                />
              )}
              <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-center max-w-lg z-10 pointer-events-none">
                <div
                  className={`pointer-events-auto ${
                    simulatorDevice === "mobile"
                      ? "rounded-2xl backdrop-blur-md border border-white/15 shadow-2xl p-[15px] bg-[#1A1A2E]/30 w-full"
                      : "w-fit"
                  }`}
                  style={{
                    maxWidth: 420,
                  }}
                >
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/30 w-fit mb-2 uppercase">
                    📍 {heroSetting.videoLocation}
                  </span>

                  <h2
                    className={`font-bold text-white leading-tight mb-2 ${
                      simulatorDevice === "mobile" ? "text-lg" : "text-xl sm:text-2xl"
                    }`}
                  >
                    {heroSetting.videoTitle}
                  </h2>

                  <div className="w-10 h-1 bg-[#FF6500] rounded-full mb-3" />

                  <p className="text-white/80 text-xs mb-4 line-clamp-2">
                    {heroSetting.videoSubTitle}
                  </p>

                  <div className={`flex flex-wrap gap-2 ${simulatorDevice === "mobile" ? "w-full" : ""}`}>
                    {heroSetting.videoShowPrimaryButton && (
                      <span className={`px-3 py-1.5 rounded-md bg-[#FF6500] text-white text-xs font-semibold shadow-sm text-center ${
                        simulatorDevice === "mobile" ? "w-full" : ""
                      }`}>
                        {heroSetting.videoPrimaryButtonText}
                      </span>
                    )}
                    {heroSetting.videoShowSecondaryButton && (
                      <span className={`px-3 py-1.5 rounded-md bg-white/10 border border-white/30 text-white text-xs font-semibold text-center ${
                        simulatorDevice === "mobile" ? "w-full" : ""
                      }`}>
                        {heroSetting.videoSecondaryButtonText}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Create / Edit Slide Dialog Modal (Dual Desktop & Mobile Image Support) ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-2xl w-full max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[92vh] flex flex-col font-sans overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-[#DADCE0] bg-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center shrink-0">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm sm:text-base text-[#202124]">
                    {editingSlide ? "Edit Slide (Responsive Desktop & Mobile Media)" : "Create New Slide"}
                  </h3>
                  <p className="text-[11px] text-[#5F6368] hidden sm:block">
                    Configure desktop widescreen & mobile smartphone media streams with custom action CTAs
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#202124] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 text-xs overscroll-contain">
                {/* Dual Image Uploads: Desktop and Mobile */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 sm:p-4 rounded-xl border border-[#DADCE0] bg-[#F8F9FA]">
                  {/* Desktop Image */}
                  <div>
                    <ImageUploadInput
                      label="Desktop Slide Image"
                      required
                      value={formData.imageUrl}
                      onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                      folder="hero-slides/desktop"
                      placeholder="https://... or upload desktop image"
                      helperText="Widescreen photo recommended (1920x1080 or 16:9)"
                    />
                  </div>

                  {/* Mobile Image */}
                  <div>
                    <ImageUploadInput
                      label="Mobile Slide Image (Smartphone View)"
                      value={formData.mobileImageUrl || ""}
                      onChange={(url) => setFormData({ ...formData, mobileImageUrl: url })}
                      folder="hero-slides/mobile"
                      placeholder="https://... or upload mobile portrait image"
                      helperText="Portrait photo recommended (1080x1920 or 9:16 vertical). Falls back to desktop image if left empty."
                    />
                  </div>
                </div>

                {/* Location Eyebrow and Display Order */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[#202124] mb-1 font-medium">
                      Location Tag <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ELLA NINE ARCH BRIDGE"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none uppercase font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[#202124] mb-1 font-medium">
                      Display Order
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formData.displayOrder}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          displayOrder: parseInt(e.target.value) || 1,
                        })
                      }
                      className="w-full px-3 py-2 rounded border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Main Headline */}
                <div>
                  <label className="block text-[#202124] mb-1 font-medium">
                    Main Headline / Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. The Bridge in the Mist"
                    value={formData.label}
                    onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none font-medium"
                  />
                </div>

                {/* Subtitle */}
                <div>
                  <label className="block text-[#202124] mb-1 font-medium">
                    Subtitle Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Watch tea trains roll through jungle-clad arches in the heart of the highlands."
                    value={formData.subTitle}
                    onChange={(e) => setFormData({ ...formData, subTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none resize-none"
                  />
                </div>

                {/* Buttons & Actions: Responsive Grid for CTAs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                  {/* Primary Button */}
                  <div className="p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-[#202124]">
                        Primary Button (CTA 1)
                      </span>
                      <label className="flex items-center gap-1.5 cursor-pointer text-[#5F6368]">
                        <input
                          type="checkbox"
                          checked={formData.showPrimaryButton}
                          onChange={(e) =>
                            setFormData({ ...formData, showPrimaryButton: e.target.checked })
                          }
                          className="rounded text-[#1A73E8]"
                        />
                        <span>Show on Slide</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-[#5F6368] mb-1 font-medium">Button Text</label>
                      <input
                        type="text"
                        placeholder="Browse Packages"
                        value={formData.primaryButtonText}
                        onChange={(e) =>
                          setFormData({ ...formData, primaryButtonText: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[#5F6368] mb-1 font-medium">Target URL / Anchor</label>
                      <input
                        type="text"
                        placeholder="#packages"
                        value={formData.primaryButtonLink}
                        onChange={(e) =>
                          setFormData({ ...formData, primaryButtonLink: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* WhatsApp Contact Button */}
                  <div className="p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#25D366]" />
                        <span className="font-semibold text-xs text-[#202124]">WhatsApp Contact</span>
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer text-[#5F6368]">
                        <input
                          type="checkbox"
                          checked={formData.showWhatsapp ?? formData.showSecondaryButton ?? true}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              showWhatsapp: e.target.checked,
                              showSecondaryButton: e.target.checked,
                            })
                          }
                          className="rounded text-[#25D366]"
                        />
                        <span>Show on Slide</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-[#5F6368] mb-1 font-medium">Button Text</label>
                      <input
                        type="text"
                        placeholder="WhatsApp"
                        value={formData.whatsappText || formData.secondaryButtonText || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            whatsappText: e.target.value,
                            secondaryButtonText: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[#5F6368] mb-1 font-medium">WhatsApp Link / Number</label>
                      <input
                        type="text"
                        placeholder="https://wa.me/94706459413"
                        value={formData.whatsappLink || formData.secondaryButtonLink || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            whatsappLink: e.target.value,
                            secondaryButtonLink: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Telegram Contact Button */}
                  <div className="p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-2 md:col-span-2 lg:col-span-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#229ED9]" />
                        <span className="font-semibold text-xs text-[#202124]">Telegram Contact</span>
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer text-[#5F6368]">
                        <input
                          type="checkbox"
                          checked={formData.showTelegram ?? true}
                          onChange={(e) =>
                            setFormData({ ...formData, showTelegram: e.target.checked })
                          }
                          className="rounded text-[#229ED9]"
                        />
                        <span>Show on Slide</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-[#5F6368] mb-1 font-medium">Button Text</label>
                      <input
                        type="text"
                        placeholder="Telegram"
                        value={formData.telegramText ?? "Telegram"}
                        onChange={(e) =>
                          setFormData({ ...formData, telegramText: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[#5F6368] mb-1 font-medium">Telegram Link / Handle</label>
                      <input
                        type="text"
                        placeholder="https://t.me/+94706459413"
                        value={formData.telegramLink ?? "https://t.me/+94706459413"}
                        onChange={(e) =>
                          setFormData({ ...formData, telegramLink: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-[#DADCE0] bg-[#F8F9FA] shrink-0">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActiveToggle"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded text-[#1A73E8] w-4 h-4 cursor-pointer focus:ring-0"
                  />
                  <label htmlFor="isActiveToggle" className="text-xs text-[#202124] font-medium cursor-pointer select-none">
                    Activate slide on public website immediately
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#DADCE0] bg-white hover:bg-[#F1F3F4] text-xs font-medium text-[#5F6368] hover:text-[#202124] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 rounded-lg bg-[#1A73E8] hover:bg-[#174EA6] text-xs font-semibold text-white shadow-sm transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {isSaving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingSlide ? "Save Changes" : "Create Slide"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Slide?"
        message={`Are you sure you want to delete slide "${deleteTarget?.label}"? This will permanently remove it from the public homepage hero carousel.`}
        confirmText="Yes, Delete Slide"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
