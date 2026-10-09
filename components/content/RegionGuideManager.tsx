"use client";

import React, { useState, useEffect } from "react";
import {
  regionGuideService,
  RegionGuide,
  RegionGuideFormData,
  DestinationItem,
} from "../../service/regionGuideService";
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
  MapPin,
  Search,
  Building2,
  Landmark,
  Trees,
  Palmtree,
  Compass,
  Waves,
  Castle,
  Layers,
  Sparkles,
  Navigation,
  Clock,
  Ticket,
  ChevronRight,
  Info,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

const ICON_MAP: Record<string, React.ElementType> = {
  Building2: Building2,
  Landmark: Landmark,
  Trees: Trees,
  Palmtree: Palmtree,
  Compass: Compass,
  Waves: Waves,
  Castle: Castle,
  MapPin: MapPin,
};

const AVAILABLE_DISTRICTS = [
  { id: "colombo", name: "Colombo" },
  { id: "gampaha", name: "Gampaha" },
  { id: "kalutara", name: "Kalutara" },
  { id: "kandy", name: "Kandy" },
  { id: "matale", name: "Matale" },
  { id: "nuwara-eliya", name: "Nuwara Eliya" },
  { id: "galle", name: "Galle" },
  { id: "matara", name: "Matara" },
  { id: "hambantota", name: "Hambantota" },
  { id: "jaffna", name: "Jaffna" },
  { id: "kilinochchi", name: "Kilinochchi" },
  { id: "mannar", name: "Mannar" },
  { id: "vavuniya", name: "Vavuniya" },
  { id: "mullaitivu", name: "Mullaitivu" },
  { id: "batticaloa", name: "Batticaloa" },
  { id: "ampara", name: "Ampara" },
  { id: "trincomalee", name: "Trincomalee" },
  { id: "kurunegala", name: "Kurunegala" },
  { id: "puttalam", name: "Puttalam" },
  { id: "anuradhapura", name: "Anuradhapura" },
  { id: "polonnaruwa", name: "Polonnaruwa" },
  { id: "badulla", name: "Badulla" },
  { id: "moneragala", name: "Moneragala" },
  { id: "ratnapura", name: "Ratnapura" },
  { id: "kegalle", name: "Kegalle" },
];

export const RegionGuideManager: React.FC = () => {
  const [regions, setRegions] = useState<RegionGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRegion, setEditingRegion] = useState<RegionGuide | null>(null);
  const [activeTab, setActiveTab] = useState<"general" | "destinations">("general");

  const [formData, setFormData] = useState<RegionGuideFormData>({
    slug: "",
    name: "",
    province: "",
    subtitle: "",
    days: "2–3 Days",
    icon: "Landmark",
    associatedDistrictIds: "",
    pinX: 100,
    pinY: 400,
    pinLabel: "",
    overview: "",
    tags: "",
    destinationsJson: "[]",
    destinations: [],
    youtubeVideoUrl: "",
    displayOrder: 1,
    isActive: true,
  });

  // Destinations sub-form state
  const [destinationList, setDestinationList] = useState<DestinationItem[]>([]);
  const [editingDestIndex, setEditingDestIndex] = useState<number | null>(null);
  const [destForm, setDestForm] = useState<DestinationItem>({
    name: "",
    category: "",
    image: "",
    hours: "",
    fee: "",
    duration: "",
    bestTime: "",
    dressCode: "",
    description: "",
    highlights: [],
    lat: 7.0,
    lng: 80.0,
  });
  const [highlightsText, setHighlightsText] = useState("");

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchRegions = async () => {
    try {
      setLoading(true);
      const data = await regionGuideService.getAllRegionGuides();
      setRegions(data);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load region guides.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegions();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenCreate = () => {
    setEditingRegion(null);
    setDestinationList([]);
    setFormData({
      slug: "",
      name: "",
      province: "",
      subtitle: "",
      days: "2–3 Days",
      icon: "Landmark",
      associatedDistrictIds: "",
      pinX: 100,
      pinY: 400,
      pinLabel: "",
      overview: "",
      tags: "",
      destinationsJson: "[]",
      destinations: [],
      youtubeVideoUrl: "",
      displayOrder: regions.length + 1,
      isActive: true,
    });
    setActiveTab("general");
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (region: RegionGuide) => {
    setEditingRegion(region);

    let parsedDests: DestinationItem[] = [];
    if (region.destinations && region.destinations.length > 0) {
      parsedDests = region.destinations;
    } else if (region.destinationsJson) {
      try {
        parsedDests = JSON.parse(region.destinationsJson);
      } catch (e) {
        parsedDests = [];
      }
    }

    setDestinationList(parsedDests);
    setFormData({
      slug: region.slug,
      name: region.name,
      province: region.province,
      subtitle: region.subtitle,
      days: region.days,
      icon: region.icon,
      associatedDistrictIds: region.associatedDistrictIds || "",
      pinX: region.pinX ?? 100,
      pinY: region.pinY ?? 400,
      pinLabel: region.pinLabel || region.name,
      overview: region.overview || "",
      tags: region.tags || "",
      destinationsJson: region.destinationsJson || "[]",
      destinations: parsedDests,
      youtubeVideoUrl: region.youtubeVideoUrl || "",
      displayOrder: region.displayOrder,
      isActive: region.active ?? region.isActive ?? true,
    });
    setActiveTab("general");
    setIsDialogOpen(true);
  };

  const handleToggleDistrict = (districtId: string) => {
    const current = (formData.associatedDistrictIds || "")
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);

    let updated: string[];
    if (current.includes(districtId)) {
      updated = current.filter((d) => d !== districtId);
    } else {
      updated = [...current, districtId];
    }
    setFormData({ ...formData, associatedDistrictIds: updated.join(",") });
  };

  // Add or update destination item inside destinationList
  const handleSaveDestination = () => {
    if (!destForm.name.trim()) {
      showStatus("error", "Destination name is required.");
      return;
    }

    const hlArray = highlightsText
      .split("\n")
      .map((h) => h.trim())
      .filter(Boolean);

    const updatedItem: DestinationItem = {
      ...destForm,
      highlights: hlArray,
    };

    let updatedList: DestinationItem[];
    if (editingDestIndex !== null) {
      updatedList = [...destinationList];
      updatedList[editingDestIndex] = updatedItem;
    } else {
      updatedList = [...destinationList, updatedItem];
    }

    setDestinationList(updatedList);
    setEditingDestIndex(null);
    setDestForm({
      name: "",
      category: "",
      image: "",
      hours: "",
      fee: "",
      duration: "",
      bestTime: "",
      dressCode: "",
      description: "",
      highlights: [],
      lat: 7.0,
      lng: 80.0,
    });
    setHighlightsText("");
  };

  const handleEditDest = (index: number) => {
    const item = destinationList[index];
    setDestForm(item);
    setHighlightsText((item.highlights || []).join("\n"));
    setEditingDestIndex(index);
  };

  const handleDeleteDest = (index: number) => {
    setDestinationList(destinationList.filter((_, i) => i !== index));
    if (editingDestIndex === index) {
      setEditingDestIndex(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showStatus("error", "Region Name is required.");
      return;
    }
    if (!formData.province.trim()) {
      showStatus("error", "Province is required.");
      return;
    }

    try {
      const payload: RegionGuideFormData = {
        ...formData,
        destinations: destinationList,
        destinationsJson: JSON.stringify(destinationList),
      };

      if (editingRegion) {
        await regionGuideService.updateRegionGuide(editingRegion.id, payload);
        showStatus("success", `Updated region '${formData.name}' successfully.`);
      } else {
        await regionGuideService.createRegionGuide(payload);
        showStatus("success", `Created region '${formData.name}' successfully.`);
      }

      setIsDialogOpen(false);
      fetchRegions();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save region.");
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      await regionGuideService.toggleActive(id);
      setRegions(
        regions.map((r) =>
          r.id === id ? { ...r, active: !currentActive, isActive: !currentActive } : r
        )
      );
      showStatus("success", "Visibility updated.");
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to update visibility.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await regionGuideService.deleteRegionGuide(id);
      setDeleteConfirmId(null);
      showStatus("success", "Region guide deleted.");
      fetchRegions();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to delete region.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= regions.length) return;

    const newRegions = [...regions];
    const temp = newRegions[index];
    newRegions[index] = newRegions[targetIndex];
    newRegions[targetIndex] = temp;

    setRegions(newRegions);

    try {
      const ids = newRegions.map((r) => r.id);
      await regionGuideService.reorderRegionGuides(ids);
      showStatus("success", "Order updated.");
    } catch (err: any) {
      showStatus("error", "Failed to update order.");
      fetchRegions();
    }
  };

  const filteredRegions = regions.filter((r) => {
    const q = searchQuery.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.province.toLowerCase().includes(q) ||
      (r.subtitle && r.subtitle.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* ── Top Header Card (Google Cloud style) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-[#DADCE0] shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#FF6500]/10 text-[#FF6500] rounded-lg">
              <MapPin className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-[#202124]">
              Where to Go &amp; How Long (Region Guide &amp; Interactive Map)
            </h1>
          </div>
          <p className="text-xs text-[#5F6368] mt-1">
            Manage Sri Lanka's 7 key travel regions, interactive SVG map highlights, administrative district connections, and foreign tourist destination guides.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRegions}
            disabled={loading}
            className="p-2 border border-[#DADCE0] rounded-lg text-[#5F6368] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2 bg-[#FF6500] hover:bg-[#E05500] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Region</span>
          </button>
        </div>
      </div>

      {/* ── Status Toast ── */}
      {statusMessage && (
        <div
          className={`flex items-center gap-2 p-3.5 rounded-lg text-xs font-medium border ${
            statusMessage.type === "success"
              ? "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]"
              : "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]"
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

      {/* ── Filter / Search Bar ── */}
      <div className="flex items-center justify-between gap-4 bg-white p-3 rounded-lg border border-[#DADCE0]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5F6368]" />
          <input
            type="text"
            placeholder="Search regions, provinces or highlights..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F8F9FA] border border-transparent rounded-md focus:bg-white focus:border-[#FF6500] focus:outline-none transition-colors"
          />
        </div>
        <span className="text-xs text-[#5F6368]">
          Showing <strong>{filteredRegions.length}</strong> of{" "}
          <strong>{regions.length}</strong> regions
        </span>
      </div>

      {/* ── Table View ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8F9FA] text-[#5F6368] font-semibold border-b border-[#DADCE0]">
                <th className="py-3 px-4 w-14 text-center">Order</th>
                <th className="py-3 px-4">Region &amp; Subtitle</th>
                <th className="py-3 px-4">Province &amp; Days</th>
                <th className="py-3 px-4">Districts &amp; Pin</th>
                <th className="py-3 px-4 text-center">Destinations</th>
                <th className="py-3 px-4 text-center">Visibility</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADCE0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#FF6500] mb-2" />
                    <span>Loading regions from database...</span>
                  </td>
                </tr>
              ) : filteredRegions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                    No region guides found. Click "+ Add Region" to create one.
                  </td>
                </tr>
              ) : (
                filteredRegions.map((region, idx) => {
                  const isFirst = idx === 0;
                  const isLast = idx === filteredRegions.length - 1;
                  const isActive = region.active ?? region.isActive ?? true;
                  const IconComp = ICON_MAP[region.icon] || MapPin;
                  const destsCount =
                    region.destinations?.length ??
                    (region.destinationsJson ? JSON.parse(region.destinationsJson || "[]").length : 0);

                  const districts = (region.associatedDistrictIds || "")
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);

                  return (
                    <tr
                      key={region.id}
                      className="hover:bg-[#F8F9FA]/70 transition-colors"
                    >
                      {/* Order Controls */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleMoveOrder(idx, "up")}
                            disabled={isFirst}
                            className={`p-1 rounded ${
                              isFirst
                                ? "text-gray-300 cursor-not-allowed"
                                : "text-[#5F6368] hover:bg-[#E8EAED] cursor-pointer"
                            }`}
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-bold text-[#202124] min-w-[18px]">
                            {region.displayOrder}
                          </span>
                          <button
                            onClick={() => handleMoveOrder(idx, "down")}
                            disabled={isLast}
                            className={`p-1 rounded ${
                              isLast
                                ? "text-gray-300 cursor-not-allowed"
                                : "text-[#5F6368] hover:bg-[#E8EAED] cursor-pointer"
                            }`}
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* Region Title & Subtitle */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#FF6500]/10 text-[#FF6500] flex items-center justify-center shrink-0 border border-[#FF6500]/20">
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-[#202124] text-[13px] flex items-center gap-2">
                              <span>{region.name}</span>
                              <span className="text-[10px] text-gray-400 font-mono">
                                ({region.slug})
                              </span>
                            </div>
                            <p className="text-[#5F6368] text-xs truncate max-w-xs mt-0.5">
                              {region.subtitle}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Province & Days */}
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E8F0FE] text-[#1A73E8]">
                            {region.province}
                          </span>
                          <div>
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-orange-50 text-[#FF6500] border border-[#FF6500]/20">
                              ⏱️ {region.days}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Districts & Map Pin */}
                      <td className="py-3 px-4">
                        <div className="space-y-1 max-w-xs">
                          <div className="flex flex-wrap gap-1">
                            {districts.slice(0, 3).map((d) => (
                              <span
                                key={d}
                                className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 text-[10px] font-medium"
                              >
                                {d}
                              </span>
                            ))}
                            {districts.length > 3 && (
                              <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px] font-bold">
                                +{districts.length - 3} more
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-stone-400 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#FF6500]" />
                            <span>
                              Pin: ({region.pinX}, {region.pinY}) &middot;{" "}
                              {region.pinLabel || region.name}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Destinations count */}
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6]">
                          {destsCount} Places
                        </span>
                      </td>

                      {/* Visibility Toggle */}
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleActive(region.id, isActive)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            isActive
                              ? "bg-[#E6F4EA] text-[#137333] hover:bg-[#CEEAD6]"
                              : "bg-[#F1F3F4] text-[#5F6368] hover:bg-[#E8EAED]"
                          }`}
                        >
                          {isActive ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(region)}
                            className="p-1.5 rounded hover:bg-[#E8F0FE] text-[#1A73E8] transition-colors cursor-pointer"
                            title="Edit Region"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {deleteConfirmId === region.id ? (
                            <div className="flex items-center gap-1 ml-1 bg-red-50 p-1 rounded border border-red-200">
                              <span className="text-[10px] font-bold text-red-600">
                                Delete?
                              </span>
                              <button
                                onClick={() => handleDelete(region.id)}
                                className="px-1.5 py-0.5 bg-red-600 text-white rounded text-[10px] font-bold hover:bg-red-700 cursor-pointer"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-1.5 py-0.5 bg-gray-200 text-gray-700 rounded text-[10px] hover:bg-gray-300 cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(region.id)}
                              className="p-1.5 rounded hover:bg-[#FCE8E6] text-[#C5221F] transition-colors cursor-pointer"
                              title="Delete Region"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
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

      {/* ── CREATE / EDIT MODAL DIALOG ── */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-[#DADCE0] flex flex-col max-h-[92vh] overflow-hidden animate-fadeIn">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[#DADCE0] flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-[#FF6500]/10 text-[#FF6500] rounded-lg">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-bold text-base text-[#202124]">
                    {editingRegion ? "Edit Region Guide" : "Create New Region Guide"}
                  </h3>
                  <p className="text-xs text-[#5F6368]">
                    Configure map vectors, districts, and tourist spots for this region.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsDialogOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Tabs inside Modal */}
            <div className="flex border-b border-[#DADCE0] bg-white px-5">
              <button
                type="button"
                onClick={() => setActiveTab("general")}
                className={`py-3 px-4 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
                  activeTab === "general"
                    ? "border-[#FF6500] text-[#FF6500]"
                    : "border-transparent text-[#5F6368] hover:text-[#202124]"
                }`}
              >
                1. Region Details &amp; Map Coordinates
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("destinations")}
                className={`py-3 px-4 text-xs font-bold border-b-2 cursor-pointer transition-colors flex items-center gap-1.5 ${
                  activeTab === "destinations"
                    ? "border-[#FF6500] text-[#FF6500]"
                    : "border-transparent text-[#5F6368] hover:text-[#202124]"
                }`}
              >
                <span>2. Top Destinations (Modal Places)</span>
                <span className="px-1.5 py-0.2 bg-stone-100 rounded text-[10px] font-bold text-stone-700">
                  {destinationList.length}
                </span>
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
              {activeTab === "general" ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Region Name */}
                    <div>
                      <label className="block text-xs font-bold text-[#202124] mb-1">
                        Region Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Colombo & West Coast"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none"
                      />
                    </div>

                    {/* Slug */}
                    <div>
                      <label className="block text-xs font-bold text-[#202124] mb-1">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. colombo (auto-generated if empty)"
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none"
                      />
                    </div>

                    {/* Province */}
                    <div>
                      <label className="block text-xs font-bold text-[#202124] mb-1">
                        Province <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Western Province"
                        value={formData.province}
                        onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none"
                      />
                    </div>

                    {/* Recommended Days */}
                    <div>
                      <label className="block text-xs font-bold text-[#202124] mb-1">
                        Recommended Duration <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 1–2 Days, 2–3 Days"
                        value={formData.days}
                        onChange={(e) => setFormData({ ...formData, days: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none"
                      />
                    </div>

                    {/* Subtitle */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#202124] mb-1">
                        Subtitle / Catchphrase <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Temples, colonial fort & coastal vibrance"
                        value={formData.subtitle}
                        onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none"
                      />
                    </div>

                    {/* Icon Selection */}
                    <div>
                      <label className="block text-xs font-bold text-[#202124] mb-1">
                        Icon Symbol
                      </label>
                      <select
                        value={formData.icon}
                        onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none bg-white cursor-pointer"
                      >
                        <option value="Building2">🏢 Building2 (City / Capital)</option>
                        <option value="Landmark">🏛️ Landmark (Cultural Heritage)</option>
                        <option value="Trees">🌲 Trees (Hill Country / Nature)</option>
                        <option value="Palmtree">🌴 Palmtree (Coast / Beaches)</option>
                        <option value="Compass">🧭 Compass (Safari / Wilderness)</option>
                        <option value="Waves">🌊 Waves (East Coast / Surf)</option>
                        <option value="Castle">🏰 Castle (Fortress / North)</option>
                        <option value="MapPin">📍 MapPin (General Location)</option>
                      </select>
                    </div>

                    {/* YouTube Video URL */}
                    <div>
                      <label className="block text-xs font-bold text-[#202124] mb-1">
                        YouTube Video Tour URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={formData.youtubeVideoUrl || ""}
                        onChange={(e) => setFormData({ ...formData, youtubeVideoUrl: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* SVG Map Pin Location */}
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
                    <h4 className="text-xs font-bold text-[#202124] flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#FF6500]" />
                      <span>Interactive SVG Map Pin Position</span>
                    </h4>
                    <p className="text-[11px] text-[#5F6368]">
                      These coordinates define where the glowing circular marker and label appear on the Sri Lanka SVG map.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Pin X Coordinate
                        </label>
                        <input
                          type="number"
                          value={formData.pinX ?? 100}
                          onChange={(e) => setFormData({ ...formData, pinX: parseFloat(e.target.value) || 0 })}
                          className="w-full px-3 py-1.5 text-xs border border-[#DADCE0] rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Pin Y Coordinate
                        </label>
                        <input
                          type="number"
                          value={formData.pinY ?? 400}
                          onChange={(e) => setFormData({ ...formData, pinY: parseFloat(e.target.value) || 0 })}
                          className="w-full px-3 py-1.5 text-xs border border-[#DADCE0] rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Pin Label
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Colombo"
                          value={formData.pinLabel || ""}
                          onChange={(e) => setFormData({ ...formData, pinLabel: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-[#DADCE0] rounded-lg bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Associated Districts */}
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-[#202124]">
                        Associated Map Districts (Select to Highlight on Hover)
                      </label>
                      <span className="text-[11px] text-[#FF6500] font-bold">
                        {(formData.associatedDistrictIds || "").split(",").filter(Boolean).length} selected
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5F6368]">
                      Click district chips to link them with this region. When travelers hover over this region, these exact geographic paths will illuminate on the interactive map!
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {AVAILABLE_DISTRICTS.map((dist) => {
                        const isSelected = (formData.associatedDistrictIds || "")
                          .split(",")
                          .map((d) => d.trim())
                          .includes(dist.id);
                        return (
                          <button
                            type="button"
                            key={dist.id}
                            onClick={() => handleToggleDistrict(dist.id)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#FF6500] text-white shadow-xs"
                                : "bg-white text-gray-700 border border-gray-300 hover:border-[#FF6500]"
                            }`}
                          >
                            {dist.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Overview Text */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Foreigner Region Overview &amp; Experience
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Describe what makes this region extraordinary for foreign tourists..."
                      value={formData.overview || ""}
                      onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none"
                    />
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-xs font-bold text-[#202124] mb-1">
                      Feature Tags (Comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Historic Temples, Street Food, Oceanfront, Shopping"
                      value={formData.tags || ""}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg focus:border-[#FF6500] focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                /* Tab 2: Top Destinations inside Modal */
                <div className="space-y-5">
                  <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-amber-900">
                    <p className="font-bold flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Tourist Attractions Shown in the Popup Modal</span>
                    </p>
                    <p className="text-[11px] text-amber-800 mt-1">
                      When a guest clicks this region or clicks "Explore Places", an interactive modal opens displaying these specific places with R2 photos, ticket fees, dress codes, highlights, and GPS directions.
                    </p>
                  </div>

                  {/* Destination List Items */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#202124]">
                        Current Destinations ({destinationList.length})
                      </h4>
                    </div>

                    {destinationList.length === 0 ? (
                      <p className="text-xs text-gray-400 italic bg-gray-50 p-4 rounded-lg text-center">
                        No destinations added yet. Fill in the form below to add the first spot!
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {destinationList.map((dest, dIdx) => (
                          <div
                            key={dest.name + dIdx}
                            className="p-3 bg-white rounded-xl border border-gray-200 shadow-xs flex items-start justify-between gap-3 hover:border-[#FF6500]/60 transition-colors"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              {dest.image ? (
                                <img
                                  src={dest.image}
                                  alt={dest.name}
                                  className="w-12 h-12 rounded-lg object-cover shrink-0 border border-gray-100"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                                  <MapPin className="w-5 h-5" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <h5 className="font-bold text-xs text-[#202124] truncate">
                                  {dest.name}
                                </h5>
                                <p className="text-[11px] text-[#FF6500] font-semibold truncate">
                                  {dest.category}
                                </p>
                                <p className="text-[10px] text-gray-500 mt-0.5 truncate">
                                  {dest.fee || "Free"} &middot; {dest.duration}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleEditDest(dIdx)}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                title="Edit"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDest(dIdx)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sub-form: Add / Edit Destination */}
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-4">
                    <h4 className="text-xs font-bold text-[#202124] flex items-center justify-between">
                      <span>{editingDestIndex !== null ? "Edit Destination" : "+ Add New Destination"}</span>
                      {editingDestIndex !== null && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDestIndex(null);
                            setDestForm({
                              name: "",
                              category: "",
                              image: "",
                              hours: "",
                              fee: "",
                              duration: "",
                              bestTime: "",
                              dressCode: "",
                              description: "",
                              highlights: [],
                              lat: 7.0,
                              lng: 80.0,
                            });
                            setHighlightsText("");
                          }}
                          className="text-xs text-gray-500 hover:underline cursor-pointer"
                        >
                          Cancel Editing
                        </button>
                      )}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Spot Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Gangaramaya Temple & Seema Malaka"
                          value={destForm.name}
                          onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:border-[#FF6500] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Category / Label
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Sacred Buddhist Temple"
                          value={destForm.category}
                          onChange={(e) => setDestForm({ ...destForm, category: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:border-[#FF6500] focus:outline-none"
                        />
                      </div>

                      {/* Photo Upload to R2 */}
                      <div className="sm:col-span-2">
                        <ImageUploadInput
                          value={destForm.image}
                          onChange={(url) => setDestForm({ ...destForm, image: url })}
                          folder="destinations"
                          label="Cover Photo (Cloudflare R2 Upload)"
                          placeholder="Upload cover image or paste photo URL"
                          helperText="Upload high-res JPG, PNG, or WebP photo saved directly to your R2 bucket."
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Opening Hours
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 6:00 AM – 8:00 PM Daily"
                          value={destForm.hours}
                          onChange={(e) => setDestForm({ ...destForm, hours: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Entrance Fee
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Foreigners: LKR 1,000 (~$3) · Locals: Free"
                          value={destForm.fee}
                          onChange={(e) => setDestForm({ ...destForm, fee: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Recommended Duration
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 1.5 – 2 Hours"
                          value={destForm.duration}
                          onChange={(e) => setDestForm({ ...destForm, duration: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Best Time to Visit
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Morning (8:00–10:00 AM) or sunset"
                          value={destForm.bestTime}
                          onChange={(e) => setDestForm({ ...destForm, bestTime: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Dress Code / Etiquette
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Modest attire covering shoulders and knees; shoes removed."
                          value={destForm.dressCode || ""}
                          onChange={(e) => setDestForm({ ...destForm, dressCode: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Overview of this landmark..."
                          value={destForm.description}
                          onChange={(e) => setDestForm({ ...destForm, description: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Highlights (One bullet point per line)
                        </label>
                        <textarea
                          rows={3}
                          placeholder={"Seema Malaka Lake Pavilion\nSacred Relic Chamber & Bodhi Tree\nEclectic vintage museum"}
                          value={highlightsText}
                          onChange={(e) => setHighlightsText(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Latitude (for Directions)
                        </label>
                        <input
                          type="number"
                          step="0.0001"
                          placeholder="6.9168"
                          value={destForm.lat}
                          onChange={(e) => setDestForm({ ...destForm, lat: parseFloat(e.target.value) || 0 })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Longitude (for Directions)
                        </label>
                        <input
                          type="number"
                          step="0.0001"
                          placeholder="79.8558"
                          value={destForm.lng}
                          onChange={(e) => setDestForm({ ...destForm, lng: parseFloat(e.target.value) || 0 })}
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={handleSaveDestination}
                        className="px-4 py-1.5 bg-[#FF6500] hover:bg-[#E05500] text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer"
                      >
                        {editingDestIndex !== null ? "Update Destination" : "+ Add Destination to Region"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-[#DADCE0] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive ?? true}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="rounded border-gray-300 text-[#FF6500] focus:ring-[#FF6500]"
                    />
                    <span>Active (Visible on public interactive map)</span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsDialogOpen(false)}
                    className="px-4 py-2 border border-[#DADCE0] rounded-lg text-xs font-semibold text-[#5F6368] hover:bg-gray-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#FF6500] hover:bg-[#E05500] text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer"
                  >
                    {editingRegion ? "Save Changes" : "Create Region"}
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
