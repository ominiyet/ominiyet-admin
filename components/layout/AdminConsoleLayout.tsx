"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useHost } from "../guard/HostGuard";
import { ConsoleHeader } from "./ConsoleHeader";
import { ConsoleSidebar } from "./ConsoleSidebar";
import { ConsoleFooter } from "./ConsoleFooter";

interface AdminConsoleLayoutProps {
  children: React.ReactNode;
  title: string;
  category: string;
  parentHref?: string;
}

export function AdminConsoleLayout({
  children,
  title,
  category,
  parentHref = "/hero",
}: AdminConsoleLayoutProps) {
  useHost();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Sync browser document title with current page
  useEffect(() => {
    document.title = `${title} • Ominiyet Cloud Admin`;
  }, [title]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124] font-sans">
      {/* ── 1. Google Cloud Console Header ── */}
      <ConsoleHeader
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* ── 2. Platform Config Sidebar with Next.js Links ── */}
        <ConsoleSidebar
          collapsed={!sidebarOpen}
          onToggleCollapse={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* ── 3. Main Content: Page Route ── */}
        <main className="flex-1 overflow-y-auto bg-white flex flex-col justify-between">
          <div className="p-4 sm:p-6 space-y-4 w-full mx-auto max-w-7xl">
            {/* Interactive Breadcrumbs with Next.js Link Navigation */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-[#5F6368] font-sans"
            >
              <Link
                href="/hero"
                className="text-[#1A73E8] hover:underline cursor-pointer focus:outline-none"
              >
                Ominiyet Cloud
              </Link>
              <span>/</span>
              <Link
                href={parentHref}
                className="text-[#5F6368] hover:text-[#1A73E8] hover:underline cursor-pointer focus:outline-none"
              >
                {category}
              </Link>
              <span>/</span>
              <span className="text-[#202124] font-medium">
                {title}
              </span>
            </nav>

            {/* Page Content */}
            {children}
          </div>

          {/* ── 4. Google Cloud Console Status Footer ── */}
          <ConsoleFooter />
        </main>
      </div>
    </div>
  );
}
