"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { VehicleFleetManager } from "../../components/vehicle/VehicleFleetManager";

export default function FleetAdminPage() {
  return (
    <AdminConsoleLayout
      title="Vehicle Fleet & Chauffeurs"
      category="Platform Config"
      parentHref="/fleet"
    >
      <VehicleFleetManager />
    </AdminConsoleLayout>
  );
}
