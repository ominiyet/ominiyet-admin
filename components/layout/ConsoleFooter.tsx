"use client";

import { CheckCircle2, Shield, Globe, Terminal, Cpu } from "lucide-react";
import { useHost } from "../guard/HostGuard";

export function ConsoleFooter() {
  const { user } = useHost();
  const hostPhone = user?.contactNumber
    ? `+${user.dialCode || "94"} ${user.contactNumber}`
    : "+94 70 645 9413";

  return (
    <footer className="h-7 bg-[#F8F9FA] border-t border-[#DADCE0] text-[11px] text-[#5F6368] flex items-center justify-between px-4 select-none shrink-0 z-30 font-sans">
      {/* ── Left: Service Status (Google Green) ── */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 text-[#202124]">
          <span className="w-2 h-2 rounded-full bg-[#188038] animate-pulse" />
          <span className="font-medium text-[#202124]">
            Systems Operational
          </span>
        </div>

        <div className="hidden md:flex items-center gap-2 text-[#5F6368] text-[11px]">
          <span>API :8082 [OK]</span>
          <span>•</span>
          <span>MySQL :3306 [OK]</span>
          <span>•</span>
          <span className="text-[#B06000]">SMS Gateway [Dev Mode]</span>
        </div>
      </div>

      {/* ── Center: Location & Region ── */}
      <div className="hidden lg:flex items-center gap-1.5 text-[#5F6368]">
        <Globe className="w-3 h-3 text-[#1A73E8]" />
        <span>Region: asia-south1 (Unawatuna, Sri Lanka)</span>
      </div>

      {/* ── Right: Host Credentials & Version ── */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-1 text-[#5F6368]">
          <Shield className="w-3 h-3 text-[#1A73E8]" />
          <span>Host: <strong className="text-[#202124]">{hostPhone}</strong></span>
        </div>

        <span className="text-[#80868B] font-mono text-[10px]">v2.4.0</span>
      </div>
    </footer>
  );
}
