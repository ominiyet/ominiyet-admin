"use client";

import React, { useState, useEffect } from "react";
import {
  seasonService,
  MonthSeason,
  MonthSeasonFormData,
} from "../../service/seasonService";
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
  Sun,
  CloudRain,
  CloudSun,
  Thermometer,
  Cloud,
} from "lucide-react";

const ICON_TYPES = [
  { value: "sun", label: "Sun (Dry / Sunny)", icon: Sun },
  { value: "sun-cloud", label: "Sun & Cloud (Pleasant)", icon: CloudSun },
  { value: "cloud-rain", label: "Cloud & Rain (Monsoon / Rain)", icon: CloudRain },
  { value: "cloud", label: "Cloudy (Overcast)", icon: Cloud },
];

const STATUS_OPTIONS = [
  { value: "BEST", label: "BEST (Peak Season)", color: "bg-emerald-500 text-white" },
  { value: "GOOD", label: "GOOD (Shoulder Season)", color: "bg-amber-500 text-white" },
  { value: "EAST", label: "EAST (East Coast Prime)", color: "bg-orange-500 text-white" },
  { value: "AVERAGE", label: "AVERAGE (Monsoon / Low Crowd)", color: "bg-slate-500 text-white" },
];

export const SeasonManager: React.FC = () => {
  const [seasons, setSeasons] = useState<MonthSeason[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSeason, setEditingSeason] = useState<MonthSeason | null>(null);
  const [formData, setFormData] = useState<MonthSeasonFormData>({
    monthCode: "JAN",
    monthName: "January",
    iconType: "sun",
    temp: "28°C",
    rain: "Low rain",
    status: "BEST",
    badge: "Minimal rain, all regions open",
    climateGuide: "",
    displayOrder: 1,
    isActive: true,
  });

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchSeasons = async () => {
    try {
      setLoading(true);
      const data = await seasonService.getAllSeasons();
      setSeasons(data);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load month season data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeasons();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenEdit = (season: MonthSeason) => {
    setEditingSeason(season);
    setFormData({
      monthCode: season.monthCode,
      monthName: season.monthName,
      iconType: season.iconType,
      temp: season.temp,
      rain: season.rain,
      status: season.status,
      badge: season.badge || "",
      climateGuide: season.climateGuide || "",
      displayOrder: season.displayOrder,
      isActive: season.active,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.monthCode.trim() || !formData.temp.trim()) {
      showStatus("error", "Month code and average temperature are required.");
      return;
    }

    try {
      if (editingSeason) {
        await seasonService.updateSeason(editingSeason.id, formData);
        showStatus("success", `Season for ${formData.monthName} updated successfully.`);
      } else {
        await seasonService.createSeason(formData);
        showStatus("success", `Season for ${formData.monthName} created successfully.`);
      }
      setIsDialogOpen(false);
      fetchSeasons();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save season.");
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      await seasonService.toggleActive(id);
      setSeasons((prev) =>
        prev.map((s) => (s.id === id ? { ...s, active: !currentActive } : s))
      );
      showStatus("success", "Season status updated.");
    } catch (err: any) {
      showStatus("error", "Failed to toggle status.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await seasonService.deleteSeason(id);
      setSeasons((prev) => prev.filter((s) => s.id !== id));
      setDeleteConfirmId(null);
      showStatus("success", "Season deleted.");
    } catch (err: any) {
      showStatus("error", "Failed to delete season.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === seasons.length - 1)
    ) {
      return;
    }
    const newIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...seasons];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(newIndex, 0, moved);

    setSeasons(reordered);
    try {
      await seasonService.reorderSeasons(reordered.map((s) => s.id));
      showStatus("success", "Order updated.");
    } catch {
      showStatus("error", "Failed to reorder seasons.");
      fetchSeasons();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "BEST":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "GOOD":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "EAST":
        return "bg-orange-50 text-orange-700 border-orange-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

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
              When to Visit
            </span>
            <span className="text-xs text-gray-500">• 12 Months Climate Matrix</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E] mt-1 tracking-tight">
            Best Time to Travel Sri Lanka
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Configure month-by-month temperature, rainfall conditions, season status (BEST, GOOD, EAST, AVERAGE), and foreign tourist climate guidance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchSeasons}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => {
              setEditingSeason(null);
              setFormData({
                monthCode: "NEW",
                monthName: "New Month",
                iconType: "sun",
                temp: "29°C",
                rain: "Low rain",
                status: "GOOD",
                badge: "Pleasant climate",
                climateGuide: "",
                displayOrder: seasons.length + 1,
                isActive: true,
              });
              setIsDialogOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#1A73E8] hover:bg-[#1557b0] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Month</span>
          </button>
        </div>
      </div>

      {/* Grid of 12 Months */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-6 h-6 text-[#1A73E8] animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500">Loading climate calendar...</p>
          </div>
        ) : seasons.length === 0 ? (
          <div className="py-16 text-center">
            <Sparkles className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-700">No monthly data found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 p-4">
            {seasons.map((season, idx) => (
              <div
                key={season.id}
                className={`relative rounded-2xl p-4 flex flex-col justify-between border transition-all ${
                  season.status === "BEST"
                    ? "bg-[#0E2027] text-white border-emerald-600/40"
                    : season.status === "EAST"
                    ? "bg-[#1E1B18] text-white border-orange-500/40"
                    : season.status === "GOOD"
                    ? "bg-[#1A1C23] text-white border-amber-500/40"
                    : "bg-[#16181D] text-white border-gray-700/40"
                }`}
              >
                {/* Top: Month & Reorder */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold tracking-wider text-gray-200">
                    {season.monthCode}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => handleMoveOrder(idx, "up")}
                      disabled={idx === 0}
                      className="p-0.5 text-gray-400 hover:text-white disabled:opacity-20"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleMoveOrder(idx, "down")}
                      disabled={idx === seasons.length - 1}
                      className="p-0.5 text-gray-400 hover:text-white disabled:opacity-20"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Center: Weather Icon, Temp & Rain */}
                <div className="my-3 text-center">
                  <div className="w-8 h-8 mx-auto mb-1 flex items-center justify-center text-amber-400">
                    {season.iconType === "cloud-rain" ? (
                      <CloudRain className="w-6 h-6 text-sky-400" />
                    ) : season.iconType === "sun-cloud" ? (
                      <CloudSun className="w-6 h-6 text-amber-400" />
                    ) : (
                      <Sun className="w-6 h-6 text-amber-400" />
                    )}
                  </div>
                  <div className="text-lg font-extrabold tracking-tight">
                    {season.temp}
                  </div>
                  <div className="text-[10px] text-gray-300 font-medium">
                    {season.rain}
                  </div>
                </div>

                {/* Bottom: Status Pill & Actions */}
                <div className="space-y-2">
                  <div className="text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider uppercase ${
                        season.status === "BEST"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                          : season.status === "EAST"
                          ? "bg-orange-500/20 text-orange-400 border border-orange-500/40"
                          : season.status === "GOOD"
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                          : "bg-gray-700/50 text-gray-400 border border-gray-600/40"
                      }`}
                    >
                      {season.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-700/40">
                    <button
                      onClick={() => handleToggleActive(season.id, season.active)}
                      className={`text-[10px] ${season.active ? "text-emerald-400" : "text-gray-500"}`}
                    >
                      {season.active ? "Visible" : "Hidden"}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(season)}
                        className="p-1 text-gray-300 hover:text-white"
                        title="Edit Month"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(season.id)}
                        className="p-1 text-gray-400 hover:text-red-400"
                        title="Delete Month"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-[#1A1A2E]">
                {editingSeason ? `Edit Climate for ${formData.monthName}` : "Add Month"}
              </h2>
              <button
                onClick={() => setIsDialogOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Month Code (3-letter) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={3}
                    value={formData.monthCode}
                    onChange={(e) => setFormData({ ...formData, monthCode: e.target.value.toUpperCase() })}
                    placeholder="e.g. JAN, FEB"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Month Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.monthName}
                    onChange={(e) => setFormData({ ...formData, monthName: e.target.value })}
                    placeholder="e.g. January, February"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Average Temp *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.temp}
                    onChange={(e) => setFormData({ ...formData, temp: e.target.value })}
                    placeholder="e.g. 28°C"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Rainfall Pattern *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.rain}
                    onChange={(e) => setFormData({ ...formData, rain: e.target.value })}
                    placeholder="e.g. Low rain, Wet season, East coast dry"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Weather Condition Icon
                  </label>
                  <select
                    value={formData.iconType}
                    onChange={(e) => setFormData({ ...formData, iconType: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8] bg-white"
                  >
                    {ICON_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Season Status *
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8] bg-white"
                  >
                    {STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Legend / Season Subtitle
                </label>
                <input
                  type="text"
                  value={formData.badge || ""}
                  onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                  placeholder="e.g. Best – minimal rain, all regions open"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Foreign Tourist Climate Guide (Best Regions, Sea Conditions)
                </label>
                <textarea
                  rows={3}
                  value={formData.climateGuide || ""}
                  onChange={(e) => setFormData({ ...formData, climateGuide: e.target.value })}
                  placeholder="e.g. South & West coasts are calm with pristine turquoise waters for snorkeling & whale watching. Cultural triangle is warm and dry. Ideal for family holidays."
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A73E8]"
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
                  <span className="text-xs font-medium text-gray-700">Display in When to Visit</span>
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
                    {editingSeason ? "Save Changes" : "Create Month"}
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
