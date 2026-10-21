"use client";

import React, { useState, useEffect } from "react";
import {
  destinationService,
  Destination,
  DestinationFormData,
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
  MapPin,
  Calendar,
  Layers,
  Search,
  Video,
  Play,
  Clock,
  Car,
  Ticket,
  ShieldCheck,
  ShoppingBag,
  Info,
  Compass,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";
import { MultiImageUploadInput } from "../common/MultiImageUploadInput";
import ConfirmationModal from "../common/ConfirmationModal";
import { UnmissableSpotManager } from "./UnmissableSpotManager";

// Helper to extract YouTube Video ID
export function getYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

// Coordinate presets for quick autofill
const DESTINATION_PRESETS = [
  { name: "Sigiriya Rock Fortress", region: "cultural", regionLabel: "Cultural Triangle", lat: 7.957, lng: 80.7603 },
  { name: "Ella & Nine Arches Bridge", region: "hills", regionLabel: "Hill Country", lat: 6.8768, lng: 81.0608 },
  { name: "Kandy (Temple of the Tooth)", region: "cultural", regionLabel: "Cultural Triangle", lat: 7.2936, lng: 80.6413 },
  { name: "Galle Dutch Fort", region: "south", regionLabel: "Southern Coast", lat: 6.027, lng: 80.217 },
  { name: "Mirissa Beach & Whale Watching", region: "south", regionLabel: "Southern Coast", lat: 5.9496, lng: 80.455 },
  { name: "Yala National Park", region: "wildlife", regionLabel: "Wildlife & Safaris", lat: 6.3703, lng: 81.5176 },
  { name: "Nuwara Eliya (Little England)", region: "hills", regionLabel: "Hill Country", lat: 6.9497, lng: 80.7891 },
  { name: "Trincomalee & Pigeon Island", region: "east", regionLabel: "Eastern Coast", lat: 8.5874, lng: 81.2152 },
];

export function DestinationManager() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [activeTab, setActiveTab] = useState<"tours" | "carousel">("tours");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegionFilter, setSelectedRegionFilter] = useState("all");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDestination, setEditingDestination] = useState<Destination | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Preview State
  const [previewDestination, setPreviewDestination] = useState<Destination | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<DestinationFormData>({
    slug: "",
    name: "",
    region: "cultural",
    regionLabel: "Cultural Triangle",
    tag: "",
    sub: "",
    badgeText: "",
    badgeIcon: "",
    imageUrl: "",
    galleryImages: "",
    youtubeVideoUrl: "",
    isLarge: false,
    overview: "",
    bestMonths: "",
    recommendedDuration: "",
    distanceFromVilla: "",
    ticketInfo: "",
    dressCode: "",
    packingTips: "",
    highlights: "",
    villaExperience: "",
    locationName: "",
    latitude: 7.957,
    longitude: 80.7603,
    displayOrder: 1,
    isActive: true,
  });

  const loadDestinations = async () => {
    setLoading(true);
    try {
      const data = await destinationService.getAllDestinations();
      setDestinations(data);
    } catch (err: any) {
      console.error("Failed to load destinations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDestinations();
  }, []);

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const showError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 5000);
  };

  const handleOpenCreate = () => {
    setEditingDestination(null);
    setFormData({
      slug: "",
      name: "",
      region: "cultural",
      regionLabel: "Cultural Triangle",
      tag: "UNESCO Heritage · Cultural Triangle",
      sub: "",
      badgeText: "Highlight 2026",
      badgeIcon: "🔥",
      imageUrl: "https://images.unsplash.com/photo-1588592886965-11f85ca4cc05?w=1000&q=80",
      galleryImages: "",
      youtubeVideoUrl: "https://www.youtube.com/watch?v=kYJvE22gU9s",
      isLarge: false,
      overview: "",
      bestMonths: "November – April",
      recommendedDuration: "Full Day Excursion",
      distanceFromVilla: "Approx. 2 hours via Southern Expressway",
      ticketInfo: "USD $30 - $40 per foreigner adult. Major credit cards accepted.",
      dressCode: "Comfortable breathable clothing. Modest attire covering shoulders and knees if entering religious temple grounds.",
      packingTips: "Walking shoes, sunscreen, sun hat, sunglasses, refillable water bottle, camera.",
      highlights: "Scenic viewpoints, historical architecture, cultural landmarks, local cuisine tasting.",
      villaExperience: "Ominiyet Villa provides a private climate-controlled SUV with an English-speaking chauffeur-guide, breakfast hampers packed by our villa chef, and seamless door-to-door itinerary management.",
      locationName: "Cultural Triangle, Sri Lanka",
      latitude: 7.957,
      longitude: 80.7603,
      displayOrder: destinations.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (dest: Destination) => {
    setEditingDestination(dest);
    setFormData({
      slug: dest.slug,
      name: dest.name,
      region: dest.region,
      regionLabel: dest.regionLabel,
      tag: dest.tag,
      sub: dest.sub,
      badgeText: dest.badgeText || "",
      badgeIcon: dest.badgeIcon || "",
      imageUrl: dest.imageUrl,
      galleryImages: dest.galleryImages || "",
      youtubeVideoUrl: dest.youtubeVideoUrl || "",
      isLarge: dest.isLarge,
      overview: dest.overview || "",
      bestMonths: dest.bestMonths || "",
      recommendedDuration: dest.recommendedDuration || "",
      distanceFromVilla: dest.distanceFromVilla || "",
      ticketInfo: dest.ticketInfo || "",
      dressCode: dest.dressCode || "",
      packingTips: dest.packingTips || "",
      highlights: dest.highlights || "",
      villaExperience: dest.villaExperience || "",
      locationName: dest.locationName || "",
      latitude: dest.latitude ?? 7.957,
      longitude: dest.longitude ?? 80.7603,
      displayOrder: dest.displayOrder,
      isActive: dest.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.tag.trim() || !formData.imageUrl.trim()) {
      showError("Please fill in Destination Name, Category Tag, and Cover Image.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingDestination) {
        await destinationService.updateDestination(editingDestination.id, formData);
        showToast(`Updated "${formData.name}" successfully.`);
      } else {
        await destinationService.createDestination(formData);
        showToast(`Created new destination "${formData.name}" successfully.`);
      }
      setModalOpen(false);
      loadDestinations();
    } catch (err: any) {
      showError(err?.message || "Failed to save destination.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await destinationService.deleteDestination(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      loadDestinations();
    } catch (err: any) {
      showError(err?.message || "Failed to delete destination.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (id: string) => {
    try {
      const updated = await destinationService.toggleActive(id);
      showToast(`Destination is now ${updated.active ? "Active" : "Inactive"}.`);
      setDestinations((prev) =>
        prev.map((d) => (d.id === id ? { ...d, active: updated.active } : d))
      );
    } catch (err: any) {
      showError(err?.message || "Failed to update status.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= destinations.length) return;

    const reordered = [...destinations];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const orderedIds = reordered.map((d) => d.id);
    try {
      await destinationService.reorderDestinations(orderedIds);
      await loadDestinations();
      showToast("Destination display order updated.");
    } catch (err: any) {
      showError(err?.message || "Failed to update order.");
    }
  };

  const filteredDestinations = destinations.filter((dest) => {
    const matchesSearch =
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (dest.sub && dest.sub.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRegion =
      selectedRegionFilter === "all" || dest.region.toLowerCase() === selectedRegionFilter;

    return matchesSearch && matchesRegion;
  });

  const videoId = getYouTubeVideoId(formData.youtubeVideoUrl);

  return (
    <div className="space-y-5">
      {/* ── Sub Navigation Tabs: Tours & Destinations vs Homepage Carousel Cards ── */}
      <div className="flex items-center gap-2 border-b border-[#DADCE0] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("tours")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "tours"
              ? "bg-[#1A73E8] text-white shadow-xs"
              : "bg-white text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] border border-[#DADCE0]"
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>All Tours & Full Guides ({destinations.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("carousel")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "carousel"
              ? "bg-[#FF6500] text-white shadow-xs"
              : "bg-white text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] border border-[#DADCE0]"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Homepage 2026 Carousel Spots</span>
        </button>
      </div>

      {activeTab === "carousel" ? (
        <UnmissableSpotManager />
      ) : (
        <>
          {/* ── Header ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#DADCE0]">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-medium text-[#202124] tracking-tight">
                  Tours & Destinations Management
                </h2>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E8F0FE] text-[#1A73E8]">
                  {destinations.length} Tours Total
                </span>
              </div>
              <p className="text-xs text-[#5F6368] mt-1">
                Manage Island&apos;s Finest Tours, Cloudflare R2 photo uploads, YouTube 4K video showcase, foreigner travel guides, and GPS coordinates.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={loadDestinations}
                className="p-2 rounded hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#202124] border border-[#DADCE0] transition-colors cursor-pointer"
                title="Refresh Tours"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>

              <a
                href={`${process.env.NEXT_PUBLIC_MAIN_URL?.replace(/\/$/, "") || "https://ominiyet.com"}/destinations`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded border border-[#DADCE0] hover:bg-[#F8F9FA] text-xs font-medium text-[#202124] flex items-center gap-1.5 transition-colors"
              >
                <span>View Website</span>
                <ExternalLink className="w-3 h-3 text-[#5F6368]" />
              </a>

              <button
                onClick={handleOpenCreate}
                className="px-3.5 py-1.5 rounded bg-[#1A73E8] hover:bg-[#174EA6] text-xs font-semibold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Tour</span>
              </button>
            </div>
          </div>

      {/* ── Toast ── */}
      {successMessage && (
        <div className="p-3 rounded-lg bg-[#E6F4EA] border border-[#CEEAD6] text-[#137333] text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#188038]" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-[#137333]">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 rounded-lg bg-[#FCE8E6] border border-[#FAD2CF] text-[#C5221F] text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#D93025]" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-[#C5221F]">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── Filters ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-lg border border-[#DADCE0]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by name, region, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {[
            { id: "all", label: "All" },
            { id: "cultural", label: "Cultural" },
            { id: "hills", label: "Hill Country" },
            { id: "south", label: "South Coast" },
            { id: "wildlife", label: "Wildlife" },
            { id: "east", label: "East Coast" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedRegionFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                selectedRegionFilter === tab.id
                  ? "bg-[#1A73E8] text-white"
                  : "bg-[#F1F3F4] text-[#5F6368] hover:bg-[#E8F0FE] hover:text-[#1A73E8]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[#5F6368] font-medium uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3 w-14 text-center">Order</th>
                <th className="py-3 px-3 w-28">Preview</th>
                <th className="py-3 px-4">Destination Info</th>
                <th className="py-3 px-4">Video & Media</th>
                <th className="py-3 px-4">Foreigner Travel Guide</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADCE0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#1A73E8]" />
                    <span>Loading destinations...</span>
                  </td>
                </tr>
              ) : filteredDestinations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                    No destinations found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredDestinations.map((dest, idx) => {
                  const hasVideo = !!dest.youtubeVideoUrl;
                  return (
                    <tr key={dest.id} className="hover:bg-[#F8F9FA]/60 transition-colors">
                      {/* Order Controls */}
                      <td className="py-3 px-3 text-center align-middle">
                        <div className="flex flex-col items-center gap-1">
                          <button
                            onClick={() => handleMoveOrder(idx, "up")}
                            disabled={idx === 0}
                            className="p-1 hover:bg-[#F1F3F4] text-[#5F6368] disabled:opacity-30 rounded"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono text-xs font-semibold text-[#202124]">
                            {dest.displayOrder}
                          </span>
                          <button
                            onClick={() => handleMoveOrder(idx, "down")}
                            disabled={idx === destinations.length - 1}
                            className="p-1 hover:bg-[#F1F3F4] text-[#5F6368] disabled:opacity-30 rounded"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* Thumbnail Image */}
                      <td className="py-3 px-3 align-middle">
                        <div className="relative w-24 h-16 rounded-lg overflow-hidden border border-[#DADCE0] bg-slate-100 group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={dest.imageUrl}
                            alt={dest.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = "none";
                            }}
                          />
                          {hasVideo && (
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <span className="p-1 rounded-full bg-red-600 text-white shadow-xs">
                                <Play className="w-2.5 h-2.5 fill-white" />
                              </span>
                            </div>
                          )}
                          {dest.isLarge && (
                            <span className="absolute top-1 left-1 bg-[#1A73E8] text-white text-[9px] font-bold px-1 rounded">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Destination Details */}
                      <td className="py-3 px-4 align-middle">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-sm text-[#202124]">
                              {dest.name}
                            </span>
                            {dest.badgeText && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF6500] text-white flex items-center gap-1">
                                {dest.badgeIcon && <span>{dest.badgeIcon}</span>}
                                <span>{dest.badgeText}</span>
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-medium text-[#1A7A6E] uppercase">
                            {dest.tag}
                          </p>
                          <p className="text-xs text-[#5F6368] line-clamp-1 max-w-sm">
                            {dest.sub}
                          </p>
                          <p className="text-[10px] text-[#5F6368] font-mono">
                            URL: /destinations/{dest.id}
                          </p>
                        </div>
                      </td>

                      {/* Video & Media */}
                      <td className="py-3 px-4 align-middle">
                        <div className="space-y-1.5 text-xs">
                          {hasVideo ? (
                            <a
                              href={dest.youtubeVideoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-red-50 text-red-600 border border-red-200 text-[11px] font-semibold hover:bg-red-100 transition-colors"
                            >
                              <Play className="w-3 h-3 fill-red-600" />
                              <span>YouTube 4K Active</span>
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#5F6368]">
                              <Video className="w-3 h-3 opacity-40" />
                              <span>No video link</span>
                            </span>
                          )}

                          {dest.galleryImages && (
                            <span className="block text-[11px] text-[#5F6368]">
                              📸 {dest.galleryImages.split(",").filter(Boolean).length} Gallery Photos
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Foreigner Guide Highlights */}
                      <td className="py-3 px-4 align-middle">
                        <div className="space-y-1 text-xs">
                          {dest.bestMonths && (
                            <div className="flex items-center gap-1 text-[11px] text-[#202124]">
                              <Calendar className="w-3 h-3 text-[#FF6500]" />
                              <span>{dest.bestMonths}</span>
                            </div>
                          )}
                          {dest.recommendedDuration && (
                            <div className="flex items-center gap-1 text-[11px] text-[#5F6368]">
                              <Clock className="w-3 h-3 text-[#1A7A6E]" />
                              <span>{dest.recommendedDuration}</span>
                            </div>
                          )}
                          {dest.distanceFromVilla && (
                            <div className="flex items-center gap-1 text-[11px] text-[#5F6368]">
                              <Car className="w-3 h-3 text-[#1A73E8]" />
                              <span className="truncate max-w-[180px]">{dest.distanceFromVilla}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Active Status */}
                      <td className="py-3 px-3 text-center align-middle">
                        <button
                          onClick={() => handleToggleActive(dest.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                            dest.active
                              ? "bg-[#E6F4EA] text-[#137333] hover:bg-[#CEEAD6]"
                              : "bg-[#FCE8E6] text-[#C5221F] hover:bg-[#FAD2CF]"
                          }`}
                        >
                          {dest.active ? "Active" : "Inactive"}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right align-middle">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setPreviewDestination(dest)}
                            className="p-1.5 rounded hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#1A73E8] transition-colors cursor-pointer"
                            title="Preview Destination Card"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(dest)}
                            className="p-1.5 rounded hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#1A73E8] transition-colors cursor-pointer"
                            title="Edit Destination"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget({ id: dest.id, name: dest.name })}
                            className="p-1.5 rounded hover:bg-[#FCE8E6] text-[#5F6368] hover:text-[#C5221F] transition-colors cursor-pointer"
                            title="Delete Destination"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}

      {/* ── Create / Edit Tour Modal (100% Responsive with Fixed Header & Sticky Footer) ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-2xl w-full max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[92vh] flex flex-col font-sans overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Fixed Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-[#DADCE0] bg-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm sm:text-base text-[#202124]">
                    {editingDestination ? `Edit Tour / Destination: ${editingDestination.name}` : "Create New Tour / Destination"}
                  </h3>
                  <p className="text-[11px] text-[#5F6368] hidden sm:block">
                    R2 file uploads, YouTube 4K video showcase, map locations, and foreigner travel guides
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
            <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5 text-xs overscroll-contain">
                {/* Presets Quick Fill */}
                <div className="p-3 rounded-xl border border-[#DADCE0] bg-[#F8F9FA]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1A73E8] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Quick Preset Autofill
                    </span>
                    <span className="text-[10px] text-[#5F6368]">Click any destination to auto-populate GPS coordinates and info</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DESTINATION_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            name: preset.name,
                            region: preset.region,
                            regionLabel: preset.regionLabel,
                            locationName: `${preset.name}, Sri Lanka`,
                            latitude: preset.lat,
                            longitude: preset.lng,
                          });
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                          formData.name === preset.name
                            ? "bg-[#1A73E8] text-white border-[#1A73E8]"
                            : "bg-white text-[#3C4043] border-[#DADCE0] hover:bg-[#E8F0FE] hover:text-[#1A73E8]"
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* SECTION 1: Basic Details */}
                <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8F0FE] pb-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                    1. Identity & Card Presentation
                  </h4>
                  <span className="text-[11px] text-[#5F6368]">
                    Title, category tag, and bento card settings
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Destination Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Sigiriya"
                      className="w-full text-sm px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      URL Slug (Auto-generated if blank)
                    </label>
                    <input
                      type="text"
                      value={formData.slug || ""}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="e.g. sigiriya or ella"
                      className="w-full font-mono text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Region Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.region}
                      onChange={(e) => {
                        const val = e.target.value;
                        const labelMap: Record<string, string> = {
                          cultural: "Cultural Triangle",
                          hills: "Hill Country",
                          south: "Southern Coast",
                          wildlife: "Wildlife & Safaris",
                          east: "Eastern Coast",
                        };
                        setFormData({
                          ...formData,
                          region: val,
                          regionLabel: labelMap[val] || val,
                        });
                      }}
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] bg-white"
                    >
                      <option value="cultural">Cultural (Cultural Triangle)</option>
                      <option value="hills">Hills (Hill Country & Trains)</option>
                      <option value="south">South (Southern Coast & Forts)</option>
                      <option value="wildlife">Wildlife (Safaris & Parks)</option>
                      <option value="east">East (Eastern Coast & Diving)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Category Tag <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.tag}
                      onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                      placeholder="e.g. UNESCO Heritage · Cultural Triangle"
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                {/* Subtitle */}
                <div>
                  <label className="block text-xs font-semibold text-[#202124] mb-1">
                    Short Subtitle / Hook <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sub}
                    onChange={(e) => setFormData({ ...formData, sub: e.target.value })}
                    placeholder="e.g. 5th century rock fortress rising 200m above the jungle"
                    className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                {/* Badges & Bento Layout */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA]">
                  <div>
                    <label className="block text-[#5F6368] mb-1 font-medium">Badge Text</label>
                    <input
                      type="text"
                      value={formData.badgeText || ""}
                      onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                      placeholder="e.g. #1 in 2026 or Trending"
                      className="w-full text-xs px-3 py-1.5 border border-[#DADCE0] rounded-lg bg-white focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#5F6368] mb-1 font-medium">Badge Icon</label>
                    <input
                      type="text"
                      value={formData.badgeIcon || ""}
                      onChange={(e) => setFormData({ ...formData, badgeIcon: e.target.value })}
                      placeholder="e.g. 🔥, ⚡, ★"
                      className="w-full text-xs px-3 py-1.5 border border-[#DADCE0] rounded-lg bg-white focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                  <div className="flex flex-col justify-end">
                    <label className="flex items-center gap-2 cursor-pointer pb-2 text-xs font-semibold text-[#202124]">
                      <input
                        type="checkbox"
                        checked={formData.isLarge || false}
                        onChange={(e) => setFormData({ ...formData, isLarge: e.target.checked })}
                        className="rounded text-[#1A73E8]"
                      />
                      <span>Featured Large Bento Card</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Media, YouTube & Visuals */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8F0FE] pb-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                    2. Imagery & YouTube Video Showcase
                  </h4>
                  <span className="text-[11px] text-[#5F6368]">
                    High-res photos and video embed
                  </span>
                </div>

                {/* Primary Card Image */}
                <ImageUploadInput
                  label="Primary Card / Hero Image"
                  required
                  value={formData.imageUrl}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  folder="destinations"
                  placeholder="https://... or upload from your device"
                  helperText="Primary background image on homepage bento card and detail hero"
                />

                {/* Gallery Images */}
                <MultiImageUploadInput
                  label="Detail Page Photo Gallery"
                  value={formData.galleryImages || ""}
                  onChange={(urls) => setFormData({ ...formData, galleryImages: urls })}
                  folder="destinations/gallery"
                  helperText="Add high-res photos for foreign tourists to browse"
                />

                {/* YouTube Video URL Input with Instant Preview */}
                <div className="p-4 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded bg-red-600 text-white">
                        <Play className="w-3.5 h-3.5 fill-white" />
                      </span>
                      <span className="font-semibold text-xs text-[#202124]">
                        YouTube Video Tour (Only YouTube view enabled)
                      </span>
                    </div>
                    <span className="text-[11px] text-[#5F6368]">
                      Supports watch?v=, youtu.be, or shorts
                    </span>
                  </div>

                  <input
                    type="url"
                    value={formData.youtubeVideoUrl || ""}
                    onChange={(e) => setFormData({ ...formData, youtubeVideoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=kYJvE22gU9s or https://youtu.be/..."
                    className="w-full text-xs font-mono px-3 py-2 border border-[#DADCE0] rounded-lg bg-white focus:outline-none focus:border-[#1A73E8]"
                  />

                  {/* Real-time YouTube Player Preview */}
                  {videoId ? (
                    <div className="mt-2 space-y-1.5">
                      <span className="text-[11px] font-semibold text-[#188038] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Valid YouTube Video ID: {videoId} (Live Player Preview below)
                      </span>
                      <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-[#DADCE0] bg-black shadow-inner">
                        <iframe
                          src={`https://www.youtube.com/embed/${videoId}?rel=0`}
                          title="YouTube Video Tour Preview"
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  ) : formData.youtubeVideoUrl ? (
                    <div className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1">
                      Please enter a valid YouTube link (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)
                    </div>
                  ) : null}
                </div>
              </div>

              {/* SECTION 3: Foreigner Travel Guide & Practical Essentials */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8F0FE] pb-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                    3. Foreigner Travel Guide & Practical Essentials
                  </h4>
                  <span className="text-[11px] text-[#5F6368]">
                    Everything an international tourist needs to plan their trip
                  </span>
                </div>

                {/* Overview */}
                <div>
                  <label className="block text-xs font-semibold text-[#202124] mb-1">
                    Destination Narrative Overview & Heritage
                  </label>
                  <textarea
                    rows={3}
                    value={formData.overview || ""}
                    onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                    placeholder="Deep-dive into history, landscape, cultural significance..."
                    className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Best Time to Visit
                    </label>
                    <input
                      type="text"
                      value={formData.bestMonths || ""}
                      onChange={(e) => setFormData({ ...formData, bestMonths: e.target.value })}
                      placeholder="e.g. January – September"
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Recommended Duration
                    </label>
                    <input
                      type="text"
                      value={formData.recommendedDuration || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, recommendedDuration: e.target.value })
                      }
                      placeholder="e.g. Full Day Excursion"
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Distance from Ominiyet Villa
                    </label>
                    <input
                      type="text"
                      value={formData.distanceFromVilla || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, distanceFromVilla: e.target.value })
                      }
                      placeholder="e.g. 210 km (~4.5 hrs via Expressway)"
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                {/* Entry Tickets & Dress Code */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Admission Fees & Ticket Booking Info
                    </label>
                    <textarea
                      rows={2}
                      value={formData.ticketInfo || ""}
                      onChange={(e) => setFormData({ ...formData, ticketInfo: e.target.value })}
                      placeholder="Foreigner rates, card payments, operating hours..."
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Dress Code & Cultural Etiquette
                    </label>
                    <textarea
                      rows={2}
                      value={formData.dressCode || ""}
                      onChange={(e) => setFormData({ ...formData, dressCode: e.target.value })}
                      placeholder="Shoulder/knee guidelines, temple footwear rules..."
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                {/* Packing tips & Key Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      What to Pack & Bring
                    </label>
                    <input
                      type="text"
                      value={formData.packingTips || ""}
                      onChange={(e) => setFormData({ ...formData, packingTips: e.target.value })}
                      placeholder="Sun hat, walking shoes, water bottle, camera..."
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Key Highlights (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.highlights || ""}
                      onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
                      placeholder="Lion Paws, Frescoes, Water Gardens, Sunset hike"
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                {/* Villa Guest Experience */}
                <div>
                  <label className="block text-xs font-semibold text-[#202124] mb-1">
                    How Ominiyet Villa Makes It Effortless (Guest Concierge Connection)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.villaExperience || ""}
                    onChange={(e) => setFormData({ ...formData, villaExperience: e.target.value })}
                    placeholder="Private air-conditioned chauffeur, chef breakfast hamper, VIP bookings..."
                    className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              {/* SECTION 4: Map & Geolocation */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8F0FE] pb-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                    4. Map & GPS Coordinates
                  </h4>
                  <span className="text-[11px] text-[#5F6368]">
                    Used to plot on interactive Sri Lanka map
                  </span>
                </div>

                {/* Quick Presets */}
                <div>
                  <label className="block text-[11px] font-medium text-[#5F6368] mb-1">
                    Quick Preset Coordinates (Click to autofill):
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {DESTINATION_PRESETS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            locationName: p.name,
                            region: p.region,
                            regionLabel: p.regionLabel,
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Location / District Name
                    </label>
                    <input
                      type="text"
                      value={formData.locationName || ""}
                      onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                      placeholder="e.g. Central Province, Sri Lanka"
                      className="w-full text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Latitude (°N)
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
                      placeholder="7.9570"
                      className="w-full font-mono text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Longitude (°E)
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
                      placeholder="80.7603"
                      className="w-full font-mono text-xs px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                {/* Google Maps link preview */}
                {formData.latitude && formData.longitude && (
                  <div className="pt-2">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${formData.latitude},${formData.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8F0FE] text-[#1A73E8] border border-[#C2E7FF] text-xs font-semibold hover:bg-[#D2E3FC] transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Verify Pin on Google Maps ({formData.latitude.toFixed(4)}°N, {formData.longitude.toFixed(4)}°E)</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
              </div>

              {/* Sticky Modal Footer */}
              <div className="shrink-0 px-4 sm:px-6 py-3.5 border-t border-[#DADCE0] bg-[#F8F9FA] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 self-start sm:self-center">
                  <input
                    type="checkbox"
                    id="isTourActiveToggle"
                    checked={formData.isActive || false}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded text-[#1A73E8] w-4 h-4 cursor-pointer focus:ring-0"
                  />
                  <label htmlFor="isTourActiveToggle" className="text-xs text-[#202124] font-medium cursor-pointer select-none">
                    Active & Published on Website
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2.5 w-full sm:w-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 sm:flex-initial px-4 py-2 border border-[#DADCE0] bg-white rounded-lg text-xs font-medium text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 sm:flex-initial px-5 py-2 bg-[#1A73E8] hover:bg-[#174EA6] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                  >
                    {isSaving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingDestination ? "Update Tour" : "Create Tour"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Preview Modal (100% Responsive) ── */}
      {previewDestination && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#DADCE0] max-w-xl md:max-w-2xl w-full max-h-[92vh] flex flex-col font-sans overflow-hidden my-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#DADCE0] bg-white shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-[#202124]">
                  {previewDestination.name}
                </span>
                {previewDestination.badgeText && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF6500] text-white flex items-center gap-1">
                    {previewDestination.badgeIcon && <span>{previewDestination.badgeIcon}</span>}
                    <span>{previewDestination.badgeText}</span>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewDestination(null)}
                className="p-1.5 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] hover:text-[#202124] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs overscroll-contain">
              <div className="relative w-full h-52 rounded-xl overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewDestination.imageUrl}
                  alt={previewDestination.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {previewDestination.youtubeVideoUrl && (
                <div>
                  <h4 className="font-semibold text-xs text-[#202124] mb-1 flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 fill-red-600 text-red-600" />
                    <span>YouTube 4K Video Showcase</span>
                  </h4>
                  {getYouTubeVideoId(previewDestination.youtubeVideoUrl) && (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-[#DADCE0] bg-black">
                      <iframe
                        src={`https://www.youtube.com/embed/${getYouTubeVideoId(
                          previewDestination.youtubeVideoUrl
                        )}?rel=0`}
                        title="YouTube Showcase"
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              )}

              {previewDestination.galleryImages && (
                <div>
                  <h4 className="font-semibold text-xs text-[#202124] mb-1.5">
                    Detail Photo Gallery ({previewDestination.galleryImages.split(",").filter(Boolean).length} Photos)
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {previewDestination.galleryImages.split(",").filter(Boolean).map((imgUrl, i) => (
                      <div key={i} className="aspect-video rounded-lg overflow-hidden border border-[#DADCE0] bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgUrl.trim()} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewDestination.overview && (
                <div>
                  <h4 className="font-semibold text-xs text-[#202124] mb-1">Overview & History</h4>
                  <p className="text-xs text-[#5F6368] leading-relaxed">
                    {previewDestination.overview}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-lg bg-[#F8F9FA] border border-[#DADCE0]">
                <div>
                  <span className="font-semibold text-[#202124] block">Best Season</span>
                  <span className="text-[#5F6368]">{previewDestination.bestMonths || "Year-Round"}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#202124] block">Duration</span>
                  <span className="text-[#5F6368]">{previewDestination.recommendedDuration || "Full Day"}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#202124] block">Distance from Villa</span>
                  <span className="text-[#5F6368]">{previewDestination.distanceFromVilla || "Contact host"}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#202124] block">Entrance Tickets</span>
                  <span className="text-[#5F6368]">{previewDestination.ticketInfo || "Standard rate"}</span>
                </div>
              </div>

              {previewDestination.locationName && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#E8F0FE]/50 border border-[#C2E7FF]">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#1A73E8]" />
                    <span className="font-medium text-[#202124]">{previewDestination.locationName}</span>
                  </div>
                  {previewDestination.latitude && previewDestination.longitude && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${previewDestination.latitude},${previewDestination.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[#1A73E8] font-semibold hover:underline flex items-center gap-1"
                    >
                      <span>Open in Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#DADCE0] bg-[#F8F9FA] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setPreviewDestination(null)}
                className="px-4 py-1.5 rounded-lg border border-[#DADCE0] bg-white text-xs font-medium text-[#5F6368] hover:bg-[#F1F3F4] cursor-pointer"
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
        title="Delete Destination?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? All associated guides and travel packages linking to this destination may be affected.`}
        confirmText="Yes, Delete Destination"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
