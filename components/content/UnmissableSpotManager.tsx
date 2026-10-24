"use client";

import React, { useState, useEffect } from "react";
import {
  unmissableSpotService,
  UnmissableSpot,
  UnmissableSpotFormData,
} from "../../service/unmissableSpotService";
import {
  destinationService,
  Destination,
} from "../../service/destinationService";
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
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Search,
  Play,
  Video,
  Layers,
  Link as LinkIcon,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

// Helper to extract YouTube Video ID
function getYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

const DESTINATION_PRESETS = [
  { slug: "sigiriya", label: "Sigiriya Rock Fortress", tag: "Most Instagrammed 2026", number: "01" },
  { slug: "ella", label: "Ella & Hill Country", tag: "Best Train Journey on Earth", number: "02" },
  { slug: "yala", label: "Yala National Park", tag: "Best Wildlife Destination", number: "03" },
  { slug: "galle", label: "Galle Fort", tag: "Best Colonial Heritage", number: "04" },
  { slug: "mirissa", label: "Mirissa", tag: "Best Ocean Experience", number: "05" },
  { slug: "jaffna", label: "Jaffna North", tag: "2026 Breakout Destination", number: "06" },
  { slug: "nuwara-eliya", label: "Nuwara Eliya", tag: "Little England of Ceylon", number: "07" },
  { slug: "trincomalee", label: "Trincomalee & Nilaveli", tag: "East Coast Diving & Snorkel", number: "08" },
];

export const UnmissableSpotManager: React.FC = () => {
  const [spots, setSpots] = useState<UnmissableSpot[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSpot, setEditingSpot] = useState<UnmissableSpot | null>(null);
  const [formData, setFormData] = useState<UnmissableSpotFormData>({
    spotNumber: "01",
    tag: "",
    title: "",
    sub: "",
    imageUrl: "",
    badgeText: "",
    badgeColor: "amber",
    link: "",
    destinationSlug: "",
    youtubeVideoUrl: "",
    displayOrder: 1,
    isActive: true,
  });

  // Delete modal state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [previewSpot, setPreviewSpot] = useState<UnmissableSpot | null>(null);

  const fetchSpots = async () => {
    try {
      setLoading(true);
      const data = await unmissableSpotService.getAllSpots();
      setSpots(data);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load unmissable spots.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDestinations = async () => {
    try {
      const data = await destinationService.getAllDestinations();
      setDestinations(data);
    } catch {
      // silently fallback
    }
  };

  useEffect(() => {
    fetchSpots();
    fetchDestinations();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenCreate = () => {
    setEditingSpot(null);
    const nextNumber = String(spots.length + 1).padStart(2, "0");
    setFormData({
      spotNumber: nextNumber,
      tag: "",
      title: "",
      sub: "",
      imageUrl: "",
      badgeText: "",
      badgeColor: "amber",
      link: "",
      destinationSlug: "",
      youtubeVideoUrl: "",
      displayOrder: spots.length + 1,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (spot: UnmissableSpot) => {
    setEditingSpot(spot);
    setFormData({
      spotNumber: spot.spotNumber || "01",
      tag: spot.tag || "",
      title: spot.title || "",
      sub: spot.sub || "",
      imageUrl: spot.imageUrl || "",
      badgeText: spot.badgeText || "",
      badgeColor: spot.badgeColor || "amber",
      link: spot.link || "",
      destinationSlug: spot.destinationSlug || "",
      youtubeVideoUrl: spot.youtubeVideoUrl || "",
      displayOrder: spot.displayOrder || 1,
      isActive: spot.active,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showStatus("error", "Spot title is required.");
      return;
    }
    if (!formData.imageUrl.trim()) {
      showStatus("error", "Please upload a spot cover photo.");
      return;
    }
    if (!formData.spotNumber.trim()) {
      showStatus("error", "Spot number is required (e.g. 01, 02).");
      return;
    }

    const finalData: UnmissableSpotFormData = {
      ...formData,
      destinationSlug: formData.destinationSlug?.trim() || "",
      link: formData.destinationSlug?.trim()
        ? `/destinations/${formData.destinationSlug.trim()}`
        : "",
    };

    try {
      if (editingSpot) {
        await unmissableSpotService.updateSpot(editingSpot.id, finalData);
        showStatus("success", `Spot "${formData.title}" updated successfully.`);
      } else {
        await unmissableSpotService.createSpot(finalData);
        showStatus("success", `Spot "${formData.title}" created successfully.`);
      }
      setIsDialogOpen(false);
      fetchSpots();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save unmissable spot.");
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      await unmissableSpotService.toggleActive(id);
      setSpots((prev) =>
        prev.map((s) => (s.id === id ? { ...s, active: !currentActive } : s))
      );
      showStatus("success", `Spot visibility toggled.`);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to toggle status.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await unmissableSpotService.deleteSpot(id);
      setSpots((prev) => prev.filter((s) => s.id !== id));
      setDeleteConfirmId(null);
      showStatus("success", "Spot deleted successfully.");
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to delete spot.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === spots.length - 1)
    ) {
      return;
    }
    const newIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...spots];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(newIndex, 0, moved);

    setSpots(reordered);

    try {
      await unmissableSpotService.reorderSpots(reordered.map((s) => s.id));
      showStatus("success", "Spot order updated.");
    } catch (err: any) {
      showStatus("error", "Failed to reorder spots.");
      fetchSpots();
    }
  };

  const handlePresetSelect = (preset: typeof DESTINATION_PRESETS[0]) => {
    const matched = destinations.find(
      (d) =>
        d.slug?.toLowerCase() === preset.slug.toLowerCase() ||
        d.name?.toLowerCase().includes(preset.slug.toLowerCase()) ||
        preset.label.toLowerCase().includes(d.name?.toLowerCase())
    );
    const destId = matched ? matched.id : preset.slug;

    setFormData((prev) => ({
      ...prev,
      destinationSlug: destId,
      link: `/destinations/${destId}`,
      tag: prev.tag || preset.tag,
      title: prev.title || preset.label,
    }));
  };

  const filteredSpots = spots.filter((s) => {
    const q = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      s.title.toLowerCase().includes(q) ||
      s.tag.toLowerCase().includes(q) ||
      s.spotNumber.toLowerCase().includes(q) ||
      (s.sub && s.sub.toLowerCase().includes(q))
    );
  });

  const previewVideoId = getYouTubeVideoId(formData.youtubeVideoUrl);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ── Status Toast ── */}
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
          <button
            onClick={() => setStatusMessage(null)}
            className="text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1A7A6E]/10 text-[#1A7A6E] uppercase tracking-wider">
              Homepage Carousel
            </span>
            <span className="text-xs text-gray-500">• {spots.length} Spots</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E] mt-1 tracking-tight">
            This Year&apos;s Unmissable Spots
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage &quot;This Year&apos;s Unmissable Spots&quot; cards displayed on the guest homepage with high-res photos, YouTube tours, and direct destination links.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchSpots}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-[#FF6500] hover:bg-[#e05900] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Spot</span>
          </button>
        </div>
      </div>

      {/* ── Search & Filter Bar ── */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by spot number, title, or tag (e.g. 02, Ella, UNESCO)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500]"
          />
        </div>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            Clear
          </button>
        )}
      </div>

      {/* ── Spots Grid / List ── */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#FF6500] animate-spin mx-auto" />
          <p className="text-xs text-gray-500">Loading unmissable spots...</p>
        </div>
      ) : filteredSpots.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-gray-300 mx-auto" />
          <h3 className="text-sm font-semibold text-gray-700">No spots found</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            {searchQuery
              ? "Try adjusting your search criteria."
              : "Click 'Add Spot' above to create your first unmissable spot carousel item."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredSpots.map((spot, index) => {
            const hasVideo = !!getYouTubeVideoId(spot.youtubeVideoUrl);
            return (
              <div
                key={spot.id}
                className={`bg-white rounded-2xl border overflow-hidden transition-all duration-300 flex flex-col group ${
                  spot.active
                    ? "border-gray-200 hover:border-[#FF6500]/60 hover:shadow-lg"
                    : "border-gray-200 opacity-60 bg-gray-50/50"
                }`}
              >
                {/* Visual Card Representation */}
                <div className="relative h-60 overflow-hidden bg-slate-900">
                  <img
                    src={spot.imageUrl}
                    alt={spot.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                  {/* Watermark Number */}
                  <span className="absolute top-3 left-4 text-4xl font-black text-white/30 tracking-tighter select-none z-10 leading-none">
                    {spot.spotNumber}
                  </span>

                  {/* Top-Right Badges */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                    {spot.badgeText && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md backdrop-blur-xs text-white ${
                          spot.badgeColor === "green"
                            ? "bg-[#1A7A6E]"
                            : spot.badgeColor === "teal"
                            ? "bg-[#0d9488]"
                            : spot.badgeColor === "orange"
                            ? "bg-[#ea580c]"
                            : "bg-[#FF6500]"
                        }`}
                      >
                        {spot.badgeText}
                      </span>
                    )}

                    {hasVideo && (
                      <span className="bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                        <Play className="w-2.5 h-2.5 fill-white" />
                        <span>Video</span>
                      </span>
                    )}
                  </div>

                  {/* Bottom Text Content */}
                  <div className="absolute bottom-0 inset-x-0 p-4 z-10">
                    <span className="block text-[10px] font-bold text-[#FF6500] uppercase tracking-wider mb-0.5">
                      {spot.tag}
                    </span>
                    <h3 className="text-base font-bold text-white mb-1 leading-snug group-hover:text-[#FF6500] transition-colors">
                      {spot.title}
                    </h3>
                    <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
                      {spot.sub}
                    </p>
                  </div>
                </div>

                {/* Card Controls & Details */}
                <div className="p-3.5 bg-white border-t border-gray-100 flex-1 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-gray-500">
                    <div className="flex items-center gap-1 truncate max-w-[170px]">
                      <LinkIcon className="w-3 h-3 text-gray-400 shrink-0" />
                      <span className="truncate">
                        {spot.destinationSlug ? `ID: ${spot.destinationSlug}` : (spot.link || `/destinations/${spot.id}`)}
                      </span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        spot.active
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {spot.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    {/* Reorder Arrows */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveOrder(index, "up")}
                        disabled={index === 0}
                        title="Move Left/Up"
                        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveOrder(index, "down")}
                        disabled={index === spots.length - 1}
                        title="Move Right/Down"
                        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Operational Buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleActive(spot.id, spot.active)}
                        title={spot.active ? "Deactivate" : "Activate"}
                        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-800 cursor-pointer"
                      >
                        {spot.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(spot)}
                        title="Edit Spot"
                        className="p-1.5 rounded-md hover:bg-[#FF6500]/10 text-gray-500 hover:text-[#FF6500] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => setDeleteConfirmId(spot.id)}
                        title="Delete Spot"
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

      {/* ── Create / Edit Dialog ── */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-xl md:max-w-3xl w-full max-h-[92vh] flex flex-col font-sans overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FFF2E8] text-[#FF6500] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1A1A2E]">
                    {editingSpot ? "Edit Unmissable Spot" : "Add New Unmissable Spot"}
                  </h3>
                  <p className="text-[11px] text-gray-500 hidden sm:block">
                    Configure homepage carousel card, photo upload, YouTube 4K tour, and details.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5 text-xs overscroll-contain">
              {/* Presets Quick Fill */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Quick Fill from Destination Presets
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DESTINATION_PRESETS.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => handlePresetSelect(p)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        formData.destinationSlug === p.slug ||
                        destinations.find((d) => d.id === formData.destinationSlug)?.slug === p.slug
                          ? "bg-[#1A7A6E] text-white border-[#1A7A6E]"
                          : "bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200"
                      }`}
                    >
                      {p.number}. {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Identity Section */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Spot Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="01, 02, 03..."
                    value={formData.spotNumber}
                    onChange={(e) => setFormData({ ...formData, spotNumber: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500] font-mono"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">Rendered as watermark on card</p>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Tag / Headline Category *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Best Train Journey on Earth"
                    value={formData.tag}
                    onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ella & Hill Country"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.displayOrder || 1}
                    onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                  />
                </div>
              </div>

              {/* Subtitle / Description */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Short Teaser Description
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Tea estates, waterfalls, and the legendary Nine Arches bridge at golden hour."
                  value={formData.sub || ""}
                  onChange={(e) => setFormData({ ...formData, sub: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                />
              </div>

              {/* Cover Image Upload (Cloudflare R2 saving) */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Spot Cover Photo *
                </label>
                <ImageUploadInput
                  value={formData.imageUrl}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  label="Upload Spot Photo"
                  folder="spots"
                />
              </div>

              {/* Badge & Color */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Badge Text (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Trending, UNESCO, Whale Season"
                    value={formData.badgeText || ""}
                    onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Badge Color
                  </label>
                  <select
                    value={formData.badgeColor || "amber"}
                    onChange={(e) => setFormData({ ...formData, badgeColor: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                  >
                    <option value="amber">Amber / Orange (Trending)</option>
                    <option value="green">Green (UNESCO / Heritage)</option>
                    <option value="teal">Teal (Ocean / Nature)</option>
                    <option value="orange">Bright Orange (Top Safari)</option>
                  </select>
                </div>
              </div>

              {/* Destination ID (Linked Destination) */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Destination ID (Linked Destination)
                </label>
                {destinations.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={
                        destinations.some((d) => d.id === formData.destinationSlug)
                          ? formData.destinationSlug
                          : ""
                      }
                      onChange={(e) => {
                        const id = e.target.value;
                        setFormData({
                          ...formData,
                          destinationSlug: id,
                          link: id ? `/destinations/${id}` : "",
                        });
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500] bg-white cursor-pointer"
                    >
                      <option value="">-- Select from existing destinations --</option>
                      {destinations.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} (ID: {d.id})
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      placeholder="Or enter Destination ID directly"
                      value={formData.destinationSlug || ""}
                      onChange={(e) => {
                        const id = e.target.value.trim();
                        setFormData({
                          ...formData,
                          destinationSlug: id,
                          link: id ? `/destinations/${id}` : "",
                        });
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    placeholder="Enter Destination ID (e.g. 1, 2, or UUID)"
                    value={formData.destinationSlug || ""}
                    onChange={(e) => {
                      const id = e.target.value.trim();
                      setFormData({
                        ...formData,
                        destinationSlug: id,
                        link: id ? `/destinations/${id}` : "",
                      });
                    }}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                  />
                )}
                <p className="text-[10px] text-gray-400 mt-1">
                  Navigates tourists to the destination by ID: <span className="font-mono text-gray-600">/destinations/{formData.destinationSlug || "[id]"}</span>
                </p>
              </div>

              {/* YouTube Video URL */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-red-600" />
                  <span>YouTube Tour Video URL (Strictly YouTube view)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={formData.youtubeVideoUrl || ""}
                  onChange={(e) => setFormData({ ...formData, youtubeVideoUrl: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6500]"
                />
                {previewVideoId ? (
                  <div className="mt-2.5 rounded-xl overflow-hidden border border-gray-200 aspect-video max-w-sm">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${previewVideoId}`}
                      title="YouTube preview"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                ) : (
                  formData.youtubeVideoUrl && (
                    <p className="text-[11px] text-amber-600 mt-1">
                      Please enter a valid YouTube URL (e.g. https://www.youtube.com/watch?v=...)
                    </p>
                  )
                )}
              </div>
              </div>

              {/* Sticky Modal Footer */}
              <div className="shrink-0 px-4 sm:px-6 py-3.5 border-t border-gray-100 bg-[#F8F9FA] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 self-start sm:self-center">
                  <input
                    type="checkbox"
                    id="isActiveSpot"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-[#FF6500] rounded border-gray-300 focus:ring-[#FF6500] cursor-pointer"
                  />
                  <label htmlFor="isActiveSpot" className="text-xs font-semibold text-gray-700 cursor-pointer select-none">
                    Spot is active and visible in homepage carousel
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2.5 w-full sm:w-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsDialogOpen(false)}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-600 text-xs font-semibold hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 sm:flex-initial px-5 py-2 rounded-lg bg-[#FF6500] hover:bg-[#e05900] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                  >
                    {editingSpot ? "Update Spot" : "Create Spot"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-xl border border-gray-100">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A1A2E]">Delete Unmissable Spot?</h3>
              <p className="text-xs text-gray-500 mt-1">
                Are you sure you want to remove this item from the homepage carousel? This action cannot be undone.
              </p>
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
