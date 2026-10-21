import type { Metadata } from "next";
import { HostGuard } from "../components/guard/HostGuard";
import InitialMapLoader from "../components/common/InitialMapLoader";
import PageTransition from "../components/common/PageTransition";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ominiyet Villa • Host Panel",
  description: "Official Administration and Property Control Center for Ominiyet Villa",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" }
    ],
    apple: [
      { url: "/apple-icon.png" }
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0B0F19] text-[#F1F5F9]">
        <InitialMapLoader />
        <HostGuard>
          <PageTransition>{children}</PageTransition>
        </HostGuard>
      </body>
    </html>
  );
}
