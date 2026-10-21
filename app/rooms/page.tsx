"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { RoomManager } from "../../components/content/RoomManager";

export default function RoomsAdminPage() {
  return (
    <AdminConsoleLayout
      title="Rooms & Suites Management"
      category="Platform Config"
      parentHref="/rooms"
    >
      <RoomManager />
    </AdminConsoleLayout>
  );
}
