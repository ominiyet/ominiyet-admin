"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  packageService,
  TourPackageItem,
  TourPackageFormData,
} from "../../service/packageService";
import {
  tourCategoryService,
  TourCategoryItem,
  TourCategoryFormData,
} from "../../service/tourCategoryService";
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
  Info,
  Compass,
  Package as PackageIcon,
  Users,
  FolderTree,
  Tag,
  ListOrdered,
  FileText,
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

// Helper to slugify a string
function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

interface ItineraryStepItem {
  day: number;
  title: string;
  desc: string;
}

export function TourPackageManager() {
  // Active Management Tab: "tours" | "categories"
  const [activeTab, setActiveTab] = useState<"tours" | "categories">("tours");

  // Global Alert State
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // ----------------------------------------------------
  // CATEGORIES STATE
  // ----------------------------------------------------
  const [categories, setCategories] = useState<TourCategoryItem[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState("");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<TourCategoryItem | null>(null);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState<TourCategoryFormData>({
    name: "",
    slug: "",
    description: "",
    icon: "",
    displayOrder: 1,
    isActive: true,
  });
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<TourCategoryItem | null>(null);
  const [isDeletingCategory, setIsDeletingCategory] = useState(false);

  // ----------------------------------------------------
  // TOURS STATE
  // ----------------------------------------------------
  const [packages, setPackages] = useState<TourPackageItem[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [tourSearchQuery, setTourSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  const [tourModalOpen, setTourModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<TourPackageItem | null>(null);
  const [isSavingTour, setIsSavingTour] = useState(false);
  const [previewPackage, setPreviewPackage] = useState<TourPackageItem | null>(null);
  const [deleteTourTarget, setDeleteTourTarget] = useState<TourPackageItem | null>(null);
  const [isDeletingTour, setIsDeletingTour] = useState(false);

  // Tour Form State (NOTE: no price or pricePer fields)
  const [tourFormData, setTourFormData] = useState<TourPackageFormData>({
    slug: "",
    title: "",
    category: "",
    categoryLabel: "",
    badgeText: "",
    badgeColor: "amber",
    days: "Full Day (8 - 10 Hours)",
    pax: "1 – 8 Travelers (Private)",
    vehicleType: "Private A/C Luxury Van / Chauffeur SUV",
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

  // Dynamic Inclusions & Itinerary in Tour Form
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

  // ----------------------------------------------------
  // DATA FETCHING
  // ----------------------------------------------------
  const fetchCategories = async () => {
    setLoadingCategories(true);
    try {
      const data = await tourCategoryService.getAllCategories();
      setCategories(data || []);
    } catch (err: any) {
      console.error("Failed to load categories:", err);
      setErrorMessage(err.message || "Failed to load tour categories.");
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchPackages = async () => {
    setLoadingPackages(true);
    try {
      const data = await packageService.getAllPackages();
      setPackages(data || []);
    } catch (err: any) {
      console.error("Failed to load tour packages:", err);
      setErrorMessage(err.message || "Failed to load tour packages.");
    } finally {
      setLoadingPackages(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchPackages();
  }, []);

  // ----------------------------------------------------
  // CATEGORY HANDLERS
  // ----------------------------------------------------
  const handleOpenCreateCategory = () => {
    setEditingCategory(null);
    setCategoryFormData({
      name: "",
      slug: "",
      description: "",
      icon: "",
      displayOrder: categories.length + 1,
      isActive: true,
    });
    setCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: TourCategoryItem) => {
    setEditingCategory(cat);
    setCategoryFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      icon: cat.icon || "",
      displayOrder: cat.displayOrder,
      isActive: cat.active,
    });
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryFormData.name.trim()) {
      setErrorMessage("Category name is required.");
      return;
    }

    const payload: TourCategoryFormData = {
      ...categoryFormData,
      name: categoryFormData.name.trim(),
      slug: categoryFormData.slug?.trim() || slugify(categoryFormData.name),
    };

    setIsSavingCategory(true);
    try {
      if (editingCategory) {
        await tourCategoryService.updateCategory(editingCategory.id, payload);
        setSuccessMessage(`Category "${payload.name}" updated successfully!`);
      } else {
        await tourCategoryService.createCategory(payload);
        setSuccessMessage(`Category "${payload.name}" created successfully!`);
      }
      setCategoryModalOpen(false);
      await fetchCategories();
    } catch (err: any) {
      console.error("Error saving category:", err);
      setErrorMessage(err.message || "Failed to save tour category.");
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleToggleCategoryActive = async (cat: TourCategoryItem) => {
    try {
      const updated = await tourCategoryService.toggleActive(cat.id);
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, active: updated.active } : c))
      );
      setSuccessMessage(
        `Category "${cat.name}" is now ${updated.active ? "Active" : "Inactive"}.`
      );
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to toggle category status.");
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!deleteCategoryTarget) return;
    setIsDeletingCategory(true);
    try {
      await tourCategoryService.deleteCategory(deleteCategoryTarget.id);
      setSuccessMessage(`Category "${deleteCategoryTarget.name}" deleted successfully.`);
      setDeleteCategoryTarget(null);
      await fetchCategories();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to delete category.");
    } finally {
      setIsDeletingCategory(false);
    }
  };

  const handleMoveCategory = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const newCategories = [...categories];
    const [moved] = newCategories.splice(index, 1);
    newCategories.splice(targetIndex, 0, moved);

    setCategories(newCategories);
    try {
      await tourCategoryService.reorderCategories(newCategories.map((c) => c.id));
      setSuccessMessage("Category order updated.");
    } catch (err: any) {
      setErrorMessage("Failed to reorder categories.");
      fetchCategories();
    }
  };

  // ----------------------------------------------------
  // TOUR HANDLERS
  // ----------------------------------------------------
  const handleOpenCreateTour = () => {
    setEditingPackage(null);

    // Pick first available category or default to ""
    const defaultCat = categories.length > 0 ? categories[0] : null;

    const defaultInclusions = [
      "Dedicated English-speaking Private Chauffeur Guide",
      "VIP Air-Conditioned Vehicle with Fuel & Tolls Included",
      "Complimentary Chilled Bottled Water & Refreshing Towels",
      "Flexible Stops for Photography, Scenic Views & Refreshments",
      "All Parking Fees & Driver Accommodation Covered",
    ];

    const defaultItinerary: ItineraryStepItem[] = [
      {
        day: 1,
        title: "Morning Departure & Scenic Route",
        desc: "Pick-up from your villa/hotel. Enjoy comfortable chauffeur drive with panoramic stops.",
      },
      {
        day: 2,
        title: "Guided Highlights & Local Experiences",
        desc: "Exclusive access, guided exploration with your chauffeur, and leisurely lunch.",
      },
    ];

    setInclusionsList(defaultInclusions);
    setItinerarySteps(defaultItinerary);
    setTourFormData({
      slug: "",
      title: "",
      category: defaultCat ? defaultCat.slug : "",
      categoryLabel: defaultCat ? defaultCat.name : "",
      badgeText: "Recommended",
      badgeColor: "amber",
      days: "Full Day (8 - 10 Hours)",
      pax: "1 – 8 Travelers (Private)",
      vehicleType: "Private A/C Luxury Van / Chauffeur SUV",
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
      displayOrder: packages.length + 1,
      isActive: true,
    });
    setTourModalOpen(true);
  };

  const handleOpenEditTour = (pkg: TourPackageItem) => {
    setEditingPackage(pkg);

    // Parse inclusions
    let incs: string[] = [];
    if (pkg.inclusions) {
      try {
        const parsed = JSON.parse(pkg.inclusions);
        if (Array.isArray(parsed)) incs = parsed;
        else incs = [pkg.inclusions];
      } catch {
        incs = pkg.inclusions.split("\n").filter((s) => s.trim().length > 0);
      }
    }
    setInclusionsList(incs);

    // Parse itinerary
    let steps: ItineraryStepItem[] = [];
    if (pkg.itinerary) {
      try {
        const parsed = JSON.parse(pkg.itinerary);
        if (Array.isArray(parsed)) steps = parsed;
      } catch {
        steps = [{ day: 1, title: "Day 1 Overview", desc: pkg.itinerary }];
      }
    }
    setItinerarySteps(steps);

    // Match category with loaded database categories by slug or name or label
    const matchedCategory = categories.find(
      (c) =>
        c.slug.toLowerCase() === (pkg.category || "").toLowerCase() ||
        c.name.toLowerCase() === (pkg.category || "").toLowerCase() ||
        (pkg.categoryLabel && c.name.toLowerCase() === pkg.categoryLabel.toLowerCase()) ||
        (pkg.categoryLabel && c.slug.toLowerCase() === pkg.categoryLabel.toLowerCase())
    );
    const resolvedCategorySlug = matchedCategory ? matchedCategory.slug : pkg.category;
    const resolvedCategoryLabel = matchedCategory ? matchedCategory.name : (pkg.categoryLabel || pkg.category);

    setTourFormData({
      slug: pkg.slug,
      title: pkg.title,
      category: resolvedCategorySlug,
      categoryLabel: resolvedCategoryLabel,
      badgeText: pkg.badgeText || "",
      badgeColor: pkg.badgeColor || "amber",
      days: pkg.days,
      pax: pkg.pax || "",
      vehicleType: pkg.vehicleType || "",
      imageUrl: pkg.imageUrl,
      galleryImages: pkg.galleryImages || "",
      youtubeVideoUrl: pkg.youtubeVideoUrl || "",
      route: pkg.route || "",
      overview: pkg.overview || "",
      inclusions: pkg.inclusions || "",
      itinerary: pkg.itinerary || "",
      hotels: pkg.hotels || "",
      locationName: pkg.locationName || "",
      latitude: pkg.latitude || 7.957,
      longitude: pkg.longitude || 80.7603,
      displayOrder: pkg.displayOrder,
      isActive: pkg.active,
    });

    setTourModalOpen(true);
  };

  const handleSaveTour = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!tourFormData.title.trim()) {
      setErrorMessage("Tour title is required.");
      return;
    }
    if (!tourFormData.category.trim()) {
      setErrorMessage("Please select a tour category.");
      return;
    }
    if (!tourFormData.days.trim()) {
      setErrorMessage("Tour duration (e.g., 'Full Day' or '3 Days / 2 Nights') is required.");
      return;
    }
    if (!tourFormData.imageUrl.trim()) {
      setErrorMessage("Please upload or provide a cover image.");
      return;
    }

    // Determine categoryLabel from categories list
    const matchedCategory = categories.find(
      (c) => c.slug.toLowerCase() === tourFormData.category.toLowerCase()
    );
    const resolvedCategoryLabel =
      matchedCategory?.name || tourFormData.categoryLabel || tourFormData.category;

    const payload: TourPackageFormData = {
      ...tourFormData,
      title: tourFormData.title.trim(),
      slug: tourFormData.slug?.trim() || slugify(tourFormData.title),
      categoryLabel: resolvedCategoryLabel,
      inclusions: JSON.stringify(inclusionsList),
      itinerary: JSON.stringify(itinerarySteps),
    };

    // Explicitly delete/omit any price properties to guarantee no price management
    delete (payload as any).price;
    delete (payload as any).pricePer;

    setIsSavingTour(true);
    try {
      if (editingPackage) {
        await packageService.updatePackage(editingPackage.id, payload);
        setSuccessMessage(`Tour "${payload.title}" updated successfully!`);
      } else {
        await packageService.createPackage(payload);
        setSuccessMessage(`Tour "${payload.title}" created successfully!`);
      }
      setTourModalOpen(false);
      await fetchPackages();
    } catch (err: any) {
      console.error("Error saving tour package:", err);
      setErrorMessage(err.message || "Failed to save tour package.");
    } finally {
      setIsSavingTour(false);
    }
  };

  const handleToggleTourActive = async (pkg: TourPackageItem) => {
    try {
      const updated = await packageService.toggleActive(pkg.id);
      setPackages((prev) =>
        prev.map((p) => (p.id === pkg.id ? { ...p, active: updated.active } : p))
      );
      setSuccessMessage(
        `Tour "${pkg.title}" is now ${updated.active ? "Active" : "Inactive"}.`
      );
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to toggle tour status.");
    }
  };

  const handleConfirmDeleteTour = async () => {
    if (!deleteTourTarget) return;
    setIsDeletingTour(true);
    try {
      await packageService.deletePackage(deleteTourTarget.id);
      setSuccessMessage(`Tour "${deleteTourTarget.title}" deleted successfully.`);
      setDeleteTourTarget(null);
      await fetchPackages();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to delete tour package.");
    } finally {
      setIsDeletingTour(false);
    }
  };

  const handleMoveTour = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= packages.length) return;

    const newPackages = [...packages];
    const [moved] = newPackages.splice(index, 1);
    newPackages.splice(targetIndex, 0, moved);

    setPackages(newPackages);
    try {
      await packageService.reorderPackages(newPackages.map((p) => p.id));
      setSuccessMessage("Tour order updated.");
    } catch (err: any) {
      setErrorMessage("Failed to reorder tours.");
      fetchPackages();
    }
  };

  // ----------------------------------------------------
  // INCLUSIONS & ITINERARY HELPERS (Inside Tour Form)
  // ----------------------------------------------------
  const handleAddInclusion = () => {
    if (!inclusionInput.trim()) return;
    setInclusionsList((prev) => [...prev, inclusionInput.trim()]);
    setInclusionInput("");
  };

  const handleRemoveInclusion = (idx: number) => {
    setInclusionsList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddItineraryStep = () => {
    const nextDay = itinerarySteps.length + 1;
    setItinerarySteps((prev) => [
      ...prev,
      {
        day: nextDay,
        title: `Day ${nextDay} Itinerary`,
        desc: "",
      },
    ]);
  };

  const handleUpdateItineraryStep = (
    index: number,
    field: "title" | "desc",
    value: string
  ) => {
    setItinerarySteps((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleRemoveItineraryStep = (index: number) => {
    setItinerarySteps((prev) => {
      const filtered = prev.filter((_, i) => i !== index);
      // Re-index days sequentially
      return filtered.map((item, idx) => ({ ...item, day: idx + 1 }));
    });
  };

  // ----------------------------------------------------
  // FILTERED LISTS
  // ----------------------------------------------------
  const filteredCategories = useMemo(() => {
    if (!categorySearchQuery.trim()) return categories;
    const q = categorySearchQuery.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [categories, categorySearchQuery]);

  // Helper to reliably match a package against a database category
  const isPkgInCat = (p: TourPackageItem, cat: TourCategoryItem) => {
    const pCat = (p.category || "").trim().toLowerCase();
    const pLabel = (p.categoryLabel || "").trim().toLowerCase();
    const cSlug = (cat.slug || "").trim().toLowerCase();
    const cName = (cat.name || "").trim().toLowerCase();
    return pCat === cSlug || pCat === cName || pLabel === cName || pLabel === cSlug;
  };

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const matchesSearch =
        tourSearchQuery.trim() === "" ||
        pkg.title.toLowerCase().includes(tourSearchQuery.toLowerCase()) ||
        pkg.route?.toLowerCase().includes(tourSearchQuery.toLowerCase()) ||
        pkg.locationName?.toLowerCase().includes(tourSearchQuery.toLowerCase()) ||
        pkg.categoryLabel?.toLowerCase().includes(tourSearchQuery.toLowerCase());

      const matchesCat =
        selectedCategoryFilter === "all" ||
        pkg.category.toLowerCase() === selectedCategoryFilter.toLowerCase() ||
        (pkg.categoryLabel && pkg.categoryLabel.toLowerCase() === selectedCategoryFilter.toLowerCase()) ||
        categories.some(
          (c) =>
            (c.slug.toLowerCase() === selectedCategoryFilter.toLowerCase() ||
              c.name.toLowerCase() === selectedCategoryFilter.toLowerCase()) &&
            isPkgInCat(pkg, c)
        );

      return matchesSearch && matchesCat;
    });
  }, [packages, tourSearchQuery, selectedCategoryFilter, categories]);

  return (
    <div className="space-y-6 pb-20 font-sans">
      {/* ── Global Alert Banner ── */}
      {successMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center justify-between text-xs font-medium animate-fadeIn shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-500 hover:text-emerald-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-center justify-between text-xs font-medium animate-fadeIn shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-rose-500 hover:text-rose-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Top Header & Tab Navigation ── */}
      <div className="bg-white rounded-xl border border-[#DADCE0] p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-[#E8F0FE] flex items-center justify-center text-[#1A73E8]">
              <Compass className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-[#202124] tracking-tight">
              Tour Packages & Categories
            </h1>
          </div>
          <p className="text-xs text-[#5F6368]">
            Declare tour categories (Day Excursions, Wildlife Safaris, etc.) and create tailored guided tours.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-[#F1F3F4] p-1 rounded-lg border border-[#DADCE0] self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("tours")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "tours"
                ? "bg-white text-[#1A73E8] shadow-xs"
                : "text-[#5F6368] hover:text-[#202124]"
            }`}
          >
            <PackageIcon className="w-3.5 h-3.5" />
            <span>Tours & Packages</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === "tours"
                  ? "bg-[#E8F0FE] text-[#1A73E8]"
                  : "bg-[#E8EAED] text-[#5F6368]"
              }`}
            >
              {packages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "categories"
                ? "bg-white text-[#1A73E8] shadow-xs"
                : "text-[#5F6368] hover:text-[#202124]"
            }`}
          >
            <FolderTree className="w-3.5 h-3.5" />
            <span>Tour Categories</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === "categories"
                  ? "bg-[#E8F0FE] text-[#1A73E8]"
                  : "bg-[#E8EAED] text-[#5F6368]"
              }`}
            >
              {categories.length}
            </span>
          </button>
        </div>
      </div>

      {/* ====================================================================== */}
      {/* TAB 1: TOUR CATEGORIES                                                  */}
      {/* ====================================================================== */}
      {activeTab === "categories" && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white rounded-xl border border-[#DADCE0] p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search categories..."
                value={categorySearchQuery}
                onChange={(e) => setCategorySearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F8F9FA] border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] focus:bg-white text-[#202124]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={fetchCategories}
                disabled={loadingCategories}
                className="p-2 border border-[#DADCE0] text-[#5F6368] hover:text-[#202124] hover:bg-[#F8F9FA] rounded-lg text-xs font-medium transition-colors cursor-pointer"
                title="Refresh categories"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loadingCategories ? "animate-spin text-[#1A73E8]" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={handleOpenCreateCategory}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Declare Category</span>
              </button>
            </div>
          </div>

          {/* Categories Table */}
          <div className="bg-white rounded-xl border border-[#DADCE0] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[11px] font-semibold text-[#5F6368] uppercase tracking-wider">
                    <th className="py-3 px-3 w-16 text-center">Order</th>
                    <th className="py-3 px-4">Category Name</th>
                    <th className="py-3 px-4">Slug Identifier</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-3 w-28 text-center">Status</th>
                    <th className="py-3 px-4 w-36 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DADCE0] text-xs text-[#202124]">
                  {loadingCategories && categories.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#1A73E8]" />
                        Loading tour categories...
                      </td>
                    </tr>
                  ) : filteredCategories.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                        <FolderTree className="w-8 h-8 mx-auto mb-2 text-[#9AA0A6]" />
                        <p className="font-medium text-sm text-[#3C4043]">
                          No categories declared yet.
                        </p>
                        <p className="text-xs text-[#70757A] mt-1">
                          Declare your first category (e.g. "Day Excursions", "Wildlife Safaris").
                        </p>
                        <button
                          type="button"
                          onClick={handleOpenCreateCategory}
                          className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A73E8] text-white rounded-lg text-xs font-medium cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Category</span>
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredCategories.map((cat, index) => (
                      <tr
                        key={cat.id}
                        className="hover:bg-[#F8F9FA] transition-colors group"
                      >
                        {/* Order Reordering */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveCategory(index, "up")}
                              disabled={index === 0}
                              className={`p-1 rounded text-[#5F6368] hover:bg-[#E8EAED] transition-colors ${
                                index === 0 ? "opacity-30 cursor-not-allowed" : "cursor-pointer"
                              }`}
                              title="Move up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-semibold text-xs text-[#5F6368] w-4">
                              {cat.displayOrder || index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleMoveCategory(index, "down")}
                              disabled={index === categories.length - 1}
                              className={`p-1 rounded text-[#5F6368] hover:bg-[#E8EAED] transition-colors ${
                                index === categories.length - 1
                                  ? "opacity-30 cursor-not-allowed"
                                  : "cursor-pointer"
                              }`}
                              title="Move down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                        {/* Name */}
                        <td className="py-3 px-4 font-semibold text-[#202124]">
                          <div className="flex items-center gap-2">
                            <Tag className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
                            <span>{cat.name}</span>
                          </div>
                        </td>

                        {/* Slug */}
                        <td className="py-3 px-4">
                          <code className="text-[11px] font-mono px-2 py-0.5 bg-[#F1F3F4] text-[#3C4043] rounded border border-[#DADCE0]">
                            {cat.slug}
                          </code>
                        </td>

                        {/* Description */}
                        <td className="py-3 px-4 text-[#5F6368] max-w-md truncate">
                          {cat.description || (
                            <span className="italic text-[#9AA0A6]">No description</span>
                          )}
                        </td>

                        {/* Status Toggle */}
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleCategoryActive(cat)}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                              cat.active
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                : "bg-neutral-100 text-neutral-600 border border-neutral-200 hover:bg-neutral-200"
                            }`}
                            title="Click to toggle active status"
                          >
                            {cat.active ? (
                              <>
                                <Eye className="w-3 h-3 text-emerald-600" />
                                <span>Active</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3 text-neutral-500" />
                                <span>Hidden</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEditCategory(cat)}
                              className="p-1.5 text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#E8F0FE] rounded-md transition-colors cursor-pointer"
                              title="Edit Category"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteCategoryTarget(cat)}
                              className="p-1.5 text-[#5F6368] hover:text-[#D93025] hover:bg-[#FCE8E6] rounded-md transition-colors cursor-pointer"
                              title="Delete Category"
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
        </div>
      )}

      {/* ====================================================================== */}
      {/* TAB 2: TOURS & PACKAGES (NO PRICE MANAGEMENT)                           */}
      {/* ====================================================================== */}
      {activeTab === "tours" && (
        <div className="space-y-4">
          {/* Controls Bar & Category Filter Pills */}
          <div className="bg-white rounded-xl border border-[#DADCE0] p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search tours, routes, destinations..."
                  value={tourSearchQuery}
                  onChange={(e) => setTourSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F8F9FA] border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] focus:bg-white text-[#202124]"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={fetchPackages}
                  disabled={loadingPackages}
                  className="p-2 border border-[#DADCE0] text-[#5F6368] hover:text-[#202124] hover:bg-[#F8F9FA] rounded-lg text-xs font-medium transition-colors cursor-pointer"
                  title="Refresh tours"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loadingPackages ? "animate-spin text-[#1A73E8]" : ""}`}
                  />
                </button>

                <button
                  type="button"
                  onClick={handleOpenCreateTour}
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Tour</span>
                </button>
              </div>
            </div>

            {/* Category Filter Pills (Dynamically loaded from Tour Categories) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-[#F1F3F4]">
              <span className="text-[11px] font-semibold text-[#5F6368] shrink-0 mr-1 flex items-center gap-1">
                <Layers className="w-3 h-3 text-[#1A73E8]" />
                Category:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategoryFilter("all")}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategoryFilter === "all"
                    ? "bg-[#1A73E8] text-white font-semibold"
                    : "bg-[#F1F3F4] text-[#3C4043] hover:bg-[#E8EAED]"
                }`}
              >
                All Tours ({packages.length})
              </button>

              {categories.map((cat) => {
                const count = packages.filter((p) => isPkgInCat(p, cat)).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryFilter(cat.slug)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                      selectedCategoryFilter === cat.slug
                        ? "bg-[#1A73E8] text-white font-semibold"
                        : "bg-[#F1F3F4] text-[#3C4043] hover:bg-[#E8EAED]"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[10px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tours Table */}
          <div className="bg-white rounded-xl border border-[#DADCE0] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[11px] font-semibold text-[#5F6368] uppercase tracking-wider">
                    <th className="py-3 px-3 w-16 text-center">Order</th>
                    <th className="py-3 px-4">Tour / Package</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Duration & Pax</th>
                    <th className="py-3 px-4">Vehicle Type</th>
                    <th className="py-3 px-3 w-28 text-center">Status</th>
                    <th className="py-3 px-4 w-36 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DADCE0] text-xs text-[#202124]">
                  {loadingPackages && packages.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#1A73E8]" />
                        Loading tour packages...
                      </td>
                    </tr>
                  ) : filteredPackages.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                        <Compass className="w-8 h-8 mx-auto mb-2 text-[#9AA0A6]" />
                        <p className="font-medium text-sm text-[#3C4043]">
                          No tour packages found.
                        </p>
                        <p className="text-xs text-[#70757A] mt-1">
                          Create your first tour package under your declared categories.
                        </p>
                        <button
                          type="button"
                          onClick={handleOpenCreateTour}
                          className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A73E8] text-white rounded-lg text-xs font-medium cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Create Tour</span>
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredPackages.map((pkg, index) => {
                      const ytId = getYouTubeVideoId(pkg.youtubeVideoUrl);
                      return (
                        <tr
                          key={pkg.id}
                          className="hover:bg-[#F8F9FA] transition-colors group"
                        >
                          {/* Order */}
                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleMoveTour(index, "up")}
                                disabled={index === 0}
                                className={`p-1 rounded text-[#5F6368] hover:bg-[#E8EAED] transition-colors ${
                                  index === 0 ? "opacity-30 cursor-not-allowed" : "cursor-pointer"
                                }`}
                                title="Move up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-semibold text-xs text-[#5F6368] w-4">
                                {pkg.displayOrder || index + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleMoveTour(index, "down")}
                                disabled={index === packages.length - 1}
                                className={`p-1 rounded text-[#5F6368] hover:bg-[#E8EAED] transition-colors ${
                                  index === packages.length - 1
                                    ? "opacity-30 cursor-not-allowed"
                                    : "cursor-pointer"
                                }`}
                                title="Move down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          {/* Tour Title & Thumbnail */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-14 h-11 rounded-lg bg-[#E8EAED] overflow-hidden shrink-0 border border-[#DADCE0] relative group/img">
                                {pkg.imageUrl ? (
                                  <img
                                    src={pkg.imageUrl}
                                    alt={pkg.title}
                                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-[#9AA0A6]">
                                    <Compass className="w-5 h-5" />
                                  </div>
                                )}
                                {ytId && (
                                  <div className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded bg-red-600 flex items-center justify-center text-white shadow-xs">
                                    <Play className="w-2 h-2 fill-white" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-semibold text-[#202124] text-xs truncate max-w-xs block">
                                    {pkg.title}
                                  </span>
                                  {pkg.badgeText && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.2 bg-amber-50 text-amber-700 border border-amber-200 rounded">
                                      {pkg.badgeText}
                                    </span>
                                  )}
                                </div>
                                {pkg.route && (
                                  <p className="text-[11px] text-[#5F6368] truncate max-w-xs mt-0.5">
                                    {pkg.route}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Category Badge */}
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#E8F0FE] text-[#1A73E8] border border-[#C2E7FF] rounded-full text-[11px] font-medium">
                              <Tag className="w-2.5 h-2.5" />
                              {pkg.categoryLabel ||
                                categories.find((c) => isPkgInCat(pkg, c))?.name ||
                                pkg.category}
                            </span>
                          </td>

                          {/* Duration & Pax */}
                          <td className="py-3 px-4">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5 text-xs text-[#202124] font-medium">
                                <Clock className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                                <span>{pkg.days}</span>
                              </div>
                              {pkg.pax && (
                                <div className="flex items-center gap-1.5 text-[11px] text-[#5F6368]">
                                  <Users className="w-3 h-3 shrink-0" />
                                  <span>{pkg.pax}</span>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Vehicle Type */}
                          <td className="py-3 px-4 text-[#3C4043]">
                            {pkg.vehicleType ? (
                              <div className="flex items-center gap-1.5">
                                <Car className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
                                <span className="truncate max-w-[160px]">
                                  {pkg.vehicleType}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[#9AA0A6] italic">—</span>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleTourActive(pkg)}
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                                pkg.active
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                  : "bg-neutral-100 text-neutral-600 border border-neutral-200 hover:bg-neutral-200"
                              }`}
                              title="Click to toggle active status"
                            >
                              {pkg.active ? (
                                <>
                                  <Eye className="w-3 h-3 text-emerald-600" />
                                  <span>Active</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3 text-neutral-500" />
                                  <span>Hidden</span>
                                </>
                              )}
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPreviewPackage(pkg)}
                                className="p-1.5 text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#E8F0FE] rounded-md transition-colors cursor-pointer"
                                title="Preview Tour"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEditTour(pkg)}
                                className="p-1.5 text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#E8F0FE] rounded-md transition-colors cursor-pointer"
                                title="Edit Tour"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTourTarget(pkg)}
                                className="p-1.5 text-[#5F6368] hover:text-[#D93025] hover:bg-[#FCE8E6] rounded-md transition-colors cursor-pointer"
                                title="Delete Tour"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
        </div>
      )}

      {/* ====================================================================== */}
      {/* MODAL 1: CREATE / EDIT CATEGORY (100% RESPONSIVE)                     */}
      {/* ====================================================================== */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-[#DADCE0]">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-[#DADCE0] flex items-center justify-between shrink-0 bg-[#F8F9FA]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#E8F0FE] flex items-center justify-center text-[#1A73E8]">
                  <FolderTree className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#202124]">
                    {editingCategory ? "Edit Tour Category" : "Declare New Tour Category"}
                  </h2>
                  <p className="text-[11px] text-[#5F6368]">
                    Categories group tours (e.g. Day Excursions, Wildlife Safaris).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="p-1 text-[#5F6368] hover:text-[#202124] hover:bg-[#E8EAED] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Scrollable */}
            <form onSubmit={handleSaveCategory} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
                {/* Category Name */}
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Category Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Wildlife Safaris, Day Excursions, Cultural Heritage"
                    value={categoryFormData.name}
                    onChange={(e) => {
                      const newName = e.target.value;
                      setCategoryFormData((prev) => ({
                        ...prev,
                        name: newName,
                        // auto-slug if not explicitly editing a custom slug
                        slug: !editingCategory ? slugify(newName) : prev.slug,
                      }));
                    }}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Slug / URL Identifier
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. wildlife-safaris, day-excursions"
                    value={categoryFormData.slug}
                    onChange={(e) =>
                      setCategoryFormData((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] font-mono text-xs text-[#202124]"
                  />
                  <p className="text-[10px] text-[#5F6368] mt-1">
                    Used as the unique internal identifier and URL parameter.
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Short description highlighting this category for travelers..."
                    value={categoryFormData.description}
                    onChange={(e) =>
                      setCategoryFormData((prev) => ({ ...prev, description: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                  />
                </div>

                {/* Display Order & Active */}
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#F1F3F4]">
                  <div>
                    <label className="block font-semibold text-[#202124] mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={categoryFormData.displayOrder}
                      onChange={(e) =>
                        setCategoryFormData((prev) => ({
                          ...prev,
                          displayOrder: parseInt(e.target.value) || 1,
                        }))
                      }
                      className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  <div className="flex flex-col justify-end">
                    <label className="flex items-center gap-2 cursor-pointer py-2">
                      <input
                        type="checkbox"
                        checked={categoryFormData.isActive}
                        onChange={(e) =>
                          setCategoryFormData((prev) => ({
                            ...prev,
                            isActive: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 text-[#1A73E8] rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                      <span className="font-semibold text-xs text-[#202124]">
                        Active (Visible in App)
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Sticky Modal Footer */}
              <div className="px-5 py-3 border-t border-[#DADCE0] bg-[#F8F9FA] flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-4 py-2 border border-[#DADCE0] text-[#3C4043] hover:bg-[#E8EAED] rounded-lg text-xs font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingCategory}
                  className="px-4 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  {isSavingCategory && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingCategory ? "Save Changes" : "Create Category"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* MODAL 2: CREATE / EDIT TOUR (100% RESPONSIVE, NO PRICE INPUTS)         */}
      {/* ====================================================================== */}
      {tourModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-[#DADCE0]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between shrink-0 bg-[#F8F9FA]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#E8F0FE] flex items-center justify-center text-[#1A73E8]">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#202124]">
                    {editingPackage ? "Edit Tour Package" : "Create New Tour Package"}
                  </h2>
                  <p className="text-[11px] text-[#5F6368]">
                    Configure tour details, category, itinerary, vehicle type, and R2 media.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTourModalOpen(false)}
                className="p-1 text-[#5F6368] hover:text-[#202124] hover:bg-[#E8EAED] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Scrollable Form */}
            <form onSubmit={handleSaveTour} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
                {/* 1. Category Selection & Title */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-1 border-b border-[#F1F3F4]">
                    <span className="w-5 h-5 rounded-full bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center font-bold text-[10px]">
                      1
                    </span>
                    <h3 className="font-bold text-xs text-[#202124] uppercase tracking-wider">
                      Tour Category & Title
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Category Selection Dropdown */}
                    <div className="md:col-span-1">
                      <label className="block font-semibold text-[#202124] mb-1">
                        Select Category <span className="text-red-500">*</span>
                      </label>
                      <select
                        required
                        value={tourFormData.category}
                        onChange={(e) => {
                          const selectedSlug = e.target.value;
                          const matched = categories.find(
                            (c) => c.slug === selectedSlug || c.name === selectedSlug || c.id === selectedSlug
                          );
                          setTourFormData((prev) => ({
                            ...prev,
                            category: matched ? matched.slug : selectedSlug,
                            categoryLabel: matched ? matched.name : selectedSlug,
                          }));
                        }}
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] bg-white text-[#202124] font-medium"
                      >
                        <option value="">-- Choose Category --</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.slug}>
                            {cat.name} {!cat.active ? "(Hidden)" : ""}
                          </option>
                        ))}
                        {tourFormData.category &&
                          !categories.some((c) => c.slug === tourFormData.category) && (
                            <option value={tourFormData.category}>
                              {tourFormData.categoryLabel || tourFormData.category}
                            </option>
                          )}
                      </select>
                      {categories.length === 0 && (
                        <p className="text-[10px] text-amber-600 mt-1">
                          No categories yet. Click "Tour Categories" tab to declare categories.
                        </p>
                      )}
                    </div>

                    {/* Title */}
                    <div className="md:col-span-2">
                      <label className="block font-semibold text-[#202124] mb-1">
                        Tour Package Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Wild Sri Lanka Leopard & Elephant Safari"
                        value={tourFormData.title}
                        onChange={(e) => {
                          const newTitle = e.target.value;
                          setTourFormData((prev) => ({
                            ...prev,
                            title: newTitle,
                            slug: !editingPackage ? slugify(newTitle) : prev.slug,
                          }));
                        }}
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                      />
                    </div>
                  </div>

                  {/* Slug & Badge */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <label className="block font-semibold text-[#202124] mb-1">
                        Slug (URL identifier)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. wild-sri-lanka-safari"
                        value={tourFormData.slug}
                        onChange={(e) =>
                          setTourFormData((prev) => ({ ...prev, slug: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] font-mono text-xs text-[#202124]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#202124] mb-1">
                        Highlight Badge
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Most Popular, Best Seller"
                        value={tourFormData.badgeText}
                        onChange={(e) =>
                          setTourFormData((prev) => ({ ...prev, badgeText: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Duration, Vehicle & Capacity */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-1 border-b border-[#F1F3F4]">
                    <span className="w-5 h-5 rounded-full bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center font-bold text-[10px]">
                      2
                    </span>
                    <h3 className="font-bold text-xs text-[#202124] uppercase tracking-wider">
                      Tour Duration, Vehicle & Capacity
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Duration / Days */}
                    <div>
                      <label className="block font-semibold text-[#202124] mb-1">
                        Duration / Days <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Full Day, 3 Days / 2 Nights"
                        value={tourFormData.days}
                        onChange={(e) =>
                          setTourFormData((prev) => ({ ...prev, days: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                      />
                    </div>

                    {/* Pax / Capacity */}
                    <div>
                      <label className="block font-semibold text-[#202124] mb-1">
                        Passenger Capacity
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 1 – 6 Travelers (Private)"
                        value={tourFormData.pax}
                        onChange={(e) =>
                          setTourFormData((prev) => ({ ...prev, pax: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                      />
                    </div>

                    {/* Vehicle Type */}
                    <div>
                      <label className="block font-semibold text-[#202124] mb-1">
                        Dedicated Vehicle
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Luxury 4x4 Safari Jeep / VIP Van"
                        value={tourFormData.vehicleType}
                        onChange={(e) =>
                          setTourFormData((prev) => ({ ...prev, vehicleType: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                      />
                    </div>
                  </div>

                  {/* Route & Destination */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-[#202124] mb-1">
                        Tour Route Circuit
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Airport → Sigiriya → Dambulla → Kandy → Colombo"
                        value={tourFormData.route}
                        onChange={(e) =>
                          setTourFormData((prev) => ({ ...prev, route: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#202124] mb-1">
                        Primary Region / Location
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Yala National Park & Southern Wildlife Coast"
                        value={tourFormData.locationName}
                        onChange={(e) =>
                          setTourFormData((prev) => ({ ...prev, locationName: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Media & Cloudflare R2 Uploads */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-1 border-b border-[#F1F3F4]">
                    <span className="w-5 h-5 rounded-full bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center font-bold text-[10px]">
                      3
                    </span>
                    <h3 className="font-bold text-xs text-[#202124] uppercase tracking-wider">
                      Media (Cloudflare R2 & 4K YouTube)
                    </h3>
                  </div>

                  {/* Cover Image */}
                  <ImageUploadInput
                    label="Cover Image (R2 Upload)"
                    required
                    folder="tours/cover"
                    value={tourFormData.imageUrl}
                    onChange={(url) => setTourFormData((prev) => ({ ...prev, imageUrl: url }))}
                    helperText="High-res banner photo for cards and headers."
                  />

                  {/* Multi-Photo Gallery */}
                  <MultiImageUploadInput
                    label="Tour Photo Gallery (Multi-Upload R2)"
                    folder="tours/gallery"
                    value={tourFormData.galleryImages || ""}
                    onChange={(urls) =>
                      setTourFormData((prev) => ({ ...prev, galleryImages: urls }))
                    }
                    helperText="Upload multiple tour destination photos. Stored directly on Cloudflare R2."
                  />

                  {/* YouTube 4K Video URL */}
                  <div>
                    <label className="block font-semibold text-[#202124] mb-1">
                      YouTube 4K Video URL (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. https://www.youtube.com/watch?v=..."
                      value={tourFormData.youtubeVideoUrl}
                      onChange={(e) =>
                        setTourFormData((prev) => ({ ...prev, youtubeVideoUrl: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                    {getYouTubeVideoId(tourFormData.youtubeVideoUrl) && (
                      <div className="mt-2 rounded-lg overflow-hidden border border-[#DADCE0] aspect-video max-w-sm">
                        <iframe
                          className="w-full h-full"
                          src={`https://www.youtube.com/embed/${getYouTubeVideoId(
                            tourFormData.youtubeVideoUrl
                          )}`}
                          title="Tour Preview"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Overview & Description */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-1 border-b border-[#F1F3F4]">
                    <span className="w-5 h-5 rounded-full bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center font-bold text-[10px]">
                      4
                    </span>
                    <h3 className="font-bold text-xs text-[#202124] uppercase tracking-wider">
                      Tour Overview
                    </h3>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#202124] mb-1">
                      Experience Description
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Immersive description detailing what makes this private excursion special..."
                      value={tourFormData.overview}
                      onChange={(e) =>
                        setTourFormData((prev) => ({ ...prev, overview: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>
                </div>

                {/* 5. Inclusions List Builder */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-1 border-b border-[#F1F3F4]">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center font-bold text-[10px]">
                        5
                      </span>
                      <h3 className="font-bold text-xs text-[#202124] uppercase tracking-wider">
                        Included Services & Perks ({inclusionsList.length})
                      </h3>
                    </div>
                  </div>

                  {/* Add Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. VIP Airport Fast-Track Reception..."
                      value={inclusionInput}
                      onChange={(e) => setInclusionInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddInclusion();
                        }
                      }}
                      className="flex-1 px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                    <button
                      type="button"
                      onClick={handleAddInclusion}
                      className="px-3 py-2 bg-[#F1F3F4] hover:bg-[#E8EAED] text-[#202124] rounded-lg font-semibold cursor-pointer shrink-0"
                    >
                      Add Item
                    </button>
                  </div>

                  {/* List */}
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {inclusionsList.map((inc, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between px-3 py-1.5 bg-[#F8F9FA] rounded-md border border-[#DADCE0] text-[11px]"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{inc}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveInclusion(idx)}
                          className="text-[#9AA0A6] hover:text-[#D93025] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6. Itinerary Day-by-Day Builder */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-1 border-b border-[#F1F3F4]">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center font-bold text-[10px]">
                        6
                      </span>
                      <h3 className="font-bold text-xs text-[#202124] uppercase tracking-wider">
                        Day-by-Day Itinerary ({itinerarySteps.length} Days)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddItineraryStep}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Day</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {itinerarySteps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-[#F8F9FA] rounded-lg border border-[#DADCE0] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-[#1A73E8] text-white rounded">
                            Day {step.day}
                          </span>
                          <input
                            type="text"
                            placeholder="Day highlight title (e.g. Sigiriya Rock & Dambulla Cave)"
                            value={step.title}
                            onChange={(e) =>
                              handleUpdateItineraryStep(idx, "title", e.target.value)
                            }
                            className="flex-1 px-2.5 py-1 text-xs border border-[#DADCE0] rounded bg-white text-[#202124] font-medium"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveItineraryStep(idx)}
                            className="text-[#9AA0A6] hover:text-[#D93025] p-1 cursor-pointer"
                            title="Remove Day"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Activities, scenic stops, lunch and evening relaxation..."
                          value={step.desc}
                          onChange={(e) =>
                            handleUpdateItineraryStep(idx, "desc", e.target.value)
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-[#DADCE0] rounded bg-white text-[#202124]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7. Display Order & Active */}
                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#F1F3F4]">
                  <div>
                    <label className="block font-semibold text-[#202124] mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={tourFormData.displayOrder}
                      onChange={(e) =>
                        setTourFormData((prev) => ({
                          ...prev,
                          displayOrder: parseInt(e.target.value) || 1,
                        }))
                      }
                      className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  <div className="flex flex-col justify-end">
                    <label className="flex items-center gap-2 cursor-pointer py-2">
                      <input
                        type="checkbox"
                        checked={tourFormData.isActive}
                        onChange={(e) =>
                          setTourFormData((prev) => ({
                            ...prev,
                            isActive: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 text-[#1A73E8] rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                      <span className="font-semibold text-xs text-[#202124]">
                        Active (Visible in App)
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Sticky Modal Footer */}
              <div className="px-6 py-3 border-t border-[#DADCE0] bg-[#F8F9FA] flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setTourModalOpen(false)}
                  className="px-4 py-2 border border-[#DADCE0] text-[#3C4043] hover:bg-[#E8EAED] rounded-lg text-xs font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingTour}
                  className="px-5 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  {isSavingTour && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingPackage ? "Save Tour" : "Create Tour"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* MODAL 3: PREVIEW TOUR                                                  */}
      {/* ====================================================================== */}
      {previewPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-[#DADCE0]">
            <div className="px-5 py-4 border-b border-[#DADCE0] flex items-center justify-between shrink-0 bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#1A73E8]" />
                <h3 className="font-bold text-sm text-[#202124]">Tour Preview</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPackage(null)}
                className="p-1 text-[#5F6368] hover:text-[#202124] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Cover Banner */}
              <div className="h-52 w-full rounded-xl overflow-hidden bg-gray-100 relative">
                {previewPackage.imageUrl && (
                  <img
                    src={previewPackage.imageUrl}
                    alt={previewPackage.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#1A73E8] text-white">
                    {previewPackage.categoryLabel || previewPackage.category}
                  </span>
                  {previewPackage.badgeText && (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-white">
                      {previewPackage.badgeText}
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Metadata */}
              <div>
                <h2 className="text-lg font-bold text-[#202124]">
                  {previewPackage.title}
                </h2>
                {previewPackage.route && (
                  <p className="text-xs text-[#5F6368] mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#1A73E8]" />
                    {previewPackage.route}
                  </p>
                )}
              </div>

              {/* Specs Pills */}
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 bg-[#F8F9FA] rounded-lg border border-[#DADCE0] text-center">
                  <Clock className="w-4 h-4 text-[#1A73E8] mx-auto mb-1" />
                  <span className="text-[10px] text-[#5F6368] block">Duration</span>
                  <span className="font-bold text-xs text-[#202124]">
                    {previewPackage.days}
                  </span>
                </div>
                <div className="p-2.5 bg-[#F8F9FA] rounded-lg border border-[#DADCE0] text-center">
                  <Users className="w-4 h-4 text-[#1A73E8] mx-auto mb-1" />
                  <span className="text-[10px] text-[#5F6368] block">Capacity</span>
                  <span className="font-bold text-xs text-[#202124]">
                    {previewPackage.pax || "Private Group"}
                  </span>
                </div>
                <div className="p-2.5 bg-[#F8F9FA] rounded-lg border border-[#DADCE0] text-center">
                  <Car className="w-4 h-4 text-[#1A73E8] mx-auto mb-1" />
                  <span className="text-[10px] text-[#5F6368] block">Vehicle</span>
                  <span className="font-bold text-xs text-[#202124] truncate block">
                    {previewPackage.vehicleType || "VIP Chauffeur"}
                  </span>
                </div>
              </div>

              {/* Overview */}
              {previewPackage.overview && (
                <div>
                  <h4 className="font-bold text-xs text-[#202124] mb-1">Overview</h4>
                  <p className="text-[#3C4043] leading-relaxed whitespace-pre-line">
                    {previewPackage.overview}
                  </p>
                </div>
              )}

              {/* Video */}
              {getYouTubeVideoId(previewPackage.youtubeVideoUrl) && (
                <div>
                  <h4 className="font-bold text-xs text-[#202124] mb-1">4K Tour Video</h4>
                  <div className="aspect-video rounded-xl overflow-hidden border border-[#DADCE0]">
                    <iframe
                      className="w-full h-full"
                      src={`https://www.youtube.com/embed/${getYouTubeVideoId(
                        previewPackage.youtubeVideoUrl
                      )}`}
                      title="Tour Video"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#DADCE0] bg-[#F8F9FA] flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewPackage(null)}
                className="px-4 py-2 bg-[#1A73E8] text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* DELETE CATEGORY CONFIRMATION MODAL                                    */}
      {/* ====================================================================== */}
      <ConfirmationModal
        isOpen={!!deleteCategoryTarget}
        onClose={() => setDeleteCategoryTarget(null)}
        onConfirm={handleConfirmDeleteCategory}
        title="Delete Tour Category"
        message={
          <div>
            <p>
              Are you sure you want to delete the category{" "}
              <strong>"{deleteCategoryTarget?.name}"</strong>?
            </p>
            <p className="text-xs text-rose-600 mt-2 font-medium">
              Tours assigned to this category will keep their current records, but this category
              will no longer be selectable in filters.
            </p>
          </div>
        }
        confirmText="Delete Category"
        variant="danger"
        isLoading={isDeletingCategory}
      />

      {/* ====================================================================== */}
      {/* DELETE TOUR CONFIRMATION MODAL                                        */}
      {/* ====================================================================== */}
      <ConfirmationModal
        isOpen={!!deleteTourTarget}
        onClose={() => setDeleteTourTarget(null)}
        onConfirm={handleConfirmDeleteTour}
        title="Delete Tour Package"
        message={`Are you sure you want to delete "${deleteTourTarget?.title}"? This action cannot be undone.`}
        confirmText="Delete Tour"
        variant="danger"
        isLoading={isDeletingTour}
      />
    </div>
  );
}

// Backward-compatible export
export const PackageManager = TourPackageManager;
