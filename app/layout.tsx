import type { Metadata } from "next";
import { HostGuard } from "../components/guard/HostGuard";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ominiyet Villa • Host Panel",
  description: "Official Administration and Property Control Center for Ominiyet Villa",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0B0F19] text-[#F1F5F9]">
        <HostGuard>{children}</HostGuard>
      </body>
    </html>
  );
}
