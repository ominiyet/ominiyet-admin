"use client";

import React, { useState, useEffect } from "react";
import {
  Globe,
  MapPin,
  RefreshCw,
  Search,
  ExternalLink,
  Laptop,
  Smartphone,
  Tablet,
  Calendar,
  Clock,
  Compass,
  Activity,
  Shield,
  Trash2,
} from "lucide-react";
import { visitorService, Visitor, VisitorStats } from "../../service/visitorService";

export function VisitorManager() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [stats, setStats] = useState<VisitorStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterCoordOnly, setFilterCoordOnly] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [visitorList, statData] = await Promise.all([
        visitorService.getRecentVisitors(100),
        visitorService.getVisitorStats().catch(() => null),
      ]);
      setVisitors(visitorList || []);
      if (statData) setStats(statData);
    } catch {
      setVisitors([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this visitor record?")) return;
    try {
      setDeletingId(id);
      await visitorService.deleteVisitor(id);
      setVisitors((prev) => prev.filter((v) => v.id !== id));
      visitorService.getVisitorStats().then(setStats).catch(() => {});
    } catch {
      alert("Failed to delete visitor log");
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearAll = async () => {
    if (!confirm("Are you sure you want to delete ALL visitor records?")) return;
    try {
      setRefreshing(true);
      await visitorService.clearAllVisitors();
      setVisitors([]);
      setStats({
        totalVisits: 0,
        todayVisits: 0,
        withCoordinatesCount: 0,
        uniqueVisitorsCount: 0,
      });
    } catch {
      alert("Failed to clear visitor logs");
    } finally {
      setRefreshing(false);
    }
  };

  // Filter visitors
  const filteredVisitors = visitors.filter((v) => {
    if (filterCoordOnly && (v.latitude == null || v.longitude == null)) {
      return false;
    }
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      (v.ipAddress && v.ipAddress.toLowerCase().includes(term)) ||
      (v.city && v.city.toLowerCase().includes(term)) ||
      (v.country && v.country.toLowerCase().includes(term)) ||
      (v.pageUrl && v.pageUrl.toLowerCase().includes(term)) ||
      (v.device && v.device.toLowerCase().includes(term)) ||
      (v.userAgent && v.userAgent.toLowerCase().includes(term))
    );
  });

  const getDeviceIcon = (device?: string | null) => {
    const d = (device || "").toLowerCase();
    if (d.includes("mobile") || d.includes("phone")) {
      return <Smartphone className="w-3.5 h-3.5 text-blue-500" />;
    }
    if (d.includes("tablet") || d.includes("ipad")) {
      return <Tablet className="w-3.5 h-3.5 text-purple-500" />;
    }
    return <Laptop className="w-3.5 h-3.5 text-slate-600" />;
  };

  const formatAccuracy = (accuracy?: number | null) => {
    if (accuracy == null) return null;
    if (accuracy < 100) {
      return `±${Math.round(accuracy)}m (GPS)`;
    }
    if (accuracy < 1000) {
      return `±${Math.round(accuracy)}m (Wi-Fi)`;
    }
    return `±${(accuracy / 1000).toFixed(1)}km (Network)`;
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DADCE0]">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#E8F0FE] text-[#1A73E8]">
              <Globe className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-semibold text-[#202124]">
              Website Visitors & Telemetry
            </h1>
          </div>
          <p className="text-xs text-[#5F6368] mt-1">
            Real-time GPS coordinates, IP addresses, and page navigation captured internally from visitors on ominiyet.lk.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {visitors.length > 0 && (
            <button
              onClick={handleClearAll}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
              title="Clear All Logs"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>Clear All Logs</span>
            </button>
          )}

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1A73E8] bg-[#E8F0FE] hover:bg-[#D2E3FC] rounded border border-[#C2E7FF] transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh Visitors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* ── Stats Overview ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Visits */}
        <div className="p-4 bg-white border border-[#DADCE0] rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5F6368]">Total Visits</span>
            <Activity className="w-4 h-4 text-[#1A73E8]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#202124]">
            {stats ? stats.totalVisits.toLocaleString() : visitors.length}
          </div>
          <p className="text-[11px] text-[#70757A] mt-1">All logged visits</p>
        </div>

        {/* Today's Visits */}
        <div className="p-4 bg-white border border-[#DADCE0] rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5F6368]">Today&apos;s Traffic</span>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">
            {stats ? stats.todayVisits.toLocaleString() : 0}
          </div>
          <p className="text-[11px] text-[#70757A] mt-1">Visits recorded today</p>
        </div>

        {/* GPS Coordinates Captured */}
        <div className="p-4 bg-white border border-[#DADCE0] rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5F6368]">GPS Coordinates</span>
            <Compass className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-700">
            {stats ? stats.withCoordinatesCount.toLocaleString() : 0}
          </div>
          <p className="text-[11px] text-[#70757A] mt-1">Visitors with exact Lat/Lng</p>
        </div>

        {/* Unique Visitors */}
        <div className="p-4 bg-white border border-[#DADCE0] rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5F6368]">Unique Visitors</span>
            <Shield className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-700">
            {stats ? stats.uniqueVisitorsCount.toLocaleString() : 0}
          </div>
          <p className="text-[11px] text-[#70757A] mt-1">Distinct IP addresses</p>
        </div>
      </div>

      {/* ── Search and Filter Bar ── */}
      <div className="p-3 bg-[#F8F9FA] border border-[#DADCE0] rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5F6368]" />
          <input
            type="text"
            placeholder="Search by IP, URL, or device..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#DADCE0] rounded-lg focus:outline-hidden focus:border-[#1A73E8]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <label className="flex items-center gap-1.5 text-xs text-[#3C4043] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filterCoordOnly}
              onChange={(e) => setFilterCoordOnly(e.target.checked)}
              className="rounded border-[#DADCE0] text-[#1A73E8] focus:ring-0 cursor-pointer"
            />
            <span>With GPS Lat/Lng only</span>
          </label>
        </div>
      </div>

      {/* ── Visitors Table ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-[#5F6368]">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#1A73E8] mb-2" />
            <span className="text-xs">Loading visitor logs...</span>
          </div>
        ) : filteredVisitors.length === 0 ? (
          <div className="p-12 text-center text-[#5F6368]">
            <Globe className="w-8 h-8 mx-auto text-[#BDC1C6] mb-2" />
            <p className="text-sm font-medium text-[#202124]">No data available</p>
            <p className="text-xs text-[#70757A] mt-1">
              {searchTerm || filterCoordOnly
                ? "No visitors match the current search filters."
                : "No visitors have been recorded in the database yet."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#202124]">
              <thead className="bg-[#F8F9FA] text-[#5F6368] font-medium border-b border-[#DADCE0]">
                <tr>
                  <th className="py-2.5 px-3">Visited At</th>
                  <th className="py-2.5 px-3">Geolocation (Lat, Lng)</th>
                  <th className="py-2.5 px-3">IP Address</th>
                  <th className="py-2.5 px-3">Page Visited</th>
                  <th className="py-2.5 px-3">Device / User Agent</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DADCE0]">
                {filteredVisitors.map((visitor) => {
                  const hasCoordinates =
                    visitor.latitude != null && visitor.longitude != null;
                  const mapsUrl = hasCoordinates
                    ? `https://www.google.com/maps?q=${visitor.latitude},${visitor.longitude}`
                    : null;
                  const accText = formatAccuracy(visitor.accuracy);

                  return (
                    <tr key={visitor.id} className="hover:bg-[#F8F9FA] transition-colors">
                      {/* Visited At */}
                      <td className="py-3 px-3 whitespace-nowrap text-[#3C4043]">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                          <span>
                            {visitor.visitedAt
                              ? new Date(visitor.visitedAt).toLocaleString(undefined, {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  second: "2-digit",
                                })
                              : "—"}
                          </span>
                        </div>
                      </td>

                      {/* Coordinates / Map Link */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        {hasCoordinates ? (
                          <div className="flex flex-col gap-1 items-start">
                            <a
                              href={mapsUrl!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors font-mono font-medium text-[11px]"
                              title="Open in Google Maps"
                            >
                              <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span>
                                {visitor.latitude?.toFixed(5)}, {visitor.longitude?.toFixed(5)}
                              </span>
                              <ExternalLink className="w-2.5 h-2.5 ml-0.5 opacity-70" />
                            </a>
                            {accText && (
                              <span className="text-[10px] text-[#5F6368] font-sans">
                                {accText}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F1F3F4] text-[#5F6368] text-[11px]">
                            GPS Not Shared
                          </span>
                        )}
                      </td>

                      {/* IP Address */}
                      <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-[#3C4043]">
                        {visitor.ipAddress || "Unknown"}
                      </td>

                      {/* Page Visited */}
                      <td className="py-3 px-3 max-w-xs truncate" title={visitor.pageUrl || ""}>
                        <span className="text-[#1A73E8] hover:underline cursor-pointer">
                          {visitor.pageUrl
                            ? visitor.pageUrl.replace(/^https?:\/\/[^/]+/, "") || "/"
                            : "/"}
                        </span>
                        {visitor.referrer && (
                          <div className="text-[10px] text-[#70757A] truncate">
                            via {visitor.referrer}
                          </div>
                        )}
                      </td>

                      {/* Device & User Agent */}
                      <td className="py-3 px-3 max-w-xs truncate">
                        <div className="flex items-center gap-1.5">
                          {getDeviceIcon(visitor.device)}
                          <span className="font-medium text-[#202124]">
                            {visitor.device || "Browser"}
                          </span>
                        </div>
                        {visitor.userAgent && (
                          <div
                            className="text-[10px] text-[#70757A] truncate mt-0.5"
                            title={visitor.userAgent}
                          >
                            {visitor.userAgent}
                          </div>
                        )}
                      </td>

                      {/* Delete action */}
                      <td className="py-3 px-3 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleDelete(visitor.id)}
                          disabled={deletingId === visitor.id}
                          className="p-1.5 text-[#5F6368] hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer disabled:opacity-50"
                          title="Delete visitor record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
