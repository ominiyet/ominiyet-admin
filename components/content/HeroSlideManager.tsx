"use client";

import React, { useState, useEffect } from "react";
import {
  heroSlideService,
  HeroSlide,
  HeroSlideFormData,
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
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

export function HeroSlideManager() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [previewSlide, setPreviewSlide] = useState<HeroSlide | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState<HeroSlideFormData>({
    imageUrl: "",
    location: "",
    label: "",
    subTitle: "",
    displayOrder: 1,
    isActive: true,
    primaryButtonText: "Browse Packages",
    primaryButtonLink: "#packages",
    showPrimaryButton: true,
    secondaryButtonText: "Chat on WhatsApp",
    secondaryButtonLink: "https://wa.me/94706459413",
    showSecondaryButton: true,
    destinationName: "",
    destinationImage: "",
  });

  const loadSlides = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await heroSlideService.getAllSlides();
      setSlides(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load hero slides from API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlides();
  }, []);

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleOpenCreate = () => {
    setEditingSlide(null);
    setFormData({
      imageUrl: "https://images.unsplash.com/photo-1546708973-b339540b5162?w=1600&q=80",
      location: "GALLE FORT HERITAGE",
      label: "Colonial Ramparts by the Indian Ocean",
      subTitle: "Walk along 17th-century coral ramparts as golden ocean sunsets illuminate Galle harbour.",
      displayOrder: slides.length + 1,
      isActive: true,
      primaryButtonText: "Browse Packages",
      primaryButtonLink: "#packages",
      showPrimaryButton: true,
      secondaryButtonText: "Chat on WhatsApp",
      secondaryButtonLink: "https://wa.me/94706459413",
      showSecondaryButton: true,
      destinationName: "Galle Fort",
      destinationImage: "https://images.unsplash.com/photo-1546708973-b339540b5162?w=200&q=70",
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (slide: HeroSlide) => {
    setEditingSlide(slide);
    setFormData({
      imageUrl: slide.imageUrl,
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
      destinationName: slide.destinationName || "",
      destinationImage: slide.destinationImage || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.imageUrl || !formData.location || !formData.label) {
      alert("Please enter Image URL, Location, and Headline.");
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
      await loadSlides();
    } catch (err: any) {
      alert("Error saving slide: " + (err?.message || "Unknown error"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (slide: HeroSlide) => {
    if (!confirm(`Are you sure you want to delete slide "${slide.label}"?`)) {
      return;
    }
    try {
      await heroSlideService.deleteSlide(slide.id);
      showToast(`Slide "${slide.label}" removed.`);
      await loadSlides();
    } catch (err: any) {
      alert("Error deleting slide: " + err.message);
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    try {
      await heroSlideService.toggleActive(slide.id);
      showToast(`Slide status updated.`);
      await loadSlides();
    } catch (err: any) {
      alert("Error updating status: " + err.message);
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
      await loadSlides();
      showToast("Slide order updated.");
    } catch (err: any) {
      alert("Error updating order: " + err.message);
    }
  };

  return (
    <div className="space-y-5">
      {/* ── Subheader / Control Toolbar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#DADCE0]">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-medium text-[#202124] tracking-tight">
              Hero Slider & Button Management
            </h2>
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#E8F0FE] text-[#1A73E8]">
              {slides.length} Slides Total
            </span>
          </div>
          <p className="text-xs text-[#5F6368] mt-1">
            Manage public website hero carousel images, headline texts, and call-to-action button links.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadSlides}
            className="p-2 rounded hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#202124] border border-[#DADCE0] transition-colors cursor-pointer"
            title="Refresh Slides"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>

          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded border border-[#DADCE0] hover:bg-[#F8F9FA] text-xs font-medium text-[#202124] flex items-center gap-1.5 transition-colors"
          >
            <span>View Website</span>
            <ExternalLink className="w-3 h-3 text-[#5F6368]" />
          </a>

          <button
            onClick={handleOpenCreate}
            className="px-3.5 py-1.5 rounded bg-[#1A73E8] hover:bg-[#174EA6] text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Slide</span>
          </button>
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
          <button onClick={loadSlides} className="underline font-semibold cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* ── Slides High-Density Table (Google Cloud Console style) ── */}
      <div className="rounded-lg border border-[#DADCE0] bg-white overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-[#DADCE0] bg-[#F8F9FA] text-[#202124] font-medium h-10">
                <th className="py-2 px-3 text-center w-12 font-medium">Order</th>
                <th className="py-2 px-3 w-28 font-medium">Preview</th>
                <th className="py-2 px-4 font-medium">Slide Details</th>
                <th className="py-2 px-4 font-medium">Buttons & Actions</th>
                <th className="py-2 px-3 font-medium text-center">Status</th>
                <th className="py-2 pr-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F4]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                    <div className="flex flex-col items-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin text-[#1A73E8]" />
                      <span>Loading hero slides from database...</span>
                    </div>
                  </td>
                </tr>
              ) : slides.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                    No slides found. Click &quot;Create New Slide&quot; to add your first hero carousel slide.
                  </td>
                </tr>
              ) : (
                slides.map((slide, idx) => (
                  <tr key={slide.id} className="hover:bg-[#F8F9FA] transition-colors">
                    {/* Order column & Up/Down arrows */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex flex-col items-center gap-0.5">
                        <button
                          disabled={idx === 0}
                          onClick={() => handleMoveOrder(idx, "up")}
                          className="p-1 rounded hover:bg-[#E8EAED] text-[#5F6368] disabled:opacity-20 cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <span className="font-semibold text-xs text-[#202124] font-mono">
                          {idx + 1}
                        </span>
                        <button
                          disabled={idx === slides.length - 1}
                          onClick={() => handleMoveOrder(idx, "down")}
                          className="p-1 rounded hover:bg-[#E8EAED] text-[#5F6368] disabled:opacity-20 cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                    </td>

                    {/* Image Thumbnail */}
                    <td className="py-3 px-3">
                      <div className="relative w-24 h-16 rounded-md overflow-hidden border border-[#DADCE0] bg-slate-100 group shadow-sm">
                        <img
                          src={slide.imageUrl}
                          alt={slide.label}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <button
                          onClick={() => setPreviewSlide(slide)}
                          className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[10px] font-medium"
                        >
                          Preview
                        </button>
                      </div>
                    </td>

                    {/* Slide Information */}
                    <td className="py-3 px-4 max-w-xs sm:max-w-md">
                      <div className="space-y-1">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-[#E8F0FE] text-[#1A73E8] tracking-wide">
                          📍 {slide.location}
                        </span>
                        <h4 className="font-semibold text-sm text-[#202124] leading-snug">
                          {slide.label}
                        </h4>
                        <p className="text-xs text-[#5F6368] line-clamp-2 leading-relaxed">
                          {slide.subTitle || "No subtitle provided."}
                        </p>
                      </div>
                    </td>

                    {/* Button Details */}
                    <td className="py-3 px-4">
                      <div className="space-y-1.5 text-xs">
                        {slide.showPrimaryButton ? (
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#FF6500] text-white">
                              Btn 1
                            </span>
                            <span className="font-medium text-[#202124]">
                              {slide.primaryButtonText}
                            </span>
                            <span className="text-[#5F6368] text-[11px] font-mono">
                              ({slide.primaryButtonLink})
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#80868B] italic">
                            Button 1: Hidden
                          </span>
                        )}

                        {slide.showSecondaryButton ? (
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#25D366] text-white flex items-center gap-0.5">
                              Btn 2
                            </span>
                            <span className="font-medium text-[#202124]">
                              {slide.secondaryButtonText}
                            </span>
                            <span className="text-[#5F6368] text-[11px] font-mono truncate max-w-[120px]">
                              ({slide.secondaryButtonLink})
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#80868B] italic">
                            Button 2: Hidden
                          </span>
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
                          onClick={() => handleOpenEdit(slide)}
                          className="p-1.5 rounded hover:bg-[#F1F3F4] text-[#1A73E8] transition-colors cursor-pointer"
                          title="Edit Slide"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(slide)}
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

      {/* ── Slide Preview Modal (Simulates exact guest view) ── */}
      {previewSlide && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1A1A2E] text-white rounded-2xl border border-white/20 shadow-2xl max-w-3xl w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 bg-black/40 border-b border-white/10 flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FF6500]" />
                Guest Homepage Hero Simulator
              </span>
              <button
                onClick={() => setPreviewSlide(null)}
                className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative h-80 sm:h-96 overflow-hidden">
              <img
                src={previewSlide.imageUrl}
                alt={previewSlide.label}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1A1A2E] via-[#1A1A2E]/70 to-transparent" />

              <div className="absolute inset-0 p-8 flex flex-col justify-center max-w-lg z-10">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/30 w-fit mb-3">
                  📍 {previewSlide.location}
                </span>

                <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-2 text-white">
                  {previewSlide.label}
                </h2>
                <div className="w-12 h-1 bg-[#FF6500] rounded-full mb-3" />

                <p className="text-xs sm:text-sm text-white/80 mb-6 leading-relaxed">
                  {previewSlide.subTitle}
                </p>

                <div className="flex items-center gap-3">
                  {previewSlide.showPrimaryButton && (
                    <a
                      href={previewSlide.primaryButtonLink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-lg bg-[#FF6500] hover:bg-[#e05800] text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg"
                    >
                      <span>{previewSlide.primaryButtonText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {previewSlide.showSecondaryButton && (
                    <a
                      href={previewSlide.secondaryButtonLink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>{previewSlide.secondaryButtonText}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Create / Edit Slide Dialog Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#DADCE0] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 animate-in fade-in zoom-in-95 font-sans">
            <div className="flex items-center justify-between pb-3 border-b border-[#DADCE0]">
              <h3 className="font-medium text-base text-[#202124]">
                {editingSlide ? "Edit Hero Slide & Button Content" : "Create New Hero Slide"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 py-4 text-xs">
              {/* Background Image Upload / URL */}
              <ImageUploadInput
                label="Slide Background Image"
                required
                value={formData.imageUrl}
                onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                folder="hero-slides"
                placeholder="https://... or upload from your device"
                helperText="High-resolution panoramic photo recommended (1920x1080)"
              />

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
                      setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 1 })
                    }
                    className="w-full px-3 py-2 rounded border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Headline */}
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
                  className="w-full px-3 py-2 rounded border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none text-sm font-semibold"
                />
              </div>

              {/* Subtitle / Description */}
              <div>
                <label className="block text-[#202124] mb-1 font-medium">
                  Subtitle Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Watch tea trains roll through jungle-clad arches in the heart of the highlands."
                  value={formData.subTitle}
                  onChange={(e) => setFormData({ ...formData, subTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-[#DADCE0] focus:border-[#1A73E8] focus:outline-none resize-none leading-relaxed"
                />
              </div>

              {/* ── Button 1: Primary Action (Orange CTA) ── */}
              <div className="p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-[#202124] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF6500]" />
                    Primary Button (CTA 1)
                  </span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs text-[#5F6368]">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#5F6368] mb-1 font-medium">Button Text</label>
                    <input
                      type="text"
                      placeholder="Browse Packages"
                      value={formData.primaryButtonText}
                      onChange={(e) =>
                        setFormData({ ...formData, primaryButtonText: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#5F6368] mb-1 font-medium">Target URL / Anchor</label>
                    <input
                      type="text"
                      placeholder="#packages or https://..."
                      value={formData.primaryButtonLink}
                      onChange={(e) =>
                        setFormData({ ...formData, primaryButtonLink: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* ── Button 2: Secondary / WhatsApp Action ── */}
              <div className="p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-[#202124] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#25D366]" />
                    Secondary Button (WhatsApp / Contact)
                  </span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs text-[#5F6368]">
                    <input
                      type="checkbox"
                      checked={formData.showSecondaryButton}
                      onChange={(e) =>
                        setFormData({ ...formData, showSecondaryButton: e.target.checked })
                      }
                      className="rounded text-[#1A73E8]"
                    />
                    <span>Show on Slide</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#5F6368] mb-1 font-medium">Button Text</label>
                    <input
                      type="text"
                      placeholder="Chat on WhatsApp"
                      value={formData.secondaryButtonText}
                      onChange={(e) =>
                        setFormData({ ...formData, secondaryButtonText: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#5F6368] mb-1 font-medium">WhatsApp Link</label>
                    <input
                      type="text"
                      placeholder="https://wa.me/94706459413"
                      value={formData.secondaryButtonLink}
                      onChange={(e) =>
                        setFormData({ ...formData, secondaryButtonLink: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* ── Destination Sidebar Card (Optional) ── */}
              <div className="space-y-3 p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA]">
                <span className="font-semibold text-xs text-[#202124] block">
                  Destination Sidebar Card (Optional)
                </span>
                <div>
                  <label className="block text-[#5F6368] mb-1 font-medium">
                    Destination Thumbnail Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ella Bridge"
                    value={formData.destinationName}
                    onChange={(e) =>
                      setFormData({ ...formData, destinationName: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded border border-[#DADCE0] bg-white focus:border-[#1A73E8] focus:outline-none"
                  />
                </div>
                <div>
                  <ImageUploadInput
                    label="Destination Thumbnail Image"
                    value={formData.destinationImage || ""}
                    onChange={(url) => setFormData({ ...formData, destinationImage: url })}
                    folder="hero-slides/thumbnails"
                    placeholder="https://... or upload from your device"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-[#1A73E8] w-4 h-4 cursor-pointer"
                />
                <label htmlFor="isActiveToggle" className="text-[#202124] font-medium cursor-pointer">
                  Activate slide on public website immediately
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#DADCE0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded hover:bg-[#F1F3F4] text-xs font-medium text-[#5F6368] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded bg-[#1A73E8] hover:bg-[#174EA6] text-xs font-semibold text-white shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                >
                  {isSaving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingSlide ? "Save Changes" : "Create Slide"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
