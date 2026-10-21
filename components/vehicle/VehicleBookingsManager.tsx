"use client";

import React, { useState, useEffect } from "react";
import {
  vehicleService,
  VehicleBooking,
  VehicleBookingStats,
} from "../../service/vehicleService";
import {
  ClipboardList,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Check,
  X,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Car,
  User,
  MessageSquare,
  Trash2,
  FileText,
  DollarSign,
  Filter,
} from "lucide-react";
import ConfirmationModal from "../common/ConfirmationModal";

export const VehicleBookingsManager: React.FC = () => {
  const [bookings, setBookings] = useState<VehicleBooking[]>([]);
  const [stats, setStats] = useState<VehicleBookingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Detail Modal
  const [selectedBooking, setSelectedBooking] = useState<VehicleBooking | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState<string>("PENDING");
  const [adminNotes, setAdminNotes] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; ref: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const [listData, statsData] = await Promise.all([
        vehicleService.getAllBookings(selectedStatus),
        vehicleService.getBookingStats().catch(() => null),
      ]);
      setBookings(Array.isArray(listData) ? listData : []);
      if (statsData) setStats(statsData);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load bookings.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [selectedStatus]);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOpenDetail = (booking: VehicleBooking) => {
    setSelectedBooking(booking);
    setNewStatus(booking.status);
    setAdminNotes(booking.adminNotes || "");
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    try {
      setUpdatingStatus(true);
      const updated = await vehicleService.updateBookingStatus(
        selectedBooking.id,
        newStatus,
        adminNotes
      );
      showStatus(
        "success",
        `Booking ${selectedBooking.bookingRef} updated to "${newStatus}".`
      );
      setSelectedBooking(updated);
      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b))
      );
      // Refresh stats
      const newStats = await vehicleService.getBookingStats();
      setStats(newStats);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to update booking status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await vehicleService.deleteBooking(deleteTarget.id);
      showStatus("success", `Booking inquiry ${deleteTarget.ref} deleted.`);
      if (selectedBooking?.id === deleteTarget.id) {
        setSelectedBooking(null);
      }
      setDeleteTarget(null);
      fetchBookings();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to delete booking.");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredBookings = (bookings || []).filter((b) => {
    const q = searchQuery.toLowerCase();
    return (
      b.bookingRef.toLowerCase().includes(q) ||
      b.fullName.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.phone.toLowerCase().includes(q) ||
      b.vehicleName.toLowerCase().includes(q) ||
      b.pickupLocation.toLowerCase().includes(q)
    );
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "CONFIRMED":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "COMPLETED":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "CANCELLED":
        return "bg-rose-100 text-rose-800 border-rose-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="bg-white border-b border-[#DADCE0] pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#1A73E8]/10 flex items-center justify-center text-[#1A73E8]">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#202124] tracking-tight">
                Rental Bookings & Inquiries
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
              Live chauffeur bookings and airport transfer requests submitted through the Ominiyet guest portal.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchBookings}
              disabled={loading}
              className="px-3 py-1.5 rounded border border-[#DADCE0] hover:bg-[#F1F3F4] text-xs font-medium text-[#3C4043] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh Inquiries</span>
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

        {/* ── Interactive Stats Filter Cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
          <button
            onClick={() => setSelectedStatus("ALL")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === "ALL"
                ? "bg-[#E8F0FE] border-[#1A73E8] shadow-xs"
                : "bg-[#F8F9FA] border-[#DADCE0] hover:bg-[#F1F3F4]"
            }`}
          >
            <span className="text-[11px] text-[#5F6368] uppercase font-semibold block">Total Inquiries</span>
            <span className="text-xl font-bold text-[#202124]">{stats?.totalBookings ?? 0}</span>
          </button>

          <button
            onClick={() => setSelectedStatus("PENDING")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === "PENDING"
                ? "bg-amber-50 border-amber-400 shadow-xs"
                : "bg-[#F8F9FA] border-[#DADCE0] hover:bg-[#F1F3F4]"
            }`}
          >
            <span className="text-[11px] text-amber-700 uppercase font-semibold block flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              Pending
            </span>
            <span className="text-xl font-bold text-amber-700">{stats?.pendingBookings ?? 0}</span>
          </button>

          <button
            onClick={() => setSelectedStatus("CONFIRMED")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === "CONFIRMED"
                ? "bg-blue-50 border-blue-400 shadow-xs"
                : "bg-[#F8F9FA] border-[#DADCE0] hover:bg-[#F1F3F4]"
            }`}
          >
            <span className="text-[11px] text-blue-700 uppercase font-semibold block">Confirmed</span>
            <span className="text-xl font-bold text-blue-700">{stats?.confirmedBookings ?? 0}</span>
          </button>

          <button
            onClick={() => setSelectedStatus("COMPLETED")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === "COMPLETED"
                ? "bg-emerald-50 border-emerald-400 shadow-xs"
                : "bg-[#F8F9FA] border-[#DADCE0] hover:bg-[#F1F3F4]"
            }`}
          >
            <span className="text-[11px] text-emerald-700 uppercase font-semibold block">Completed</span>
            <span className="text-xl font-bold text-emerald-700">{stats?.completedBookings ?? 0}</span>
          </button>

          <button
            onClick={() => setSelectedStatus("CANCELLED")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === "CANCELLED"
                ? "bg-rose-50 border-rose-400 shadow-xs"
                : "bg-[#F8F9FA] border-[#DADCE0] hover:bg-[#F1F3F4]"
            }`}
          >
            <span className="text-[11px] text-rose-700 uppercase font-semibold block">Cancelled</span>
            <span className="text-xl font-bold text-rose-700">{stats?.cancelledBookings ?? 0}</span>
          </button>
        </div>

        {/* ── Search Bar ── */}
        <div className="mt-4 relative max-w-md">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by ref, guest name, email, vehicle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#DADCE0] text-xs focus:outline-none focus:border-[#1A73E8] bg-white text-[#202124]"
          />
        </div>
      </div>

      {/* ── Bookings Table (Google Cloud Style) ── */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-8 h-8 text-[#1A73E8] animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#5F6368]">Loading rental bookings...</p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-[#F8F9FA] rounded-2xl border border-dashed border-[#DADCE0] py-16 text-center">
          <ClipboardList className="w-10 h-10 text-[#BDC1C6] mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-[#202124]">No bookings found</h3>
          <p className="text-xs text-[#5F6368] mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No inquiries match "${searchQuery}".`
              : "No booking inquiries under this status."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-sans">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[#5F6368] font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Ref Code</th>
                  <th className="py-3 px-4">Guest Details</th>
                  <th className="py-3 px-4">Vehicle / Service</th>
                  <th className="py-3 px-4">Dates & Location</th>
                  <th className="py-3 px-4">Est. Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DADCE0]">
                {filteredBookings.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => handleOpenDetail(b)}
                    className="hover:bg-[#F8F9FA] transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-[#1A73E8]">
                      {b.bookingRef}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#202124]">{b.fullName}</div>
                      <div className="text-[11px] text-[#5F6368] flex items-center gap-1.5 mt-0.5">
                        <Phone className="w-3 h-3 text-[#5F6368]" />
                        <span>{b.phone}</span>
                      </div>
                      <div className="text-[11px] text-[#5F6368] truncate max-w-[180px]">
                        {b.email}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#202124] flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5 text-[#FF6500]" />
                        <span className="truncate max-w-[200px]">{b.vehicleName}</span>
                      </div>
                      <div className="text-[10px] text-[#5F6368] mt-0.5">
                        {b.serviceType === "AIRPORT_TRANSFER" ? "Airport Transfer" : "Daily Chauffeur Hire"} • {b.passengersCount} Pax
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#202124] flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#1A73E8]" />
                        <span>{b.pickupDate}</span>
                        {b.returnDate && b.returnDate !== b.pickupDate && (
                          <span> → {b.returnDate}</span>
                        )}
                        <span className="text-[#5F6368] text-[10px] ml-1">({b.rentalDays}d)</span>
                      </div>
                      <div className="text-[11px] text-[#5F6368] flex items-center gap-1 mt-0.5 truncate max-w-[200px]">
                        <MapPin className="w-3 h-3 text-[#FF6500] shrink-0" />
                        <span className="truncate">{b.pickupLocation}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-[#1A7A6E]">
                      {b.estimatedTotal ? `$${b.estimatedTotal}` : "Quote"}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleOpenDetail(b)}
                          className="px-2.5 py-1 rounded bg-[#E8F0FE] hover:bg-[#D2E3FC] text-[#1A73E8] font-semibold text-[11px] cursor-pointer"
                        >
                          Manage
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ id: b.id, ref: b.bookingRef })}
                          className="p-1 rounded hover:bg-[#FCE8E6] text-[#C5221F] cursor-pointer"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Booking Detail & Status Update Modal ── */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#DADCE0] shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden my-auto">
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#1A73E8]" />
                <div>
                  <h2 className="text-sm font-bold text-[#202124]">
                    Booking Inquiry • {selectedBooking.bookingRef}
                  </h2>
                  <span className="text-[10px] text-[#5F6368]">
                    Submitted: {new Date(selectedBooking.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 rounded-full hover:bg-[#E8EAED] text-[#5F6368] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs font-sans">
              {/* Guest Card */}
              <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#DADCE0] space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368] block">
                  Guest Information
                </span>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#202124]">{selectedBooking.fullName}</span>
                  {selectedBooking.country && (
                    <span className="text-[11px] bg-white px-2 py-0.5 rounded border border-[#DADCE0]">
                      {selectedBooking.country}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#5F6368] pt-1">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#1A73E8]" />
                    <span className="font-medium text-[#202124]">{selectedBooking.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#FF6500]" />
                    <span className="font-medium text-[#202124] truncate">{selectedBooking.email}</span>
                  </div>
                </div>

                {/* Direct WhatsApp link */}
                <div className="pt-2">
                  <a
                    href={`https://wa.me/${selectedBooking.phone.replace(/[^0-9]/g, "")}?text=Hi%20${encodeURIComponent(
                      selectedBooking.fullName
                    )}!%20Regarding%20your%20Ominiyet%20vehicle%20booking%20${selectedBooking.bookingRef}...`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs transition-colors shadow-xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp Guest</span>
                  </a>
                </div>
              </div>

              {/* Service & Itinerary Specs */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368] block">
                  Hire Details
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-[#DADCE0]">
                    <span className="text-[10px] text-[#5F6368] block">Selected Vehicle / Option</span>
                    <span className="font-bold text-[#202124] text-xs block mt-0.5">
                      {selectedBooking.vehicleName}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-[#DADCE0]">
                    <span className="text-[10px] text-[#5F6368] block">Estimated Revenue</span>
                    <span className="font-bold text-[#1A7A6E] text-base block mt-0.5">
                      {selectedBooking.estimatedTotal ? `$${selectedBooking.estimatedTotal}` : "Custom Quote"}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-[#DADCE0]">
                    <span className="text-[10px] text-[#5F6368] block">Pick-up Location</span>
                    <span className="font-medium text-[#202124] block mt-0.5">{selectedBooking.pickupLocation}</span>
                  </div>
                  <div className="p-3 rounded-lg border border-[#DADCE0]">
                    <span className="text-[10px] text-[#5F6368] block">Drop-off / Destination</span>
                    <span className="font-medium text-[#202124] block mt-0.5">
                      {selectedBooking.dropoffLocation || "Island Tour Navigation"}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-[#DADCE0]">
                    <span className="text-[10px] text-[#5F6368] block">Travel Dates</span>
                    <span className="font-medium text-[#202124] block mt-0.5">
                      {selectedBooking.pickupDate} {selectedBooking.returnDate && `→ ${selectedBooking.returnDate}`}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-[#DADCE0]">
                    <span className="text-[10px] text-[#5F6368] block">Party Size</span>
                    <span className="font-medium text-[#202124] block mt-0.5">
                      {selectedBooking.passengersCount} Passengers {selectedBooking.flightNumber ? `· Flight: ${selectedBooking.flightNumber}` : ""}
                    </span>
                  </div>
                </div>

                {selectedBooking.specialRequests && (
                  <div className="p-3 rounded-lg bg-orange-50/60 border border-orange-200">
                    <span className="text-[10px] font-bold text-orange-800 block uppercase">
                      Special Guest Notes / Inquiries:
                    </span>
                    <p className="text-xs text-gray-800 mt-1">{selectedBooking.specialRequests}</p>
                  </div>
                )}
              </div>

              {/* Status Update Form */}
              <form onSubmit={handleUpdateStatus} className="pt-3 border-t border-[#DADCE0] space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368] block">
                  Update Booking Status & Admin Log
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#202124] mb-1">
                      Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] font-semibold text-xs bg-white text-[#202124]"
                    >
                      <option value="PENDING">PENDING (Action Needed)</option>
                      <option value="CONFIRMED">CONFIRMED (Chauffeur Assigned)</option>
                      <option value="COMPLETED">COMPLETED (Journey Done)</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#202124] mb-1">
                      Assigned Driver / Internal Notes
                    </label>
                    <input
                      type="text"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="e.g. Assigned: Mr. Sunil (Toyota Prius WP-CAB-4021)"
                      className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-xs text-[#202124]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    className="px-4 py-2 rounded border border-[#DADCE0] hover:bg-[#F1F3F4] text-[#3C4043] font-medium"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={updatingStatus}
                    className="px-5 py-2 rounded bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold flex items-center gap-1.5 shadow-sm"
                  >
                    {updatingStatus && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Status</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Booking Inquiry?"
        message={`Are you sure you want to permanently delete booking inquiry "${deleteTarget?.ref}"? This record and all its inquiry history will be removed.`}
        confirmText="Yes, Delete Booking"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};
