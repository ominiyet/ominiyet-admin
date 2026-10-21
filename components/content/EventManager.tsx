"use client";

import React, { useState, useEffect } from "react";
import {
  eventService,
  IslandEvent,
  IslandEventFormData,
} from "../../service/eventService";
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
  Calendar,
  MapPin,
  CheckSquare,
  Square,
  Globe,
  Tag,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

interface ApiHolidayItem {
  uid: string;
  summary: string;
  categories: string[];
  start: string;
  end: string;
}

function getYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export const EventManager: React.FC = () => {
  const [events, setEvents] = useState<IslandEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Direct sync loading
  const [syncingApi, setSyncingApi] = useState(false);

  // API Picker modal state
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [loadingApiHolidays, setLoadingApiHolidays] = useState(false);
  const [apiHolidays, setApiHolidays] = useState<ApiHolidayItem[]>([]);
  const [selectedUids, setSelectedUids] = useState<Set<string>>(new Set());
  const [pickerFilter, setPickerFilter] = useState<"ALL" | "POYA" | "FESTIVAL" | "HOLIDAY">("ALL");
  const [importingHolidays, setImportingHolidays] = useState(false);

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<IslandEvent | null>(null);
  const [formData, setFormData] = useState<IslandEventFormData>({
    slug: "",
    title: "",
    dateText: "",
    eventDate: "",
    endDate: "",
    category: "FESTIVAL",
    badgeText: "",
    icon: "🎉",
    description: "",
    location: "",
    imageUrl: "",
    youtubeVideoUrl: "",
    details: "",
    displayOrder: 1,
    isActive: true,
  });

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const data = await eventService.getAllEvents();
      setEvents(data);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4500);
  };

  // Direct 1-Click Sync
  const handleDirectSync = async () => {
    try {
      setSyncingApi(true);
      const updated = await eventService.syncSriLankaCalendar(2026);
      setEvents(updated);
      showStatus("success", "Successfully synchronized Sri Lanka 2026 Calendar & Poya Days!");
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to sync calendar from API.");
    } finally {
      setSyncingApi(false);
    }
  };

  // Open Interactive API Picker
  const handleOpenApiPicker = async () => {
    setIsPickerOpen(true);
    setLoadingApiHolidays(true);
    try {
      const res = await fetch("https://raw.githubusercontent.com/Dilshan-H/srilanka-holidays/main/json/2026.json");
      if (!res.ok) throw new Error("Could not fetch Sri Lanka calendar from API");
      const list: ApiHolidayItem[] = await res.json();
      setApiHolidays(list);
      // Preselect major special celebrations & poya days
      const defaults = new Set<string>();
      list.forEach((h) => {
        const isPoya = h.summary.toLowerCase().includes("poya");
        const isMajor =
          h.summary.toLowerCase().includes("new year") ||
          h.summary.toLowerCase().includes("thai pongal") ||
          h.summary.toLowerCase().includes("sivarathri") ||
          h.summary.toLowerCase().includes("vesak") ||
          h.summary.toLowerCase().includes("poson") ||
          h.summary.toLowerCase().includes("deepavali") ||
          h.summary.toLowerCase().includes("christmas");
        if (isPoya || isMajor) {
          defaults.add(h.uid);
        }
      });
      setSelectedUids(defaults);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load calendar from API.");
    } finally {
      setLoadingApiHolidays(false);
    }
  };

  const toggleSelectUid = (uid: string) => {
    setSelectedUids((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
  };

  const handleSelectAll = (select: boolean) => {
    if (!select) {
      setSelectedUids(new Set());
    } else {
      setSelectedUids(new Set(apiHolidays.map((h) => h.uid)));
    }
  };

  const handleSelectOnlyPoya = () => {
    const poyas = new Set<string>();
    apiHolidays.forEach((h) => {
      if (h.summary.toLowerCase().includes("poya")) {
        poyas.add(h.uid);
      }
    });
    setSelectedUids(poyas);
  };

  const handleImportSelectedHolidays = async () => {
    const selected = apiHolidays.filter((h) => selectedUids.has(h.uid));
    if (selected.length === 0) {
      showStatus("error", "Please select at least one day to import.");
      return;
    }

    try {
      setImportingHolidays(true);
      for (const item of selected) {
        const isPoya = item.summary.toLowerCase().includes("poya");
        const isNewYear = item.summary.toLowerCase().includes("new year");
        const isThaiPongal = item.summary.toLowerCase().includes("thai pongal");
        const isSivarathri = item.summary.toLowerCase().includes("sivarathri");
        const isVesak = item.summary.toLowerCase().includes("vesak");
        const isDeepavali = item.summary.toLowerCase().includes("deepavali");
        const isChristmas = item.summary.toLowerCase().includes("christmas");
        const isIndependence = item.summary.toLowerCase().includes("independence");

        const category = isPoya ? "POYA" : isIndependence ? "HOLIDAY" : "FESTIVAL";
        const icon = isPoya ? "🌕" : isNewYear ? "🎆" : isThaiPongal ? "🌾" : isSivarathri ? "🔱" : isVesak ? "🏮" : isDeepavali ? "🪔" : isChristmas ? "🎄" : "🎉";
        const badge = isPoya ? "Poya Full Moon" : isNewYear ? "National Holiday" : isVesak ? "Vesak Festival" : isDeepavali ? "Festival of Lights" : "Cultural Heritage";
        const location = isPoya ? "Island-wide · Temples" : "Island-wide";

        const startParts = item.start.split("-");
        const dateObj = new Date(parseInt(startParts[0]), parseInt(startParts[1]) - 1, parseInt(startParts[2]));
        const monthName = dateObj.toLocaleString("en-US", { month: "long" });
        const dateText = `${monthName} ${dateObj.getDate()}, ${startParts[0]}`;

        let description = `${item.summary} — celebrated across Sri Lanka with sacred observances and rich community festivities.`;
        let etiquette = "Visitor Guidance: Modest attire is appreciated. Public transport and state institutions may observe holiday hours.";

        if (isPoya) {
          description = `${item.summary} is a sacred full moon holiday in Sri Lanka. White-clad devotees visit Buddhist temples across the island for silent meditation, lotus flower offerings, and pirith chanting.`;
          etiquette = "Visitor Etiquette: Alcohol sales and meat butchering are strictly prohibited across Sri Lanka by law on all Poya days. Foreign tourists are warmly welcomed into temples. Please wear white clothing covering shoulders and knees, and remove footwear and headwear before entering sacred temple courtyards.";
        } else if (isNewYear) {
          description = "The island's grandest national cultural celebration marking the astronomical transition of the sun from Pisces to Aries. Celebrated with auspicious timings (nekath), boiling milk in earthen pots, kiribath, and festive village games.";
          etiquette = "Visitor Guidance: Most shops and businesses observe holiday closures. Visitors are warmly welcomed to taste traditional sweetmeats (kavum, kokis, athirasa) and join community celebration games.";
        } else if (isVesak) {
          description = "Sri Lanka's most radiant festival commemorating Buddha's Birth, Enlightenment, and Parinirvana. Whole cities transform into illuminated wonderlands of giant pandols (thorana), handmade lanterns, and free food stalls (dansal).";
          etiquette = "Visitor Experience: Join the luminous Vesak walks along Colombo's Beira Lake and Bauddhaloka Mawatha. Free community food stalls (dansal) offering sweet tea, ice cream, and rice packets are open to all visitors with gracious warmth.";
        }

        const slug = `${item.summary.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-2026`;

        await eventService.createEvent({
          slug,
          title: item.summary,
          dateText,
          eventDate: item.start,
          endDate: item.end,
          category,
          badgeText: badge,
          icon,
          description,
          location,
          details: etiquette,
          displayOrder: events.length + 1,
          isActive: true,
        });
      }

      showStatus("success", `Successfully imported ${selected.length} special days into the system!`);
      setIsPickerOpen(false);
      fetchEvents();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to import selected days.");
    } finally {
      setImportingHolidays(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormData({
      slug: "",
      title: "",
      dateText: "2026",
      eventDate: "",
      endDate: "",
      category: "FESTIVAL",
      badgeText: "",
      icon: "🎉",
      description: "",
      location: "Island-wide",
      imageUrl: "",
      youtubeVideoUrl: "",
      details: "",
      displayOrder: events.length + 1,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (evt: IslandEvent) => {
    setEditingEvent(evt);
    setFormData({
      slug: evt.slug,
      title: evt.title,
      dateText: evt.dateText,
      eventDate: evt.eventDate || "",
      endDate: evt.endDate || "",
      category: evt.category || "FESTIVAL",
      badgeText: evt.badgeText || "",
      icon: evt.icon,
      description: evt.description,
      location: evt.location,
      imageUrl: evt.imageUrl || "",
      youtubeVideoUrl: evt.youtubeVideoUrl || "",
      details: evt.details || "",
      displayOrder: evt.displayOrder,
      isActive: evt.active,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showStatus("error", "Event title is required.");
      return;
    }
    if (!formData.dateText.trim()) {
      showStatus("error", "Date / Timing text (e.g. July - August 2026) is required.");
      return;
    }
    if (!formData.location.trim()) {
      showStatus("error", "Location / Region is required.");
      return;
    }
    if (!formData.description.trim()) {
      showStatus("error", "Short description is required.");
      return;
    }

    try {
      if (editingEvent) {
        await eventService.updateEvent(editingEvent.id, formData);
        showStatus("success", `Event "${formData.title}" updated successfully.`);
      } else {
        await eventService.createEvent(formData);
        showStatus("success", `Event "${formData.title}" created successfully.`);
      }
      setIsDialogOpen(false);
      fetchEvents();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save event.");
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      await eventService.toggleActive(id);
      setEvents((prev) =>
        prev.map((e) => (e.id === id ? { ...e, active: !currentActive } : e))
      );
      showStatus("success", "Event visibility toggled.");
    } catch (err: any) {
      showStatus("error", "Failed to toggle status.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await eventService.deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      setDeleteConfirmId(null);
      showStatus("success", "Event deleted.");
    } catch (err: any) {
      showStatus("error", "Failed to delete event.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === events.length - 1)
    ) {
      return;
    }
    const newIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...events];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(newIndex, 0, moved);

    setEvents(reordered);
    try {
      await eventService.reorderEvents(reordered.map((e) => e.id));
      showStatus("success", "Order updated.");
    } catch {
      showStatus("error", "Failed to reorder events.");
      fetchEvents();
    }
  };

  const filtered = events.filter((e) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !searchQuery ||
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q) ||
      e.dateText.toLowerCase().includes(q);

    const matchCategory =
      selectedCategory === "ALL" ||
      (e.category && e.category.toUpperCase() === selectedCategory.toUpperCase());

    return matchSearch && matchCategory;
  });

  const previewVideoId = getYouTubeVideoId(formData.youtubeVideoUrl);

  const filteredApiHolidays = apiHolidays.filter((h) => {
    if (pickerFilter === "POYA") return h.summary.toLowerCase().includes("poya");
    if (pickerFilter === "FESTIVAL")
      return (
        h.summary.toLowerCase().includes("new year") ||
        h.summary.toLowerCase().includes("thai pongal") ||
        h.summary.toLowerCase().includes("sivarathri") ||
        h.summary.toLowerCase().includes("vesak") ||
        h.summary.toLowerCase().includes("poson") ||
        h.summary.toLowerCase().includes("deepavali") ||
        h.summary.toLowerCase().includes("christmas") ||
        h.summary.toLowerCase().includes("id-ul")
      );
    if (pickerFilter === "HOLIDAY") return !h.summary.toLowerCase().includes("poya");
    return true;
  });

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

      {/* Header with Sri Lanka API Tools */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF6500]/10 text-[#FF6500] uppercase tracking-wider">
              Sri Lanka Island Events & Calendar 2026
            </span>
            <span className="text-xs text-gray-500">• {events.length} Events Total</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E] mt-1 tracking-tight">
            Plan Around Sri Lanka&apos;s Celebrations
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Pick special days directly from Sri Lanka Calendar API, manage Poya moon dates, cultural festivals, YouTube videos, and foreigner guidelines.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Pick Special Days Button */}
          <button
            onClick={handleOpenApiPicker}
            className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Browse official Sri Lanka Calendar API and pick special days"
          >
            <Globe className="w-3.5 h-3.5 text-amber-600" />
            <span>Pick Special Days (API)</span>
          </button>

          {/* Quick 1-Click Sync Button */}
          <button
            onClick={handleDirectSync}
            disabled={syncingApi}
            className="px-3.5 py-2 rounded-xl bg-[#1A7A6E]/10 hover:bg-[#1A7A6E]/20 text-[#1A7A6E] border border-[#1A7A6E]/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            title="Auto-sync Sri Lanka 2026 Calendar & Poya Days"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingApi ? "animate-spin" : ""}`} />
            <span>{syncingApi ? "Syncing..." : "Sync 2026 Calendar"}</span>
          </button>

          {/* Add Manual Event */}
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-[#FF6500] hover:bg-[#e05900] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Category Pills & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs space-y-3">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {[
            { id: "ALL", label: "All Events" },
            { id: "POYA", label: "🌕 Poya Days" },
            { id: "FESTIVAL", label: "🎆 Cultural Festivals" },
            { id: "CULTURE", label: "🎭 Pageants & Heritage" },
            { id: "WILDLIFE", label: "🐘 Wildlife Gatherings" },
            { id: "SURFING", label: "🌊 Surfing Seasons" },
            { id: "HOLIDAY", label: "🇱🇰 National Holidays" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-[#1A1A2E] text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search celebrations by name, location, dates, or details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs text-gray-500 hover:text-gray-700 font-medium px-2 py-1"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Events List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-6 h-6 text-[#FF6500] animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500">Loading festival events...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Sparkles className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-700">No events found</p>
            <p className="text-xs text-gray-400 mt-1">
              Click &quot;Pick Special Days (API)&quot; or &quot;Sync 2026 Calendar&quot; to fetch official Sri Lanka celebrations.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map((evt, idx) => (
              <div
                key={evt.id}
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

                  {/* Thumbnail / Icon */}
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-[#1E293B] border border-gray-200 shrink-0 flex items-center justify-center text-2xl">
                    {evt.imageUrl ? (
                      <img
                        src={evt.imageUrl}
                        alt={evt.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{evt.icon || "🎉"}</span>
                    )}
                    {evt.youtubeVideoUrl && (
                      <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs">
                        <Play className="w-2.5 h-2.5 fill-white ml-0.5" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base">{evt.icon}</span>
                      <h3 className="text-sm font-bold text-[#1A1A2E] truncate">
                        {evt.title}
                      </h3>
                      {evt.category && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1A7A6E]/15 text-[#1A7A6E] border border-[#1A7A6E]/20">
                          {evt.category}
                        </span>
                      )}
                      {evt.badgeText && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {evt.badgeText}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5" />
                        {evt.eventDate ? evt.eventDate : evt.dateText}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                      {evt.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1 text-[#FF6500] font-medium">
                        <MapPin className="w-3 h-3" />
                        {evt.location}
                      </span>
                      {evt.youtubeVideoUrl && (
                        <span className="flex items-center gap-1 text-red-600 font-medium">
                          <Video className="w-3 h-3" />
                          YouTube Trailer
                        </span>
                      )}
                      {evt.details && (
                        <span className="text-gray-500 flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          Tourist Etiquette Included
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <button
                    onClick={() => handleToggleActive(evt.id, evt.active)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                      evt.active
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {evt.active ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Visible</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleOpenEdit(evt)}
                    className="p-2 rounded-lg text-gray-500 hover:text-[#1A73E8] hover:bg-blue-50 transition-colors"
                    title="Edit Event & Details"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {deleteConfirmId === evt.id ? (
                    <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg">
                      <button
                        onClick={() => handleDelete(evt.id)}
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
                      onClick={() => setDeleteConfirmId(evt.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete Event"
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

      {/* API Picker Modal: Browse and Pick Special Days */}
      {isPickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full shadow-2xl border border-gray-100 flex flex-col max-h-[92vh] sm:max-h-[88vh] overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
              <div className="pr-3">
                <span className="text-[11px] font-bold text-[#FF6500] uppercase tracking-wider">
                  Official Sri Lanka Calendar API (2026)
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-[#1A1A2E] mt-0.5">
                  Pick Special Days & Import to Calendar
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Select Poya full moon days, cultural festivals, and religious holidays to display on the events calendar.
                </p>
              </div>
              <button
                onClick={() => setIsPickerOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-filters & Quick selection buttons */}
            <div className="px-5 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 shrink-0 bg-gray-50/60">
              <div className="flex items-center gap-1.5 text-xs">
                {(["ALL", "POYA", "FESTIVAL", "HOLIDAY"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setPickerFilter(tab)}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                      pickerFilter === tab
                        ? "bg-[#FF6500] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {tab === "ALL"
                      ? "All Days"
                      : tab === "POYA"
                      ? "🌕 Poya Only"
                      : tab === "FESTIVAL"
                      ? "🎆 Cultural Festivals"
                      : "🏛️ Public Holidays"}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => handleSelectAll(true)}
                  className="text-[#1A73E8] hover:underline font-semibold"
                >
                  Select All
                </button>
                <span className="text-gray-300">|</span>
                <button
                  onClick={handleSelectOnlyPoya}
                  className="text-amber-700 hover:underline font-semibold"
                >
                  Only Poya Days
                </button>
                <span className="text-gray-300">|</span>
                <button
                  onClick={() => handleSelectAll(false)}
                  className="text-gray-500 hover:underline"
                >
                  Deselect All
                </button>
              </div>
            </div>

            {/* List of Holidays from API */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-3 space-y-2">
              {loadingApiHolidays ? (
                <div className="py-20 text-center">
                  <RefreshCw className="w-6 h-6 text-[#FF6500] animate-spin mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Querying Sri Lanka Calendar API for 2026...</p>
                </div>
              ) : filteredApiHolidays.length === 0 ? (
                <div className="py-12 text-center text-gray-500 text-xs">
                  No holidays match this filter.
                </div>
              ) : (
                filteredApiHolidays.map((h) => {
                  const isChecked = selectedUids.has(h.uid);
                  const isPoya = h.summary.toLowerCase().includes("poya");
                  return (
                    <div
                      key={h.uid}
                      onClick={() => toggleSelectUid(h.uid)}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        isChecked
                          ? "bg-amber-50/50 border-amber-300 shadow-2xs"
                          : "bg-white border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          className="text-[#FF6500] shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelectUid(h.uid);
                          }}
                        >
                          {isChecked ? (
                            <CheckSquare className="w-5 h-5 fill-[#FF6500] text-white" />
                          ) : (
                            <Square className="w-5 h-5 text-gray-300" />
                          )}
                        </button>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-base">{isPoya ? "🌕" : "🎉"}</span>
                            <h4 className="text-xs sm:text-sm font-bold text-[#1A1A2E]">
                              {h.summary}
                            </h4>
                            {isPoya && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                Poya Full Moon
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-2">
                            <span>📅 {h.start}</span>
                            <span>• Categories: {h.categories.join(", ")}</span>
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${
                          isChecked
                            ? "bg-[#FF6500] text-white"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {isChecked ? "Selected" : "Add"}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer with Import Button */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-gray-100 flex items-center justify-between shrink-0 bg-gray-50/80">
              <span className="text-xs text-gray-600 font-medium">
                {selectedUids.size} days selected
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200/60 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportSelectedHolidays}
                  disabled={importingHolidays || selectedUids.size === 0}
                  className="px-5 py-2 rounded-xl bg-[#FF6500] hover:bg-[#e05900] text-white text-xs font-bold shadow-md transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {importingHolidays ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Importing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Import Selected ({selectedUids.size})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-gray-100 flex flex-col max-h-[92vh] sm:max-h-[90vh] overflow-hidden">
            {/* Sticky Header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#1A1A2E]">
                  {editingEvent ? "Edit Celebration Event & Details" : "Create New Celebration Event"}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Configure celebration details, cover photo, video, and visitor etiquette.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form id="event-dialog-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Kandy Esala Perahera"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Icon Emoji
                  </label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    placeholder="e.g. 🕯️, 🌕, 🐘"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>
              </div>

              {/* Exact Dates & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Exact Calendar Date (For Calendar Grid)
                  </label>
                  <input
                    type="date"
                    value={formData.eventDate || ""}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.endDate || ""}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Category Type
                  </label>
                  <select
                    value={formData.category || "FESTIVAL"}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500] bg-white"
                  >
                    <option value="POYA">🌕 Poya Full Moon</option>
                    <option value="FESTIVAL">🎆 Cultural Festival</option>
                    <option value="CULTURE">🎭 Heritage & Pageant</option>
                    <option value="WILDLIFE">🐘 Wildlife Gathering</option>
                    <option value="SURFING">🌊 Surfing & Sports</option>
                    <option value="HOLIDAY">🇱🇰 National Holiday</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Date / Timing Display Text *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.dateText}
                    onChange={(e) => setFormData({ ...formData, dateText: e.target.value })}
                    placeholder="e.g. July – August 2026, Every Poya Full Moon, May 31, 2026"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Badge Tag (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.badgeText || ""}
                    onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                    placeholder="e.g. Upcoming, Highlight, Poya Full Moon"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Location / Region *
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Kandy · 10 Nights, Island-wide · Temples, Minneriya · Aug - Sep"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-gray-700">
                    Short Description *
                  </label>
                  <span className="text-[10px] text-gray-400">Brief highlights for card view</span>
                </div>
                <textarea
                  rows={2}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="A short summary of the pageant, festival, or natural gathering..."
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                />
              </div>

              {/* Cover Image Upload (No duplicate label) */}
              <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-200/80">
                <ImageUploadInput
                  label="Event Cover Photo"
                  value={formData.imageUrl || ""}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  placeholder="Upload festival photo or enter image URL"
                />
              </div>

              {/* YouTube Video URL */}
              <div className="bg-red-50/40 p-3.5 rounded-xl border border-red-100">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-gray-800 flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5 text-red-600" />
                    YouTube Tour / Festival Video (Optional)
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
                  <div className="mt-2.5 rounded-lg overflow-hidden border border-gray-200 aspect-video max-h-44 w-full bg-black">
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

              {/* Foreign Tourist Guide & Etiquette */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Foreign Tourist Details & Etiquette (Dress Code, Tickets, Timing)
                </label>
                <textarea
                  rows={4}
                  value={formData.details || ""}
                  onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                  placeholder={`Detailed guidelines for international visitors:\n- Dress code etiquette (e.g. white clothes covering shoulders & knees for Poya & Kandy Perahera)\n- Advance ticket bookings for street viewing seats\n- Photography restrictions and best viewing spots\n- Transportation and crowd tips`}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500] font-mono text-[11px]"
                />
              </div>
            </form>

            {/* Sticky / Pinned Footer (Always visible) */}
            <div className="px-5 py-3.5 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-gray-50/80">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-[#FF6500] focus:ring-0"
                />
                <span className="text-xs font-medium text-gray-700">Display this event on website calendar</span>
              </label>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200/60 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="event-dialog-form"
                  className="px-5 py-2 rounded-xl bg-[#FF6500] hover:bg-[#e05900] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  {editingEvent ? "Save Changes" : "Create Event"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
