"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { GalleryManager } from "../../components/content/GalleryManager";

export default function GalleryAdminPage() {
  return (
    <AdminConsoleLayout
      title="Photo Gallery"
      category="Platform Config"
      parentHref="/gallery"
    >
      <GalleryManager />
    </AdminConsoleLayout>
  );
}
