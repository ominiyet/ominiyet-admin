"use client";

import React, { useState, useEffect } from "react";
import {
  experienceService,
  Experience,
  ExperienceFormData,
} from "../../service/experienceService";
import {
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
  Sparkles,
  Search,
  Play,
  Video,
  ExternalLink,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

function getYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export const ExperienceManager: React.FC = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
  const [formData, setFormData] = useState<ExperienceFormData>({
    slug: "",
    icon: "🦁",
    title: "",
    description: "",
    badge: "",
    imageUrl: "",
    galleryImages: "",
    youtubeVideoUrl: "",
    details: "",
    targetLink: "",
    displayOrder: 1,
    isActive: true,
  });

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchExperiences = async () => {
    try {
      setLoading(true);
      const data = await experienceService.getAllExperiences();
      setExperiences(data);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load experiences.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenCreate = () => {
    setEditingExperience(null);
    setFormData({
      slug: "",
      icon: "✨",
      title: "",
      description: "",
      badge: "Packages available",
      imageUrl: "",
      galleryImages: "",
      youtubeVideoUrl: "",
      details: "",
      targetLink: "/activities",
      displayOrder: experiences.length + 1,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (exp: Experience) => {
    setEditingExperience(exp);
    setFormData({
      slug: exp.slug,
      icon: exp.icon,
      title: exp.title,
      description: exp.description,
      badge: exp.badge || "",
      imageUrl: exp.imageUrl,
      galleryImages: exp.galleryImages || "",
      youtubeVideoUrl: exp.youtubeVideoUrl || "",
      details: exp.details || "",
      targetLink: exp.targetLink || "",
      displayOrder: exp.displayOrder,
      isActive: exp.active,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showStatus("error", "Experience title is required.");
      return;
    }
    if (!formData.imageUrl.trim()) {
      showStatus("error", "Please upload a photo for the experience.");
      return;
    }

    try {
      if (editingExperience) {
        await experienceService.updateExperience(editingExperience.id, formData);
        showStatus("success", `Experience "${formData.title}" updated successfully.`);
      } else {
        await experienceService.createExperience(formData);
        showStatus("success", `Experience "${formData.title}" created successfully.`);
      }
      setIsDialogOpen(false);
      fetchExperiences();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save experience.");
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      await experienceService.toggleActive(id);
      setExperiences((prev) =>
        prev.map((e) => (e.id === id ? { ...e, active: !currentActive } : e))
      );
      showStatus("success", "Experience status toggled.");
    } catch (err: any) {
      showStatus("error", "Failed to toggle status.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await experienceService.deleteExperience(id);
      setExperiences((prev) => prev.filter((e) => e.id !== id));
      setDeleteConfirmId(null);
      showStatus("success", "Experience deleted.");
    } catch (err: any) {
      showStatus("error", "Failed to delete experience.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === experiences.length - 1)
    ) {
      return;
    }
    const newIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...experiences];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(newIndex, 0, moved);

    setExperiences(reordered);
    try {
      await experienceService.reorderExperiences(reordered.map((e) => e.id));
      showStatus("success", "Order updated.");
    } catch {
      showStatus("error", "Failed to reorder experiences.");
      fetchExperiences();
    }
  };

  const filtered = experiences.filter((e) => {
    const q = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q)
    );
  });

  const previewVideoId = getYouTubeVideoId(formData.youtubeVideoUrl);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-sm shadow-md transition-all ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1A7A6E]/10 text-[#1A7A6E] uppercase tracking-wider">
              Experiences Section
            </span>
            <span className="text-xs text-gray-500">• {experiences.length} Activities</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E] mt-1 tracking-tight">
            What Will You Do in Sri Lanka?
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage adventure & cultural experience cards, high-res photos, YouTube tour views, and tourist details.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchExperiences}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-[#1A7A6E] hover:bg-[#156359] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Experience</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search experiences (e.g. Safari, Whales, Surfing)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#1A7A6E]"
          />
        </div>
      </div>

      {/* List Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#1A7A6E] animate-spin mx-auto" />
          <p className="text-xs text-gray-500">Loading experiences...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-gray-300 mx-auto" />
          <h3 className="text-sm font-semibold text-gray-700">No experiences found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((exp, index) => {
            const hasVideo = !!getYouTubeVideoId(exp.youtubeVideoUrl);
            return (
              <div
                key={exp.id}
                className={`bg-white rounded-2xl border overflow-hidden transition-all duration-300 flex flex-col group ${
                  exp.active ? "border-gray-200 hover:shadow-lg" : "border-gray-200 opacity-60 bg-gray-50/50"
                }`}
              >
                <div className="relative h-44 overflow-hidden bg-gray-100">
                  <img
                    src={exp.imageUrl}
                    alt={exp.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs shadow-md flex items-center justify-center text-base">
                    {exp.icon}
                  </div>
                  {hasVideo && (
                    <span className="absolute top-2.5 right-2.5 bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                      <Play className="w-2.5 h-2.5 fill-white" />
                      <span>Video</span>
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#1A1A2E] leading-snug group-hover:text-[#1A7A6E] transition-colors">
                      {exp.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                      {exp.description}
                    </p>
                    {exp.badge && (
                      <span className="inline-block mt-2 text-[11px] font-semibold text-[#1A7A6E]">
                        ↗ {exp.badge}
                      </span>
                    )}
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveOrder(index, "up")}
                        disabled={index === 0}
                        className="p-1 rounded hover:bg-gray-100 text-gray-400 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveOrder(index, "down")}
                        disabled={index === filtered.length - 1}
                        className="p-1 rounded hover:bg-gray-100 text-gray-400 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleActive(exp.id, exp.active)}
                        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 cursor-pointer"
                      >
                        {exp.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(exp)}
                        className="p-1.5 rounded-md hover:bg-[#1A7A6E]/10 text-gray-500 hover:text-[#1A7A6E] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(exp.id)}
                        className="p-1.5 rounded-md hover:bg-red-50 text-gray-500 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-gray-100 my-8 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h3 className="text-base font-bold text-[#1A1A2E]">
                {editingExperience ? "Edit Experience" : "Add New Experience"}
              </h3>
              <button onClick={() => setIsDialogOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Icon Emoji</label>
                  <input
                    type="text"
                    required
                    placeholder="🦁"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-3 py-2 text-center text-lg rounded-lg border border-gray-200 focus:outline-none focus:border-[#1A7A6E]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Wildlife Safari"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#1A7A6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Short Description *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Leopards, elephants, and sloth bears in Yala..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#1A7A6E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Badge / Package Counter</label>
                  <input
                    type="text"
                    placeholder="e.g. 8 safari packages available"
                    value={formData.badge || ""}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#1A7A6E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Target Link</label>
                  <input
                    type="text"
                    placeholder="e.g. /activities?category=wildlife"
                    value={formData.targetLink || ""}
                    onChange={(e) => setFormData({ ...formData, targetLink: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#1A7A6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Cover Photo *</label>
                <ImageUploadInput
                  value={formData.imageUrl}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  label="Upload Experience Photo"
                  folder="experiences"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-red-600" />
                  <span>YouTube Video URL (Strictly YouTube view)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={formData.youtubeVideoUrl || ""}
                  onChange={(e) => setFormData({ ...formData, youtubeVideoUrl: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#1A7A6E]"
                />
                {previewVideoId && (
                  <div className="mt-2 rounded-xl overflow-hidden aspect-video max-w-xs border border-gray-200">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${previewVideoId}`}
                      title="YouTube Preview"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Foreign Tourist In-Depth Guide & Details
                </label>
                <textarea
                  rows={3}
                  placeholder="Comprehensive tourist information: where to go, best seasons, permits, packing..."
                  value={formData.details || ""}
                  onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#1A7A6E]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActiveExp"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-[#1A7A6E] rounded border-gray-300 focus:ring-[#1A7A6E]"
                />
                <label htmlFor="isActiveExp" className="text-xs font-semibold text-gray-700 cursor-pointer">
                  Visible on the guest website
                </label>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1A7A6E] hover:bg-[#156359] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  {editingExperience ? "Update Experience" : "Create Experience"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-xl border border-gray-100">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A1A2E]">Delete Experience?</h3>
              <p className="text-xs text-gray-500 mt-1">This will remove the activity card from the homepage.</p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
