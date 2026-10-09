"use client";

import React, { useState, useEffect } from "react";
import {
  vehicleService,
  AirportTransfer,
  AirportTransferFormData,
} from "../../service/vehicleService";
import {
  Plane,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  MapPin,
  Clock,
  Car,
} from "lucide-react";

export const AirportTransferManager: React.FC = () => {
  const [transfers, setTransfers] = useState<AirportTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<AirportTransfer | null>(null);
  const [formData, setFormData] = useState<AirportTransferFormData>({
    destination: "",
    approxTime: "1 hr 30 mins",
    sedanRate: 50,
    vanRate: 75,
    displayOrder: 1,
    isActive: true,
  });

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchTransfers = async () => {
    try {
      setLoading(true);
      const data = await vehicleService.getAllTransfers();
      setTransfers(Array.isArray(data) ? data : []);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load airport transfers.");
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenCreate = () => {
    setEditingTransfer(null);
    setFormData({
      destination: "",
      approxTime: "1 hr 30 mins",
      sedanRate: 50,
      vanRate: 75,
      displayOrder: transfers.length + 1,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (t: AirportTransfer) => {
    setEditingTransfer(t);
    setFormData({
      destination: t.destination,
      approxTime: t.approxTime,
      sedanRate: t.sedanRate,
      vanRate: t.vanRate,
      displayOrder: t.displayOrder,
      isActive: t.active ?? t.isActive ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.destination.trim() || !formData.approxTime.trim()) {
      showStatus("error", "Destination and Driving Time are required.");
      return;
    }

    try {
      if (editingTransfer) {
        await vehicleService.updateTransfer(editingTransfer.id, formData);
        showStatus("success", `Transfer to "${formData.destination}" updated.`);
      } else {
        await vehicleService.createTransfer(formData);
        showStatus("success", `New transfer to "${formData.destination}" created.`);
      }
      setIsDialogOpen(false);
      fetchTransfers();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save transfer.");
    }
  };

  const handleToggleActive = async (id: string, destination: string) => {
    try {
      const updated = await vehicleService.toggleTransferActive(id);
      const isNowActive = updated.active ?? updated.isActive;
      showStatus("success", `Transfer to "${destination}" is now ${isNowActive ? "visible" : "hidden"}.`);
      setTransfers((prev) =>
        prev.map((t) => (t.id === id ? { ...t, active: isNowActive, isActive: isNowActive } : t))
      );
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to toggle status.");
    }
  };

  const handleDelete = async (id: string, destination: string) => {
    try {
      await vehicleService.deleteTransfer(id);
      showStatus("success", `Transfer to "${destination}" deleted.`);
      setDeleteConfirmId(null);
      fetchTransfers();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to delete transfer.");
    }
  };

  const filteredTransfers = (transfers || []).filter((t) =>
    t.destination.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="bg-white border-b border-[#DADCE0] pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#0284c7]/10 flex items-center justify-center text-[#0284c7]">
                <Plane className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#202124] tracking-tight">
                Airport Transfer Rates (CMB)
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
              Flat rates from Bandaranaike International Airport (CMB) to key destinations, beach hubs, and hotels across Sri Lanka.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchTransfers}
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
              <span>Add Route</span>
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

        {/* ── Search Bar ── */}
        <div className="mt-4 relative max-w-md">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search destination routes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#DADCE0] text-xs focus:outline-none focus:border-[#1A73E8] bg-white text-[#202124]"
          />
        </div>
      </div>

      {/* ── Table ── */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-8 h-8 text-[#1A73E8] animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#5F6368]">Loading transfer rates...</p>
        </div>
      ) : filteredTransfers.length === 0 ? (
        <div className="bg-[#F8F9FA] rounded-2xl border border-dashed border-[#DADCE0] py-16 text-center">
          <Plane className="w-10 h-10 text-[#BDC1C6] mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-[#202124]">No routes found</h3>
          <p className="text-xs text-[#5F6368] mt-1 max-w-sm mx-auto">
            {searchQuery ? `No routes match "${searchQuery}".` : "Add your first airport transfer destination."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse text-xs font-sans">
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[#5F6368] font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Destination</th>
                <th className="py-3 px-4">Approx Driving Time</th>
                <th className="py-3 px-4">Sedan / SUV Rate</th>
                <th className="py-3 px-4">VIP Van Rate</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADCE0]">
              {filteredTransfers.map((t) => {
                const isActive = t.active ?? t.isActive ?? true;
                return (
                  <tr key={t.id} className="hover:bg-[#F8F9FA] transition-colors">
                    <td className="py-3 px-4 font-mono text-[#5F6368]">{t.displayOrder}</td>

                    <td className="py-3 px-4 font-semibold text-[#202124] flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#FF6500] shrink-0" />
                      <span>{t.destination}</span>
                    </td>

                    <td className="py-3 px-4 text-[#5F6368]">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#1A73E8]" />
                        <span>{t.approxTime}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-bold text-sm text-[#1A1A2E]">${t.sedanRate}</span>
                      <span className="text-[10px] text-[#5F6368] block">All tolls included</span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-bold text-sm text-[#1A7A6E]">${t.vanRate}</span>
                      <span className="text-[10px] text-[#5F6368] block">All tolls included</span>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {isActive ? "Active" : "Hidden"}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleToggleActive(t.id, t.destination)}
                          title={isActive ? "Hide" : "Publish"}
                          className="p-1 rounded hover:bg-[#F1F3F4] text-[#5F6368]"
                        >
                          {isActive ? <Eye className="w-3.5 h-3.5 text-[#1E8E3E]" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleOpenEdit(t)}
                          title="Edit"
                          className="p-1 rounded hover:bg-[#F1F3F4] text-[#1A73E8]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(t.id)}
                          title="Delete"
                          className="p-1 rounded hover:bg-[#FCE8E6] text-[#C5221F]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {deleteConfirmId === t.id && (
                        <div className="mt-1 p-2 bg-[#FCE8E6] rounded border border-[#FAD2CF] text-[11px] text-[#C5221F] flex items-center justify-end gap-1">
                          <span>Delete route?</span>
                          <button
                            onClick={() => handleDelete(t.id, t.destination)}
                            className="px-2 py-0.5 rounded bg-[#C5221F] text-white font-bold"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-0.5 rounded bg-white text-[#3C4043]"
                          >
                            No
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Dialog Modal ── */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <Plane className="w-5 h-5 text-[#0284c7]" />
                <h2 className="text-sm font-bold text-[#202124]">
                  {editingTransfer ? "Edit Transfer Route" : "Add Transfer Route"}
                </h2>
              </div>
              <button
                onClick={() => setIsDialogOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#E8EAED] text-[#5F6368]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-sans">
              <div>
                <label className="block font-semibold text-[#202124] mb-1">
                  Destination Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  placeholder="e.g. Galle Fort / Unawatuna"
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[#202124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#202124] mb-1">
                  Approx. Driving Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.approxTime}
                  onChange={(e) => setFormData({ ...formData, approxTime: e.target.value })}
                  placeholder="e.g. 1 hr 45 mins"
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[#202124]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Sedan / SUV Rate ($) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.sedanRate}
                    onChange={(e) => setFormData({ ...formData, sedanRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    VIP Van Rate ($) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.vanRate}
                    onChange={(e) => setFormData({ ...formData, vanRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[#202124]"
                  />
                </div>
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
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[#202124]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="transferActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-[#1A73E8]"
                />
                <label htmlFor="transferActive" className="font-semibold text-[#202124]">
                  Active on Public Website
                </label>
              </div>

              <div className="pt-3 border-t border-[#DADCE0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="px-4 py-2 rounded border border-[#DADCE0] hover:bg-[#F1F3F4] text-[#3C4043]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold"
                >
                  {editingTransfer ? "Save Changes" : "Create Route"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
