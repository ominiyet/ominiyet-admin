"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { authService, HostUser } from "../../service/authService";
import { getAccessToken, getUserEmail, getUserFullName, getUserRoles } from "../../service/cookieService";
import { ShieldAlert, LogOut, ArrowUpRight, Lock, Sparkles } from "lucide-react";

interface HostAuthContextType {
  user: HostUser | null;
  isHost: boolean;
  isLoading: boolean;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const HostAuthContext = createContext<HostAuthContextType>({
  user: null,
  isHost: false,
  isLoading: true,
  logout: async () => {},
  refresh: async () => {},
});

export const useHost = () => useContext(HostAuthContext);

interface HostGuardProps {
  children: React.ReactNode;
}

export function HostGuard({ children }: HostGuardProps) {
  const pathname = usePathname();
  const isCallbackPage = pathname?.startsWith("/auth/callback");

  const [isLoading, setIsLoading] = useState(!isCallbackPage);
  const [isHost, setIsHost] = useState(false);
  const [user, setUser] = useState<HostUser | null>(null);

  const AUTH_URL =
    process.env.NEXT_PUBLIC_AUTH_URL?.replace(/\/$/, "") || "http://localhost:3001";
  const MAIN_URL =
    process.env.NEXT_PUBLIC_MAIN_URL?.replace(/\/$/, "") || "http://localhost:3000";

  const verify = useCallback(async () => {
    setIsLoading(true);
    const token = getAccessToken();

    if (!token) {
      if (typeof window !== "undefined") {
        const currentPath = window.location.pathname + window.location.search;
        window.location.href = `${AUTH_URL}/auth/login?app=admin&returnPath=${encodeURIComponent(
          currentPath
        )}`;
      }
      return;
    }

    try {
      // 1. Check verified HOST role with API & token
      const isVerifiedHost = await authService.verifyHost();
      const profile = await authService.getProfile();

      if (isVerifiedHost) {
        setIsHost(true);
        setUser(
          profile || {
            id: "",
            firstName: getUserFullName()?.split(" ")[0] || "Ominiyet",
            lastName: getUserFullName()?.split(" ")[1] || "Host",
            email: getUserEmail() || undefined,
            roles: getUserRoles(),
          }
        );
      } else {
        setIsHost(false);
        setUser(profile);
      }
    } catch (err) {
      // Fallback check cookie
      const roles = getUserRoles();
      if (roles.includes("HOST") || roles.includes("ADMIN")) {
        setIsHost(true);
      } else {
        setIsHost(false);
      }
    } finally {
      // Smooth visual transition delay for aesthetics
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    }
  }, [AUTH_URL]);

  useEffect(() => {
    if (isCallbackPage) return;
    verify();
  }, [verify, isCallbackPage]);

  const handleLogout = async () => {
    await authService.logout();
  };

  if (isCallbackPage) {
    return <>{children}</>;
  }

  // ── 1. LOADING EFFECT UNTIL HOST VERIFICATION COMPLETES ──
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0F19] text-white px-4">
        {/* Ambient background glows */}
        <div className="absolute top-1/3 w-96 h-96 bg-[#FF6500]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute bottom-1/3 w-80 h-80 bg-[#1A7A6E]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col items-center z-10 max-w-sm text-center">
          {/* Animated Glowing Host Emblem */}
          <div className="relative mb-6 flex items-center justify-center">
            {/* Spinning decorative ring */}
            <div className="absolute w-24 h-24 rounded-full border-2 border-dashed border-[#FF6500]/40 animate-[spin_6s_linear_infinite]" />
            <div className="absolute w-20 h-20 rounded-full border-2 border-t-[#FF6500] border-r-transparent border-b-[#1A7A6E] border-l-transparent animate-[spin_2s_linear_infinite]" />

            {/* Center Logo Box */}
            <div className="relative w-16 h-16 rounded-2xl bg-[#16213E] shadow-2xl flex items-center justify-center border border-white/10 shadow-[#FF6500]/20">
              <span className="text-3xl font-black text-[#FF6500]">O</span>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full ring-4 ring-[#0B0F19] animate-ping" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full ring-4 ring-[#0B0F19]" />
            </div>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-white mb-1.5 flex items-center gap-2">
            <span>Ominiyet Host Portal</span>
            <Sparkles className="w-4 h-4 text-[#FF6500]" />
          </h2>

          <p className="text-sm text-slate-400 mb-6 font-normal">
            Verifying security credentials & Host authorization...
          </p>

          {/* Shimmering Progress Bar */}
          <div className="w-56 h-1.5 bg-slate-800 rounded-full overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FF6500] to-transparent w-full animate-[shimmer_1.5s_infinite]" />
          </div>
          <span className="text-[11px] font-mono tracking-widest uppercase text-slate-500 mt-3">
            Secure Access Guard Active
          </span>
        </div>
      </div>
    );
  }

  // ── 2. ACCESS RESTRICTED SCREEN (User is logged in, but not HOST) ──
  if (!isHost) {
    const currentName =
      user?.firstName || getUserFullName() || user?.email || "Guest User";

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0F19] p-4 text-white">
        <div className="max-w-md w-full rounded-2xl border border-red-500/20 bg-[#151D2A] p-8 shadow-2xl relative overflow-hidden text-center">
          {/* Top banner accent */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-[#FF6500] to-red-600" />

          <div className="mx-auto w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-5 text-red-500 shadow-inner">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <h2 className="text-2xl font-bold tracking-tight mb-2">
            Host Clearance Required
          </h2>
          <p className="text-sm text-slate-400 mb-5 leading-relaxed">
            This administration control panel is exclusively reserved for{" "}
            <span className="text-white font-semibold">Ominiyet Villa Hosts</span> and
            management administrators.
          </p>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 mb-6 text-left text-xs">
            <div className="flex justify-between items-center mb-1 text-slate-400">
              <span>Current Account:</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-500/10 text-red-400">
                Unauthorized Role
              </span>
            </div>
            <p className="font-semibold text-white truncate">{currentName}</p>
            {user?.email && (
              <p className="text-slate-400 truncate">{user.email}</p>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              onClick={handleLogout}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm bg-[#FF6500] hover:bg-[#e05900] text-white flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#FF6500]/20"
            >
              <LogOut className="w-4 h-4" />
              <span>Switch to Host Account</span>
            </button>

            <a
              href={MAIN_URL}
              className="w-full py-2.5 px-4 rounded-xl font-medium text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center gap-2 transition-all"
            >
              <span>Back to Villa Website</span>
              <ArrowUpRight className="w-4 h-4 text-slate-400" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ── 3. HOST VERIFIED: Render Children Inside Context ──
  return (
    <HostAuthContext.Provider
      value={{
        user,
        isHost: true,
        isLoading: false,
        logout: handleLogout,
        refresh: verify,
      }}
    >
      {children}
    </HostAuthContext.Provider>
  );
}
