"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { KidActivityManager } from "../../components/content/KidActivityManager";

export default function ForKidsAdminPage() {
  return (
    <AdminConsoleLayout
      title="Kids & Family Experiences"
      category="Platform Config"
      parentHref="/for-kids"
    >
      <KidActivityManager />
    </AdminConsoleLayout>
  );
}
