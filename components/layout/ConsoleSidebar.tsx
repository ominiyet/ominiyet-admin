import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SlidersHorizontal,
  Image as ImageIcon,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Pin,
  Users,
  ShieldCheck,
  Globe,
  Compass,
  BedDouble,
  Car,
  Smile,
  Calendar,
  ShoppingBag,
  MapPin,
  Sparkles,
} from "lucide-react";

export type NavItem =
  | "hero"
  | "destinations"
  | "packages"
  | "rooms"
  | "fleet"
  | "activities"
  | "gallery"
  | "for-kids"
  | "events"
  | "products"
  | "visitors"
  | "admin-users"
  | "general-users"
  | "users";

interface ConsoleSidebarProps {
  currentTab?: NavItem;
  onSelectTab?: (tab: NavItem) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function ConsoleSidebar({
  currentTab,
  onSelectTab,
  collapsed = false,
  onToggleCollapse,
}: ConsoleSidebarProps) {
  const pathname = usePathname() || "";
  const [platformConfigManual, setPlatformConfigManual] = useState<boolean | null>(null);
  const [accessManagementManual, setAccessManagementManual] = useState<boolean | null>(null);

  const isHeroActive =
    pathname === "/" || pathname === "/hero" || pathname.startsWith("/hero/") || currentTab === "hero";
  const isDestinationsActive =
    pathname.startsWith("/destinations") || currentTab === "destinations";
  const isPackagesActive =
    pathname.startsWith("/packages") || currentTab === "packages";
  const isRoomsActive =
    pathname.startsWith("/rooms") || currentTab === "rooms";
  const isFleetActive =
    pathname.startsWith("/fleet") || currentTab === "fleet";
  const isActivitiesActive =
    pathname.startsWith("/activities") || currentTab === "activities";
  const isGalleryActive =
    pathname.startsWith("/gallery") || currentTab === "gallery";
  const isForKidsActive =
    pathname.startsWith("/for-kids") || currentTab === "for-kids";
  const isEventsActive =
    pathname.startsWith("/events") || currentTab === "events";
  const isProductsActive =
    pathname.startsWith("/products") || currentTab === "products";
  const isVisitorsActive =
    pathname.startsWith("/visitors") || currentTab === "visitors";
  const isAdminUsersActive =
    pathname.startsWith("/admin-users") || currentTab === "admin-users";
  const isGeneralUsersActive =
    pathname.startsWith("/general-users") || currentTab === "general-users";

  const isAccessTab =
    isAdminUsersActive || isGeneralUsersActive || pathname.startsWith("/users") || currentTab === "users";

  const platformConfigOpen = platformConfigManual !== null ? platformConfigManual : true;
  const accessManagementOpen =
    accessManagementManual !== null ? accessManagementManual : (isAccessTab || true);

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

      {/* ── Nav Items: Platform Config with Inner Nav "Hero Slider & Buttons" ── */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {/* Parent Nav: Platform Config */}
        <div>
          <button
            onClick={() => setPlatformConfigManual(!platformConfigOpen)}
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
                <Link
                  href="/hero"
                  title={collapsed ? "Hero Slider & Buttons" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isHeroActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <ImageIcon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isHeroActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Hero Slider & Buttons</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item 2: Tour Packages & Categories */}
              <div className="relative group">
                <Link
                  href="/packages"
                  title={collapsed ? "Tour Packages & Categories" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isPackagesActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Compass
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isPackagesActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Tour Packages</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item 3: Manage Destinations & Highlights */}
              <div className="relative group">
                <Link
                  href="/destinations"
                  title={collapsed ? "Manage Destinations & Highlights" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isDestinationsActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <MapPin
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isDestinationsActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Destinations</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item 3: Rooms & Suites */}
              <div className="relative group">
                <Link
                  href="/rooms"
                  title={collapsed ? "Rooms & Suites" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isRoomsActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <BedDouble
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isRoomsActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Rooms & Suites</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item 4: Vehicle Fleet */}
              <div className="relative group">
                <Link
                  href="/fleet"
                  title={collapsed ? "Vehicle Fleet & Chauffeurs" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isFleetActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Car
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isFleetActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Vehicle Fleet</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item: Activities */}
              <div className="relative group">
                <Link
                  href="/activities"
                  title={collapsed ? "Activities & Experiences" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isActivitiesActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Sparkles
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActivitiesActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Activities</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item: Photo Gallery */}
              <div className="relative group">
                <Link
                  href="/gallery"
                  title={collapsed ? "Photo Gallery & Media" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isGalleryActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <ImageIcon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isGalleryActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Photo Gallery</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item 5: Kids & Family */}
              <div className="relative group">
                <Link
                  href="/for-kids"
                  title={collapsed ? "Kids & Family Experiences" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isForKidsActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Smile
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isForKidsActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Kids & Family</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item 6: Island Events & Celebrations */}
              <div className="relative group">
                <Link
                  href="/events"
                  title={collapsed ? "Island Events & Celebrations" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isEventsActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Calendar
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isEventsActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Island Events</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item 7: Ceylon Artisan Products */}
              <div className="relative group">
                <Link
                  href="/products"
                  title={collapsed ? "Ceylon Artisan Products & Categories" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isProductsActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <ShoppingBag
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isProductsActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Ceylon Products</span>
                    )}
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ── Parent Nav: Website Traffic & Telemetry ── */}
        <div className="pt-3 border-t border-[#DADCE0] mt-3">
          <div className="relative group">
            <Link
              href="/visitors"
              title={collapsed ? "Website Visitors & Live Geolocation" : undefined}
              className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                isVisitorsActive
                  ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                  : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <Globe
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isVisitorsActive
                      ? "text-[#1A73E8]"
                      : "text-emerald-600 group-hover:text-emerald-700"
                  }`}
                />
                {!collapsed && (
                  <span className="truncate font-medium text-[13px]">
                    Website Visitors & GPS
                  </span>
                )}
              </div>
            </Link>
          </div>
        </div>

        {/* Parent Nav: Access & Identity (IAM) */}
        <div className="pt-2 border-t border-[#DADCE0]">
          <button
            onClick={() => setAccessManagementManual(!accessManagementOpen)}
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
              {/* Item: Admin Users */}
              <div className="relative group">
                <Link
                  href="/admin-users"
                  title={collapsed ? "Admin Users & Roles" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isAdminUsersActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <ShieldCheck
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isAdminUsersActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">Admin Users</span>
                    )}
                  </div>
                </Link>
              </div>

              {/* Item: General Users */}
              <div className="relative group">
                <Link
                  href="/general-users"
                  title={collapsed ? "General Users (Travelers)" : undefined}
                  className={`w-full flex items-center px-3 py-2 text-xs font-medium transition-colors cursor-pointer rounded-r-full rounded-l-md ${
                    isGeneralUsersActive
                      ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold"
                      : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Users
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isGeneralUsersActive
                          ? "text-[#1A73E8]"
                          : "text-[#5F6368] group-hover:text-[#202124]"
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate">General Users</span>
                    )}
                  </div>
                </Link>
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
