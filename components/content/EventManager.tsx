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
  ExternalLink,
  Calendar,
  MapPin,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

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
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<IslandEvent | null>(null);
  const [formData, setFormData] = useState<IslandEventFormData>({
    slug: "",
    title: "",
    dateText: "",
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
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormData({
      slug: "",
      title: "",
      dateText: "2026",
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
      showStatus("error", "Date text (e.g., July - August 2026) is required.");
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
      showStatus("success", "Event status toggled.");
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
    return (
      !searchQuery ||
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q) ||
      e.dateText.toLowerCase().includes(q)
    );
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
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF6500]/10 text-[#FF6500] uppercase tracking-wider">
              Events & Festivals 2026
            </span>
            <span className="text-xs text-gray-500">• {events.length} Festivals</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E] mt-1 tracking-tight">
            Plan Around Sri Lanka&apos;s Celebrations
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage traditional festivals, Poya moon dates, safari migrations, YouTube festival views, and traveler guidelines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchEvents}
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
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search festivals by name, location, dates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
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

      {/* Events Cards / Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-6 h-6 text-[#1A73E8] animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500">Loading festival events...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Sparkles className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-700">No events found</p>
            <p className="text-xs text-gray-400 mt-1">
              {searchQuery ? "Try modifying your search term." : "Click 'Add Event' to create your first celebration."}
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
                  {/* Reorder buttons */}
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

                  {/* Text details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base">{evt.icon}</span>
                      <h3 className="text-sm font-bold text-[#1A1A2E] truncate">
                        {evt.title}
                      </h3>
                      {evt.badgeText && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {evt.badgeText}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5" />
                        {evt.dateText}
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
                          YouTube Video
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
                    title="Edit Event"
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

      {/* Create / Edit Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-[#1A1A2E]">
                {editingEvent ? "Edit Celebration Event" : "Create New Celebration Event"}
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
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Kandy Esala Perahera"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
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
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Date / Timing *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.dateText}
                    onChange={(e) => setFormData({ ...formData, dateText: e.target.value })}
                    placeholder="e.g. July – August 2026, Every Poya Full Moon"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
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
                    placeholder="e.g. Upcoming, Highlight"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Location / Duration *
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Kandy · 10 Nights, Island-wide · Monthly, Minneriya · Aug - Sep"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="A short summary of the pageant, festival, or natural gathering..."
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              {/* Cover Image Upload (Cloudflare R2 without mentioning R2) */}
              <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-200/80">
                <label className="block text-xs font-semibold text-gray-800 mb-2">
                  Event Cover Photo
                </label>
                <ImageUploadInput
                  value={formData.imageUrl || ""}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  placeholder="Upload festival photo or enter image URL"
                />
              </div>

              {/* YouTube Video URL */}
              <div className="bg-red-50/50 p-3.5 rounded-xl border border-red-100">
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

              {/* Foreign Tourist Guide & Etiquette */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Foreign Tourist Details & Etiquette (Dress Code, Tickets, Timing)
                </label>
                <textarea
                  rows={4}
                  value={formData.details || ""}
                  onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                  placeholder="Detailed guidelines for international visitors:
- Dress code etiquette (e.g. white clothes covering shoulders & knees for Poya & Kandy Perahera)
- Advance ticket bookings for street viewing seats
- Photography restrictions and best viewing spots
- Transportation and crowd tips"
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
                  <span className="text-xs font-medium text-gray-700">Display this event on homepage</span>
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
                    {editingEvent ? "Save Changes" : "Create Event"}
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
