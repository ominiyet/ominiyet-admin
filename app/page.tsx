"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminConsoleLayout } from "../components/layout/AdminConsoleLayout";
import { HeroSlideManager } from "../components/content/HeroSlideManager";

function RootPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Backward compatibility: If an old tab param was requested, redirect to that page
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "visitors") {
      router.replace("/visitors");
    } else if (tab === "admin-users") {
      router.replace("/admin-users");
    } else if (tab === "general-users") {
      router.replace("/general-users");
    } else if (tab === "hero") {
      router.replace("/hero");
    }
  }, [searchParams, router]);

  return (
    <AdminConsoleLayout
      title="Hero Slider & Buttons"
      category="Platform Config"
      parentHref="/hero"
    >
      <HeroSlideManager />
    </AdminConsoleLayout>
  );
}

export default function RootPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-[#5F6368]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-[#1A73E8] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-medium text-[#5F6368]">
              Loading Ominiyet Cloud Console...
            </span>
          </div>
        </div>
      }
    >
      <RootPageContent />
    </Suspense>
  );
}
