"use client";

import React, { useState, useEffect } from "react";
import {
  whySriLankaService,
  WhySriLankaReason,
  WhySriLankaFormData,
} from "../../service/whySriLankaService";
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
  MapPin,
  Calendar,
  Layers,
  Search,
  Navigation,
  Compass,
  Building,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";
import { MultiImageUploadInput } from "../common/MultiImageUploadInput";
import { VideoUploadInput } from "../common/VideoUploadInput";
import ConfirmationModal from "../common/ConfirmationModal";

// Popular Sri Lanka hubs for quick 1-click coordinate setup
const LOCATION_PRESETS = [
  { name: "Yala National Park (Leopards & Safari)", lat: 6.3703, lng: 81.5176 },
  { name: "Mirissa Coastline (Whale Watching)", lat: 5.9496, lng: 80.455 },
  { name: "Temple of the Tooth, Kandy (Cultural)", lat: 7.2936, lng: 80.6413 },
  { name: "Sigiriya Rock Citadel (UNESCO Heritage)", lat: 7.957, lng: 80.7603 },
  { name: "Ella Nine Arch Bridge (Hill Country)", lat: 6.8768, lng: 81.0608 },
  { name: "Galle Dutch Fort (South Coast)", lat: 6.027, lng: 80.217 },
  { name: "Colombo International Airport (CMB)", lat: 7.1808, lng: 79.8841 },
  { name: "Nuwara Eliya & Horton Plains", lat: 6.9497, lng: 80.7891 },
  { name: "Jaffna Peninsula & North", lat: 9.6615, lng: 80.0255 },
];

const EMOJI_PRESETS = ["🏆", "🐋", "🎪", "🌿", "🦁", "✈️", "🏝️", "🫖", "🐘", "🏄‍♂️", "🛕", "🚂"];

export function WhySriLankaManager() {
  const [reasons, setReasons] = useState<WhySriLankaReason[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReason, setEditingReason] = useState<WhySriLankaReason | null>(null);
  const [previewReason, setPreviewReason] = useState<WhySriLankaReason | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState<WhySriLankaFormData>({
    title: "",
    badge: "",
    icon: "🏆",
    shortDescription: "",
    fullDescription: "",
    propertyDetails: "",
    locationName: "",
    latitude: 7.2906,
    longitude: 80.6337,
    imageUrl: "",
    videoUrl: "",
    galleryImages: "",
    bestTimeToVisit: "Year-Round",
    displayOrder: 1,
    isActive: true,
  });

  const loadReasons = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await whySriLankaService.getAllReasons();
      setReasons(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load reasons from API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReasons();
  }, []);

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 5000);
  };

  const handleOpenCreate = () => {
    setEditingReason(null);
    setFormData({
      title: "",
      badge: "",
      icon: "🏆",
      shortDescription: "",
      fullDescription: "",
      propertyDetails: "",
      locationName: "",
      latitude: 7.2906,
      longitude: 80.6337,
      imageUrl: "",
      videoUrl: "",
      galleryImages: "",
      bestTimeToVisit: "Year-Round",
      displayOrder: reasons.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (reason: WhySriLankaReason) => {
    setEditingReason(reason);
    setFormData({
      title: reason.title,
      badge: reason.badge || "",
      icon: reason.icon || "🏆",
      shortDescription: reason.shortDescription,
      fullDescription: reason.fullDescription || "",
      propertyDetails: reason.propertyDetails || "",
      locationName: reason.locationName || "",
      latitude: reason.latitude ?? 7.2906,
      longitude: reason.longitude ?? 80.6337,
      imageUrl: reason.imageUrl || "",
      videoUrl: reason.videoUrl || "",
      galleryImages: reason.galleryImages || "",
      bestTimeToVisit: reason.bestTimeToVisit || "Year-Round",
      displayOrder: reason.displayOrder,
      isActive: reason.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.shortDescription.trim() || !formData.icon.trim()) {
      showError("Please fill in Title, Icon, and Short Description.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingReason) {
        await whySriLankaService.updateReason(editingReason.id, formData);
        showToast(`Updated "${formData.title}" successfully.`);
      } else {
        await whySriLankaService.createReason(formData);
        showToast(`Created new card "${formData.title}" successfully.`);
      }
      setModalOpen(false);
      loadReasons();
    } catch (err: any) {
      showError(err?.message || "Failed to save reason.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await whySriLankaService.deleteReason(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      loadReasons();
    } catch (err: any) {
      showError(err?.message || "Failed to delete reason.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (id: string) => {
    try {
      const updated = await whySriLankaService.toggleActive(id);
      setReasons((prev) =>
        prev.map((item) => (item.id === id ? { ...item, active: updated.active } : item))
      );
      showToast(`Status toggled to ${updated.active ? "Active" : "Inactive"}.`);
    } catch (err: any) {
      showError(err?.message || "Failed to toggle status.");
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= reasons.length) return;

    const updated = [...reasons];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    setReasons(updated);
    try {
      await whySriLankaService.reorderReasons(updated.map((r) => r.id));
      showToast("Display order updated.");
    } catch (err: any) {
      showError(err?.message || "Failed to save new order.");
      loadReasons();
    }
  };

  const filteredReasons = reasons.filter((r) => {
    const query = searchQuery.toLowerCase();
    return (
      r.title.toLowerCase().includes(query) ||
      (r.locationName && r.locationName.toLowerCase().includes(query)) ||
      (r.badge && r.badge.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-5">
      {/* ── Top Header & Stats ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#DADCE0]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[#202124] tracking-tight">
              Why Sri Lanka in 2026
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#1A73E8] border border-[#C2E7FF]">
              Homepage Highlights
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
            Manage the reasons why travelers visit Sri Lanka. Configured with interactive popup modals,
            latitude/longitude map positioning, image galleries, and Ominiyet property highlights.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadReasons}
            disabled={loading}
            className="p-2 border border-[#DADCE0] rounded-lg text-[#5F6368] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Reason Card</span>
          </button>
        </div>
      </div>

      {/* ── Toast Notifications ── */}
      {successMessage && (
        <div className="flex items-center gap-2 p-3 bg-[#E6F4EA] border border-[#CEEAD6] text-[#137333] rounded-lg text-xs sm:text-sm animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 bg-[#FCE8E6] border border-[#FAD2CF] text-[#C5221F] rounded-lg text-xs sm:text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ── Search & Filter Bar ── */}
      <div className="flex items-center justify-between gap-3 bg-[#F8F9FA] p-2.5 rounded-xl border border-[#DADCE0]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5F6368]" />
          <input
            type="text"
            placeholder="Search by title, location, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] focus:ring-1 focus:ring-[#1A73E8]"
          />
        </div>
        <div className="text-xs text-[#5F6368]">
          Showing <b>{filteredReasons.length}</b> of <b>{reasons.length}</b> cards
        </div>
      </div>

      {/* ── Main Data Table ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[#5F6368] font-semibold">
                <th className="py-3 px-3 w-16 text-center">Order</th>
                <th className="py-3 px-3 w-16 text-center">Icon</th>
                <th className="py-3 px-4">Title & Short Description</th>
                <th className="py-3 px-4">Location & Coordinates</th>
                <th className="py-3 px-3 text-center">Best Season</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADCE0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin text-[#1A73E8]" />
                      <span>Loading reasons from server...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredReasons.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                    No reason cards found. Click <b>"Add Reason Card"</b> to create one.
                  </td>
                </tr>
              ) : (
                filteredReasons.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F8F9FA]/80 transition-colors group select-none"
                  >
                    {/* Order & Reorder buttons */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        <span className="font-bold text-[#202124] text-xs mr-1">
                          {item.displayOrder}
                        </span>
                        <div className="flex flex-col">
                          <button
                            onClick={() => handleMove(index, "up")}
                            disabled={index === 0}
                            className="p-0.5 hover:bg-[#E8EAED] rounded disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3 text-[#5F6368]" />
                          </button>
                          <button
                            onClick={() => handleMove(index, "down")}
                            disabled={index === reasons.length - 1}
                            className="p-0.5 hover:bg-[#E8EAED] rounded disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3 text-[#5F6368]" />
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Icon */}
                    <td className="py-3 px-3 text-center text-2xl">{item.icon}</td>

                    {/* Title & Description */}
                    <td className="py-3 px-4 max-w-xs sm:max-w-sm">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-bold text-[#202124] text-sm">{item.title}</span>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#E8F0FE] text-[#1A73E8] rounded border border-[#C2E7FF]">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5F6368] line-clamp-2 leading-relaxed">
                        {item.shortDescription}
                      </p>
                    </td>

                    {/* Location & Coordinates */}
                    <td className="py-3 px-4 text-xs text-[#202124]">
                      <div className="flex items-center gap-1.5 font-medium mb-1">
                        <MapPin className="w-3.5 h-3.5 text-[#EA4335] shrink-0" />
                        <span className="truncate max-w-[200px]">
                          {item.locationName || "Sri Lanka"}
                        </span>
                      </div>
                      {item.latitude != null && item.longitude != null ? (
                        <span className="font-mono text-[11px] text-[#5F6368] bg-[#F1F3F4] px-1.5 py-0.5 rounded">
                          {item.latitude.toFixed(4)}°N, {item.longitude.toFixed(4)}°E
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#9AA0A6]">Coordinates pending</span>
                      )}
                    </td>

                    {/* Best Season */}
                    <td className="py-3 px-3 text-center text-xs text-[#5F6368]">
                      <div className="inline-flex items-center gap-1 bg-[#F1F3F4] px-2 py-0.5 rounded-full text-[11px] font-medium">
                        <Calendar className="w-3 h-3 text-[#5F6368]" />
                        <span>{item.bestTimeToVisit || "All Year"}</span>
                      </div>
                    </td>

                    {/* Active Status */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => handleToggleActive(item.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                          item.active
                            ? "bg-[#E6F4EA] text-[#137333] hover:bg-[#CEEAD6]"
                            : "bg-[#F1F3F4] text-[#5F6368] hover:bg-[#E8EAED]"
                        }`}
                        title="Click to toggle active status"
                      >
                        {item.active ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#137333]"></span>
                            <span>Live</span>
                          </>
                        ) : (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#5F6368]"></span>
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setPreviewReason(item)}
                          className="p-1.5 hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#1A73E8] rounded-md transition-colors cursor-pointer"
                          title="Preview Modal"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#202124] rounded-md transition-colors cursor-pointer"
                          title="Edit Card"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setDeleteTarget({ id: item.id, title: item.title })}
                          className="p-1.5 hover:bg-[#FCE8E6] text-[#5F6368] hover:text-[#C5221F] rounded-md transition-colors cursor-pointer"
                          title="Delete Card"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* ── CREATE / EDIT MODAL ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl border border-[#DADCE0] my-8 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#1A73E8]" />
                <h3 className="font-bold text-[#202124] text-base">
                  {editingReason ? `Edit: ${editingReason.title}` : "Add Why Sri Lanka Reason"}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-[#5F6368] hover:text-[#202124] hover:bg-[#E8EAED] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Section 1: Basic Information */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A73E8] border-b border-[#E8F0FE] pb-1">
                  1. Card Appearance & Header
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {/* Icon / Emoji */}
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Icon / Emoji *
                    </label>
                    <input
                      type="text"
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      placeholder="e.g. 🏆"
                      required
                      className="w-full text-center text-xl px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                    {/* Quick emoji presets */}
                    <div className="flex flex-wrap gap-1 mt-1.5 justify-center">
                      {EMOJI_PRESETS.slice(0, 6).map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setFormData({ ...formData, icon: em })}
                          className="hover:scale-125 transition-transform text-sm cursor-pointer"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Title */}
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Card Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g. Travel + Leisure Top 50 – 2026"
                      required
                      className="w-full text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Badge / Category */}
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Badge / Tag
                    </label>
                    <input
                      type="text"
                      value={formData.badge || ""}
                      onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                      placeholder="e.g. Global Recognition, UNESCO Heritage"
                      className="w-full text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  {/* Best Time to Visit */}
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Best Time to Visit
                    </label>
                    <input
                      type="text"
                      value={formData.bestTimeToVisit || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, bestTimeToVisit: e.target.value })
                      }
                      placeholder="e.g. Nov – Apr, Year-Round, July – August"
                      className="w-full text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                {/* Short Description */}
                <div>
                  <label className="block text-xs font-semibold text-[#202124] mb-1">
                    Short Description (Displayed on Card) *
                  </label>
                  <textarea
                    rows={2}
                    value={formData.shortDescription}
                    onChange={(e) =>
                      setFormData({ ...formData, shortDescription: e.target.value })
                    }
                    placeholder="Brief 1-2 sentence overview shown in the 6-grid cards..."
                    required
                    className="w-full text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              {/* Section 2: Map & Coordinates */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8F0FE] pb-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                    2. Location & Map Coordinates
                  </h4>
                  <span className="text-[11px] text-[#5F6368]">
                    Used to pinpoint exact location on the Sri Lanka map
                  </span>
                </div>

                {/* Location Name */}
                <div>
                  <label className="block text-xs font-semibold text-[#202124] mb-1">
                    Location Name / District
                  </label>
                  <input
                    type="text"
                    value={formData.locationName || ""}
                    onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                    placeholder="e.g. Yala National Park, Mirissa, Kandy, Sigiriya"
                    className="w-full text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                {/* Quick Presets selector */}
                <div>
                  <label className="block text-[11px] font-medium text-[#5F6368] mb-1">
                    Quick Coordinate Presets (Click to autofill):
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {LOCATION_PRESETS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            locationName: p.name,
                            latitude: p.lat,
                            longitude: p.lng,
                          })
                        }
                        className="px-2 py-1 text-[11px] bg-[#F1F3F4] hover:bg-[#E8F0FE] hover:text-[#1A73E8] rounded-md transition-colors cursor-pointer"
                      >
                        {p.name.split(" ")[0]} ({p.lat}, {p.lng})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Latitude */}
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Latitude (e.g. 5.9°N – 9.8°N)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.latitude ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          latitude: e.target.value ? parseFloat(e.target.value) : undefined,
                        })
                      }
                      placeholder="e.g. 6.3703"
                      className="w-full font-mono text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  {/* Longitude */}
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Longitude (e.g. 79.5°E – 81.9°E)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.longitude ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          longitude: e.target.value ? parseFloat(e.target.value) : undefined,
                        })
                      }
                      placeholder="e.g. 81.5176"
                      className="w-full font-mono text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Images & Media */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8F0FE] pb-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                    3. Imagery & Modal Visuals
                  </h4>
                  <span className="text-[11px] text-[#5F6368]">
                    Upload photos directly or provide image links
                  </span>
                </div>

                {/* Primary Card Image */}
                <ImageUploadInput
                  label="Primary Card / Thumbnail Image"
                  value={formData.imageUrl || ""}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  folder="why-sri-lanka"
                  placeholder="https://... or upload from your device"
                  helperText="Displayed on the main card and modal hero"
                />

                {/* Destination Video (Direct Cloudflare R2 Upload) */}
                <VideoUploadInput
                  label="Destination Highlight Video (Optional)"
                  aspectRatioLabel="16:9"
                  value={formData.videoUrl || ""}
                  onChange={(url) => setFormData({ ...formData, videoUrl: url })}
                  folder="why-sri-lanka/videos"
                  placeholder="https://... or upload destination video to Cloudflare R2"
                  helperText="Upload or provide an MP4/WebM video showcased in the modal media viewer"
                />

                {/* Modal Gallery Images */}
                <MultiImageUploadInput
                  label="Modal Image Gallery"
                  value={formData.galleryImages || ""}
                  onChange={(urls) => setFormData({ ...formData, galleryImages: urls })}
                  folder="why-sri-lanka/gallery"
                  helperText="Upload multiple photos for the destination details modal"
                />
              </div>

              {/* Section 4: Modal Extended Details & Property Info */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A73E8] border-b border-[#E8F0FE] pb-1">
                  4. Extended Details & Property Connection
                </h4>

                <div>
                  <label className="block text-xs font-semibold text-[#202124] mb-1">
                    Full Destination / Story Details (Shown in Popup Modal)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.fullDescription || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, fullDescription: e.target.value })
                    }
                    placeholder="Deep-dive into why this location or event is spectacular, historical context, flora/fauna..."
                    className="w-full text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#202124] mb-1">
                    Property & Guest Connection (How Ominiyet Villa makes it unforgettable)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.propertyDetails || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, propertyDetails: e.target.value })
                    }
                    placeholder="Details about private transfers, curated luxury day trips, villa chef breakfast boxes, VIP permits..."
                    className="w-full text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              {/* Section 5: Status & Ordering */}
              <div className="flex items-center justify-between pt-2 border-t border-[#DADCE0]">
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#202124]">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-4 h-4 text-[#1A73E8] rounded border-[#DADCE0] focus:ring-[#1A73E8]"
                    />
                    <span>Active & Visible on Homepage</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#5F6368]">Order:</span>
                    <input
                      type="number"
                      value={formData.displayOrder}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          displayOrder: parseInt(e.target.value) || 1,
                        })
                      }
                      className="w-16 px-2 py-1 text-xs border border-[#DADCE0] rounded"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 border border-[#DADCE0] rounded-lg text-xs font-medium text-[#5F6368] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white rounded-lg text-xs font-medium shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    {isSaving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingReason ? "Save Changes" : "Create Card"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL LIVE PREVIEW ── */}
      {previewReason && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-[#DADCE0] animate-in zoom-in-95 duration-200">
            {/* Modal Image Header */}
            <div className="relative h-64 w-full bg-[#1A1A2E]">
              {previewReason.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewReason.imageUrl}
                  alt={previewReason.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ImageIcon className="w-12 h-12" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"></div>

              {/* Close Button */}
              <button
                onClick={() => setPreviewReason(null)}
                className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/70 text-white rounded-full transition-colors cursor-pointer backdrop-blur-sm"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Floating Content on Image */}
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-3xl">{previewReason.icon}</span>
                  {previewReason.badge && (
                    <span className="px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider bg-[#FF6500] text-white rounded-md shadow-sm">
                      {previewReason.badge}
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {previewReason.title}
                </h2>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto font-sans">
              {/* Location & Season Badges */}
              <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-gray-100">
                <div className="flex items-center gap-1.5 text-xs text-gray-700 bg-[#F6F3EC] px-3 py-1 rounded-full font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#FF6500]" />
                  <span>{previewReason.locationName || "Sri Lanka"}</span>
                </div>

                {previewReason.latitude != null && previewReason.longitude != null && (
                  <div className="flex items-center gap-1.5 text-xs font-mono text-[#1A7A6E] bg-[#E8F5F3] px-3 py-1 rounded-full">
                    <Compass className="w-3.5 h-3.5" />
                    <span>
                      {previewReason.latitude.toFixed(4)}° N, {previewReason.longitude.toFixed(4)}° E
                    </span>
                  </div>
                )}

                {previewReason.bestTimeToVisit && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                    <Calendar className="w-3.5 h-3.5 text-gray-500" />
                    <span>{previewReason.bestTimeToVisit}</span>
                  </div>
                )}
              </div>

              {/* Overview */}
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Overview
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {previewReason.fullDescription || previewReason.shortDescription}
                </p>
              </div>

              {/* Property Details */}
              {previewReason.propertyDetails && (
                <div className="bg-[#FAF8F5] border border-[#EBE4D5] rounded-xl p-4">
                  <h4 className="text-xs font-bold text-[#FF6500] uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                    <Building className="w-4 h-4" />
                    <span>The Ominiyet Villa Experience</span>
                  </h4>
                  <p className="text-xs sm:text-[13px] text-gray-700 leading-relaxed">
                    {previewReason.propertyDetails}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-[#F8F9FA] border-t border-[#DADCE0] flex items-center justify-between">
              <span className="text-xs text-[#5F6368]">
                This is a live preview of the guest modal.
              </span>
              <button
                onClick={() => setPreviewReason(null)}
                className="px-4 py-2 bg-[#202124] text-white rounded-lg text-xs font-medium hover:bg-black transition-colors cursor-pointer"
              >
                Close Preview
              </button>
            </div>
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
        title="Delete Reason Card?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This item will be removed from the public "Why Sri Lanka" section.`}
        confirmText="Yes, Delete Card"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
