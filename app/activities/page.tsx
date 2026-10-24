"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { ExperienceManager } from "../../components/content/ExperienceManager";

export default function ActivitiesAdminPage() {
  return (
    <AdminConsoleLayout
      title="Activities & Experiences"
      category="Platform Config"
      parentHref="/activities"
    >
      <ExperienceManager />
    </AdminConsoleLayout>
  );
}
