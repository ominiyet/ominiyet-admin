"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { ProductManager } from "../../components/content/ProductManager";

export default function ProductsAdminPage() {
  return (
    <AdminConsoleLayout
      title="Ceylon Artisan Products & Categories"
      category="Platform Config"
      parentHref="/products"
    >
      <ProductManager />
    </AdminConsoleLayout>
  );
}
