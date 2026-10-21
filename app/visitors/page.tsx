"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { VisitorManager } from "../../components/content/VisitorManager";

export default function VisitorsPage() {
  return (
    <AdminConsoleLayout
      title="Website Visitors & GPS"
      category="Traffic & Telemetry"
      parentHref="/visitors"
    >
      <VisitorManager />
    </AdminConsoleLayout>
  );
}
