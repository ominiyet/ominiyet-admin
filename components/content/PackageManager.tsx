"use client";

import React, { useState, useEffect } from "react";
import {
  packageService,
  TourPackageItem,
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
  Package as PackageIcon,
  Users,
  DollarSign,
  Hotel,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";
import { MultiImageUploadInput } from "../common/MultiImageUploadInput";
import ConfirmationModal from "../common/ConfirmationModal";

// Helper to extract YouTube Video ID
export function getYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

// Preset route & location coordinates for quick autofill
const PACKAGE_ROUTE_PRESETS = [
  {
    name: "Cultural Triangle & Highlands",
    category: "cultural",
    categoryLabel: "Cultural & Heritage",
    days: "7 Days / 6 Nights",
    pax: "2 – 8 Pax (Private)",
    vehicleType: "Private A/C Luxury Van / Chauffeur SUV",
    price: 680,
    pricePer: "per person",
    route: "Airport → Sigiriya → Dambulla → Kandy → Nuwara Eliya → Colombo",
    locationName: "Sigiriya Rock Fortress, Central Province",
    lat: 7.957,
    lng: 80.7603,
  },
  {
    name: "Southern Coast & Galle Fort",
    category: "beach",
    categoryLabel: "Beach & Coast",
    days: "5 Days / 4 Nights",
    pax: "2 – 6 Pax (Private)",
    vehicleType: "Private A/C Sedan or VIP Chauffeur Van",
    price: 490,
    pricePer: "per person",
    route: "Airport → Bentota → Galle Fort → Unawatuna → Mirissa → Airport",
    locationName: "Galle Dutch Fort & Unawatuna Coast",
    lat: 6.027,
    lng: 80.217,
  },
  {
    name: "Wild Sri Lanka Leopard & Elephant Safari",
    category: "wildlife",
    categoryLabel: "Wildlife Safaris",
    days: "6 Days / 5 Nights",
    pax: "2 – 6 Pax (Private)",
    vehicleType: "Luxury 4x4 Safari Jeep & Chauffeur Van",
    price: 750,
    pricePer: "per person",
    route: "Airport → Udawalawe → Yala National Park → Mirissa → Airport",
    locationName: "Yala National Park, Southern Province",
    lat: 6.3703,
    lng: 81.5176,
  },
  {
    name: "Luxury Ceylon Honeymoon Odyssey",
    category: "honeymoon",
    categoryLabel: "Honeymoon & Luxury",
    days: "8 Days / 7 Nights",
    pax: "2 Pax (Private Couple)",
    vehicleType: "Chauffeur-Driven Luxury Mercedes / BMW Sedan",
    price: 1150,
    pricePer: "per person",
    route: "Airport → Kandy Hills → Ella Highlands → Yala Safari → Tangalle Beach",
    locationName: "Tangalle & Ella Highlands",
    lat: 6.024,
    lng: 80.794,
  },
  {
    name: "Ceylon Grand Odyssey: All 8 UNESCO Wonders",
    category: "adventure",
    categoryLabel: "Grand Odyssey",
    days: "12 Days / 11 Nights",
    pax: "2 – 10 Pax (Private)",
    vehicleType: "Private VIP A/C Touring Van",
    price: 1480,
    pricePer: "per person",
    route: "Airport → Anuradhapura → Sigiriya → Kandy → Ella → Yala → Galle → Negombo",
    locationName: "Islandwide Circuit, Sri Lanka",
    lat: 7.8731,
    lng: 80.7718,
  },
];

interface ItineraryStepItem {
  day: number;
  title: string;
  desc: string;
}

export function PackageManager() {
  const [packages, setPackages] = useState<TourPackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<TourPackageItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Preview State
  const [previewPackage, setPreviewPackage] = useState<TourPackageItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<TourPackageFormData>({
    slug: "",
    title: "",
    category: "cultural",
    categoryLabel: "Cultural & Heritage",
    badgeText: "Recommended",
    badgeColor: "amber",
    days: "7 Days / 6 Nights",
    pax: "2 – 8 Pax (Private)",
    vehicleType: "Private A/C Luxury Van / Chauffeur SUV",
    price: 680,
    pricePer: "per person",
    imageUrl: "",
    galleryImages: "",
    youtubeVideoUrl: "",
    route: "",
    overview: "",
    inclusions: "",
    itinerary: "",
    hotels: "",
    locationName: "",
    latitude: 7.957,
    longitude: 80.7603,
    displayOrder: 1,
    isActive: true,
  });

  // Dynamic Inclusion & Itinerary State for Form
  const [inclusionInput, setInclusionInput] = useState("");
  const [inclusionsList, setInclusionsList] = useState<string[]>([]);
  const [itinerarySteps, setItinerarySteps] = useState<ItineraryStepItem[]>([]);

  // Auto-dismiss alerts
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  const fetchPackages = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await packageService.getAllPackages();
      setPackages(data || []);
    } catch (err: any) {
      console.error("Failed to load tour packages:", err);
      setErrorMessage(err.message || "Failed to load packages from database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingPackage(null);
    const defaultInclusions = [
      "Dedicated English-speaking Private Chauffeur Guide",
      "VIP Airport Reception & Transfers",
      "Handpicked 4-Star & 5-Star Accommodations with Daily Breakfast",
      "All Fuel, Highway Tolls & Chauffeur Boarding",
      "Complimentary Bottled Mineral Water & Cold Towels",
    ];
    const defaultItinerary: ItineraryStepItem[] = [
      {
        day: 1,
        title: "VIP Arrival & Welcome",
        desc: "Meet and greet at CMB Airport. Scenic private transfer to your boutique lodge.",
      },
      {
        day: 2,
        title: "Heritage Exploration",
        desc: "Morning guided exploration of landmark monuments before afternoon leisure.",
      },
      {
        day: 3,
        title: "Scenic Highlands Journey",
        desc: "Panoramic mountain viewpoints, waterfalls, and fresh Ceylon tea estates.",
      },
    ];

    setInclusionsList(defaultInclusions);
    setItinerarySteps(defaultItinerary);
    setFormData({
      slug: "",
      title: "",
      category: "cultural",
      categoryLabel: "Cultural & Heritage",
      badgeText: "Recommended",
      badgeColor: "amber",
      days: "7 Days / 6 Nights",
      pax: "2 – 8 Pax (Private)",
      vehicleType: "Private A/C Luxury Van / Chauffeur SUV",
      price: 680,
      pricePer: "per person",
      imageUrl: "https://images.unsplash.com/photo-1588592886965-11f85ca4cc05?w=1200&q=80",
      galleryImages: "",
      youtubeVideoUrl: "https://www.youtube.com/watch?v=0h5o4y_e6_8",
      route: "Airport → Sigiriya → Dambulla → Kandy → Nuwara Eliya → Colombo",
      overview: "Experience the timeless beauty of Sri Lanka with our handcrafted private tour package.",
      inclusions: defaultInclusions.join("\n"),
      itinerary: JSON.stringify(defaultItinerary),
      hotels: "Water Garden Sigiriya / Jetwing Kandy / Grand Hotel Nuwara Eliya",
      locationName: "Sigiriya Rock Fortress, Central Province",
      latitude: 7.957,
      longitude: 80.7603,
      displayOrder: packages.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (pkg: TourPackageItem) => {
    setEditingPackage(pkg);

    // Parse inclusions
    let parsedInclusions: string[] = [];
    if (pkg.inclusions) {
      parsedInclusions = pkg.inclusions
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsedInclusions.length === 1 && parsedInclusions[0].includes(",")) {
        parsedInclusions = parsedInclusions[0].split(",").map((s) => s.trim()).filter(Boolean);
      }
    }

    // Parse itinerary
    let parsedItinerary: ItineraryStepItem[] = [];
    if (pkg.itinerary) {
      try {
        parsedItinerary = JSON.parse(pkg.itinerary);
      } catch {
        parsedItinerary = [
          { day: 1, title: "Itinerary Overview", desc: pkg.itinerary },
        ];
      }
    }

    setInclusionsList(parsedInclusions);
    setItinerarySteps(parsedItinerary);

    setFormData({
      slug: pkg.slug,
      title: pkg.title,
      category: pkg.category,
      categoryLabel: pkg.categoryLabel || "",
      badgeText: pkg.badgeText || "",
      badgeColor: pkg.badgeColor || "amber",
      days: pkg.days,
      pax: pkg.pax || "",
      vehicleType: pkg.vehicleType || "",
      price: pkg.price || 0,
      pricePer: pkg.pricePer || "per person",
      imageUrl: pkg.imageUrl,
      galleryImages: pkg.galleryImages || "",
      youtubeVideoUrl: pkg.youtubeVideoUrl || "",
      route: pkg.route || "",
      overview: pkg.overview || "",
      inclusions: pkg.inclusions || "",
      itinerary: pkg.itinerary || "",
      hotels: pkg.hotels || "",
      locationName: pkg.locationName || "",
      latitude: pkg.latitude,
      longitude: pkg.longitude,
      displayOrder: pkg.displayOrder,
      isActive: pkg.active,
    });
    setModalOpen(true);
  };

  // Quick Preset Autofill
  const handleApplyPreset = (preset: (typeof PACKAGE_ROUTE_PRESETS)[0]) => {
    setFormData((prev) => ({
      ...prev,
      title: prev.title || preset.name,
      category: preset.category,
      categoryLabel: preset.categoryLabel,
      days: preset.days,
      pax: preset.pax,
      vehicleType: preset.vehicleType,
      price: preset.price,
      pricePer: preset.pricePer,
      route: preset.route,
      locationName: preset.locationName,
      latitude: preset.lat,
      longitude: preset.lng,
    }));
  };

  // Inclusions List Helpers
  const handleAddInclusion = () => {
    if (!inclusionInput.trim()) return;
    const updated = [...inclusionsList, inclusionInput.trim()];
    setInclusionsList(updated);
    setFormData((prev) => ({ ...prev, inclusions: updated.join("\n") }));
    setInclusionInput("");
  };

  const handleRemoveInclusion = (idx: number) => {
    const updated = inclusionsList.filter((_, i) => i !== idx);
    setInclusionsList(updated);
    setFormData((prev) => ({ ...prev, inclusions: updated.join("\n") }));
  };

  // Itinerary Steps Helpers
  const handleAddItineraryStep = () => {
    const nextDay = itinerarySteps.length + 1;
    const updated = [
      ...itinerarySteps,
      { day: nextDay, title: `Day ${nextDay} Experience`, desc: "" },
    ];
    setItinerarySteps(updated);
    setFormData((prev) => ({ ...prev, itinerary: JSON.stringify(updated) }));
  };

  const handleUpdateItineraryStep = (
    index: number,
    field: "title" | "desc",
    value: string
  ) => {
    const updated = [...itinerarySteps];
    updated[index] = { ...updated[index], [field]: value };
    setItinerarySteps(updated);
    setFormData((prev) => ({ ...prev, itinerary: JSON.stringify(updated) }));
  };

  const handleRemoveItineraryStep = (index: number) => {
    const updated = itinerarySteps
      .filter((_, i) => i !== index)
      .map((step, idx) => ({ ...step, day: idx + 1 }));
    setItinerarySteps(updated);
    setFormData((prev) => ({ ...prev, itinerary: JSON.stringify(updated) }));
  };

  // Form Submit (Save / Update)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setErrorMessage("Package Title is required.");
      return;
    }
    if (!formData.days.trim()) {
      setErrorMessage("Duration/Days is required (e.g. '7 Days / 6 Nights').");
      return;
    }
    if (!formData.imageUrl.trim()) {
      setErrorMessage("A Cover Image is required.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    const submissionData: TourPackageFormData = {
      ...formData,
      inclusions: inclusionsList.join("\n"),
      itinerary: JSON.stringify(itinerarySteps),
    };

    try {
      if (editingPackage) {
        await packageService.updatePackage(editingPackage.id, submissionData);
        setSuccessMessage(`Updated tour package: "${formData.title}"`);
      } else {
        await packageService.createPackage(submissionData);
        setSuccessMessage(`Created new tour package: "${formData.title}"`);
      }
      setModalOpen(false);
      await fetchPackages();
    } catch (err: any) {
      console.error("Save package failed:", err);
      setErrorMessage(err.message || "Failed to save tour package.");
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle Active
  const handleToggleActive = async (pkg: TourPackageItem) => {
    try {
      await packageService.toggleActive(pkg.id);
      setPackages((prev) =>
        prev.map((item) =>
          item.id === pkg.id ? { ...item, active: !item.active } : item
        )
      );
      setSuccessMessage(
        `Package "${pkg.title}" is now ${!pkg.active ? "Active" : "Hidden"}.`
      );
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to toggle package visibility.");
    }
  };

  // Delete Package
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await packageService.deletePackage(deleteTarget.id);
      setSuccessMessage(`Package "${deleteTarget.title}" deleted successfully.`);
      setDeleteTarget(null);
      await fetchPackages();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to delete package.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Reordering
  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === packages.length - 1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...packages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setPackages(reordered);

    try {
      const ids = reordered.map((p) => p.id);
      await packageService.reorderPackages(ids);
      setSuccessMessage("Packages reordered successfully.");
    } catch (err: any) {
      setErrorMessage("Failed to save reordered list.");
      fetchPackages();
    }
  };

  // Filtered List
  const filteredPackages = packages.filter((p) => {
    const matchesCategory =
      selectedCategoryFilter === "all" || p.category === selectedCategoryFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.route && p.route.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.categoryLabel &&
        p.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* ── Top Header & Stats ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DADCE0] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#E8F0FE] text-[#1A73E8] rounded-lg">
              <PackageIcon className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#202124]">
              Tour Packages & Itineraries
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
            Manage comprehensive multi-day tour packages, luxury chauffeur routes, 4K videos, and R2 galleries.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchPackages}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#3C4043] bg-white border border-[#DADCE0] rounded-lg hover:bg-[#F8F9FA] active:bg-[#F1F3F4] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Package</span>
          </button>
        </div>
      </div>

      {/* ── Alerts ── */}
      {successMessage && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs sm:text-sm animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs sm:text-sm animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* ── Filter & Search Toolbar ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-xl border border-[#DADCE0] shadow-xs">
        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide shrink-0 pb-1 md:pb-0">
          {[
            { id: "all", label: "All Packages" },
            { id: "cultural", label: "Cultural Triangle" },
            { id: "beach", label: "Beach & Coast" },
            { id: "wildlife", label: "Wildlife Safaris" },
            { id: "honeymoon", label: "Honeymoon & Luxury" },
            { id: "adventure", label: "Grand Odyssey" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategoryFilter === cat.id
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#5F6368]" />
          <input
            type="text"
            placeholder="Search package, route, or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F8F9FA] border border-[#DADCE0] rounded-lg focus:bg-white focus:border-[#1A73E8] focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* ── Packages Table / List ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#5F6368]">
            <RefreshCw className="w-8 h-8 animate-spin text-[#1A73E8] mb-2" />
            <p className="text-xs sm:text-sm font-medium">Loading tour packages...</p>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="text-center py-16 px-4">
            <PackageIcon className="w-12 h-12 text-[#9AA0A6] mx-auto mb-3 opacity-60" />
            <h3 className="text-sm sm:text-base font-semibold text-[#202124]">
              No Tour Packages Found
            </h3>
            <p className="text-xs text-[#5F6368] max-w-sm mx-auto mt-1 mb-4">
              {searchQuery
                ? `No packages matched "${searchQuery}".`
                : "No packages exist for this category. Click below to add your first package."}
            </p>
            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Package</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[#5F6368] font-semibold select-none">
                  <th className="py-3 px-3 w-12 text-center">Order</th>
                  <th className="py-3 px-4 min-w-[260px]">Package Details</th>
                  <th className="py-3 px-3 min-w-[130px]">Category & Duration</th>
                  <th className="py-3 px-3 min-w-[120px]">Pricing & Pax</th>
                  <th className="py-3 px-3 min-w-[120px]">Showcase & Media</th>
                  <th className="py-3 px-3 w-24 text-center">Status</th>
                  <th className="py-3 px-4 w-32 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DADCE0]">
                {filteredPackages.map((pkg, idx) => {
                  const hasVideo = !!getYouTubeVideoId(pkg.youtubeVideoUrl);
                  const galleryCount = pkg.galleryImages
                    ? pkg.galleryImages.split(",").filter((s) => s.trim()).length
                    : 0;

                  return (
                    <tr
                      key={pkg.id}
                      className="hover:bg-[#F8F9FA]/80 transition-colors group"
                    >
                      {/* Reorder Up/Down */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex flex-col items-center justify-center gap-0.5">
                          <button
                            onClick={() => handleMoveOrder(idx, "up")}
                            disabled={idx === 0}
                            title="Move up"
                            className="p-1 rounded hover:bg-[#E8F0FE] text-[#5F6368] hover:text-[#1A73E8] disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <span className="text-[10px] font-bold text-[#5F6368]">
                            {pkg.displayOrder || idx + 1}
                          </span>
                          <button
                            onClick={() => handleMoveOrder(idx, "down")}
                            disabled={idx === filteredPackages.length - 1}
                            title="Move down"
                            className="p-1 rounded hover:bg-[#E8F0FE] text-[#5F6368] hover:text-[#1A73E8] disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      {/* Package Details (Cover, Title, Route) */}
                      <td className="py-3 px-4">
                        <div className="flex items-start gap-3">
                          <div className="relative w-16 h-12 rounded-lg overflow-hidden bg-stone-100 border border-[#DADCE0] shrink-0">
                            <img
                              src={pkg.imageUrl}
                              alt={pkg.title}
                              className="w-full h-full object-cover"
                            />
                            {hasVideo && (
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <Play className="w-4 h-4 text-white fill-white" />
                              </div>
                            )}
                          </div>
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-xs text-[#202124] line-clamp-1">
                                {pkg.title}
                              </span>
                              {pkg.badgeText && (
                                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-800 border border-amber-200">
                                  {pkg.badgeText}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#5F6368] line-clamp-1">
                              {pkg.route || pkg.overview}
                            </p>
                            <p className="text-[10px] text-gray-400 font-mono">
                              slug: /{pkg.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category & Duration */}
                      <td className="py-3 px-3">
                        <div className="space-y-1">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E8F0FE] text-[#1A73E8]">
                            {pkg.categoryLabel || pkg.category.toUpperCase()}
                          </span>
                          <div className="flex items-center gap-1 text-[11px] text-[#5F6368]">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span>{pkg.days}</span>
                          </div>
                        </div>
                      </td>

                      {/* Pricing & Pax */}
                      <td className="py-3 px-3">
                        <div className="space-y-0.5">
                          <div className="text-xs font-bold text-[#1A73E8]">
                            ${pkg.price || 0}{" "}
                            <span className="text-[10px] font-normal text-[#5F6368]">
                              {pkg.pricePer || "per person"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-[#5F6368]">
                            <Users className="w-3 h-3 text-gray-400" />
                            <span>{pkg.pax || "Private Group"}</span>
                          </div>
                        </div>
                      </td>

                      {/* Showcase & Media */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          {hasVideo ? (
                            <span
                              title="YouTube 4K Video Linked"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200"
                            >
                              <Video className="w-3 h-3 text-red-600" />
                              <span>4K Video</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-gray-400">No Video</span>
                          )}

                          {galleryCount > 0 && (
                            <span
                              title={`${galleryCount} photos in R2 gallery`}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-200"
                            >
                              <Layers className="w-3 h-3" />
                              <span>+{galleryCount}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Active Status */}
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => handleToggleActive(pkg)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                            pkg.active
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200"
                          }`}
                        >
                          {pkg.active ? (
                            <>
                              <Eye className="w-3 h-3 text-emerald-600" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3 text-gray-400" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setPreviewPackage(pkg)}
                            title="Preview package card"
                            className="p-1.5 rounded-lg hover:bg-[#E8F0FE] text-[#5F6368] hover:text-[#1A73E8] transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(pkg)}
                            title="Edit package"
                            className="p-1.5 rounded-lg hover:bg-[#E8F0FE] text-[#5F6368] hover:text-[#1A73E8] transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              setDeleteTarget({ id: pkg.id, title: pkg.title })
                            }
                            title="Delete package"
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-[#5F6368] hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── 100% RESPONSIVE CREATE / EDIT MODAL ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#DADCE0] overflow-hidden my-auto max-h-[92vh] flex flex-col animate-scaleUp font-sans">
            {/* 1. Fixed Header */}
            <div className="px-6 py-4 border-b border-[#DADCE0] bg-white flex items-center justify-between shrink-0 z-10">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#E8F0FE] text-[#1A73E8] rounded-xl">
                  <PackageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#202124]">
                    {editingPackage ? "Edit Tour Package" : "Create New Tour Package"}
                  </h2>
                  <p className="text-xs text-[#5F6368]">
                    Configure multi-day Sri Lanka itinerary, vehicle, R2 media, and daily activities.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 2. Scrollable Modal Body */}
            <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto px-6 py-6 overscroll-contain space-y-6">
                {/* Preset Autofill helper */}
                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>Quick Autofill from Tour Package Presets:</span>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {PACKAGE_ROUTE_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className="px-2.5 py-1 text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 text-amber-900 rounded-lg whitespace-nowrap shadow-xs hover:bg-amber-100/50 transition-all cursor-pointer"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section A: Title, Slug & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-[#202124]">
                      Package Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 7 Days Cultural Triangle & Royal Heritage"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:ring-1 focus:ring-[#1A73E8] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#202124]">
                      Custom Slug (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. cultural-triangle-heritage"
                      value={formData.slug}
                      onChange={(e) =>
                        setFormData({ ...formData, slug: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none transition-colors font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#202124]">
                      Category Filter <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => {
                        const val = e.target.value;
                        const match = PACKAGE_ROUTE_PRESETS.find(
                          (p) => p.category === val
                        );
                        setFormData({
                          ...formData,
                          category: val,
                          categoryLabel: match
                            ? match.categoryLabel
                            : val.toUpperCase(),
                        });
                      }}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none transition-colors cursor-pointer"
                    >
                      <option value="cultural">Cultural Triangle</option>
                      <option value="beach">Beach & Coast</option>
                      <option value="wildlife">Wildlife Safaris</option>
                      <option value="honeymoon">Honeymoon & Luxury</option>
                      <option value="adventure">Grand Odyssey</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#202124]">
                      Category Label
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Cultural & Heritage"
                      value={formData.categoryLabel}
                      onChange={(e) =>
                        setFormData({ ...formData, categoryLabel: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#202124]">
                        Badge Text
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Most Popular"
                        value={formData.badgeText}
                        onChange={(e) =>
                          setFormData({ ...formData, badgeText: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#202124]">
                        Badge Color
                      </label>
                      <select
                        value={formData.badgeColor}
                        onChange={(e) =>
                          setFormData({ ...formData, badgeColor: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none transition-colors cursor-pointer"
                      >
                        <option value="amber">Amber / Gold</option>
                        <option value="teal">Teal / Emerald</option>
                        <option value="purple">Purple / Romantic</option>
                        <option value="blue">Blue / Oceanic</option>
                        <option value="orange">Orange / Adventure</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section B: Duration, Pax, Vehicle & Pricing */}
                <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#DADCE0] space-y-4">
                  <h3 className="text-xs font-bold text-[#202124] uppercase tracking-wider flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-[#1A73E8]" />
                    <span>Duration, Capacity, Vehicle & Pricing</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3C4043]">
                        Duration / Days <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 7 Days / 6 Nights"
                        value={formData.days}
                        onChange={(e) =>
                          setFormData({ ...formData, days: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3C4043]">
                        Pax Capacity
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 2 – 8 Pax (Private)"
                        value={formData.pax}
                        onChange={(e) =>
                          setFormData({ ...formData, pax: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3C4043]">
                        Vehicle Type
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Private Luxury Van"
                        value={formData.vehicleType}
                        onChange={(e) =>
                          setFormData({ ...formData, vehicleType: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3C4043]">
                        Price (USD)
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 680"
                        value={formData.price || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            price: parseInt(e.target.value, 10) || 0,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3C4043]">
                        Price Per Unit
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. per person"
                        value={formData.pricePer}
                        onChange={(e) =>
                          setFormData({ ...formData, pricePer: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3C4043]">
                        Display Order
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={formData.displayOrder || 1}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            displayOrder: parseInt(e.target.value, 10) || 1,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Section C: Media (Cloudflare R2 Cover & Multi Gallery, YouTube 4K) */}
                <div className="p-4 bg-white rounded-xl border border-[#DADCE0] space-y-4">
                  <h3 className="text-xs font-bold text-[#202124] uppercase tracking-wider flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5 text-[#1A73E8]" />
                    <span>Media Showcase (Cloudflare R2 & YouTube 4K)</span>
                  </h3>

                  {/* Primary Cover Image Upload */}
                  <ImageUploadInput
                    label="Cover Image (Cloudflare R2)"
                    value={formData.imageUrl}
                    onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                    folder="packages"
                    helperText="Upload a high-resolution primary photo to Cloudflare R2 bucket."
                  />

                  {/* Multi-Photo Gallery Upload */}
                  <MultiImageUploadInput
                    label="Detail Gallery Photos (Cloudflare R2)"
                    value={formData.galleryImages || ""}
                    onChange={(urls) =>
                      setFormData({ ...formData, galleryImages: urls })
                    }
                    folder="packages/gallery"
                    helperText="Upload multiple photos. Users can browse these high-definition photos in the package modal."
                  />

                  {/* YouTube 4K Video URL */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#202124]">
                      YouTube 4K Video Showcase Link
                    </label>
                    <input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=0h5o4y_e6_8"
                      value={formData.youtubeVideoUrl}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          youtubeVideoUrl: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                    />

                    {/* Live Video Preview if present */}
                    {getYouTubeVideoId(formData.youtubeVideoUrl) && (
                      <div className="aspect-video w-full max-w-md rounded-xl overflow-hidden shadow border border-[#DADCE0]">
                        <iframe
                          className="w-full h-full"
                          src={`https://www.youtube.com/embed/${getYouTubeVideoId(
                            formData.youtubeVideoUrl
                          )}`}
                          title="YouTube 4K Video Preview"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Section D: Route, Location & Hotels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-[#202124]">
                      Tour Route / Circuit
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Airport → Sigiriya → Dambulla → Kandy → Nuwara Eliya → Colombo"
                      value={formData.route}
                      onChange={(e) =>
                        setFormData({ ...formData, route: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#202124]">
                      Primary Hub / GPS Location Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sigiriya Rock Fortress, Central Province"
                      value={formData.locationName}
                      onChange={(e) =>
                        setFormData({ ...formData, locationName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#202124]">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        placeholder="7.9570"
                        value={formData.latitude ?? ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            latitude: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#202124]">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        placeholder="80.7603"
                        value={formData.longitude ?? ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            longitude: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-[#202124]">
                      Hotels & Accommodations Note
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Water Garden Sigiriya / Jetwing Kandy / Grand Hotel Nuwara Eliya"
                      value={formData.hotels}
                      onChange={(e) =>
                        setFormData({ ...formData, hotels: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-[#202124]">
                      Package Overview / Description
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Describe the experience, highlights, and unique perks of this tour package..."
                      value={formData.overview}
                      onChange={(e) =>
                        setFormData({ ...formData, overview: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Section E: Dynamic Inclusions Editor */}
                <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#DADCE0] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#202124] uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Package Inclusions</span>
                    </h3>
                    <span className="text-[11px] text-[#5F6368]">
                      {inclusionsList.length} items
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Dedicated English-speaking Private Chauffeur Guide"
                      value={inclusionInput}
                      onChange={(e) => setInclusionInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddInclusion();
                        }
                      }}
                      className="flex-1 px-3 py-2 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddInclusion}
                      className="px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
                    >
                      Add Item
                    </button>
                  </div>

                  {inclusionsList.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {inclusionsList.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 bg-white rounded-lg border border-[#DADCE0] text-xs text-[#202124]"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            <span>{item}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveInclusion(idx)}
                            className="text-gray-400 hover:text-rose-600 p-1 rounded"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section F: Day-by-Day Itinerary Editor */}
                <div className="p-4 bg-white rounded-xl border border-[#DADCE0] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#202124] uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#1A73E8]" />
                      <span>Day-by-Day Itinerary</span>
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddItineraryStep}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#1A73E8] bg-[#E8F0FE] hover:bg-[#D2E3FC] rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Day</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {itinerarySteps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-[#F8F9FA] rounded-xl border border-[#DADCE0] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#1A73E8] text-white">
                            Day {step.day}
                          </span>
                          <input
                            type="text"
                            placeholder="Day Title (e.g. Airport Welcome to Sigiriya)"
                            value={step.title}
                            onChange={(e) =>
                              handleUpdateItineraryStep(
                                idx,
                                "title",
                                e.target.value
                              )
                            }
                            className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none font-semibold text-[#202124]"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveItineraryStep(idx)}
                            className="text-gray-400 hover:text-rose-600 p-1.5 rounded"
                            title="Delete day"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <textarea
                          rows={2}
                          placeholder="Describe activities, landmarks, and overnight stay for this day..."
                          value={step.desc}
                          onChange={(e) =>
                            handleUpdateItineraryStep(
                              idx,
                              "desc",
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-1.5 text-xs bg-white border border-[#DADCE0] rounded-lg focus:border-[#1A73E8] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Sticky Footer (Always Visible, Buttons Never Cut Off) */}
              <div className="px-6 py-4 border-t border-[#DADCE0] bg-white flex items-center justify-between shrink-0 z-10 shadow-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-[#1A73E8] focus:ring-[#1A73E8] border-[#DADCE0]"
                  />
                  <span className="text-xs font-semibold text-[#202124]">
                    Active & Published on Website
                  </span>
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    disabled={isSaving}
                    className="px-4 py-2 text-xs font-semibold text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSaving && (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>
                      {editingPackage ? "Save Changes" : "Save Tour Package"}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── CARD PREVIEW MODAL ── */}
      {previewPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto border border-[#DADCE0] flex flex-col max-h-[90vh]">
            <div className="relative h-64 sm:h-72 w-full bg-stone-900 shrink-0">
              <img
                src={previewPackage.imageUrl}
                alt={previewPackage.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <button
                onClick={() => setPreviewPackage(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute top-4 left-4 flex items-center gap-2">
                {previewPackage.badgeText && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FF6500] text-white shadow">
                    {previewPackage.badgeText}
                  </span>
                )}
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/60 text-white backdrop-blur-md border border-white/20">
                  {previewPackage.days}
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                <span className="text-xs text-amber-300 font-bold uppercase tracking-wider">
                  {previewPackage.categoryLabel || previewPackage.category.toUpperCase()}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold leading-tight drop-shadow">
                  {previewPackage.title}
                </h2>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-gray-100">
                <div className="text-lg font-black text-[#1A73E8]">
                  ${previewPackage.price}{" "}
                  <span className="text-xs font-normal text-gray-500">
                    {previewPackage.pricePer || "per person"}
                  </span>
                </div>
                <div className="text-xs text-gray-600 font-medium">
                  {previewPackage.pax || "Private Group"} · {previewPackage.vehicleType}
                </div>
              </div>

              {previewPackage.route && (
                <div className="p-3 bg-gray-50 rounded-xl text-xs space-y-1">
                  <span className="font-bold text-gray-700 block">Route:</span>
                  <p className="text-gray-600">{previewPackage.route}</p>
                </div>
              )}

              {previewPackage.overview && (
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-gray-700 block">Overview:</span>
                  <p className="text-gray-600 leading-relaxed">
                    {previewPackage.overview}
                  </p>
                </div>
              )}

              {previewPackage.hotels && (
                <div className="p-3 bg-amber-50 rounded-xl text-xs space-y-1 border border-amber-200/60">
                  <span className="font-bold text-amber-900 flex items-center gap-1.5">
                    <Hotel className="w-3.5 h-3.5 text-amber-700" />
                    Hotels & Accommodations:
                  </span>
                  <p className="text-amber-800">{previewPackage.hotels}</p>
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end">
              <button
                onClick={() => setPreviewPackage(null)}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] rounded-xl transition-colors cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirmation Modal for Deletion ── */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        title="Delete Tour Package"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmText="Delete Package"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
