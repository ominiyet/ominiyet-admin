import { http } from "./apiClient";

export interface Vehicle {
  id: string;
  slug: string;
  category: string;
  name: string;
  model: string;
  imageUrl: string;
  passengers: string;
  luggage: string;
  ratePerDay: number;
  badge?: string;
  description?: string;
  specs?: string;
  specList?: string[];
  features?: string;
  featureList?: string[];
  notAllowedThings?: string;
  notAllowedList?: string[];
  galleryImages?: string;
  galleryImageList?: string[];
  videoUrl?: string;
  recommendedFor?: string;
  displayOrder: number;
  active: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VehicleFormData {
  slug?: string;
  category: string;
  name: string;
  model?: string;
  imageUrl: string;
  passengers: string;
  luggage?: string;
  ratePerDay: number;
  badge?: string;
  description?: string;
  specs?: string;
  features?: string;
  notAllowedThings?: string;
  galleryImages?: string;
  videoUrl?: string;
  recommendedFor?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface AirportTransfer {
  id: string;
  destination: string;
  approxTime: string;
  sedanRate: number;
  vanRate: number;
  displayOrder: number;
  active: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AirportTransferFormData {
  destination: string;
  approxTime: string;
  sedanRate: number;
  vanRate: number;
  displayOrder?: number;
  isActive?: boolean;
}

export interface VehicleBooking {
  id: string;
  bookingRef: string;
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  serviceType: string;
  vehicleName: string;
  vehicleSlug?: string;
  pickupLocation: string;
  dropoffLocation?: string;
  pickupDate: string;
  returnDate?: string;
  rentalDays: number;
  ratePerDay?: number;
  estimatedTotal?: number;
  passengersCount: number;
  flightNumber?: string;
  withChauffeur: boolean;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  specialRequests?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface VehicleBookingStats {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
}

export const vehicleService = {
  // ── Vehicles (Fleet) ──
  getAllVehicles: async (): Promise<Vehicle[]> => {
    const res = await http.get<Vehicle[]>("/api/v1/admin/vehicles");
    return Array.isArray(res?.data) ? res.data : [];
  },

  getVehicleById: async (id: string): Promise<Vehicle> => {
    const res = await http.get<Vehicle>(`/api/v1/admin/vehicles/${id}`);
    return res.data;
  },

  createVehicle: async (data: VehicleFormData): Promise<Vehicle> => {
    const res = await http.post<Vehicle>("/api/v1/admin/vehicles", data);
    return res.data;
  },

  updateVehicle: async (id: string, data: VehicleFormData): Promise<Vehicle> => {
    const res = await http.put<Vehicle>(`/api/v1/admin/vehicles/${id}`, data);
    return res.data;
  },

  deleteVehicle: async (id: string): Promise<void> => {
    await http.delete(`/api/v1/admin/vehicles/${id}`);
  },

  toggleVehicleActive: async (id: string): Promise<Vehicle> => {
    const res = await http.patch<Vehicle>(`/api/v1/admin/vehicles/${id}/toggle-active`);
    return res.data;
  },

  reorderVehicles: async (ids: string[]): Promise<void> => {
    await http.put("/api/v1/admin/vehicles/reorder", ids);
  },

  // ── Airport Transfers ──
  getAllTransfers: async (): Promise<AirportTransfer[]> => {
    const res = await http.get<AirportTransfer[]>("/api/v1/admin/airport-transfers");
    return Array.isArray(res?.data) ? res.data : [];
  },

  createTransfer: async (data: AirportTransferFormData): Promise<AirportTransfer> => {
    const res = await http.post<AirportTransfer>("/api/v1/admin/airport-transfers", data);
    return res.data;
  },

  updateTransfer: async (id: string, data: AirportTransferFormData): Promise<AirportTransfer> => {
    const res = await http.put<AirportTransfer>(`/api/v1/admin/airport-transfers/${id}`, data);
    return res.data;
  },

  deleteTransfer: async (id: string): Promise<void> => {
    await http.delete(`/api/v1/admin/airport-transfers/${id}`);
  },

  toggleTransferActive: async (id: string): Promise<AirportTransfer> => {
    const res = await http.patch<AirportTransfer>(`/api/v1/admin/airport-transfers/${id}/toggle-active`);
    return res.data;
  },

  // ── Bookings & Inquiries ──
  getAllBookings: async (status?: string): Promise<VehicleBooking[]> => {
    const url = status && status !== "ALL"
      ? `/api/v1/admin/vehicle-bookings?status=${status}`
      : "/api/v1/admin/vehicle-bookings";
    const res = await http.get<VehicleBooking[]>(url);
    return Array.isArray(res?.data) ? res.data : [];
  },

  getBookingStats: async (): Promise<VehicleBookingStats> => {
    const res = await http.get<VehicleBookingStats>("/api/v1/admin/vehicle-bookings/stats");
    return res.data;
  },

  updateBookingStatus: async (id: string, status: string, adminNotes?: string): Promise<VehicleBooking> => {
    const res = await http.patch<VehicleBooking>(`/api/v1/admin/vehicle-bookings/${id}/status`, {
      status,
      adminNotes,
    });
    return res.data;
  },

  deleteBooking: async (id: string): Promise<void> => {
    await http.delete(`/api/v1/admin/vehicle-bookings/${id}`);
  },
};
