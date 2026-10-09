"use client";

import React, { useState, useEffect } from "react";
import {
  whyOminiyetService,
  WhyOminiyetSection,
  WhyOminiyetSectionFormData,
  WhyOminiyetFeature,
  WhyOminiyetFeatureFormData,
} from "../../service/whyOminiyetService";
import {
  Compass,
  ShieldCheck,
  Target,
  PhoneCall,
  CircleDollarSign,
  Award,
  Heart,
  Sparkles,
  MapPin,
  Clock,
  Users,
  Plane,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Sliders,
  Image as ImageIcon,
  Save,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

// Available Lucide Icon definitions
const AVAILABLE_ICONS = [
  { name: "Compass", label: "Compass (Local Knowledge)", icon: Compass },
  { name: "ShieldCheck", label: "Shield (Safety & Insurance)", icon: ShieldCheck },
  { name: "Target", label: "Target (Personalised / Precision)", icon: Target },
  { name: "PhoneCall", label: "Phone (24/7 Support)", icon: PhoneCall },
  { name: "CircleDollarSign", label: "Dollar (Transparent Pricing)", icon: CircleDollarSign },
  { name: "Award", label: "Award (Quality & Excellence)", icon: Award },
  { name: "Heart", label: "Heart (Hospitality & Care)", icon: Heart },
  { name: "Sparkles", label: "Sparkles (Memories & Moments)", icon: Sparkles },
  { name: "MapPin", label: "Map Pin (Hidden Gems)", icon: MapPin },
  { name: "Clock", label: "Clock (Punctual & Reliable)", icon: Clock },
  { name: "Users", label: "Users (Family & Groups)", icon: Users },
  { name: "Plane", label: "Plane (Transfers & Travel)", icon: Plane },
];

const COLOR_PRESETS = [
  { name: "Teal (Local Knowledge)", bg: "bg-teal-50", text: "text-[#1A7A6E]", previewBg: "#f0fdfa", previewText: "#1A7A6E" },
  { name: "Amber (Safety First)", bg: "bg-amber-50", text: "text-[#FF6500]", previewBg: "#fffbeb", previewText: "#FF6500" },
  { name: "Rose (Personalised)", bg: "bg-rose-50", text: "text-rose-500", previewBg: "#fff1f2", previewText: "#f43f5e" },
  { name: "Stone (24/7 Support)", bg: "bg-stone-100", text: "text-stone-700", previewBg: "#f5f5f4", previewText: "#44403c" },
  { name: "Emerald (Transparent Pricing)", bg: "bg-emerald-50", text: "text-emerald-700", previewBg: "#ecfdf5", previewText: "#047857" },
  { name: "Blue (Executive)", bg: "bg-blue-50", text: "text-blue-600", previewBg: "#eff6ff", previewText: "#2563eb" },
  { name: "Purple (Luxury)", bg: "bg-purple-50", text: "text-purple-600", previewBg: "#faf5ff", previewText: "#9333ea" },
];

export function WhyOminiyetManager() {
  const [section, setSection] = useState<WhyOminiyetSection>({
    tagline: "WHY OMINIYET",
    heading: "We Don't Just Book Trips. We Craft Memories.",
    subheading: "Trusted by travellers from 40+ countries, our team lives and breathes Sri Lanka — and it shows in every itinerary we create.",
    badgeYears: "10+",
    badgeTitle: "Years of",
    badgeSubtitle: "Island Expertise",
    backImageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80",
    frontImageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
  });

  const [features, setFeatures] = useState<WhyOminiyetFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSavingSection, setIsSavingSection] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Section editing form
  const [sectionForm, setSectionForm] = useState<WhyOminiyetSectionFormData>({
    tagline: "",
    heading: "",
    subheading: "",
    badgeYears: "",
    badgeTitle: "",
    badgeSubtitle: "",
    backImageUrl: "",
    frontImageUrl: "",
  });

  // Feature modal state
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<WhyOminiyetFeature | null>(null);
  const [isSavingFeature, setIsSavingFeature] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [featureFormData, setFeatureFormData] = useState<WhyOminiyetFeatureFormData>({
    title: "",
    description: "",
    icon: "Compass",
    iconBg: "bg-teal-50",
    iconColor: "text-[#1A7A6E]",
    displayOrder: 1,
    isActive: true,
  });

  const showToast = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await whyOminiyetService.getAdminData();
      if (data.section) {
        setSection(data.section);
        setSectionForm({
          tagline: data.section.tagline || "WHY OMINIYET",
          heading: data.section.heading || "We Don't Just Book Trips. We Craft Memories.",
          subheading: data.section.subheading || "",
          badgeYears: data.section.badgeYears || "10+",
          badgeTitle: data.section.badgeTitle || "Years of",
          badgeSubtitle: data.section.badgeSubtitle || "Island Expertise",
          backImageUrl: data.section.backImageUrl || "",
          frontImageUrl: data.section.frontImageUrl || "",
        });
      }
      setFeatures(Array.isArray(data.features) ? data.features : []);
    } catch (err: any) {
      showToast("error", err?.message || "Failed to load Why Ominiyet data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionForm.heading.trim()) {
      showToast("error", "Heading is required.");
      return;
    }

    try {
      setIsSavingSection(true);
      const updated = await whyOminiyetService.updateSection(sectionForm);
      setSection(updated);
      showToast("success", "Section copy and images successfully updated.");
    } catch (err: any) {
      showToast("error", err?.message || "Failed to update section.");
    } finally {
      setIsSavingSection(false);
    }
  };

  const handleOpenCreateFeature = () => {
    setEditingFeature(null);
    setFeatureFormData({
      title: "",
      description: "",
      icon: "Compass",
      iconBg: "bg-teal-50",
      iconColor: "text-[#1A7A6E]",
      displayOrder: features.length + 1,
      isActive: true,
    });
    setIsFeatureModalOpen(true);
  };

  const handleOpenEditFeature = (f: WhyOminiyetFeature) => {
    setEditingFeature(f);
    setFeatureFormData({
      title: f.title,
      description: f.description,
      icon: f.icon || "Compass",
      iconBg: f.iconBg || "bg-teal-50",
      iconColor: f.iconColor || "text-[#1A7A6E]",
      displayOrder: f.displayOrder,
      isActive: f.active ?? f.isActive ?? true,
    });
    setIsFeatureModalOpen(true);
  };

  const handleSaveFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!featureFormData.title.trim() || !featureFormData.description.trim()) {
      showToast("error", "Title and description are required.");
      return;
    }

    try {
      setIsSavingFeature(true);
      if (editingFeature) {
        await whyOminiyetService.updateFeature(editingFeature.id, featureFormData);
        showToast("success", `Feature "${featureFormData.title}" updated.`);
      } else {
        await whyOminiyetService.createFeature(featureFormData);
        showToast("success", `New feature "${featureFormData.title}" created.`);
      }
      setIsFeatureModalOpen(false);
      loadData();
    } catch (err: any) {
      showToast("error", err?.message || "Failed to save feature.");
    } finally {
      setIsSavingFeature(false);
    }
  };

  const handleToggleActive = async (id: string, title: string) => {
    try {
      const updated = await whyOminiyetService.toggleFeatureActive(id);
      const isNowActive = updated.active ?? updated.isActive;
      showToast("success", `"${title}" is now ${isNowActive ? "visible" : "hidden"}.`);
      setFeatures((prev) =>
        prev.map((f) => (f.id === id ? { ...f, active: isNowActive, isActive: isNowActive } : f))
      );
    } catch (err: any) {
      showToast("error", err?.message || "Failed to toggle status.");
    }
  };

  const handleDeleteFeature = async (id: string, title: string) => {
    try {
      await whyOminiyetService.deleteFeature(id);
      showToast("success", `Feature "${title}" deleted.`);
      setDeleteConfirmId(null);
      loadData();
    } catch (err: any) {
      showToast("error", err?.message || "Failed to delete feature.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= features.length) return;

    const newFeatures = [...features];
    const temp = newFeatures[index];
    newFeatures[index] = newFeatures[targetIndex];
    newFeatures[targetIndex] = temp;

    setFeatures(newFeatures);
    try {
      await whyOminiyetService.reorderFeatures(newFeatures.map((f) => f.id));
      showToast("success", "Feature display order updated.");
    } catch (err: any) {
      showToast("error", "Failed to persist new order.");
      loadData();
    }
  };

  const renderIconComponent = (iconName: string, className = "w-5 h-5") => {
    const found = AVAILABLE_ICONS.find((i) => i.name.toLowerCase() === iconName.toLowerCase());
    const IconComp = found ? found.icon : Compass;
    return <IconComp className={className} />;
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="bg-white border-b border-[#DADCE0] pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#1A7A6E]/10 flex items-center justify-center text-[#1A7A6E]">
                <Sparkles className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#202124] tracking-tight">
                Why Ominiyet (Memories & Trust)
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
              Manage the trust-building core value proposition section, hero photos, experience badge, and 5 value cards.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="px-3 py-1.5 rounded border border-[#DADCE0] hover:bg-[#F1F3F4] text-xs font-medium text-[#3C4043] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleOpenCreateFeature}
              className="px-4 py-1.5 rounded bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Value Card</span>
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div
            className={`mt-4 p-3 rounded-lg border text-xs flex items-center justify-between ${
              statusMessage.type === "success"
                ? "bg-[#E6F4EA] border-[#CEEAD6] text-[#137333]"
                : "bg-[#FCE8E6] border-[#FAD2CF] text-[#C5221F]"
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
              className="p-1 hover:opacity-70 text-current cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* ── Section Header & Visuals Manager (Form + Live Staggered Preview) ── */}
      <div className="bg-white rounded-xl border border-[#DADCE0] shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#DADCE0] bg-[#F8F9FA] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-4 h-4 text-[#1A73E8]" />
            <h2 className="text-sm font-semibold text-[#202124]">
              Section Heading, Experience Badge & Photos
            </h2>
          </div>
          <span className="text-[11px] text-[#5F6368]">
            Displayed at the homepage &quot;Why Ominiyet&quot; section
          </span>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Controls */}
          <form onSubmit={handleSaveSection} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#202124] mb-1">
                  Tagline (Green Label)
                </label>
                <input
                  type="text"
                  value={sectionForm.tagline || ""}
                  onChange={(e) => setSectionForm({ ...sectionForm, tagline: e.target.value })}
                  placeholder="e.g. WHY OMINIYET"
                  className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124] mb-1">
                  Badge Highlight
                </label>
                <input
                  type="text"
                  value={sectionForm.badgeYears || ""}
                  onChange={(e) => setSectionForm({ ...sectionForm, badgeYears: e.target.value })}
                  placeholder="e.g. 10+"
                  className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124] mb-1">
                  Badge Subtitle
                </label>
                <input
                  type="text"
                  value={sectionForm.badgeSubtitle || ""}
                  onChange={(e) => setSectionForm({ ...sectionForm, badgeSubtitle: e.target.value })}
                  placeholder="e.g. Island Expertise"
                  className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124] mb-1">
                Main Headline <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={sectionForm.heading}
                onChange={(e) => setSectionForm({ ...sectionForm, heading: e.target.value })}
                placeholder="We Don't Just Book Trips. We Craft Memories."
                className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124] mb-1">
                Subheading / Trust Copy
              </label>
              <textarea
                rows={2}
                value={sectionForm.subheading || ""}
                onChange={(e) => setSectionForm({ ...sectionForm, subheading: e.target.value })}
                placeholder="Trusted by travellers from 40+ countries, our team lives and breathes Sri Lanka..."
                className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <ImageUploadInput
                  label="Back Image (Scenic / Highlands / Tea)"
                  value={sectionForm.backImageUrl || ""}
                  onChange={(url) => setSectionForm({ ...sectionForm, backImageUrl: url })}
                  placeholder="https://images.unsplash.com/photo-..."
                  helperText="Recommended: 800x600px landscape photo"
                />
              </div>

              <div>
                <ImageUploadInput
                  label="Front Overlapping Image (Coast / Sunset)"
                  value={sectionForm.frontImageUrl || ""}
                  onChange={(url) => setSectionForm({ ...sectionForm, frontImageUrl: url })}
                  placeholder="https://images.unsplash.com/photo-..."
                  helperText="Recommended: 800x600px beach/coastal photo"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSavingSection}
                className="px-4 py-2 rounded bg-[#1E8E3E] hover:bg-[#188038] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingSection ? "Saving..." : "Save Section Settings"}</span>
              </button>
            </div>
          </form>

          {/* Live Staggered Preview Matching Site Aesthetics */}
          <div className="lg:col-span-5 bg-[#FAF8F5] p-5 rounded-2xl border border-stone-200/80">
            <span className="text-[11px] font-bold text-[#5F6368] uppercase tracking-wider block mb-3">
              Live Staggered Photo Preview
            </span>

            <div className="relative w-full max-w-[320px] mx-auto h-[260px]">
              {/* Back Image */}
              <div className="absolute top-0 left-0 w-[78%] h-[160px] rounded-2xl overflow-hidden shadow-md border-3 border-white z-0">
                <img
                  src={
                    sectionForm.backImageUrl ||
                    "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80"
                  }
                  alt="Back Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Front Image */}
              <div className="absolute bottom-0 right-0 w-[76%] h-[150px] rounded-2xl overflow-hidden shadow-lg border-3 border-white z-10">
                <img
                  src={
                    sectionForm.frontImageUrl ||
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80"
                  }
                  alt="Front Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Orange Badge */}
              <div className="absolute top-2 -left-2 z-20 bg-[#FF6500] text-white p-3 rounded-xl shadow-lg flex flex-col items-center justify-center text-center select-none scale-90">
                <span className="text-xl font-extrabold tracking-tight leading-none">
                  {sectionForm.badgeYears || "10+"}
                </span>
                <span className="text-[9px] font-bold leading-tight mt-0.5 text-white/95">
                  {sectionForm.badgeTitle || "Years of"}
                </span>
                <span className="text-[9px] font-bold leading-tight text-white/95">
                  {sectionForm.badgeSubtitle || "Island Expertise"}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-200 text-center">
              <span className="text-[#1A7A6E] font-bold text-[10px] uppercase tracking-wider block">
                {sectionForm.tagline || "WHY OMINIYET"}
              </span>
              <p className="text-xs font-bold text-[#1A1A2E] truncate mt-0.5">
                {sectionForm.heading || "We Don't Just Book Trips. We Craft Memories."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Feature Cards Manager Table / Cards ── */}
      <div className="bg-white rounded-xl border border-[#DADCE0] shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#DADCE0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#F8F9FA]">
          <div>
            <h2 className="text-sm font-semibold text-[#202124] flex items-center gap-2">
              <span>Value Proposition Cards</span>
              <span className="bg-[#E8F0FE] text-[#1A73E8] px-2 py-0.5 rounded-full text-[11px] font-bold">
                {features.length} Cards
              </span>
            </h2>
            <p className="text-xs text-[#5F6368] mt-0.5">
              Reorder, edit icons, customize colors, and control active status on the guest portal.
            </p>
          </div>

          <button
            onClick={handleOpenCreateFeature}
            className="px-3.5 py-1.5 rounded bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Card</span>
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw className="w-6 h-6 animate-spin text-[#1A73E8] mx-auto mb-2" />
            <p className="text-xs text-[#5F6368]">Loading Why Ominiyet cards...</p>
          </div>
        ) : features.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-[#F1F3F4] flex items-center justify-center mx-auto mb-3 text-[#5F6368]">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-[#202124]">No Value Cards Configured</h3>
            <p className="text-xs text-[#5F6368] max-w-sm mx-auto mt-1 mb-4">
              Add your first core value card (e.g. Deep Local Knowledge, Safety First, 24/7 Support).
            </p>
            <button
              onClick={handleOpenCreateFeature}
              className="px-4 py-1.5 rounded bg-[#1A73E8] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Initial Card</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#DADCE0]">
            {features.map((item, index) => {
              const isActive = item.active ?? item.isActive ?? true;

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isActive ? "hover:bg-[#F8F9FA]" : "bg-[#F8F9FA]/60 opacity-60"
                  }`}
                >
                  <div className="flex items-start gap-4 flex-1">
                    {/* Display Order Controls */}
                    <div className="flex flex-col items-center justify-center shrink-0 gap-0.5">
                      <button
                        onClick={() => handleMoveOrder(index, "up")}
                        disabled={index === 0}
                        title="Move Up"
                        className="p-1 text-[#5F6368] hover:text-[#202124] disabled:opacity-20 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[10px] font-bold text-[#5F6368] bg-[#F1F3F4] w-5 h-5 rounded flex items-center justify-center">
                        {index + 1}
                      </span>
                      <button
                        onClick={() => handleMoveOrder(index, "down")}
                        disabled={index === features.length - 1}
                        title="Move Down"
                        className="p-1 text-[#5F6368] hover:text-[#202124] disabled:opacity-20 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Icon Badge Preview */}
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        item.iconBg || "bg-teal-50"
                      } ${item.iconColor || "text-[#1A7A6E]"}`}
                    >
                      {renderIconComponent(item.icon, "w-5 h-5")}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-[#202124]">{item.title}</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-[#F1F3F4] text-[#5F6368]">
                          {item.icon}
                        </span>
                        {!isActive && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#FCE8E6] text-[#C5221F]">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5F6368] mt-1 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => handleToggleActive(item.id, item.title)}
                      title={isActive ? "Hide on website" : "Show on website"}
                      className={`p-2 rounded hover:bg-[#F1F3F4] transition-colors cursor-pointer ${
                        isActive ? "text-[#1E8E3E]" : "text-[#5F6368]"
                      }`}
                    >
                      {isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={() => handleOpenEditFeature(item)}
                      title="Edit Card"
                      className="p-2 rounded text-[#1A73E8] hover:bg-[#E8F0FE] transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setDeleteConfirmId(item.id)}
                      title="Delete Card"
                      className="p-2 rounded text-[#D93025] hover:bg-[#FCE8E6] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {isFeatureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#DADCE0] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 sm:p-5 border-b border-[#DADCE0] flex items-center justify-between bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#1A73E8]/10 flex items-center justify-center text-[#1A73E8]">
                  {editingFeature ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
                <h3 className="text-sm font-bold text-[#202124]">
                  {editingFeature ? `Edit Card: ${editingFeature.title}` : "Create Value Card"}
                </h3>
              </div>
              <button
                onClick={() => setIsFeatureModalOpen(false)}
                className="p-1 rounded hover:bg-[#E8EAED] text-[#5F6368] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFeature} className="p-5 sm:p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#202124] mb-1">
                  Card Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={featureFormData.title}
                  onChange={(e) => setFeatureFormData({ ...featureFormData, title: e.target.value })}
                  placeholder="e.g. Deep Local Knowledge"
                  className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124] mb-1">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={featureFormData.description}
                  onChange={(e) =>
                    setFeatureFormData({ ...featureFormData, description: e.target.value })
                  }
                  placeholder="Explain why travellers should trust Ominiyet for this feature..."
                  className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              {/* Icon Selection */}
              <div>
                <label className="block text-xs font-semibold text-[#202124] mb-2">
                  Select Icon
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {AVAILABLE_ICONS.map((i) => {
                    const IconComp = i.icon;
                    const isSelected = featureFormData.icon.toLowerCase() === i.name.toLowerCase();
                    return (
                      <button
                        key={i.name}
                        type="button"
                        onClick={() => setFeatureFormData({ ...featureFormData, icon: i.name })}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#1A73E8] bg-[#E8F0FE] text-[#1A73E8] font-bold"
                            : "border-[#DADCE0] text-[#5F6368] hover:border-[#1A73E8]/50"
                        }`}
                        title={i.label}
                      >
                        <IconComp className="w-5 h-5" />
                        <span className="text-[9px] truncate max-w-full">{i.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Scheme Picker */}
              <div>
                <label className="block text-xs font-semibold text-[#202124] mb-2">
                  Icon Color Theme
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {COLOR_PRESETS.map((c) => {
                    const isSelected =
                      featureFormData.iconBg === c.bg && featureFormData.iconColor === c.text;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() =>
                          setFeatureFormData({
                            ...featureFormData,
                            iconBg: c.bg,
                            iconColor: c.text,
                          })
                        }
                        className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#1A73E8] bg-[#E8F0FE] ring-1 ring-[#1A73E8]"
                            : "border-[#DADCE0] hover:bg-[#F8F9FA]"
                        }`}
                      >
                        <div
                          className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                          style={{ backgroundColor: c.previewText }}
                        />
                        <span className="text-[11px] text-[#202124] font-medium truncate">
                          {c.name.split(" ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-[#DADCE0]">
                <div>
                  <span className="text-xs font-semibold text-[#202124] block">Active Status</span>
                  <span className="text-[11px] text-[#5F6368]">
                    Show this card on the guest portal
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={featureFormData.isActive}
                  onChange={(e) =>
                    setFeatureFormData({ ...featureFormData, isActive: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#1A73E8] cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DADCE0]">
                <button
                  type="button"
                  onClick={() => setIsFeatureModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#5F6368] hover:bg-[#F1F3F4] rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingFeature}
                  className="px-4 py-2 rounded bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                >
                  {isSavingFeature ? "Saving..." : editingFeature ? "Update Card" : "Create Card"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-[#DADCE0] p-6 max-w-sm w-full animate-in fade-in zoom-in-95">
            <div className="w-10 h-10 rounded-full bg-[#FCE8E6] text-[#D93025] flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#202124] text-center">Delete Value Card?</h3>
            <p className="text-xs text-[#5F6368] text-center mt-1 mb-5">
              This card will be permanently removed from the Why Ominiyet section.
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2 text-xs font-semibold text-[#5F6368] hover:bg-[#F1F3F4] rounded-lg border border-[#DADCE0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const target = features.find((f) => f.id === deleteConfirmId);
                  handleDeleteFeature(deleteConfirmId, target?.title || "Card");
                }}
                className="flex-1 py-2 text-xs font-semibold text-white bg-[#D93025] hover:bg-[#C5221F] rounded-lg shadow-xs cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
