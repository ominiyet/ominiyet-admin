"use client";

import { AdminConsoleLayout } from "../../components/layout/AdminConsoleLayout";
import { HeroSlideManager } from "../../components/content/HeroSlideManager";

export default function HeroPage() {
  return (
    <AdminConsoleLayout
      title="Hero Slider & Buttons"
      category="Platform Config"
      parentHref="/hero"
    >
      <HeroSlideManager />
    </AdminConsoleLayout>
  );
}
