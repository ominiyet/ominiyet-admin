"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { TourPackageManager } from "../../components/content/TourPackageManager";

export default function TourPackagesPage() {
  return (
    <AdminConsoleLayout
      title="Tour Packages & Categories"
      category="Platform Config"
      parentHref="/packages"
    >
      <TourPackageManager />
    </AdminConsoleLayout>
  );
}
