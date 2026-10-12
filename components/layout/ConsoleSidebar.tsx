"use client";

import React, { useState } from "react";
import {
  SlidersHorizontal,
  Image as ImageIcon,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Pin,
  Sparkles,
  Layers,
  Compass,
  Flame,
  Palmtree,
  CalendarDays,
  Backpack,
  Sun,
  MapPin,
  Car,
  ClipboardList,
  Plane,
  HeartHandshake,
  Users,
} from "lucide-react";

export type NavItem =
  | "hero"
  | "why-sri-lanka"
  | "why-ominiyet"
  | "destinations"
  | "unmissable-spots"
  | "experiences"
  | "events"
  | "packages"
  | "when-to-visit"
  | "region-guides"
  | "vehicles-fleet"
  | "vehicles-bookings"
  | "vehicles-transfers"
  | "users";

interface ConsoleSidebarProps {
  currentTab: NavItem;
  onSelectTab: (tab: NavItem) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function ConsoleSidebar({
  currentTab = "hero",
  onSelectTab,
  collapsed = false,
  onToggleCollapse,
}: ConsoleSidebarProps) {
  const [platformConfigOpen, setPlatformConfigOpen] = useState(true);
  const [vehicleSystemOpen, setVehicleSystemOpen] = useState(true);
  const [accessManagementOpen, setAccessManagementOpen] = useState(true);

  return (
    <aside
      className={`shrink-0 bg-white border-r border-[#DADCE0] flex flex-col justify-between transition-all duration-200 select-none z-30 font-sans ${
        collapsed ? "w-14" : "w-64"
      }`}
    >
      {/* ── Top Header of Sidebar (Google Cloud Console style: "[CFG] Platform Config [dock]") ── */}
      <div className="h-12 border-b border-[#DADCE0] flex items-center justify-between px-3 shrink-0">
        {!collapsed ? (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold tracking-wider text-[#1A73E8] bg-[#E8F0FE] px-1.5 py-0.5 rounded border border-[#C2E7FF]">
                CFG
              </span>
              <span className="font-semibold text-sm text-[#202124] tracking-tight">
                Platform Config
              </span>
            </div>
            <button
              onClick={onToggleCollapse}
              className="p-1 rounded hover:bg-[#F1F3F4] text-[#5F6368] transition-colors cursor-pointer"
              title="Pin/Collapse sidebar"
            >
              <Pin className="w-3.5 h-3.5 rotate-45" />
            </button>
          </div>
        ) : (
          <button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center p-1 rounded hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ── Nav Items: Platform Config with Inner Nav "Hero Slider & Buttons" and "Why Sri Lanka in 2026" ── */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {/* Parent Nav: Platform Config */}
        <div>
          <button
            onClick={() => setPlatformConfigOpen(!platformConfigOpen)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#202124] hover:bg-[#F1F3F4] rounded-lg transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 truncate">
              <SlidersHorizontal className="w-4 h-4 text-[#1A73E8] shrink-0" />
              {!collapsed && (
                <span className="truncate tracking-tight font-medium text-[13px]">
                  Platform Config
                </span>
              )}
            </div>
            {!collapsed && (
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#5F6368] transition-transform duration-200 ${
                  platformConfigOpen ? "rotate-0" : "-rotate-90"
                }`}
              />
            )}
          </button>

          {/* Inner Nav List under Platform Config */}
          {platformConfigOpen && (
            <div className={`mt-1 space-y-0.5 ${collapsed ? "" : "pl-3"}`}>
              {/* Item 1: Hero Slider */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("hero")}
                  title={collapsed ? "Hero Slider & Buttons" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "hero"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <ImageIcon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "hero"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Hero Slider & Buttons</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 2: Why Sri Lanka (6 Reasons) */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("why-sri-lanka")}
                  title={collapsed ? "Why Sri Lanka (6 Reasons)" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "why-sri-lanka"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Sparkles
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "why-sri-lanka"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Why Sri Lanka (2026)</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item: Why Ominiyet (Trust & Memories) */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("why-ominiyet")}
                  title={collapsed ? "Why Ominiyet" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "why-ominiyet"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <HeartHandshake
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "why-ominiyet"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Why Ominiyet</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 3: Destinations (2026) */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("destinations")}
                  title={collapsed ? "Destinations (2026)" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "destinations"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Compass
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "destinations"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Destinations (2026)</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 4: Unmissable Spots (2026) */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("unmissable-spots")}
                  title={collapsed ? "Unmissable Spots (2026)" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "unmissable-spots"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Flame
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "unmissable-spots"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Unmissable Spots (2026)</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 5: Experiences (What Will You Do) */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("experiences")}
                  title={collapsed ? "Experiences (2026)" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "experiences"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Palmtree
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "experiences"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Experiences (2026)</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 6: Events & Festivals */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("events")}
                  title={collapsed ? "Events & Festivals 2026" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "events"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <CalendarDays
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "events"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Events & Celebrations</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 7: Tour Packages */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("packages")}
                  title={collapsed ? "Tour Packages (Handcrafted Itineraries)" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "packages"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Backpack
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "packages"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Handcrafted Itineraries</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 8: When To Visit */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("when-to-visit")}
                  title={collapsed ? "When to Visit (Climate Matrix)" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "when-to-visit"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Sun
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "when-to-visit"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">When to Visit</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 9: Region Guide & Interactive Map */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("region-guides")}
                  title={collapsed ? "Region Guide & Interactive Map" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "region-guides"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <MapPin
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "region-guides"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Region Guide (Map)</span>
                    )}
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Parent Nav 2: Vehicle Rental System ── */}
        <div className="pt-3 border-t border-[#DADCE0] mt-3">
          <button
            onClick={() => setVehicleSystemOpen(!vehicleSystemOpen)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#202124] hover:bg-[#F1F3F4] rounded-lg transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 truncate">
              <Car className="w-4 h-4 text-[#FF6500] shrink-0" />
              {!collapsed && (
                <span className="truncate tracking-tight font-medium text-[13px]">
                  Vehicle Rental System
                </span>
              )}
            </div>
            {!collapsed && (
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#5F6368] transition-transform duration-200 ${
                  vehicleSystemOpen ? "rotate-0" : "-rotate-90"
                }`}
              />
            )}
          </button>

          {vehicleSystemOpen && (
            <div className={`mt-1 space-y-0.5 ${collapsed ? "" : "pl-3"}`}>
              {/* Item 1: Fleet & Vehicles */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("vehicles-fleet")}
                  title={collapsed ? "Fleet & Vehicles" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "vehicles-fleet"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Car
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "vehicles-fleet"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Fleet & Vehicles</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 2: Rental Bookings & Inquiries */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("vehicles-bookings")}
                  title={collapsed ? "Rental Bookings & Inquiries" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "vehicles-bookings"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <ClipboardList
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "vehicles-bookings"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Bookings & Inquiries</span>
                    )}
                  </div>
                </button>
              </div>

              {/* Item 3: Airport Transfer Rates */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("vehicles-transfers")}
                  title={collapsed ? "Airport Transfer Rates" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "vehicles-transfers"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Plane
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "vehicles-transfers"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Airport Transfers (CMB)</span>
                    )}
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Parent Nav: Access & Identity (IAM) */}
        <div className="pt-2 border-t border-[#DADCE0]">
          <button
            onClick={() => setAccessManagementOpen(!accessManagementOpen)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#202124] hover:bg-[#F1F3F4] rounded-lg transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#1A73E8] bg-[#E8F0FE] px-1 py-0.2 rounded border border-[#C2E7FF]">
                IAM
              </span>
              {!collapsed && (
                <span className="truncate">Access & Identity</span>
              )}
            </div>
            {!collapsed && (
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#5F6368] transition-transform duration-200 ${
                  accessManagementOpen ? "rotate-0" : "-rotate-90"
                }`}
              />
            )}
          </button>

          {accessManagementOpen && (
            <div className={`mt-1 space-y-0.5 ${collapsed ? "" : "pl-3"}`}>
              {/* Item: User Management */}
              <div className="relative group">
                <button
                  onClick={() => onSelectTab("users")}
                  title={collapsed ? "User & Host Management" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    currentTab === "users"
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Users
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        currentTab === "users"
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">User Management</span>
                    )}
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Collapse Toggle ── */}
      <div className="p-2 border-t border-[#DADCE0] bg-[#F8F9FA] shrink-0">
        <button
          onClick={onToggleCollapse}
          className="w-full py-1.5 px-2 rounded hover:bg-[#E8EAED] text-[#5F6368] hover:text-[#202124] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Collapse navigation</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
