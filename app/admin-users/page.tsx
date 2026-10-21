"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { UserManager } from "../../components/content/UserManager";

export default function AdminUsersPage() {
  return (
    <AdminConsoleLayout
      title="Admin Users"
      category="Access & Identity"
      parentHref="/admin-users"
    >
      <UserManager activeRoleFilter="ADMIN" />
    </AdminConsoleLayout>
  );
}
