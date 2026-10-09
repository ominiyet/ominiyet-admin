"use client";

import React, { useState, useEffect } from "react";
import {
  vehicleService,
  Vehicle,
  VehicleFormData,
} from "../../service/vehicleService";
import {
  Car,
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
  Search,
  DollarSign,
  Users,
  Briefcase,
  ShieldCheck,
  Wifi,
  Sparkles,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

const CATEGORIES = [
  "Sedan · Economy",
  "SUV · Premium",
  "Van · Family & Groups",
  "Executive · Luxury",
  "Mini Coach · Tours",
];

export const VehicleFleetManager: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [formData, setFormData] = useState<VehicleFormData>({
    slug: "",
    name: "",
    category: "Sedan · Economy",
    model: "",
    imageUrl: "",
    passengers: "1–3 Pax",
    luggage: "2 Large + 2 Small Bags",
    ratePerDay: 35,
    badge: "Most Popular",
    description: "",
    specs: "1–3 Pax, A/C, WiFi, Insured",
    features: "Dedicated Tourist Chauffeur, Full Climate Control A/C, Onboard High-Speed 4G Wi-Fi, Comprehensive Passenger Insurance, Highway Tolls & Fuel Included, Bottled Mineral Water",
    recommendedFor: "Solo travelers, couples, or small families exploring the island.",
    displayOrder: 1,
    isActive: true,
  });

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const data = await vehicleService.getAllVehicles();
      setVehicles(Array.isArray(data) ? data : []);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load vehicles.");
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenCreate = () => {
    setEditingVehicle(null);
    setFormData({
      slug: "",
      name: "",
      category: "Sedan · Economy",
      model: "Late-model Hybrid Sedan",
      imageUrl: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900&q=80",
      passengers: "1–3 Pax",
      luggage: "2 Large + 2 Small Bags",
      ratePerDay: 35,
      badge: "",
      description: "Ultra-quiet, fuel-efficient hybrid sedan providing a silky-smooth ride.",
      specs: "1–3 Pax, A/C, WiFi, Insured",
      features: "Dedicated Tourist Chauffeur, Full Climate Control A/C, High-Speed Wi-Fi, All Fuel & Tolls Included",
      recommendedFor: "Couples & small groups.",
      displayOrder: vehicles.length + 1,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setFormData({
      slug: v.slug,
      name: v.name,
      category: v.category,
      model: v.model,
      imageUrl: v.imageUrl,
      passengers: v.passengers,
      luggage: v.luggage,
      ratePerDay: v.ratePerDay,
      badge: v.badge || "",
      description: v.description || "",
      specs: v.specs || "",
      features: v.features || "",
      recommendedFor: v.recommendedFor || "",
      displayOrder: v.displayOrder,
      isActive: v.active ?? v.isActive ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.imageUrl.trim()) {
      showStatus("error", "Vehicle Name and Image URL are required.");
      return;
    }

    try {
      if (editingVehicle) {
        await vehicleService.updateVehicle(editingVehicle.id, formData);
        showStatus("success", `Vehicle "${formData.name}" updated successfully.`);
      } else {
        await vehicleService.createVehicle(formData);
        showStatus("success", `New vehicle "${formData.name}" created successfully.`);
      }
      setIsDialogOpen(false);
      fetchVehicles();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save vehicle.");
    }
  };

  const handleToggleActive = async (id: string, name: string) => {
    try {
      const updated = await vehicleService.toggleVehicleActive(id);
      const isNowActive = updated.active ?? updated.isActive;
      showStatus("success", `Vehicle "${name}" is now ${isNowActive ? "visible" : "hidden"}.`);
      setVehicles((prev) =>
        prev.map((v) => (v.id === id ? { ...v, active: isNowActive, isActive: isNowActive } : v))
      );
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to toggle status.");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await vehicleService.deleteVehicle(id);
      showStatus("success", `Vehicle "${name}" removed from fleet.`);
      setDeleteConfirmId(null);
      fetchVehicles();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to delete vehicle.");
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
      showStatus("success", "Fleet display order updated.");
    } catch (err: any) {
      showStatus("error", "Failed to persist new order.");
      fetchVehicles();
    }
  };

  const filteredVehicles = (vehicles || []).filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.model && v.model.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === "All" ||
      v.category.toLowerCase().includes(selectedCategory.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* ── Page Header (Google Cloud Console Style) ── */}
      <div className="bg-white border-b border-[#DADCE0] pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#FF6500]/10 flex items-center justify-center text-[#FF6500]">
                <Car className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#202124] tracking-tight">
                Chauffeur Vehicle Fleet
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
              Manage your private chauffeur vehicles, day rental rates, passenger specs, and fleet visibility.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={fetchVehicles}
              disabled={loading}
              className="px-3 py-1.5 rounded border border-[#DADCE0] hover:bg-[#F1F3F4] text-xs font-medium text-[#3C4043] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleOpenCreate}
              className="px-4 py-1.5 rounded bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Vehicle</span>
            </button>
          </div>
        </div>

        {/* ── Status Banner ── */}
        {statusMessage && (
          <div
            className={`mt-4 p-3 rounded-lg flex items-center gap-2 text-xs font-medium ${
              statusMessage.type === "success"
                ? "bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6]"
                : "bg-[#FCE8E6] text-[#C5221F] border border-[#FAD2CF]"
            }`}
          >
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* ── Summary Metrics ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#DADCE0]">
            <span className="text-[11px] text-[#5F6368] uppercase font-semibold block">Total Fleet</span>
            <span className="text-xl font-bold text-[#202124]">{(vehicles || []).length}</span>
          </div>
          <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#DADCE0]">
            <span className="text-[11px] text-[#5F6368] uppercase font-semibold block">Active for Hire</span>
            <span className="text-xl font-bold text-[#1E8E3E]">
              {(vehicles || []).filter((v) => v.active ?? v.isActive).length}
            </span>
          </div>
          <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#DADCE0]">
            <span className="text-[11px] text-[#5F6368] uppercase font-semibold block">Starting Rate</span>
            <span className="text-xl font-bold text-[#FF6500]">
              {(vehicles || []).length ? Math.min(...(vehicles || []).map((v) => v.ratePerDay)) : 35}
              <span className="text-xs font-normal text-[#5F6368]">/day</span>
            </span>
          </div>
          <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#DADCE0]">
            <span className="text-[11px] text-[#5F6368] uppercase font-semibold block">Fleet Classes</span>
            <span className="text-xl font-bold text-[#1A73E8]">4 Classes</span>
          </div>
        </div>

        {/* ── Search & Filter Bar ── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by vehicle name, model, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#DADCE0] text-xs focus:outline-none focus:border-[#1A73E8] bg-white text-[#202124]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {["All", "Sedan", "SUV", "Van", "Executive"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#1A73E8] text-white"
                    : "bg-[#F1F3F4] text-[#5F6368] hover:bg-[#E8EAED]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Vehicle Cards Grid (Matching public site) ── */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-8 h-8 text-[#1A73E8] animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#5F6368]">Loading chauffeur vehicles...</p>
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="bg-[#F8F9FA] rounded-2xl border border-dashed border-[#DADCE0] py-16 text-center">
          <Car className="w-10 h-10 text-[#BDC1C6] mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-[#202124]">No vehicles found</h3>
          <p className="text-xs text-[#5F6368] mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No vehicles match "${searchQuery}". Try clearing the search.`
              : "Get started by adding your first vehicle to the chauffeur fleet."}
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-4 px-4 py-2 rounded bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vehicle</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredVehicles.map((v, index) => {
            const isVehicleActive = v.active ?? v.isActive ?? true;
            return (
              <div
                key={v.id}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col group ${
                  isVehicleActive
                    ? "border-[#DADCE0] shadow-sm hover:shadow-md"
                    : "border-dashed border-red-300 opacity-60 bg-gray-50"
                }`}
              >
                {/* Photo Preview Container */}
                <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                  <img
                    src={v.imageUrl}
                    alt={v.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold px-2 py-0.5 rounded-full border border-white/20">
                      #{v.displayOrder}
                    </span>
                    {!isVehicleActive && (
                      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                        Inactive
                      </span>
                    )}
                  </div>

                  {v.badge && (
                    <span className="absolute top-2.5 right-2.5 bg-[#1A7A6E] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow">
                      {v.badge}
                    </span>
                  )}

                  {/* Bottom Image Overlay */}
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <span className="text-[10px] font-semibold text-amber-300 block uppercase tracking-wider">
                      {v.category}
                    </span>
                    <h3 className="text-sm font-bold truncate leading-tight">{v.name}</h3>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Specs Row */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5F6368]">
                      <span className="inline-flex items-center gap-1 bg-[#F1F3F4] px-2 py-0.5 rounded text-[#202124] font-medium">
                        <Users className="w-3 h-3 text-[#1A73E8]" />
                        {v.passengers}
                      </span>
                      {v.luggage && (
                        <span className="inline-flex items-center gap-1 bg-[#F1F3F4] px-2 py-0.5 rounded text-[#202124] font-medium">
                          <Briefcase className="w-3 h-3 text-[#1A7A6E]" />
                          {v.luggage}
                        </span>
                      )}
                    </div>

                    {v.description && (
                      <p className="text-xs text-[#5F6368] line-clamp-2 mt-2 leading-relaxed">
                        {v.description}
                      </p>
                    )}

                    {/* Features list snippets */}
                    {v.featureList && v.featureList.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {v.featureList.slice(0, 2).map((f, i) => (
                          <div key={i} className="text-[10px] text-[#5F6368] flex items-center gap-1 truncate">
                            <span className="w-1 h-1 rounded-full bg-[#1A7A6E]" />
                            <span className="truncate">{f}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Price & Actions Row */}
                  <div className="pt-3 border-t border-[#DADCE0] flex items-center justify-between gap-2 mt-auto">
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold text-[#1A7A6E]">${v.ratePerDay}</span>
                      <span className="text-[10px] text-[#5F6368]">/ day</span>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0}
                        title="Move Up"
                        className="p-1 rounded hover:bg-[#F1F3F4] text-[#5F6368] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMove(index, "down")}
                        disabled={index === vehicles.length - 1}
                        title="Move Down"
                        className="p-1 rounded hover:bg-[#F1F3F4] text-[#5F6368] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleToggleActive(v.id, v.name)}
                        title={isVehicleActive ? "Hide Vehicle" : "Publish Vehicle"}
                        className={`p-1 rounded hover:bg-[#F1F3F4] cursor-pointer ${
                          isVehicleActive ? "text-[#1E8E3E]" : "text-[#5F6368]"
                        }`}
                      >
                        {isVehicleActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(v)}
                        title="Edit Vehicle"
                        className="p-1 rounded hover:bg-[#F1F3F4] text-[#1A73E8] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(v.id)}
                        title="Delete Vehicle"
                        className="p-1 rounded hover:bg-[#FCE8E6] text-[#C5221F] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Delete Confirmation In-Card */}
                  {deleteConfirmId === v.id && (
                    <div className="p-2 bg-[#FCE8E6] rounded-lg border border-[#FAD2CF] text-[11px] text-[#C5221F] flex items-center justify-between">
                      <span>Remove vehicle?</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDelete(v.id, v.name)}
                          className="px-2 py-0.5 rounded bg-[#C5221F] text-white font-bold cursor-pointer"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-0.5 rounded bg-white text-[#3C4043] border border-[#DADCE0] cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Create / Edit Vehicle Dialog Modal ── */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <Car className="w-5 h-5 text-[#FF6500]" />
                <h2 className="text-base font-bold text-[#202124]">
                  {editingVehicle ? "Edit Chauffeur Vehicle" : "Add Chauffeur Vehicle"}
                </h2>
              </div>
              <button
                onClick={() => setIsDialogOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#E8EAED] text-[#5F6368] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs font-sans">
              {/* Category & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Vehicle Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none bg-white text-[#202124]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Highlight Badge <span className="text-[#5F6368] font-normal">(e.g. Most Popular)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="Most Popular, Ideal for Hills, VIP Luxury"
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                  />
                </div>
              </div>

              {/* Vehicle Name & Model */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Vehicle Name / Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Toyota Prius / Honda Grace"
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Model Details
                  </label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    placeholder="Late-model Hybrid Sedan"
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                  />
                </div>
              </div>

              {/* Image Upload Input */}
              <div>
                <label className="block font-semibold text-[#202124] mb-1">
                  Vehicle Image (URL or Cloudflare R2 Upload) <span className="text-red-500">*</span>
                </label>
                <ImageUploadInput
                  value={formData.imageUrl}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              {/* Rate per day, Passenger & Luggage Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Rate per Day ($ USD) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    required
                    value={formData.ratePerDay}
                    onChange={(e) => setFormData({ ...formData, ratePerDay: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Passengers Capacity <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.passengers}
                    onChange={(e) => setFormData({ ...formData, passengers: e.target.value })}
                    placeholder="1–3 Pax or 5–9 Pax"
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Luggage Capacity
                  </label>
                  <input
                    type="text"
                    value={formData.luggage}
                    onChange={(e) => setFormData({ ...formData, luggage: e.target.value })}
                    placeholder="2 Large + 2 Small Bags"
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                  />
                </div>
              </div>

              {/* Specs Pills (Comma-separated) */}
              <div>
                <label className="block font-semibold text-[#202124] mb-1">
                  Feature Specs <span className="text-[#5F6368] font-normal">(Comma-separated: e.g. 1–3 Pax, A/C, WiFi, Insured)</span>
                </label>
                <input
                  type="text"
                  value={formData.specs}
                  onChange={(e) => setFormData({ ...formData, specs: e.target.value })}
                  placeholder="1–3 Pax, A/C, WiFi, Insured, Large Boot"
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                />
              </div>

              {/* Inclusions / Features Checklist */}
              <div>
                <label className="block font-semibold text-[#202124] mb-1">
                  Detailed Inclusions / Features <span className="text-[#5F6368] font-normal">(Comma-separated)</span>
                </label>
                <textarea
                  rows={2}
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  placeholder="Dedicated Tourist Chauffeur, Full Climate Control A/C, High-Speed Wi-Fi, All Tolls Included..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-semibold text-[#202124] mb-1">
                  Vehicle Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe comfort, ride quality, and advantages..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                />
              </div>

              {/* Recommended For & Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Recommended For
                  </label>
                  <input
                    type="text"
                    value={formData.recommendedFor}
                    onChange={(e) => setFormData({ ...formData, recommendedFor: e.target.value })}
                    placeholder="Solo travelers, couples, or small families..."
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] focus:border-[#1A73E8] outline-none text-[#202124]"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="pt-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-[#1A73E8] focus:ring-[#1A73E8] cursor-pointer"
                />
                <label htmlFor="isActive" className="text-xs font-semibold text-[#202124] cursor-pointer">
                  Publish to Public Website (Active)
                </label>
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-[#DADCE0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="px-4 py-2 rounded border border-[#DADCE0] hover:bg-[#F1F3F4] text-[#3C4043] font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  {editingVehicle ? "Save Changes" : "Create Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
