"use client";

import { useState } from "react";
import { useHost } from "../components/guard/HostGuard";
import { ConsoleHeader } from "../components/layout/ConsoleHeader";
import { ConsoleSidebar, NavItem } from "../components/layout/ConsoleSidebar";
import { ConsoleFooter } from "../components/layout/ConsoleFooter";
import { HeroSlideManager } from "../components/content/HeroSlideManager";
import { WhySriLankaManager } from "../components/content/WhySriLankaManager";
import { WhyOminiyetManager } from "../components/content/WhyOminiyetManager";
import { DestinationManager } from "../components/content/DestinationManager";
import { UnmissableSpotManager } from "../components/content/UnmissableSpotManager";
import { ExperienceManager } from "../components/content/ExperienceManager";
import { EventManager } from "../components/content/EventManager";
import { TourPackageManager } from "../components/content/TourPackageManager";
import { SeasonManager } from "../components/content/SeasonManager";
import { RegionGuideManager } from "../components/content/RegionGuideManager";
import { VehicleFleetManager } from "../components/vehicle/VehicleFleetManager";
import { VehicleBookingsManager } from "../components/vehicle/VehicleBookingsManager";
import { AirportTransferManager } from "../components/vehicle/AirportTransferManager";
import { UserManager } from "../components/content/UserManager";

export default function HostConsolePage() {
  const { user } = useHost();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTab, setCurrentTab] = useState<NavItem>("hero");

  const hostPhone = user?.contactNumber
    ? `+${user.dialCode || "94"} ${user.contactNumber}`
    : "+94 0714911257";

  const isVehicleTab =
    currentTab === "vehicles-fleet" ||
    currentTab === "vehicles-bookings" ||
    currentTab === "vehicles-transfers";

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124] font-sans">
      {/* ── 1. Google Cloud Console Header ── */}
      <ConsoleHeader
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* ── 2. Platform Config Sidebar ── */}
        <ConsoleSidebar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          collapsed={!sidebarOpen}
          onToggleCollapse={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* ── 3. Main Content: Dynamic Manager Tabs ── */}
        <main className="flex-1 overflow-y-auto bg-white flex flex-col justify-between">
          <div className="p-4 sm:p-6 space-y-4 w-full mx-auto max-w-7xl">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-1.5 text-xs text-[#5F6368] font-sans">
              <span className="text-[#1A73E8] hover:underline cursor-pointer">
                Ominiyet Cloud
              </span>
              <span>/</span>
              <span className="text-[#5F6368]">
                {currentTab === "users"
                  ? "Access & Identity"
                  : isVehicleTab
                  ? "Vehicle Rental System"
                  : "Platform Config"}
              </span>
              <span>/</span>
              <span className="text-[#202124] font-medium">
                {currentTab === "hero"
                  ? "Hero Slider & Buttons"
                  : currentTab === "why-sri-lanka"
                  ? "Why Sri Lanka in 2026"
                  : currentTab === "why-ominiyet"
                  ? "Why Ominiyet (Memories & Trust)"
                  : currentTab === "destinations"
                  ? "Destinations (2026)"
                  : currentTab === "unmissable-spots"
                  ? "Unmissable Spots (2026)"
                  : currentTab === "experiences"
                  ? "Experiences (2026)"
                  : currentTab === "events"
                  ? "Events & Festivals (2026)"
                  : currentTab === "packages"
                  ? "Tour Packages"
                  : currentTab === "when-to-visit"
                  ? "When To Visit"
                  : currentTab === "region-guides"
                  ? "Where to Go (Region Guide)"
                  : currentTab === "vehicles-fleet"
                  ? "Fleet & Vehicles"
                  : currentTab === "vehicles-bookings"
                  ? "Rental Bookings & Inquiries"
                  : currentTab === "vehicles-transfers"
                  ? "Airport Transfer Rates (CMB)"
                  : "User Management (IAM)"}
              </span>
            </div>

            {/* Tab Switching */}
            {currentTab === "hero" ? (
              <HeroSlideManager />
            ) : currentTab === "why-sri-lanka" ? (
              <WhySriLankaManager />
            ) : currentTab === "why-ominiyet" ? (
              <WhyOminiyetManager />
            ) : currentTab === "destinations" ? (
              <DestinationManager />
            ) : currentTab === "unmissable-spots" ? (
              <UnmissableSpotManager />
            ) : currentTab === "experiences" ? (
              <ExperienceManager />
            ) : currentTab === "events" ? (
              <EventManager />
            ) : currentTab === "packages" ? (
              <TourPackageManager />
            ) : currentTab === "when-to-visit" ? (
              <SeasonManager />
            ) : currentTab === "region-guides" ? (
              <RegionGuideManager />
            ) : currentTab === "vehicles-fleet" ? (
              <VehicleFleetManager />
            ) : currentTab === "vehicles-bookings" ? (
              <VehicleBookingsManager />
            ) : currentTab === "vehicles-transfers" ? (
              <AirportTransferManager />
            ) : (
              <UserManager />
            )}
          </div>

          {/* ── 4. Google Cloud Console Status Footer ── */}
          <ConsoleFooter />
        </main>
      </div>
    </div>
  );
}
