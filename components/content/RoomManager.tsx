"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  roomService,
  RoomItem,
  RoomFormData,
} from "../../service/roomService";
import { uploadService } from "../../service/uploadService";
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Search,
  Video,
  Play,
  Users,
  BedDouble,
  ShieldAlert,
  Sliders,
  Check,
  Ban,
  Maximize2,
  DollarSign,
  Upload,
  Loader2,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";
import { MultiImageUploadInput } from "../common/MultiImageUploadInput";
import ConfirmationModal from "../common/ConfirmationModal";

export function getYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

const COMMON_FEATURES = [
  "Direct Ocean Sunset View",
  "Private Balcony",
  "Open-air Rain Shower",
  "Artisan King Teak Bed",
  "Complimentary Ceylon Tea & Coffee Bar",
  "High-speed Fiber WiFi",
  "Individually Controlled Air Conditioning",
  "Daily Gourmet Breakfast Included",
  "Mini Bar & Wine Cooler",
  "Digital Safe & Hairdryer",
  "Organic Botanical Toiletries",
  "Direct Step-out Pool Access",
  "Outdoor Garden Daybed",
  "Two En-suite Bedrooms",
  "Dedicated Butler Service",
];

const COMMON_NOT_ALLOWED = [
  "Smoking is strictly prohibited inside the suite",
  "Pets are not allowed on the property",
  "Loud music, parties, or external event gatherings are not permitted",
  "Quiet hours observed between 10:00 PM and 07:00 AM",
  "No outside unregistered visitors after 09:00 PM",
  "No diving into pool after 09:00 PM",
  "Commercial photography requires prior written approval",
];

export function RoomManager() {
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomItem | null>(null);

  // Delete Confirmation State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<RoomItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Video Upload State
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // Form State
  const [formData, setFormData] = useState<RoomFormData>({
    title: "",
    slug: "",
    subTitle: "",
    roomType: "Master Suite",
    price: "$180",
    period: "per night",
    guests: "2 Adults + 1 Child",
    maxAdults: 2,
    maxChildren: 1,
    size: "65 m²",
    bedConfiguration: "1 King-size Four-poster Teak Bed",
    primaryImage: "",
    galleryImages: "",
    videoUrl: "",
    features: "",
    notAllowedThings: "",
    overview: "",
    displayOrder: 1,
    isActive: true,
  });

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await roomService.getAllRooms();
      if (res && res.data) {
        setRooms(res.data);
      }
    } catch (err: any) {
      console.error("Failed to load rooms:", err);
      showAlert("error", err?.message || "Failed to load rooms.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleOpenCreateModal = () => {
    setEditingRoom(null);
    setFormData({
      title: "",
      slug: "",
      subTitle: "",
      roomType: "Master Suite",
      price: "$180",
      period: "per night",
      guests: "2 Adults + 1 Child",
      maxAdults: 2,
      maxChildren: 1,
      size: "65 m²",
      bedConfiguration: "1 King-size Four-poster Teak Bed",
      primaryImage: "",
      galleryImages: "",
      videoUrl: "",
      features: "Direct Ocean Sunset View\nPrivate Balcony\nOpen-air Rain Shower\nArtisan King Teak Bed\nComplimentary Ceylon Tea & Coffee Bar\nHigh-speed Fiber WiFi\nAir Conditioning\nDaily Gourmet Breakfast Included",
      notAllowedThings: "Smoking is strictly prohibited inside the suite\nPets are not allowed on the property\nLoud music or parties are not permitted\nQuiet hours observed between 10:00 PM and 07:00 AM",
      overview: "",
      displayOrder: rooms.length + 1,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (room: RoomItem) => {
    setEditingRoom(room);
    setFormData({
      title: room.title || "",
      slug: room.slug || "",
      subTitle: room.subTitle || "",
      roomType: room.roomType || "Master Suite",
      price: room.price || "$180",
      period: room.period || "per night",
      guests: room.guests || "2 Adults",
      maxAdults: room.maxAdults || 2,
      maxChildren: room.maxChildren || 0,
      size: room.size || "50 m²",
      bedConfiguration: room.bedConfiguration || "1 King Bed",
      primaryImage: room.primaryImage || "",
      galleryImages: room.galleryImages || "",
      videoUrl: room.videoUrl || "",
      features: room.features || "",
      notAllowedThings: room.notAllowedThings || "",
      overview: room.overview || "",
      displayOrder: room.displayOrder || 1,
      isActive: room.active,
    });
    setIsModalOpen(true);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData((prev) => ({
      ...prev,
      title,
      slug: !editingRoom ? slugify(title) : prev.slug,
    }));
  };

  const handleToggleActive = async (room: RoomItem) => {
    try {
      const res = await roomService.toggleActive(room.id);
      if (res && res.data) {
        setRooms((prev) =>
          prev.map((r) => (r.id === room.id ? { ...r, active: res.data.active } : r))
        );
        showAlert("success", `Room "${room.title}" status updated.`);
      }
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to update room status.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!roomToDelete) return;
    setIsDeleting(true);
    try {
      await roomService.deleteRoom(roomToDelete.id);
      setRooms((prev) => prev.filter((r) => r.id !== roomToDelete.id));
      showAlert("success", `Room "${roomToDelete.title}" deleted successfully.`);
      setDeleteModalOpen(false);
      setRoomToDelete(null);
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to delete room.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showAlert("error", "Room title is required.");
      return;
    }
    if (!formData.primaryImage.trim()) {
      showAlert("error", "Primary cover image is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingRoom) {
        const res = await roomService.updateRoom(editingRoom.id, formData);
        if (res && res.data) {
          setRooms((prev) =>
            prev.map((r) => (r.id === editingRoom.id ? res.data : r))
          );
          showAlert("success", `Room "${res.data.title}" updated successfully.`);
          setIsModalOpen(false);
        }
      } else {
        const res = await roomService.createRoom(formData);
        if (res && res.data) {
          setRooms((prev) => [...prev, res.data]);
          showAlert("success", `Room "${res.data.title}" created successfully.`);
          setIsModalOpen(false);
        }
      }
    } catch (err: any) {
      console.error("Save room error:", err);
      showAlert("error", err?.message || "Failed to save room.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingVideo(true);
    try {
      const url = await uploadService.uploadVideo(file, "room-videos");
      setFormData((prev) => ({ ...prev, videoUrl: url }));
      showAlert("success", "Room video uploaded successfully!");
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to upload video.");
    } finally {
      setUploadingVideo(false);
    }
  };

  const addFeature = (feat: string) => {
    const lines = (formData.features || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!lines.includes(feat)) {
      setFormData((prev) => ({
        ...prev,
        features: [...lines, feat].join("\n"),
      }));
    }
  };

  const addNotAllowed = (rule: string) => {
    const lines = (formData.notAllowedThings || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!lines.includes(rule)) {
      setFormData((prev) => ({
        ...prev,
        notAllowedThings: [...lines, rule].join("\n"),
      }));
    }
  };

  // Filtered rooms
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchesSearch =
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.roomType && r.roomType.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (r.subTitle && r.subTitle.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && r.active) ||
        (statusFilter === "INACTIVE" && !r.active);

      return matchesSearch && matchesStatus;
    });
  }, [rooms, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* ── Top Alert Banner ── */}
      {alert && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl border text-sm font-medium transition-all ${
            alert.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {alert.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{alert.message}</span>
          </div>
          <button
            onClick={() => setAlert(null)}
            className="p-1 hover:bg-black/5 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Header Toolbar ── */}
      <div className="bg-white rounded-2xl border border-[#DADCE0] p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#E8F0FE] text-[#1A73E8] rounded-xl">
              <BedDouble className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#202124]">
                Rooms & Suites Management
              </h1>
              <p className="text-xs text-[#5F6368] mt-0.5">
                Manage Booking.com-style room types, amenities, house rules, photos, and video walkthroughs
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchRooms}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DADCE0] text-xs font-semibold text-[#3C4043] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#1A73E8]" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Room</span>
          </button>
        </div>
      </div>

      {/* ── Filters Bar ── */}
      <div className="bg-white rounded-xl border border-[#DADCE0] p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rooms by name, type, or overview..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#5F6368] font-medium">Status:</span>
          {(["ALL", "ACTIVE", "INACTIVE"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === st
                  ? "bg-[#1A73E8] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {st === "ALL" ? `All (${rooms.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {/* ── Room Cards Grid ── */}
      {loading ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-[#DADCE0]">
          <Loader2 className="w-8 h-8 text-[#1A73E8] animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500 font-medium">Loading rooms & suites...</p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-[#DADCE0] p-8">
          <BedDouble className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-800 mb-1">No Rooms Found</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mb-5">
            {searchQuery
              ? "No rooms match your search query."
              : "No rooms have been added yet. Click below to add your first room."}
          </p>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1A73E8] text-white text-xs font-bold hover:bg-[#1557B0]"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Room</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => {
            const galleryCount = room.galleryImages
              ? room.galleryImages.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).length
              : 0;
            const featuresCount = room.features
              ? room.features.split("\n").filter(Boolean).length
              : 0;
            const rulesCount = room.notAllowedThings
              ? room.notAllowedThings.split("\n").filter(Boolean).length
              : 0;

            return (
              <div
                key={room.id}
                className="bg-white rounded-2xl border border-[#DADCE0] shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Image Cover */}
                  <div className="relative h-48 bg-stone-900 overflow-hidden group">
                    <img
                      src={room.primaryImage || "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80"}
                      alt={room.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                    {/* Room Type badge */}
                    <div className="absolute top-3 left-3 bg-[#1A73E8] text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                      {room.roomType || "Suite"}
                    </div>

                    {/* Status badge */}
                    <div
                      className={`absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md shadow ${
                        room.active
                          ? "bg-emerald-500/90 text-white"
                          : "bg-gray-800/80 text-gray-300"
                      }`}
                    >
                      {room.active ? "Active" : "Inactive"}
                    </div>

                    {/* Media counters */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-[11px] text-white/90">
                      {galleryCount > 0 && (
                        <span className="bg-black/60 px-2 py-0.5 rounded-md backdrop-blur-sm">
                          📷 {galleryCount + 1} photos
                        </span>
                      )}
                      {room.videoUrl && (
                        <span className="bg-red-600/90 text-white px-2 py-0.5 rounded-md backdrop-blur-sm flex items-center gap-1">
                          <Play className="w-2.5 h-2.5 fill-current" /> Video
                        </span>
                      )}
                    </div>

                    {/* Price */}
                    <div className="absolute bottom-3 right-3 text-right">
                      <span className="text-lg font-black text-white block leading-none">
                        {room.price}
                      </span>
                      <span className="text-[10px] text-white/80">
                        {room.period || "per night"}
                      </span>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-gray-900 leading-snug">
                        {room.title}
                      </h3>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                        {room.subTitle || room.overview || "No description provided."}
                      </p>
                    </div>

                    {/* Specifications */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-600 border-t border-b border-gray-100 py-2.5">
                      {room.size && (
                        <span className="bg-gray-100 px-2 py-1 rounded-md font-medium">
                          📐 {room.size}
                        </span>
                      )}
                      {room.guests && (
                        <span className="bg-gray-100 px-2 py-1 rounded-md font-medium">
                          👥 {room.guests}
                        </span>
                      )}
                      {room.bedConfiguration && (
                        <span className="bg-gray-100 px-2 py-1 rounded-md font-medium truncate max-w-[180px]">
                          🛏️ {room.bedConfiguration}
                        </span>
                      )}
                    </div>

                    {/* Feature & Rules Counts */}
                    <div className="flex items-center justify-between text-xs text-gray-600 pt-1">
                      <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                        <Check className="w-3.5 h-3.5" />
                        {featuresCount} Features
                      </span>
                      <span className="flex items-center gap-1 text-amber-700 font-semibold">
                        <Ban className="w-3.5 h-3.5" />
                        {rulesCount} House Rules
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-4 bg-gray-50/70 border-t border-[#DADCE0] flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleToggleActive(room)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      room.active
                        ? "text-gray-600 hover:bg-gray-200"
                        : "text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    {room.active ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Show
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditModal(room)}
                      className="p-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                      title="Edit Room"
                    >
                      <Edit2 className="w-4 h-4 text-[#1A73E8]" />
                    </button>
                    <button
                      onClick={() => {
                        setRoomToDelete(room);
                        setDeleteModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-red-50 hover:border-red-300 transition-colors cursor-pointer"
                      title="Delete Room"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── CREATE / EDIT MODAL ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between shrink-0 bg-white">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingRoom ? "Edit Room / Suite" : "Add New Room / Suite"}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Configure Booking.com specs, photo gallery, walkthrough video, amenities, and house rules.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Section 1: Basic Information */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-[#1A73E8] uppercase tracking-wider flex items-center gap-1.5">
                  <BedDouble className="w-4 h-4" /> 1. Room Identity & Pricing
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Room Title / Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={handleTitleChange}
                      placeholder="e.g. Oceanfront Master Suite"
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Room Type
                    </label>
                    <input
                      type="text"
                      value={formData.roomType}
                      onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                      placeholder="e.g. Master Suite, Pool Villa, Pavilion"
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      URL Slug (Auto-generated)
                    </label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="oceanfront-master-suite"
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg font-mono text-gray-600 focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Price per Night
                    </label>
                    <input
                      type="text"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="e.g. $180"
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Period Label
                    </label>
                    <input
                      type="text"
                      value={formData.period}
                      onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                      placeholder="per night"
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-12">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Short Subtitle / Highlight
                    </label>
                    <input
                      type="text"
                      value={formData.subTitle}
                      onChange={(e) => setFormData({ ...formData, subTitle: e.target.value })}
                      placeholder="e.g. Private balcony with uninterrupted 180° Indian Ocean sunset views, king-size four-poster teak bed."
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Space & Capacity (Booking.com Style) */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-bold text-[#1A73E8] uppercase tracking-wider flex items-center gap-1.5">
                  <Maximize2 className="w-4 h-4" /> 2. Space, Capacity & Beds
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Room Size (m²)
                    </label>
                    <input
                      type="text"
                      value={formData.size}
                      onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                      placeholder="e.g. 65 m²"
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Guests Summary
                    </label>
                    <input
                      type="text"
                      value={formData.guests}
                      onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                      placeholder="e.g. 2 Adults + 1 Child"
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Max Adults
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.maxAdults || 2}
                      onChange={(e) => setFormData({ ...formData, maxAdults: parseInt(e.target.value) || 2 })}
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Max Children
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.maxChildren ?? 1}
                      onChange={(e) => setFormData({ ...formData, maxChildren: parseInt(e.target.value) || 0 })}
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>

                  <div className="sm:col-span-12">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Bed Configuration
                    </label>
                    <input
                      type="text"
                      value={formData.bedConfiguration}
                      onChange={(e) => setFormData({ ...formData, bedConfiguration: e.target.value })}
                      placeholder="e.g. 1 King-size Four-poster Teak Bed (or 2 Twin Beds on request)"
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Media (Cover, Multiple Photos & Video) */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-bold text-[#1A73E8] uppercase tracking-wider flex items-center gap-1.5">
                  <Play className="w-4 h-4" /> 3. Room Media (Cover, Photo Gallery & Video)
                </h3>

                {/* Cover Image */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Primary Cover Photo *
                  </label>
                  <ImageUploadInput
                    value={formData.primaryImage}
                    onChange={(url) => setFormData({ ...formData, primaryImage: url })}
                    folder="room-photos"
                    placeholder="https://images.unsplash.com/... or upload photo"
                  />
                </div>

                {/* Multiple Gallery Photos */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Photo Gallery (Upload as many photos as needed)
                  </label>
                  <MultiImageUploadInput
                    value={formData.galleryImages || ""}
                    onChange={(val) => setFormData({ ...formData, galleryImages: val })}
                    folder="room-photos"
                  />
                </div>

                {/* Room Walkthrough Video */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                  <label className="block text-xs font-bold text-gray-800">
                    Room Walkthrough Video (1 Video)
                  </label>
                  <p className="text-[11px] text-gray-500">
                    Paste a YouTube video URL or upload a video file (.mp4, .webm) to Cloudflare R2 storage.
                  </p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <input
                      type="text"
                      value={formData.videoUrl}
                      onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=... or R2 video URL"
                      className="flex-1 text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                    />

                    <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors shrink-0">
                      {uploadingVideo ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1A73E8]" />
                          <span>Uploading Video...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5 text-[#1A73E8]" />
                          <span>Upload Video File</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/ogg"
                        onChange={handleVideoUpload}
                        disabled={uploadingVideo}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {formData.videoUrl && (
                    <div className="text-[11px] text-emerald-700 flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Video attached: {formData.videoUrl}
                    </div>
                  )}
                </div>
              </div>

              {/* Section 4: Features & Amenities (Booking.com style) */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> 4. Features & Amenities
                  </h3>
                  <span className="text-[11px] text-gray-500">One feature per line</span>
                </div>

                {/* Quick Add Pills */}
                <div>
                  <span className="text-[11px] font-semibold text-gray-600 block mb-1.5">
                    Quick-add common amenities:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_FEATURES.map((feat) => (
                      <button
                        key={feat}
                        type="button"
                        onClick={() => addFeature(feat)}
                        className="text-[11px] px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                      >
                        + {feat}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={5}
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  placeholder="Direct Ocean Sunset View&#10;Private Balcony&#10;Open-air Rain Shower&#10;Artisan King Teak Bed"
                  className="w-full text-xs p-3 border border-gray-300 rounded-lg font-mono focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                />
              </div>

              {/* Section 5: House Rules / Not Allowed Things */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Ban className="w-4 h-4" /> 5. House Rules & Not Allowed Things
                  </h3>
                  <span className="text-[11px] text-gray-500">One rule per line</span>
                </div>

                {/* Quick Add Pills */}
                <div>
                  <span className="text-[11px] font-semibold text-gray-600 block mb-1.5">
                    Quick-add house rules:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_NOT_ALLOWED.map((rule) => (
                      <button
                        key={rule}
                        type="button"
                        onClick={() => addNotAllowed(rule)}
                        className="text-[11px] px-2.5 py-1 bg-red-50 text-red-800 rounded-full border border-red-200 hover:bg-red-100 transition-colors cursor-pointer"
                      >
                        + {rule}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={4}
                  value={formData.notAllowedThings}
                  onChange={(e) => setFormData({ ...formData, notAllowedThings: e.target.value })}
                  placeholder="Smoking is strictly prohibited inside the suite&#10;Pets are not allowed on the property&#10;Quiet hours observed between 10:00 PM and 07:00 AM"
                  className="w-full text-xs p-3 border border-gray-300 rounded-lg font-mono focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                />
              </div>

              {/* Section 6: Full Overview & Settings */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  6. Detailed Room Overview & Status
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Detailed Room Overview (Appears on Room Detail Page)
                  </label>
                  <textarea
                    rows={4}
                    value={formData.overview}
                    onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                    placeholder="Provide a vivid description of the room layout, balcony, atmosphere, and amenities..."
                    className="w-full text-xs p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A73E8]/30 focus:border-[#1A73E8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Display Order (Sort)
                    </label>
                    <input
                      type="number"
                      value={formData.displayOrder || 1}
                      onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 1 })}
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="isActiveRoom"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-4 h-4 text-[#1A73E8] rounded border-gray-300 focus:ring-[#1A73E8]"
                    />
                    <label htmlFor="isActiveRoom" className="text-xs font-semibold text-gray-800 cursor-pointer">
                      Publish room as Active on website
                    </label>
                  </div>
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-bold shadow transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingRoom ? "Save Changes" : "Create Room"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRMATION MODAL ── */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Room"
        message={`Are you sure you want to permanently delete "${roomToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete Room"
        variant="danger"
      />
    </div>
  );
}
