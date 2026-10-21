"use client";

import { useState } from "react";
import { useHost } from "../guard/HostGuard";
import {
  Search,
  Bell,
  MoreVertical,
  Terminal,
  Menu,
  ChevronDown,
  Building2,
  Check,
  ExternalLink,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Mail,
} from "lucide-react";

interface ConsoleHeaderProps {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
}

export function ConsoleHeader({ onToggleSidebar, sidebarOpen }: ConsoleHeaderProps) {
  const { user, logout } = useHost();
  const [profileOpen, setProfileOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);

  const MAIN_URL =
    process.env.NEXT_PUBLIC_MAIN_URL?.replace(/\/$/, "") || "https://ominiyet.com";

  const hostName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : "Ominiyet Host";

  const hostPhone = user?.contactNumber
    ? `+${user.dialCode || "94"} ${user.contactNumber}`
    : "+94 70 645 9413";

  const hostEmail = user?.email || "hasikasandaruwan.info@gmail.com";

  return (
    <header className="sticky top-0 z-50 h-12 bg-white border-b border-[#DADCE0] text-[#202124] flex items-center justify-between px-3 select-none text-sm font-sans">
      {/* ── Left: Hamburger, Brand, Project Selector ── */}
      <div className="flex items-center gap-3">
        {/* Hamburger */}
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] transition-colors cursor-pointer"
          title="Navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Google Cloud Style Brand Text */}
        <div className="flex items-center gap-1.5 cursor-pointer">
          <div className="flex items-center gap-1">
            <span className="font-medium text-[17px] tracking-tight text-[#5F6368]">
              Ominiyet
            </span>
            <span className="font-semibold text-[17px] tracking-tight text-[#202124]">
              Cloud
            </span>
          </div>
          {/* Subtle 4-color Google bar */}
          <div className="hidden sm:flex items-center gap-0.5 ml-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4285F4]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#EA4335]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#FBBC04]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#34A853]" />
          </div>
        </div>

        {/* Project Selector Pill (Matches exact screenshot: "[ Developers Stack ]") */}
        <div className="relative ml-2">
          <button
            onClick={() => setProjectOpen(!projectOpen)}
            className="flex items-center gap-2 px-3 py-1 rounded-full border border-[#DADCE0] hover:bg-[#F8F9FA] text-xs font-medium text-[#202124] bg-white transition-all cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
          >
            <Building2 className="w-3.5 h-3.5 text-[#5F6368]" />
            <span className="max-w-[170px] sm:max-w-[220px] truncate font-medium">
              Ominiyet Villa • Unawatuna
            </span>
            <ChevronDown className="w-3 h-3 text-[#5F6368]" />
          </button>

          {projectOpen && (
            <div className="absolute left-0 mt-1.5 w-72 rounded-xl bg-white border border-[#DADCE0] shadow-xl py-2 z-50 text-xs">
              <div className="px-3 pb-2 border-b border-[#DADCE0] text-[11px] font-semibold text-[#5F6368] uppercase tracking-wider">
                Select Villa Property
              </div>
              <button
                onClick={() => setProjectOpen(false)}
                className="w-full px-3 py-2 text-left flex items-center justify-between hover:bg-[#F1F3F4] text-[#202124]"
              >
                <div className="flex items-center gap-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#188038]" />
                  <span>Ominiyet Villa (Unawatuna)</span>
                </div>
                <Check className="w-3.5 h-3.5 text-[#1A73E8]" />
              </button>
              <button
                disabled
                className="w-full px-3 py-2 text-left flex items-center justify-between opacity-50 text-[#80868B]"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#BDC1C6]" />
                  <span>Ominiyet Beach Club (Mirissa)</span>
                </div>
                <span className="text-[10px] bg-[#F1F3F4] px-1.5 py-0.5 rounded">Future</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Center: Search Bar (Exact Google Cloud Console style) ── */}
      <div className="hidden md:flex flex-1 max-w-xl mx-4">
        <div className="relative w-full flex items-center">
          <input
            type="text"
            placeholder="Search (/) for resources, docs, products, and more"
            className="w-full pl-4 pr-24 py-1.5 rounded-lg bg-[#F1F3F4] hover:bg-[#E8EAED] focus:bg-white text-xs text-[#202124] placeholder-[#5F6368] border border-transparent focus:border-[#1A73E8] focus:shadow-md transition-all outline-none"
          />
          <button className="absolute right-1 px-3 py-1 rounded-md text-xs font-medium text-[#5F6368] hover:text-[#202124] flex items-center gap-1 cursor-pointer">
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </div>
      </div>

      {/* ── Right: Cloud Shell, Notifications, More, User Avatar ── */}
      <div className="flex items-center gap-1">
        {/* Terminal / Cloud Shell icon */}
        <button
          title="Activate Cloud Shell"
          className="p-2 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] transition-colors cursor-pointer"
        >
          <Terminal className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <button
          title="Notifications"
          className="relative p-2 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#D93025]" />
        </button>

        {/* More options menu */}
        <button
          title="More options"
          className="p-2 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] transition-colors cursor-pointer"
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {/* Google Style Circular Avatar (Exact purple circle in screenshot) */}
        <div className="relative ml-1">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="w-8 h-8 rounded-full bg-[#7B1FA2] hover:ring-2 hover:ring-[#1A73E8] text-white flex items-center justify-center font-medium text-xs shadow-sm transition-all cursor-pointer"
            title={hostName}
          >
            {hostName.charAt(0).toUpperCase()}
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#DADCE0] shadow-2xl p-4 z-50 text-[#202124]">
              {/* Profile Card Header */}
              <div className="flex items-center gap-3 pb-3 border-b border-[#DADCE0]">
                <div className="w-12 h-12 rounded-full bg-[#7B1FA2] flex items-center justify-center text-lg font-bold text-white shadow-md">
                  {hostName.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <div className="font-semibold text-sm text-[#202124] truncate">
                    {hostName}
                  </div>
                  <div className="text-xs text-[#5F6368] truncate font-mono">
                    {hostEmail}
                  </div>
                  <div className="text-[11px] text-[#1A73E8] font-mono mt-0.5">
                    {hostPhone}
                  </div>
                </div>
              </div>

              {/* Roles & Status */}
              <div className="py-2.5 space-y-1.5 text-xs border-b border-[#DADCE0]">
                <div className="flex items-center justify-between text-[#5F6368]">
                  <span>Authorized Role:</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E8F0FE] text-[#1A73E8]">
                    HOST (ROOT)
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#5F6368]">
                  <span>Clearance:</span>
                  <span className="text-[#188038] font-medium flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3 h-3 text-[#188038]" /> Full Admin Access
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-1">
                <a
                  href={MAIN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#202124] hover:bg-[#F1F3F4] flex items-center justify-between transition-colors"
                >
                  <span>Villa Public Website</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#5F6368]" />
                </a>

                <button
                  onClick={logout}
                  className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-[#D93025] hover:bg-[#FCE8E6] flex items-center gap-2 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
