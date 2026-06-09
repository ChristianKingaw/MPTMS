import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { AuthResponse, Analytics, Booking, GuideAssignment, PaginatedResponse, SpotFormData, TouristSpot, TourPackage, TourPackageFormData, User, UserNotification, NotificationFormData } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("admin_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message: string }>) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login/";
      }
    }
    return Promise.reject(error);
  }
);

function getAuthHeaders() {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ── Auth ──
export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/login", { email, password });
  return data;
}

export async function logout(): Promise<void> {
  await api.post("/logout");
}

export async function getProfile(): Promise<{ user: User }> {
  const { data } = await api.get("/profile");
  return data;
}

// ── Tourist Spots (admin) ──
export async function getSpots(page = 1): Promise<PaginatedResponse<TouristSpot>> {
  const { data } = await api.get(`/admin/spots?page=${page}`);
  return data;
}

export async function getSpot(id: number): Promise<{ spot: TouristSpot }> {
  const { data } = await api.get(`/admin/spots/${id}`);
  return data;
}

export async function createSpot(form: SpotFormData): Promise<{ spot: TouristSpot }> {
  const { data } = await api.post("/admin/spots", form);
  return data;
}

export async function updateSpot(id: number, form: Partial<SpotFormData>): Promise<{ spot: TouristSpot }> {
  const { data } = await api.put(`/admin/spots/${id}`, form);
  return data;
}

export async function deleteSpot(id: number): Promise<void> {
  await api.delete(`/admin/spots/${id}`);
}

// ── Tour Packages (admin) ──
export async function getTourPackages(page = 1): Promise<PaginatedResponse<TourPackage>> {
  const { data } = await api.get(`/admin/tour-packages?page=${page}`);
  return data;
}

export async function getTourPackage(id: number): Promise<{ package: TourPackage }> {
  const { data } = await api.get(`/admin/tour-packages/${id}`);
  return data;
}

export async function createTourPackage(form: TourPackageFormData): Promise<{ package: TourPackage }> {
  const { data } = await api.post("/admin/tour-packages", form);
  return data;
}

export async function updateTourPackage(id: number, form: Partial<TourPackageFormData>): Promise<{ package: TourPackage }> {
  const { data } = await api.put(`/admin/tour-packages/${id}`, form);
  return data;
}

export async function deleteTourPackage(id: number): Promise<void> {
  await api.delete(`/admin/tour-packages/${id}`);
}

// ── Bookings ──
export async function getBookings(page = 1): Promise<PaginatedResponse<Booking>> {
  const { data } = await api.get(`/admin/bookings?page=${page}`);
  return data;
}

export async function getBooking(id: number): Promise<{ booking: Booking }> {
  const { data } = await api.get(`/admin/bookings/${id}`);
  return data;
}

// ── Guides ──
export async function getGuides(page = 1): Promise<PaginatedResponse<User & { active_tours: number }>> {
  const { data } = await api.get(`/admin/guides?page=${page}`);
  return data;
}

// ── Guide Assignment ──
export async function assignGuide(bookingId: number, guideId: number, notes?: string): Promise<{ message: string; assignment: GuideAssignment }> {
  const { data } = await api.post("/admin/assign-guide", { booking_id: bookingId, guide_id: guideId, notes });
  return data;
}

// ── Notifications ──
export async function sendNotification(form: NotificationFormData): Promise<{ message: string; count: number }> {
  const { data } = await api.post("/admin/send-notification", form);
  return data;
}

export async function getNotifications(page = 1): Promise<PaginatedResponse<UserNotification>> {
  const { data } = await api.get(`/notifications?page=${page}`);
  return data;
}

// ── Analytics ──
export async function getAnalytics(from?: string, to?: string): Promise<Analytics> {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const { data } = await api.get(`/admin/analytics?${params.toString()}`);
  return data;
}

// ── Users ──
export async function getUsers(page = 1, role?: string): Promise<PaginatedResponse<User>> {
  const params = new URLSearchParams();
  params.set("page", String(page));
  if (role) params.set("role", role);
  const { data } = await api.get(`/admin/users?${params.toString()}`);
  return data;
}

export async function updateUser(id: number, form: Partial<{ is_active: boolean; role: string }>): Promise<{ user: User }> {
  const { data } = await api.put(`/admin/users/${id}`, form);
  return data;
}

// ── Media ──
export async function uploadSpotImage(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("image", file);
  const { data } = await api.post("/admin/media/upload/spot-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}