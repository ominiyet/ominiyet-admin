"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { UserManager } from "../../components/content/UserManager";

export default function GeneralUsersPage() {
  return (
    <AdminConsoleLayout
      title="General Users"
      category="Access & Identity"
      parentHref="/admin-users"
    >
      <UserManager activeRoleFilter="USER" />
    </AdminConsoleLayout>
  );
}
