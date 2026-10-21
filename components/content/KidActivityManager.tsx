"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  kidActivityService,
  KidActivityItem,
  KidActivityFormData,
} from "../../service/kidActivityService";
import { uploadService } from "../../service/uploadService";
import {
  Smile,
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
  Clock,
  MapPin,
  ShieldAlert,
  Sliders,
  Check,
  Ban,
  Upload,
  Loader2,
  ArrowUp,
  ArrowDown,
  Heart,
  Baby,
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

const CATEGORIES = [
  "Wildlife & Nature",
  "Adventure & Watersports",
  "Culture & Crafts",
  "Sightseeing & Excursions",
  "Beach & Pool Fun",
];

const COMMON_FEATURES = [
  "Certified Family Guide Included",
  "Child Safety Gear & Lifejackets Provided",
  "Complimentary Tropical Fruit Snacks & Juices",
  "Private Air-Conditioned Villa Transport",
  "Hands-on Animal Feeding & Interaction",
  "Interactive Educational Storytelling",
  "Kid-Friendly Pacing & Rest Breaks",
  "Child Souvenir & Certificate of Adventure",
  "First-Aid Equipped Support Team",
  "Sun Protection & Reef-Safe Sunscreen",
];

const COMMON_NOT_ALLOWED = [
  "Children under 6 must be accompanied by an adult",
  "No camera flash photography near wild animals or turtle hatchlings",
  "Keep hands and body inside safari jeeps and vehicles",
  "Lifejackets mandatory during all lagoon and boat excursions",
  "No touching or stepping on live marine corals",
  "No feeding wildlife outside supervised keeper sessions",
  "Comfortable walking shoes and sun protection mandatory",
  "Follow guide and lifeguard instructions at all times",
];

export function KidActivityManager() {
  const [activities, setActivities] = useState<KidActivityItem[]>([]);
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
  const [editingActivity, setEditingActivity] = useState<KidActivityItem | null>(null);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<KidActivityItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Video Upload State
  const [isVideoUploading, setIsVideoUploading] = useState(false);

  // Form State
  const [formData, setFormData] = useState<KidActivityFormData>({
    title: "",
    slug: "",
    subTitle: "",
    category: CATEGORIES[0],
    ageGroup: "All Ages",
    duration: "2 Hours",
    location: "Southern Coast · Near Villa",
    badge: "Most Loved by Kids",
    primaryImage: "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=1200&q=80",
    galleryImages: "",
    videoUrl: "",
    features: "Certified Family Guide Included\nChild Safety Gear & Lifejackets Provided\nComplimentary Tropical Fruit Snacks & Juices",
    notAllowedThings: "Children under 6 must be accompanied by an adult\nNo camera flash photography near wild animals\nFollow guide instructions at all times",
    overview: "",
    displayOrder: 1,
    active: true,
  });

  // Feature & Not Allowed helper inputs
  const [customFeature, setCustomFeature] = useState("");
  const [customNotAllowed, setCustomNotAllowed] = useState("");

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4500);
  };

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const data = await kidActivityService.getAllActivities();
      setActivities(Array.isArray(data) ? data : []);
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to load kid activities.");
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // Filtered Activities
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        act.title.toLowerCase().includes(q) ||
        (act.subTitle && act.subTitle.toLowerCase().includes(q)) ||
        (act.location && act.location.toLowerCase().includes(q)) ||
        (act.badge && act.badge.toLowerCase().includes(q)) ||
        (act.ageGroup && act.ageGroup.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === "ALL" || act.category === selectedCategory;

      const matchesStatus =
        statusFilter === "ALL"
          ? true
          : statusFilter === "ACTIVE"
          ? act.active
          : !act.active;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [activities, searchQuery, selectedCategory, statusFilter]);

  const handleOpenCreate = () => {
    setEditingActivity(null);
    setFormData({
      title: "",
      slug: "",
      subTitle: "",
      category: CATEGORIES[0],
      ageGroup: "All Ages",
      duration: "2 Hours",
      location: "Habaraduwa · 10 mins from Villa",
      badge: "Family Favorite",
      primaryImage: "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=1200&q=80",
      galleryImages: "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=1200&q=80\nhttps://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=80\nhttps://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
      videoUrl: "https://www.youtube.com/watch?v=0h5o4y_e6_8",
      features: "Certified Family Guide Included\nChild Safety Gear & Lifejackets Provided\nComplimentary Tropical Fruit Snacks & Juices\nPrivate Air-Conditioned Villa Transport",
      notAllowedThings: "Children under 6 must be accompanied by an adult\nNo camera flash photography near wild animals\nFollow guide instructions at all times",
      overview: "Safe, joyful, and educational family adventure designed specifically for young travelers. Children learn about local nature and wildlife while accompanied by our attentive private guides.",
      displayOrder: activities.length + 1,
      active: true,
    });
    setCustomFeature("");
    setCustomNotAllowed("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (act: KidActivityItem) => {
    setEditingActivity(act);
    setFormData({
      title: act.title,
      slug: act.slug || slugify(act.title),
      subTitle: act.subTitle || "",
      category: act.category || CATEGORIES[0],
      ageGroup: act.ageGroup || "All Ages",
      duration: act.duration || "2 Hours",
      location: act.location || "",
      badge: act.badge || "",
      primaryImage: act.primaryImage || "",
      galleryImages: act.galleryImages || (act.galleryImageList ? act.galleryImageList.join("\n") : ""),
      videoUrl: act.videoUrl || "",
      features: act.features || (act.featureList ? act.featureList.join("\n") : ""),
      notAllowedThings: act.notAllowedThings || (act.notAllowedList ? act.notAllowedList.join("\n") : ""),
      overview: act.overview || "",
      displayOrder: act.displayOrder ?? 1,
      active: act.active ?? true,
    });
    setCustomFeature("");
    setCustomNotAllowed("");
    setIsModalOpen(true);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!editingActivity) {
      setFormData((prev) => ({
        ...prev,
        title: val,
        slug: slugify(val),
      }));
    } else {
      setFormData((prev) => ({ ...prev, title: val }));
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

  // Features Management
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

  // Not Allowed Management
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
    if (!formData.title.trim()) {
      showAlert("error", "Activity Title is required.");
      return;
    }
    if (!formData.primaryImage.trim()) {
      showAlert("error", "Primary Cover Image is required.");
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingActivity) {
        await kidActivityService.updateActivity(editingActivity.id, formData);
        showAlert("success", `Activity "${formData.title}" updated successfully.`);
      } else {
        await kidActivityService.createActivity(formData);
        showAlert("success", `New activity "${formData.title}" created successfully.`);
      }
      setIsModalOpen(false);
      fetchActivities();
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to save kid activity.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (act: KidActivityItem) => {
    try {
      const updated = await kidActivityService.toggleActive(act.id);
      showAlert(
        "success",
        `Activity "${act.title}" is now ${updated.active ? "visible" : "hidden"}.`
      );
      setActivities((prev) =>
        prev.map((item) =>
          item.id === act.id ? { ...item, active: updated.active } : item
        )
      );
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to update activity status.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await kidActivityService.deleteActivity(deleteTarget.id);
      showAlert("success", `Activity "${deleteTarget.title}" deleted successfully.`);
      setDeleteTarget(null);
      fetchActivities();
    } catch (err: any) {
      showAlert("error", err?.message || "Failed to delete kid activity.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= activities.length) return;

    const newActivities = [...activities];
    const temp = newActivities[index];
    newActivities[index] = newActivities[targetIndex];
    newActivities[targetIndex] = temp;

    setActivities(newActivities);
    try {
      await kidActivityService.reorderActivities(newActivities.map((a) => a.id));
      showAlert("success", "Activity order updated.");
    } catch (err: any) {
      showAlert("error", "Failed to persist order change.");
      fetchActivities();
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
              <Smile className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-[#202124]">
              Kids & Family Experiences Management
            </h1>
          </div>
          <p className="text-xs text-[#5F6368] mt-1 max-w-2xl">
            Booking.com-style management for family and child-friendly adventures. Manage photo galleries, walkthrough video tours, inclusions, age criteria, and safety rules.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={fetchActivities}
            disabled={loading}
            className="p-2 border border-[#DADCE0] rounded-lg text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] transition-colors cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#1A73E8]" : ""}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Kid Activity</span>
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
            placeholder="Search activities, age groups, locations..."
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
            {CATEGORIES.map((cat) => (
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

      {/* ── Activities Grid ── */}
      {loading ? (
        <div className="bg-white rounded-xl border border-[#DADCE0] p-16 text-center shadow-sm">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A73E8] mx-auto mb-3" />
          <p className="text-xs text-[#5F6368]">Loading family experiences...</p>
        </div>
      ) : filteredActivities.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#DADCE0] p-16 text-center shadow-sm">
          <Smile className="w-12 h-12 text-[#BDC1C6] mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#202124]">No Kid Activities Found</h3>
          <p className="text-xs text-[#5F6368] mt-1">
            {searchQuery || selectedCategory !== "ALL" || statusFilter !== "ALL"
              ? "No activities match your search filters."
              : "Get started by adding your first family & kids experience."}
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A73E8] text-white text-xs font-medium rounded-lg hover:bg-[#1557B0] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Activity</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredActivities.map((act, index) => {
            const galleryCount = act.galleryImages
              ? act.galleryImages.split("\n").filter((s) => s.trim().length > 0).length
              : act.galleryImageList?.length || 0;
            const hasVideo = Boolean(act.videoUrl && act.videoUrl.trim().length > 0);

            return (
              <div
                key={act.id}
                className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden flex flex-col shadow-xs hover:shadow-md ${
                  act.active ? "border-[#DADCE0]" : "border-[#E8EAED] opacity-75 bg-[#FAFAFA]"
                }`}
              >
                {/* Image Header with Badges */}
                <div className="relative h-48 w-full bg-[#F1F3F4] overflow-hidden group">
                  <img
                    src={act.primaryImage}
                    alt={act.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Category & Badge */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs border border-white/20">
                      {act.category || "Family Fun"}
                    </span>
                    {act.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF6500] text-white shadow-xs">
                        {act.badge}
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
                        act.active
                          ? "bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6]"
                          : "bg-[#F1F3F4] text-[#5F6368] border border-[#DADCE0]"
                      }`}
                    >
                      {act.active ? "Active" : "Hidden"}
                    </span>
                  </div>

                  {/* Title & Age Pill on Image */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/50 text-amber-300 backdrop-blur-xs border border-white/10 inline-block mb-1">
                      Suitable for: {act.ageGroup || "All Ages"}
                    </span>
                    <h3 className="text-base font-bold truncate leading-tight">
                      {act.title}
                    </h3>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Specs Row */}
                    <div className="flex items-center gap-3 text-xs text-[#3C4043] pb-3 border-b border-[#F1F3F4]">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#1A73E8]" />
                        <span className="font-medium">{act.duration || "2 Hours"}</span>
                      </div>
                      <div className="flex items-center gap-1 truncate max-w-[130px]">
                        <MapPin className="w-3.5 h-3.5 text-[#137333]" />
                        <span className="font-medium truncate">{act.location || "Southern Coast"}</span>
                      </div>
                      <div className="flex items-center gap-1 ml-auto text-[11px] font-semibold text-[#1A73E8] bg-[#E8F0FE] px-2 py-0.5 rounded-full">
                        <span>{act.ageGroup || "All Ages"}</span>
                      </div>
                    </div>

                    {/* Subtitle / Overview */}
                    <p className="text-xs text-[#5F6368] line-clamp-2 mt-2 leading-relaxed">
                      {act.subTitle || act.overview}
                    </p>

                    {/* Features Tags Pill Preview */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      {(act.features || "")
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
                      {(act.features || "").split("\n").length > 3 && (
                        <span className="text-[10px] text-[#80868B] px-1 py-0.5 font-medium">
                          +{(act.features || "").split("\n").length - 3} more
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
                        disabled={index === activities.length - 1}
                        className="p-1 rounded text-[#5F6368] hover:bg-[#F1F3F4] disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleActive(act)}
                        className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          act.active
                            ? "border-[#CEEAD6] text-[#137333] hover:bg-[#E6F4EA]"
                            : "border-[#DADCE0] text-[#5F6368] hover:bg-[#F1F3F4]"
                        }`}
                        title={act.active ? "Hide from website" : "Make visible"}
                      >
                        {act.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(act)}
                        className="p-1.5 rounded-lg border border-[#DADCE0] text-[#1A73E8] hover:bg-[#E8F0FE] hover:border-[#C2E7FF] transition-colors cursor-pointer"
                        title="Edit Activity"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(act)}
                        className="p-1.5 rounded-lg border border-[#DADCE0] text-[#C5221F] hover:bg-[#FCE8E6] hover:border-[#FAD2CF] transition-colors cursor-pointer"
                        title="Delete Activity"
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

      {/* ── Modal: Create / Edit Kid Activity ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between bg-[#F8F9FA] shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-[#E8F0FE] text-[#1A73E8] rounded-lg">
                  <Smile className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#202124]">
                    {editingActivity ? `Edit Activity: ${editingActivity.title}` : "Add New Kid & Family Experience"}
                  </h2>
                  <p className="text-xs text-[#5F6368]">
                    Configure kid specs, photos, video walkthrough, inclusions, and safety guidelines.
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
                  <Baby className="w-4 h-4" />
                  <span>Activity Specifications</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Title */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Activity Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={handleTitleChange}
                      placeholder="e.g. Sea Turtle Hatchery & Baby Release"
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
                      placeholder="e.g. sea-turtle-hatchery-release"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Age Group */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Suitable Age Group
                    </label>
                    <input
                      type="text"
                      value={formData.ageGroup}
                      onChange={(e) => setFormData((prev) => ({ ...prev, ageGroup: e.target.value }))}
                      placeholder="e.g. All Ages, Ages 3+, Ages 5 – 12"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData((prev) => ({ ...prev, duration: e.target.value }))}
                      placeholder="e.g. 2 Hours, Half Day (4 hrs)"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Location / Distance
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                      placeholder="e.g. Habaraduwa · 10 mins from Villa"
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
                      placeholder="e.g. Most Loved by Kids, 100% Safe Waters"
                      className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                    />
                  </div>
                </div>

                {/* Subtitle / Short Description */}
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Subtitle / Summary Card Text
                  </label>
                  <input
                    type="text"
                    value={formData.subTitle}
                    onChange={(e) => setFormData((prev) => ({ ...prev, subTitle: e.target.value }))}
                    placeholder="Short summary displayed on cards..."
                    className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                  />
                </div>

                {/* Overview / Story */}
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Full Overview & Child Experience
                  </label>
                  <textarea
                    rows={4}
                    value={formData.overview}
                    onChange={(e) => setFormData((prev) => ({ ...prev, overview: e.target.value }))}
                    placeholder="Detailed description of what kids and parents will see, learn, and experience..."
                    className="w-full text-xs px-3 py-2 bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8] text-[#202124]"
                  />
                </div>
              </div>

              {/* Section 2: Media Management */}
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
                    value={formData.primaryImage}
                    onChange={(url) => setFormData((prev) => ({ ...prev, primaryImage: url }))}
                  />
                </div>

                {/* Multiple Gallery Photos */}
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Activity Gallery Photos (Upload Many Photos)
                  </label>
                  <p className="text-[11px] text-[#5F6368] mb-2">
                    Upload multiple high-resolution photos showing children participating, natural surroundings, and safety equipment.
                  </p>
                  <MultiImageUploadInput
                    value={formData.galleryImages || ""}
                    onChange={(urls) => setFormData((prev) => ({ ...prev, galleryImages: urls }))}
                  />
                </div>

                {/* Video Walkthrough */}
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

              {/* Section 3: Features & Inclusions */}
              <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#E5E0D8] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
                    <Sparkles className="w-4 h-4" />
                    <span>Inclusions & Features ({currentFeaturesList.length})</span>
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
                    placeholder="Add custom inclusion (e.g. Complimentary Child Binoculars)..."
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

              {/* Section 4: Child Safety Rules & Restrictions */}
              <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#E5E0D8] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Safety Guidelines & Restrictions ({currentNotAllowedList.length})</span>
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
                    placeholder="Add custom rule (e.g. Children must wear water shoes)..."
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
                        checked={formData.active}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            active: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 text-[#1A73E8] rounded border-[#DADCE0]"
                      />
                      <span className="text-xs font-bold text-[#202124]">
                        Publish activity (Visible on website)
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
                  <span>{editingActivity ? "Save Activity Changes" : "Create Kid Activity"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Kid Activity"
        message={`Are you sure you want to remove "${deleteTarget?.title}"? This cannot be undone.`}
        confirmText="Delete Activity"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
