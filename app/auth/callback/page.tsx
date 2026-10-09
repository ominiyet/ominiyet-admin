"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { saveAuthSession } from "../../../service/cookieService";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const accessToken = searchParams.get("access_token");
    const refreshToken = searchParams.get("refresh_token") ?? undefined;
    const fullName = searchParams.get("full_name") ?? undefined;
    const email = searchParams.get("email") ?? undefined;
    const rolesRaw = searchParams.get("roles");
    const expiryRaw = searchParams.get("expiry");
    const returnPath = searchParams.get("returnPath") || "/";

    if (!accessToken) {
      setError("No authentication token received.");
      setTimeout(() => {
        const authUrl =
          process.env.NEXT_PUBLIC_AUTH_URL?.replace(/\/$/, "") || "http://localhost:3001";
        window.location.href = `${authUrl}/auth/login?app=admin&returnPath=/`;
      }, 2000);
      return;
    }

    let roles: string[] = [];
    if (rolesRaw) {
      try {
        roles = JSON.parse(rolesRaw);
      } catch {
        roles = [rolesRaw];
      }
    }

    const expiresIn = expiryRaw ? Math.max(0, parseInt(expiryRaw, 10) - Date.now()) : 7200000;

    // Save tokens and session details into shared cookies
    saveAuthSession({
      accessToken,
      refreshToken,
      fullName,
      email,
      roles,
      expiresIn,
    });

    // Small delay to ensure cookies are committed
    setTimeout(() => {
      window.location.href = returnPath;
    }, 300);
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B0F19] text-white px-4">
      <div className="relative w-16 h-16 rounded-2xl bg-[#16213E] shadow-2xl flex items-center justify-center border border-white/10 mb-6 shadow-[#FF6500]/20">
        <span className="text-3xl font-black text-[#FF6500]">O</span>
        <div className="absolute inset-0 rounded-2xl border-2 border-[#FF6500] animate-ping opacity-25" />
      </div>

      <h2 className="text-xl font-bold mb-2">Authenticating Host Access</h2>
      <p className="text-sm text-slate-400">
        {error || "Setting up secure control panel session..."}
      </p>

      <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-5 relative">
        <div className="absolute inset-0 bg-[#FF6500] w-1/2 animate-[shimmer_1.5s_infinite]" />
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0B0F19] text-white">
          <div className="w-10 h-10 border-2 border-[#FF6500] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
