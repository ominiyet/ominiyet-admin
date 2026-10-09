"use client";

import React, { useState, useEffect } from "react";
import {
  packageService,
  TourPackage,
  TourPackageFormData,
} from "../../service/packageService";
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
  DollarSign,
  Tag,
  Clock,
  Compass,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

const CATEGORIES = [
  "Cultural",
  "Beach",
  "Wildlife",
  "Honeymoon",
  "Adventure",
  "Heritage",
];

function getYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export const TourPackageManager: React.FC = () => {
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<TourPackage | null>(null);
  const [formData, setFormData] = useState<TourPackageFormData>({
    slug: "",
    title: "",
    category: "Cultural",
    badgeText: "Popular",
    badgeColor: "bg-emerald-500",
    imageUrl: "",
    galleryImages: "",
    meta: "7D / 6N · 2–8 Pax · Private",
    inclusions: "Hotel, Breakfast, Guide, Transport",
    description: "",
    price: "$500",
    pricePer: "/ person",
    youtubeVideoUrl: "",
    itineraryDetails: "",
    displayOrder: 1,
    isActive: true,
  });

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const data = await packageService.getAllPackages();
      setPackages(data);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load tour packages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenCreate = () => {
    setEditingPackage(null);
    setFormData({
      slug: "",
      title: "",
      category: "Cultural",
      badgeText: "Popular",
      badgeColor: "bg-emerald-500",
      imageUrl: "",
      galleryImages: "",
      meta: "6D / 5N · 2–8 Pax · Private AC Vehicle",
      inclusions: "Hotel, Breakfast, Guide, Tickets",
      description: "",
      price: "$450",
      pricePer: "/ person",
      youtubeVideoUrl: "",
      itineraryDetails: "",
      displayOrder: packages.length + 1,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (pkg: TourPackage) => {
    setEditingPackage(pkg);
    setFormData({
      slug: pkg.slug,
      title: pkg.title,
      category: pkg.category,
      badgeText: pkg.badgeText || "",
      badgeColor: pkg.badgeColor || "bg-emerald-500",
      imageUrl: pkg.imageUrl,
      galleryImages: pkg.galleryImages || "",
      meta: pkg.meta,
      inclusions: pkg.inclusions,
      description: pkg.description || "",
      price: pkg.price,
      pricePer: pkg.pricePer,
      youtubeVideoUrl: pkg.youtubeVideoUrl || "",
      itineraryDetails: pkg.itineraryDetails || "",
      displayOrder: pkg.displayOrder,
      isActive: pkg.active,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showStatus("error", "Tour title is required.");
      return;
    }
    if (!formData.imageUrl.trim()) {
      showStatus("error", "Please upload a photo for the tour package.");
      return;
    }
    if (!formData.price.trim()) {
      showStatus("error", "Price is required (e.g., $680).");
      return;
    }

    try {
      if (editingPackage) {
        await packageService.updatePackage(editingPackage.id, formData);
        showStatus("success", `Package "${formData.title}" updated successfully.`);
      } else {
        await packageService.createPackage(formData);
        showStatus("success", `Package "${formData.title}" created successfully.`);
      }
      setIsDialogOpen(false);
      fetchPackages();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save tour package.");
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      await packageService.toggleActive(id);
      setPackages((prev) =>
        prev.map((p) => (p.id === id ? { ...p, active: !currentActive } : p))
      );
      showStatus("success", "Package visibility toggled.");
    } catch (err: any) {
      showStatus("error", "Failed to toggle status.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await packageService.deletePackage(id);
      setPackages((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirmId(null);
      showStatus("success", "Package deleted.");
    } catch (err: any) {
      showStatus("error", "Failed to delete package.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === packages.length - 1)
    ) {
      return;
    }
    const newIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...packages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(newIndex, 0, moved);

    setPackages(reordered);
    try {
      await packageService.reorderPackages(reordered.map((p) => p.id));
      showStatus("success", "Order updated.");
    } catch {
      showStatus("error", "Failed to reorder packages.");
      fetchPackages();
    }
  };

  const filtered = packages.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !searchQuery ||
      p.title.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      p.category.toLowerCase().includes(q);
    const matchesCat =
      selectedCategory === "All" ||
      p.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesQuery && matchesCat;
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
              Tour Packages
            </span>
            <span className="text-xs text-gray-500">• {packages.length} Itineraries</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E] mt-1 tracking-tight">
            Handcrafted Itineraries
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage customizable Sri Lanka multi-day tour packages, high-res photos, YouTube itinerary tours, inclusions & pricing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchPackages}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-[#1A73E8] hover:bg-[#1557b0] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Package</span>
          </button>
        </div>
      </div>

      {/* Category Pills & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              selectedCategory === "All"
                ? "bg-[#1A7A6E] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? "bg-[#1A7A6E] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tours by name, highlights, pricing..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
          />
        </div>
      </div>

      {/* Packages Grid / List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-6 h-6 text-[#1A73E8] animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500">Loading tour packages...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Sparkles className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-700">No packages found</p>
            <p className="text-xs text-gray-400 mt-1">
              Click &apos;Add Package&apos; to create your first handcrafted itinerary.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map((pkg, idx) => (
              <div
                key={pkg.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50/60 transition-colors"
              >
                {/* Left: Reorder & Info */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex flex-col gap-1 pt-1">
                    <button
                      onClick={() => handleMoveOrder(idx, "up")}
                      disabled={idx === 0}
                      className="p-1 rounded text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveOrder(idx, "down")}
                      disabled={idx === filtered.length - 1}
                      className="p-1 rounded text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Thumbnail with Badge & Video indicator */}
                  <div className="relative w-24 h-20 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                    <img
                      src={pkg.imageUrl}
                      alt={pkg.title}
                      className="w-full h-full object-cover"
                    />
                    {pkg.badgeText && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#FF6500] text-white">
                        {pkg.badgeText}
                      </span>
                    )}
                    {pkg.youtubeVideoUrl && (
                      <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs">
                        <Play className="w-2.5 h-2.5 fill-white ml-0.5" />
                      </div>
                    )}
                  </div>

                  {/* Text Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {pkg.category}
                      </span>
                      <h3 className="text-sm font-bold text-[#1A1A2E] truncate">
                        {pkg.title}
                      </h3>
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-1 mt-1">
                      {pkg.description || "No description provided"}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1 text-gray-600 font-medium">
                        <Clock className="w-3 h-3 text-gray-400" />
                        {pkg.meta}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-700 font-medium">
                        <Tag className="w-3 h-3 text-emerald-600" />
                        {pkg.inclusions}
                      </span>
                      {pkg.youtubeVideoUrl && (
                        <span className="flex items-center gap-1 text-red-600 font-medium">
                          <Video className="w-3 h-3" />
                          Video Tour
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Middle: Price */}
                <div className="text-right shrink-0">
                  <span className="text-[11px] text-gray-400 block">From</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-base font-extrabold text-[#1A7A6E]">
                      {pkg.price}
                    </span>
                    <span className="text-[11px] text-gray-500">
                      {pkg.pricePer || "/ person"}
                    </span>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <button
                    onClick={() => handleToggleActive(pkg.id, pkg.active)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                      pkg.active
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {pkg.active ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleOpenEdit(pkg)}
                    className="p-2 rounded-lg text-gray-500 hover:text-[#1A73E8] hover:bg-blue-50 transition-colors"
                    title="Edit Tour Package"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {deleteConfirmId === pkg.id ? (
                    <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg">
                      <button
                        onClick={() => handleDelete(pkg.id)}
                        className="px-2 py-1 bg-red-600 text-white rounded text-[11px] font-bold"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirmId(pkg.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete Package"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-[#1A1A2E]">
                {editingPackage ? "Edit Tour Itinerary" : "Create New Tour Itinerary"}
              </h2>
              <button
                onClick={() => setIsDialogOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Itinerary Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Cultural Triangle & Hill Country Explorer"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8] bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Badge Tag (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.badgeText || ""}
                    onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                    placeholder="e.g. Bestseller, Popular, Honeymoon, Wildlife"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Price *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="e.g. $680"
                      className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Price Per
                    </label>
                    <input
                      type="text"
                      value={formData.pricePer}
                      onChange={(e) => setFormData({ ...formData, pricePer: e.target.value })}
                      placeholder="/ person or / couple"
                      className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Duration & Group Meta *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.meta}
                    onChange={(e) => setFormData({ ...formData, meta: e.target.value })}
                    placeholder="e.g. 7D / 6N · 2–12 Pax · Private"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Inclusions Highlights *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.inclusions}
                    onChange={(e) => setFormData({ ...formData, inclusions: e.target.value })}
                    placeholder="e.g. Hotel, Breakfast, Guide, Entrances"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Highlights & Short Overview *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. Sigiriya Rock, Dambulla Cave Temple, Kandy Temple of the Tooth, scenic train to Ella — the quintessential Sri Lanka journey."
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              {/* Cover Image Upload (Cloudflare R2 without mentioning R2) */}
              <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-200/80">
                <label className="block text-xs font-semibold text-gray-800 mb-2">
                  Package Cover Photo *
                </label>
                <ImageUploadInput
                  value={formData.imageUrl}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  placeholder="Upload tour photo or enter image URL"
                />
              </div>

              {/* YouTube Video URL */}
              <div className="bg-red-50/50 p-3.5 rounded-xl border border-red-100">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-gray-800 flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5 text-red-600" />
                    YouTube Tour Video / Itinerary Walkthrough (Optional)
                  </label>
                  <span className="text-[10px] text-gray-500">YouTube Embed</span>
                </div>
                <input
                  type="url"
                  value={formData.youtubeVideoUrl || ""}
                  onChange={(e) => setFormData({ ...formData, youtubeVideoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-red-500 bg-white"
                />

                {previewVideoId && (
                  <div className="mt-2.5 rounded-lg overflow-hidden border border-gray-200 aspect-video max-h-48 w-full bg-black">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${previewVideoId}`}
                      title="YouTube Preview"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>

              {/* Foreign Tourist Itinerary Breakdown */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Day-by-Day Itinerary & Foreign Tourist Information
                </label>
                <textarea
                  rows={5}
                  value={formData.itineraryDetails || ""}
                  onChange={(e) => setFormData({ ...formData, itineraryDetails: e.target.value })}
                  placeholder="Day 1: Airport Welcome (Bandaranaike Intl) & Transfer to Negombo / Sigiriya
Day 2: Morning Sigiriya Rock Fortress ascent, evening Minneriya elephant safari
Day 3: Dambulla Cave Temples & Spice Garden on route to Kandy
Day 4: Temple of the Tooth & Scenic Blue Train journey to Ella
Day 5: Little Adam's Peak, Nine Arches Bridge & Yala National Park Leopard Safari
Day 6: Galle Dutch Fort & Weligama coastline
Day 7: Colombo city sights & Airport drop-off

Inclusions:
- Private air-conditioned luxury vehicle with English-speaking chauffeur guide
- Daily breakfast & curated 4-star boutique hotel stays
- All site entrance tickets & National park jeep safari fees"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8] font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded text-[#1A73E8] focus:ring-0"
                  />
                  <span className="text-xs font-medium text-gray-700">Display this itinerary on homepage</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsDialogOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#1A73E8] hover:bg-[#1557b0] text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    {editingPackage ? "Save Changes" : "Create Package"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
