"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { EventManager } from "../../components/content/EventManager";

export default function EventsAdminPage() {
  return (
    <AdminConsoleLayout
      title="Island Events & Celebrations"
      category="Platform Config"
      parentHref="/events"
    >
      <EventManager />
    </AdminConsoleLayout>
  );
}
