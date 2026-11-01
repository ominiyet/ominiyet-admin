import { http, ApiResponse } from "./apiClient";

export interface TourPackageItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  categoryLabel?: string;
  badgeText?: string;
  badgeColor?: string;
  days: string;
  pax?: string;
  vehicleType?: string;
  price?: string | number;
  pricePer?: string;
  imageUrl: string;
  galleryImages?: string;
  youtubeVideoUrl?: string;
  route?: string;
  overview?: string;
  inclusions?: string;
  itinerary?: string;
  hotels?: string;

  // Geolocation
  locationName?: string;
  latitude?: number;
  longitude?: number;

  displayOrder: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TourPackageFormData {
  slug?: string;
  title: string;
  category: string;
  categoryLabel?: string;
  badgeText?: string;
  badgeColor?: string;
  days: string;
  pax?: string;
  vehicleType?: string;
  price?: string | number;
  pricePer?: string;
  imageUrl: string;
  galleryImages?: string;
  youtubeVideoUrl?: string;
  route?: string;
  overview?: string;
  inclusions?: string;
  itinerary?: string;
  hotels?: string;

  locationName?: string;
  latitude?: number;
  longitude?: number;

  displayOrder?: number;
  isActive?: boolean;
}

export const packageService = {
  /**
   * Fetch all tour packages (both active and inactive) for admin console from database.
   */
  async getAllPackages(): Promise<TourPackageItem[]> {
    // 1. Try Admin authenticated endpoint
    try {
      const res = await http.get<TourPackageItem[]>("/api/v1/admin/packages");
      if (Array.isArray(res?.data) && res.data.length > 0) {
        return normalizePackages(res.data);
      }
    } catch (err) {
      console.warn("Admin packages fetch failed, trying public endpoint...", err);
    }

    // 2. Try Public endpoint from current API base
    try {
      const pubRes = await http.get<TourPackageItem[]>("/api/v1/public/packages", { skipAuth: true });
      if (Array.isArray(pubRes?.data) && pubRes.data.length > 0) {
        return normalizePackages(pubRes.data);
      }
    } catch (err) {
      console.warn("Local public packages fetch failed, trying production API...", err);
    }

    // 3. Fallback to production live API (database)
    try {
      const prodRes = await fetch("https://api.ominiyet.com/api/v1/public/packages", {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (prodRes.ok) {
        const json = await prodRes.json();
        if (Array.isArray(json?.data) && json.data.length > 0) {
          return normalizePackages(json.data);
        }
      }
    } catch (err) {
      console.error("Failed to load tour packages from database fallback:", err);
    }

    return [];
  },

  /**
   * Fetch package details by ID.
   */
  async getPackageById(id: string): Promise<TourPackageItem> {
    const res = await http.get<TourPackageItem>(`/api/v1/admin/packages/${id}`);
    return res.data;
  },

  /**
   * Create a new tour package.
   */
  async createPackage(data: TourPackageFormData): Promise<TourPackageItem> {
    const res = await http.post<TourPackageItem>("/api/v1/admin/packages", data);
    return res.data;
  },

  /**
   * Update an existing tour package.
   */
  async updatePackage(id: string, data: TourPackageFormData): Promise<TourPackageItem> {
    const res = await http.put<TourPackageItem>(`/api/v1/admin/packages/${id}`, data);
    return res.data;
  },

  /**
   * Delete a tour package.
   */
  async deletePackage(id: string): Promise<void> {
    await http.delete(`/api/v1/admin/packages/${id}`);
  },

  /**
   * Toggle tour package active status.
   */
  async toggleActive(id: string): Promise<TourPackageItem> {
    const res = await http.patch<TourPackageItem>(`/api/v1/admin/packages/${id}/toggle-active`);
    return res.data;
  },

  /**
   * Reorder tour packages.
   */
  async reorderPackages(orderedIds: string[]): Promise<void> {
    await http.put("/api/v1/admin/packages/reorder", orderedIds);
  },
};

function normalizePackages(items: any[]): TourPackageItem[] {
  return items.map((p, idx) => ({
    id: String(p.id || p.slug || `pkg-${idx}`),
    slug: String(p.slug || "").trim(),
    title: String(p.title || "").trim(),
    category: String(p.category || "").trim(),
    categoryLabel: p.categoryLabel || p.category || "",
    badgeText: p.badgeText || "",
    badgeColor: p.badgeColor || "amber",
    days: p.days || "",
    pax: p.pax || "",
    vehicleType: p.vehicleType || "",
    price: p.price,
    pricePer: p.pricePer || "per person",
    imageUrl: p.imageUrl || "",
    galleryImages: p.galleryImages || "",
    youtubeVideoUrl: p.youtubeVideoUrl || "",
    route: p.route || "",
    overview: p.overview || "",
    inclusions: p.inclusions || "",
    itinerary: p.itinerary || "",
    hotels: p.hotels || "",
    locationName: p.locationName || "",
    latitude: p.latitude,
    longitude: p.longitude,
    displayOrder: typeof p.displayOrder === "number" ? p.displayOrder : idx + 1,
    active: p.active !== undefined ? Boolean(p.active) : Boolean(p.isActive ?? true),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  })).sort((a, b) => a.displayOrder - b.displayOrder);
}

