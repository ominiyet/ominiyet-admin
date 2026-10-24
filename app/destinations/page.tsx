"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { DestinationManager } from "../../components/content/DestinationManager";

export default function DestinationsAdminPage() {
  return (
    <AdminConsoleLayout
      title="Manage Destinations & Highlights"
      category="Platform Config"
      parentHref="/destinations"
    >
      <DestinationManager />
    </AdminConsoleLayout>
  );
}
