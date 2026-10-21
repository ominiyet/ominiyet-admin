"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  vehicleService,
  Vehicle,
  VehicleFormData,
} from "../../service/vehicleService";
import { uploadService } from "../../service/uploadService";
import {
  Car,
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
  Briefcase,
  ShieldAlert,
  Sliders,
  Check,
  Ban,
  DollarSign,
  Upload,
  Loader2,
  ArrowUp,
  ArrowDown,
  Fuel,
  Wind,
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

const VEHICLE_CATEGORIES = [
  "Sedan · Economy & Hybrid",
  "SUV · Premium Crossover",
  "Van · Family & Group Travel",
  "Executive · VIP Luxury",
  "Tuk Tuk · Island Adventure",
  "Mini Coach · Tour Groups",
];

const COMMON_FEATURES = [
  "Dedicated Tourist Chauffeur",
  "Full Climate Control A/C",
  "Onboard High-Speed 4G Wi-Fi",
  "Comprehensive Passenger Insurance",
  "Highway Tolls & Fuel Included",
  "Complimentary Bottled Mineral Water",
  "USB Fast-Charging Ports",
  "English-Speaking Driver Guide",
  "High Ground Clearance for Hills",
  "Elevated Panoramic Windows",
  "Individual Reclining Bucket Seats",
  "Dual Front & Rear Roof A/C",
  "Luggage Loading & Handling Assistance",
  "Child Safety Seat Available on Request",
  "Hand-Stitched Leather Upholstery",
  "Airport VIP Concierge Hand-off",
];

const COMMON_NOT_ALLOWED = [
  "Smoking is strictly prohibited inside the vehicle",
  "Pets are not allowed in the passenger cabin",
  "Alcohol consumption while vehicle is in motion is prohibited by law",
  "No durian, jackfruit, or strong smelling foods inside the cabin",
  "Luggage exceeding maximum boot capacity cannot be accommodated",
  "Seatbelts are mandatory for all passengers while driving",
  "Unregistered hitchhikers or third-party passengers not permitted",
  "Off-road driving or unauthorized trail usage is prohibited",
];

export const VehicleFleetManager: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Video Upload State
  const [isVideoUploading, setIsVideoUploading] = useState(false);

  // Form State
  const [formData, setFormData] = useState<VehicleFormData>({
    name: "",
    slug: "",
    category: VEHICLE_CATEGORIES[0],
    model: "Late-model Luxury Vehicle",
    imageUrl: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900&q=80",
    passengers: "1 – 3 Passengers",
    luggage: "2 Large + 2 Small Bags",
    ratePerDay: 40,
    badge: "Most Popular",
    description: "",
    specs: "1–3 Pax, A/C, WiFi, Insured",
    features: "Dedicated Tourist Chauffeur\nFull Climate Control A/C\nOnboard High-Speed 4G Wi-Fi\nComprehensive Passenger Insurance\nHighway Tolls & Fuel Included\nBottled Mineral Water",
    notAllowedThings: "Smoking is strictly prohibited inside the vehicle\nNo pets allowed in the passenger cabin\nAlcohol consumption while vehicle is in motion is prohibited by law\nNo durian, jackfruit, or strong smelling foods inside the cabin\nLuggage exceeding maximum boot capacity cannot be accommodated",
    galleryImages: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900&q=80\nhttps://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&q=80\nhttps://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&q=80",
    videoUrl: "https://www.youtube.com/watch?v=0h5o4y_e6_8",
    recommendedFor: "Solo travelers, couples, or small families exploring the south coast and cultural triangle.",
    displayOrder: 1,
    isActive: true,
  });

  // Feature & Not Allowed helper states
  const [customFeature, setCustomFeature] = useState("");
  const [customNotAllowed, setCustomNotAllowed] = useState("");

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4500);
  };

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const data = await vehicleService.getAllVehicles();
      setVehicles(Array.isArray(data) ? data : []);
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to load vehicle fleet.");
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  // Filtered vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        (v.model && v.model.toLowerCase().includes(q)) ||
        (v.category && v.category.toLowerCase().includes(q)) ||
        (v.badge && v.badge.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === "ALL" || v.category === selectedCategory;

      const activeVal = v.active ?? v.isActive ?? true;
      const matchesStatus =
        statusFilter === "ALL"
          ? true
          : statusFilter === "ACTIVE"
          ? activeVal
          : !activeVal;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [vehicles, searchQuery, selectedCategory, statusFilter]);

  const handleOpenCreate = () => {
    setEditingVehicle(null);
    setFormData({
      name: "",
      slug: "",
      category: VEHICLE_CATEGORIES[0],
      model: "Late-model Luxury Vehicle",
      imageUrl: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900&q=80",
      passengers: "1 – 3 Passengers",
      luggage: "2 Large + 2 Small Bags",
      ratePerDay: 45,
      badge: "Popular Choice",
      description: "Ultra-quiet, fuel-efficient late model vehicle providing a silky-smooth ride along coastlines and highways. Features dual-zone climate control, plush seating, and luggage assistance.",
      specs: "1–3 Pax, A/C, WiFi, Insured",
      features: "Dedicated Tourist Chauffeur\nFull Climate Control A/C\nOnboard High-Speed 4G Wi-Fi\nComprehensive Passenger Insurance\nHighway Tolls & Fuel Included\nBottled Mineral Water",
      notAllowedThings: "Smoking is strictly prohibited inside the vehicle\nNo pets allowed in the passenger cabin\nAlcohol consumption while vehicle is in motion is prohibited by law\nNo durian, jackfruit, or strong smelling foods inside the cabin\nLuggage exceeding maximum boot capacity cannot be accommodated",
      galleryImages: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900&q=80\nhttps://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&q=80\nhttps://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&q=80",
      videoUrl: "https://www.youtube.com/watch?v=0h5o4y_e6_8",
      recommendedFor: "Couples, small families, and business travelers.",
      displayOrder: vehicles.length + 1,
      isActive: true,
    });
    setCustomFeature("");
    setCustomNotAllowed("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setFormData({
      name: v.name,
      slug: v.slug || slugify(v.name),
      category: v.category || VEHICLE_CATEGORIES[0],
      model: v.model || "",
      imageUrl: v.imageUrl || "",
      passengers: v.passengers || "1 – 4 Passengers",
      luggage: v.luggage || "2 Large Bags",
      ratePerDay: v.ratePerDay || 45,
      badge: v.badge || "",
      description: v.description || "",
      specs: v.specs || "",
      features: v.features || (v.featureList ? v.featureList.join("\n") : ""),
      notAllowedThings: v.notAllowedThings || (v.notAllowedList ? v.notAllowedList.join("\n") : ""),
      galleryImages: v.galleryImages || (v.galleryImageList ? v.galleryImageList.join("\n") : ""),
      videoUrl: v.videoUrl || "",
      recommendedFor: v.recommendedFor || "",
      displayOrder: v.displayOrder ?? 1,
      isActive: v.active ?? v.isActive ?? true,
    });
    setCustomFeature("");
    setCustomNotAllowed("");
    setIsModalOpen(true);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!editingVehicle) {
      setFormData((prev) => ({
        ...prev,
        name: val,
        slug: slugify(val),
      }));
    } else {
      setFormData((prev) => ({ ...prev, name: val }));
    }
  };

  // Video File Upload
  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      showAlert("error", "Please select a valid video file (MP4, WebM, etc.).");
      return;
    }

    try {
      setIsVideoUploading(true);
      const url = await uploadService.uploadImage(file);
      setFormData((prev) => ({ ...prev, videoUrl: url }));
      showAlert("success", "Video uploaded successfully!");
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to upload video.");
    } finally {
      setIsVideoUploading(false);
      e.target.value = "";
    }
  };

  // Feature Tags Management
  const currentFeaturesList = useMemo(() => {
    if (!formData.features) return [];
    return formData.features
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [formData.features]);

  const toggleFeature = (feat: string) => {
    const exists = currentFeaturesList.some(
      (f) => f.toLowerCase() === feat.toLowerCase()
    );
    let updated: string[];
    if (exists) {
      updated = currentFeaturesList.filter(
        (f) => f.toLowerCase() !== feat.toLowerCase()
      );
    } else {
      updated = [...currentFeaturesList, feat];
    }
    setFormData((prev) => ({ ...prev, features: updated.join("\n") }));
  };

  const addCustomFeature = () => {
    const trimmed = customFeature.trim();
    if (!trimmed) return;
    if (!currentFeaturesList.some((f) => f.toLowerCase() === trimmed.toLowerCase())) {
      const updated = [...currentFeaturesList, trimmed];
      setFormData((prev) => ({ ...prev, features: updated.join("\n") }));
    }
    setCustomFeature("");
  };

  // Not Allowed Things Management
  const currentNotAllowedList = useMemo(() => {
    if (!formData.notAllowedThings) return [];
    return formData.notAllowedThings
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [formData.notAllowedThings]);

  const toggleNotAllowed = (rule: string) => {
    const exists = currentNotAllowedList.some(
      (r) => r.toLowerCase() === rule.toLowerCase()
    );
    let updated: string[];
    if (exists) {
      updated = currentNotAllowedList.filter(
        (r) => r.toLowerCase() !== rule.toLowerCase()
      );
    } else {
      updated = [...currentNotAllowedList, rule];
    }
    setFormData((prev) => ({ ...prev, notAllowedThings: updated.join("\n") }));
  };

  const addCustomNotAllowed = () => {
    const trimmed = customNotAllowed.trim();
    if (!trimmed) return;
    if (!currentNotAllowedList.some((r) => r.toLowerCase() === trimmed.toLowerCase())) {
      const updated = [...currentNotAllowedList, trimmed];
      setFormData((prev) => ({ ...prev, notAllowedThings: updated.join("\n") }));
    }
    setCustomNotAllowed("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showAlert("error", "Vehicle Name is required.");
      return;
    }
    if (!formData.imageUrl.trim()) {
      showAlert("error", "Primary Cover Image is required.");
      return;
    }
    if (!formData.ratePerDay || formData.ratePerDay <= 0) {
      showAlert("error", "Rate per day must be greater than zero.");
      return;
    }

    try {
      setIsSubmitting(true);
      if (editingVehicle) {
        await vehicleService.updateVehicle(editingVehicle.id, formData);
        showAlert("success", `Vehicle "${formData.name}" updated successfully.`);
      } else {
        await vehicleService.createVehicle(formData);
        showAlert("success", `New vehicle "${formData.name}" created successfully.`);
      }
      setIsModalOpen(false);
      fetchVehicles();
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to save vehicle.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (v: Vehicle) => {
    try {
      const updated = await vehicleService.toggleVehicleActive(v.id);
      const isNowActive = updated.active ?? updated.isActive ?? true;
      showAlert(
        "success",
        `Vehicle "${v.name}" is now ${isNowActive ? "visible" : "hidden"}.`
      );
      setVehicles((prev) =>
        prev.map((item) =>
          item.id === v.id
            ? { ...item, active: isNowActive, isActive: isNowActive }
            : item
        )
      );
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to update vehicle status.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await vehicleService.deleteVehicle(deleteTarget.id);
      showAlert("success", `Vehicle "${deleteTarget.name}" deleted successfully.`);
      setDeleteTarget(null);
      fetchVehicles();
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to delete vehicle.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= vehicles.length) return;

    const newVehicles = [...vehicles];
    const temp = newVehicles[index];
    newVehicles[index] = newVehicles[targetIndex];
    newVehicles[targetIndex] = temp;

    setVehicles(newVehicles);
    try {
      await vehicleService.reorderVehicles(newVehicles.map((v) => v.id));
      showAlert("success", "Fleet display order updated.");
    } catch (err: any) {
      showAlert("error", "Failed to persist order change.");
      fetchVehicles();
    }
  };

  const ytVideoId = getYouTubeVideoId(formData.videoUrl);

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="bg-white rounded-xl border border-[#DADCE0] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-[#E8F0FE] text-[#1A73E8]">
              <Car className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-[#202124]">
              Vehicle Fleet & Chauffeur Management
            </h1>
          </div>
          <p className="text-xs text-[#5F6368] mt-1 max-w-2xl">
            Booking.com-style fleet management for private chauffeurs and island tour vehicles. Configure passenger capacity, luggage limits, photo galleries, video tours, features, and vehicle rules.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={fetchVehicles}
            disabled={loading}
            className="p-2 border border-[#DADCE0] rounded-lg text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] transition-colors cursor-pointer"
            title="Refresh fleet"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#1A73E8]" : ""}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vehicle</span>
          </button>
        </div>
      </div>

      {/* ── Alert Toast ── */}
      {alert && (
        <div
          className={`flex items-center justify-between p-3.5 rounded-lg border text-xs font-medium transition-all ${
            alert.type === "success"
              ? "bg-[#E6F4EA] border-[#CEEAD6] text-[#137333]"
              : "bg-[#FCE8E6] border-[#FAD2CF] text-[#C5221F]"
          }`}
        >
          <div className="flex items-center gap-2">
            {alert.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{alert.message}</span>
          </div>
          <button
            onClick={() => setAlert(null)}
            className="p-1 hover:bg-black/5 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── Filters & Search ── */}
      <div className="bg-white rounded-xl border border-[#DADCE0] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#80868B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search vehicles, models, badges..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F8F9FA] border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] focus:bg-white text-[#202124]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-[#F8F9FA] border border-[#DADCE0] rounded-lg px-2.5 py-1.5 font-medium text-[#3C4043] focus:outline-none focus:border-[#1A73E8]"
          >
            <option value="ALL">All Categories</option>
            {VEHICLE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <div className="flex items-center border border-[#DADCE0] rounded-lg p-0.5 bg-[#F8F9FA]">
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  statusFilter === s
                    ? "bg-white text-[#1A73E8] shadow-xs"
                    : "text-[#5F6368] hover:text-[#202124]"
                }`}
              >
                {s === "ALL" ? "All" : s === "ACTIVE" ? "Active" : "Inactive"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Vehicles Grid / Table ── */}
      {loading ? (
        <div className="bg-white rounded-xl border border-[#DADCE0] p-16 text-center shadow-sm">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A73E8] mx-auto mb-3" />
          <p className="text-xs text-[#5F6368]">Loading vehicle fleet catalog...</p>
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#DADCE0] p-16 text-center shadow-sm">
          <Car className="w-12 h-12 text-[#BDC1C6] mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#202124]">No Vehicles Found</h3>
          <p className="text-xs text-[#5F6368] mt-1">
            {searchQuery || selectedCategory !== "ALL" || statusFilter !== "ALL"
              ? "No vehicles matched your filter criteria."
              : "Get started by adding your first vehicle to the fleet."}
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A73E8] text-white text-xs font-medium rounded-lg hover:bg-[#1557B0] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Vehicle</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVehicles.map((v, index) => {
            const isActive = v.active ?? v.isActive ?? true;
            const galleryCount = v.galleryImages
              ? v.galleryImages.split("\n").filter((s) => s.trim().length > 0).length
              : v.galleryImageList?.length || 0;
            const hasVideo = Boolean(v.videoUrl && v.videoUrl.trim().length > 0);

            return (
              <div
                key={v.id}
                className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden flex flex-col shadow-xs hover:shadow-md ${
                  isActive ? "border-[#DADCE0]" : "border-[#E8EAED] opacity-75 bg-[#FAFAFA]"
                }`}
              >
                {/* Image Header with Badges */}
                <div className="relative h-48 w-full bg-[#F1F3F4] overflow-hidden group">
                  <img
                    src={v.imageUrl || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900&q=80"}
                    alt={v.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Category & Badge */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs border border-white/20">
                      {v.category}
                    </span>
                    {v.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF6500] text-white shadow-xs">
                        {v.badge}
                      </span>
                    )}
                  </div>

                  {/* Status & Media Counter */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {hasVideo && (
                      <span
                        className="p-1 rounded-full bg-red-600 text-white shadow-xs"
                        title="Has video walkthrough"
                      >
                        <Video className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {galleryCount > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs border border-white/20">
                        {galleryCount} photos
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs ${
                        isActive
                          ? "bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6]"
                          : "bg-[#F1F3F4] text-[#5F6368] border border-[#DADCE0]"
                      }`}
                    >
                      {isActive ? "Active" : "Hidden"}
                    </span>
                  </div>

                  {/* Vehicle Name & Model at bottom of image */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-base font-bold truncate leading-tight">
                      {v.name}
                    </h3>
                    <p className="text-xs text-white/80 truncate mt-0.5">
                      {v.model || "Late model vehicle"}
                    </p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Specs Row */}
                    <div className="flex items-center gap-3 text-xs text-[#3C4043] pb-3 border-b border-[#F1F3F4]">
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#1A73E8]" />
                        <span className="font-medium">{v.passengers || "1–4 Pax"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-[#137333]" />
                        <span className="font-medium">{v.luggage || "Standard"}</span>
                      </div>
                      <div className="flex items-center gap-1 ml-auto font-bold text-[#FF6500]">
                        <DollarSign className="w-3.5 h-3.5 -mr-1" />
                        <span>{v.ratePerDay}</span>
                        <span className="text-[10px] text-[#5F6368] font-normal">/ day</span>
                      </div>
                    </div>

                    {/* Description */}
                    {v.description && (
                      <p className="text-xs text-[#5F6368] line-clamp-2 mt-2 leading-relaxed">
                        {v.description}
                      </p>
                    )}

                    {/* Features Tags Pill Preview */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      {(v.features || "")
                        .split("\n")
                        .slice(0, 3)
                        .map((f, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-[#F1F3F4] text-[#3C4043] px-2 py-0.5 rounded-md truncate max-w-[150px]"
                          >
                            ✓ {f.trim()}
                          </span>
                        ))}
                      {(v.features || "").split("\n").length > 3 && (
                        <span className="text-[10px] text-[#80868B] px-1 py-0.5 font-medium">
                          +{(v.features || "").split("\n").length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-3 border-t border-[#F1F3F4] flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0}
                        className="p-1 rounded text-[#5F6368] hover:bg-[#F1F3F4] disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMove(index, "down")}
                        disabled={index === vehicles.length - 1}
                        className="p-1 rounded text-[#5F6368] hover:bg-[#F1F3F4] disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleActive(v)}
                        className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          isActive
                            ? "border-[#CEEAD6] text-[#137333] hover:bg-[#E6F4EA]"
                            : "border-[#DADCE0] text-[#5F6368] hover:bg-[#F1F3F4]"
                        }`}
                        title={isActive ? "Hide from website" : "Make visible"}
                      >
                        {isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(v)}
                        className="p-1.5 rounded-lg border border-[#DADCE0] text-[#1A73E8] hover:bg-[#E8F0FE] hover:border-[#C2E7FF] transition-colors cursor-pointer"
                        title="Edit Vehicle"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(v)}
                        className="p-1.5 rounded-lg border border-[#DADCE0] text-[#C5221F] hover:bg-[#FCE8E6] hover:border-[#FAD2CF] transition-colors cursor-pointer"
                        title="Delete Vehicle"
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

      {/* ── Modal: Create / Edit Vehicle (Booking.com style) ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between bg-[#F8F9FA] shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-[#E8F0FE] text-[#1A73E8] rounded-lg">
                  <Car className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#202124]">
                    {editingVehicle ? `Edit Vehicle: ${editingVehicle.name}` : "Add New Vehicle to Fleet"}
                  </h2>
                  <p className="text-xs text-[#5F6368]">
                    Configure chauffeur specs, photo gallery, video walkthrough, amenities, and passenger rules.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#5F6368] hover:bg-[#E8EAED] hover:text-[#202124] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form Scrollable Body */}
            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1">
              {/* Section 1: Basic Specifications */}
              <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#E5E0D8] space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                  <Car className="w-4 h-4" />
                  <span>Vehicle Overview & Rates</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Vehicle Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleNameChange}
                      placeholder="e.g. Toyota Prius / Honda Grace"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Slug */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                      placeholder="e.g. toyota-prius-grace"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    >
                      {VEHICLE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Model */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Model / Subtitle
                    </label>
                    <input
                      type="text"
                      value={formData.model}
                      onChange={(e) => setFormData((prev) => ({ ...prev, model: e.target.value }))}
                      placeholder="e.g. Late-model Hybrid Sedan"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Rate Per Day */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Rate Per Day ($ USD) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={formData.ratePerDay}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          ratePerDay: parseFloat(e.target.value) || 0,
                        }))
                      }
                      placeholder="e.g. 45"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Badge */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Highlight Badge
                    </label>
                    <input
                      type="text"
                      value={formData.badge}
                      onChange={(e) => setFormData((prev) => ({ ...prev, badge: e.target.value }))}
                      placeholder="e.g. Most Popular for Couples"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Passengers */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Passenger Capacity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.passengers}
                      onChange={(e) => setFormData((prev) => ({ ...prev, passengers: e.target.value }))}
                      placeholder="e.g. 1 – 3 Passengers"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Luggage */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Luggage Capacity
                    </label>
                    <input
                      type="text"
                      value={formData.luggage}
                      onChange={(e) => setFormData((prev) => ({ ...prev, luggage: e.target.value }))}
                      placeholder="e.g. 2 Large + 2 Small Bags"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Vehicle Overview & Experience
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Provide a compelling overview describing comfort, suspension, road presence, and chauffeur service..."
                    className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                  />
                </div>

                {/* Recommended For */}
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Recommended For
                  </label>
                  <input
                    type="text"
                    value={formData.recommendedFor}
                    onChange={(e) => setFormData((prev) => ({ ...prev, recommendedFor: e.target.value }))}
                    placeholder="e.g. Couples, small families, or business executives."
                    className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                  />
                </div>
              </div>

              {/* Section 2: Media Management (Cover, Multiple Photos, 1 Video) */}
              <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#E5E0D8] space-y-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                  <Upload className="w-4 h-4" />
                  <span>Media (Photos & Video Walkthrough)</span>
                </div>

                {/* Primary Cover Image */}
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Primary Cover Photo <span className="text-red-500">*</span>
                  </label>
                  <ImageUploadInput
                    value={formData.imageUrl}
                    onChange={(url) => setFormData((prev) => ({ ...prev, imageUrl: url }))}
                  />
                </div>

                {/* Multiple Gallery Photos */}
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Vehicle Gallery Photos (Upload Many Photos)
                  </label>
                  <p className="text-[11px] text-[#5F6368] mb-2">
                    Upload multiple high-resolution photos showing vehicle exterior, interior seating, dashboard, and boot capacity.
                  </p>
                  <MultiImageUploadInput
                    value={formData.galleryImages || ""}
                    onChange={(urls) => setFormData((prev) => ({ ...prev, galleryImages: urls }))}
                  />
                </div>

                {/* Video Walkthrough (1 video can upload or link) */}
                <div className="pt-3 border-t border-[#E5E0D8]">
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Video Walkthrough (Upload 1 Video or YouTube Link)
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                    <div className="md:col-span-2">
                      <input
                        type="text"
                        value={formData.videoUrl}
                        onChange={(e) => setFormData((prev) => ({ ...prev, videoUrl: e.target.value }))}
                        placeholder="e.g. https://www.youtube.com/watch?v=... or direct MP4 URL"
                        className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                      />
                    </div>
                    <div>
                      <label className="inline-flex items-center justify-center gap-2 w-full px-3 py-2 border border-[#DADCE0] rounded-lg bg-white text-xs font-semibold text-[#1A73E8] hover:bg-[#E8F0FE] cursor-pointer transition-colors">
                        {isVideoUploading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Video className="w-4 h-4" />
                        )}
                        <span>{isVideoUploading ? "Uploading..." : "Upload Video File"}</span>
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={handleVideoFileChange}
                          disabled={isVideoUploading}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Video Preview */}
                  {formData.videoUrl && (
                    <div className="mt-3 p-3 bg-white rounded-lg border border-[#DADCE0]">
                      <div className="text-[11px] font-bold text-[#202124] mb-2 flex items-center gap-1.5">
                        <Play className="w-3.5 h-3.5 text-red-600" />
                        <span>Walkthrough Video Preview</span>
                      </div>
                      {ytVideoId ? (
                        <div className="relative aspect-video w-full max-w-md rounded-lg overflow-hidden bg-black">
                          <iframe
                            src={`https://www.youtube.com/embed/${ytVideoId}`}
                            title="Video Walkthrough"
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <video
                          src={formData.videoUrl}
                          controls
                          className="w-full max-w-md max-h-48 rounded-lg bg-black object-contain"
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Booking.com Features & Inclusions */}
              <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#E5E0D8] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                    <Sparkles className="w-4 h-4" />
                    <span>Features & Included Amenities ({currentFeaturesList.length})</span>
                  </div>
                  <span className="text-[11px] text-[#5F6368]">Click chips to toggle</span>
                </div>

                {/* Quick Add Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {COMMON_FEATURES.map((feat) => {
                    const isSelected = currentFeaturesList.some(
                      (f) => f.toLowerCase() === feat.toLowerCase()
                    );
                    return (
                      <button
                        key={feat}
                        type="button"
                        onClick={() => toggleFeature(feat)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-[#E8F0FE] border-[#C2E7FF] text-[#1A73E8] font-bold"
                            : "bg-white border-[#DADCE0] text-[#5F6368] hover:bg-[#F1F3F4]"
                        }`}
                      >
                        {isSelected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        <span>{feat}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Feature Add Input */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={customFeature}
                    onChange={(e) => setCustomFeature(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomFeature();
                      }
                    }}
                    placeholder="Add custom feature (e.g. Free Roof Luggage Rack)..."
                    className="flex-1 text-xs px-3 py-1.5 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                  />
                  <button
                    type="button"
                    onClick={addCustomFeature}
                    className="px-3 py-1.5 bg-[#1A73E8] text-white text-xs font-semibold rounded-lg hover:bg-[#1557B0] transition-colors cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* Features Multiline Editor */}
                <div>
                  <label className="block text-[11px] font-bold text-[#5F6368] mb-1">
                    Features list (one per line):
                  </label>
                  <textarea
                    rows={4}
                    value={formData.features}
                    onChange={(e) => setFormData((prev) => ({ ...prev, features: e.target.value }))}
                    className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124] font-mono"
                  />
                </div>
              </div>

              {/* Section 4: Vehicle Rules & "Not Allowed" Things */}
              <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#E5E0D8] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Restrictions & House Rules ({currentNotAllowedList.length})</span>
                  </div>
                  <span className="text-[11px] text-[#5F6368]">Click chips to toggle</span>
                </div>

                {/* Quick Add Chips for Not Allowed */}
                <div className="flex flex-wrap gap-1.5">
                  {COMMON_NOT_ALLOWED.map((rule) => {
                    const isSelected = currentNotAllowedList.some(
                      (r) => r.toLowerCase() === rule.toLowerCase()
                    );
                    return (
                      <button
                        key={rule}
                        type="button"
                        onClick={() => toggleNotAllowed(rule)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-[#FCE8E6] border-[#FAD2CF] text-[#C5221F] font-bold"
                            : "bg-white border-[#DADCE0] text-[#5F6368] hover:bg-[#F1F3F4]"
                        }`}
                      >
                        {isSelected ? <Ban className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        <span>{rule}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Not Allowed Add Input */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={customNotAllowed}
                    onChange={(e) => setCustomNotAllowed(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomNotAllowed();
                      }
                    }}
                    placeholder="Add custom restriction (e.g. No open beverage cups without lids)..."
                    className="flex-1 text-xs px-3 py-1.5 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-red-500 text-[#202124]"
                  />
                  <button
                    type="button"
                    onClick={addCustomNotAllowed}
                    className="px-3 py-1.5 bg-[#C5221F] text-white text-xs font-semibold rounded-lg hover:bg-[#A51D1A] transition-colors cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* Not Allowed Multiline Editor */}
                <div>
                  <label className="block text-[11px] font-bold text-[#5F6368] mb-1">
                    Restrictions list (one per line):
                  </label>
                  <textarea
                    rows={4}
                    value={formData.notAllowedThings}
                    onChange={(e) => setFormData((prev) => ({ ...prev, notAllowedThings: e.target.value }))}
                    className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-red-500 text-[#202124] font-mono"
                  />
                </div>
              </div>

              {/* Section 5: Order & Status */}
              <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#E5E0D8] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formData.displayOrder}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          displayOrder: parseInt(e.target.value) || 1,
                        }))
                      }
                      className="w-24 text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg text-[#202124]"
                    />
                  </div>

                  <div className="pt-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            isActive: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 text-[#1A73E8] rounded border-[#DADCE0]"
                      />
                      <span className="text-xs font-bold text-[#202124]">
                        Publish vehicle (Visible on website)
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#DADCE0]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-[#DADCE0] rounded-lg text-xs font-semibold text-[#5F6368] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingVehicle ? "Save Vehicle Changes" : "Create Vehicle"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Vehicle"
        message={`Are you sure you want to remove "${deleteTarget?.name}" from the chauffeur fleet? This cannot be undone.`}
        confirmText="Delete Vehicle"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};
