export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: "tourist" | "guide" | "admin";
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface TouristSpot {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  category: string | null;
  images: string[] | null;
  opening_hours: string | null;
  entry_fee: number | null;
  rating: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  tour_packages?: TourPackage[];
}

export interface TourPackage {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  duration_days: number;
  price_per_person: number;
  max_capacity: number;
  difficulty: "easy" | "moderate" | "challenging";
  cover_image: string | null;
  status: "draft" | "active" | "inactive";
  created_at: string;
  updated_at: string;
  spots?: TouristSpot[];
  pivot?: { visit_order: number; estimated_minutes: number | null };
}

export interface Booking {
  id: number;
  booking_ref: string;
  user_id: number;
  tour_package_id: number;
  tour_date: string;
  number_of_people: number;
  total_price: number;
  status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";
  payment_status: "pending" | "paid" | "failed" | "refunded";
  special_requests: string | null;
  created_at: string;
  updated_at: string;
  user?: User;
  tour_package?: TourPackage;
  guide_assignment?: GuideAssignment;
  participants?: BookingParticipant[];
  tour_progress?: TourProgress[];
  review?: Review | null;
}

export interface GuideAssignment {
  id: number;
  booking_id: number;
  guide_id: number;
  status: "assigned" | "accepted" | "completed" | "declined";
  notes: string | null;
  created_at: string;
  guide?: User;
  booking?: Booking;
}

export interface UserNotification {
  id: number;
  user_id: number;
  type: string;
  title: string;
  body: string | null;
  is_read: boolean;
  read_at: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface BookingParticipant {
  id: number;
  full_name: string;
  age: number | null;
  id_type: string | null;
  id_number: string | null;
  is_checked_in?: boolean;
  checked_in_at?: string | null;
  qr_ticket?: QrTicket;
}

export interface QrTicket {
  id: number;
  participant_id: number;
  booking_id: number;
  qr_token: string;
  qr_image_url: string | null;
  is_scanned: boolean;
  scanned_at: string | null;
  scanned_by: number | null;
  expires_at: string;
}

export interface TourProgress {
  id: number;
  booking_id: number;
  spot_id: number;
  status: "in_progress" | "visited" | "skipped";
  started_at: string | null;
  completed_at: string | null;
  spot?: TouristSpot;
}

export interface Review {
  id: number;
  booking_id: number;
  rating: number;
  comment: string | null;
}

export interface AnalyticsOverview {
  total_bookings: number;
  total_revenue: number;
  active_tours_today: number;
  completed_tours: number;
  cancelled_tours: number;
  total_visitors: number;
  cancellation_rate: number;
}

export interface RevenueDataPoint {
  date: string;
  bookings: number;
  revenue: number;
}

export interface TopSpot {
  id: number;
  name: string;
  booking_count: number;
}

export interface GuidePerformance {
  id: number;
  full_name: string;
  total_assignments: number;
  completed_tours: number;
  declined_tours: number;
}

export interface StatusBreakdown {
  status: string;
  count: number;
}

export interface Analytics {
  overview: AnalyticsOverview;
  revenue_trend: RevenueDataPoint[];
  top_spots: TopSpot[];
  guide_performance: GuidePerformance[];
  booking_status_breakdown: StatusBreakdown[];
}

export interface PaginatedResponse<T> {
  data: T[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    path: string;
    per_page: number;
    to: number;
    total: number;
  };
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface SpotFormData {
  name: string;
  description?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  category?: string;
  images?: string[];
  opening_hours?: string;
  entry_fee?: number;
  is_active?: boolean;
}

export interface TourPackageFormData {
  title: string;
  description?: string;
  duration_days: number;
  price_per_person: number;
  max_capacity: number;
  difficulty: "easy" | "moderate" | "challenging";
  cover_image?: string;
  status: "draft" | "active" | "inactive";
  spots?: { spot_id: number; visit_order: number; estimated_minutes?: number }[];
}

export interface NotificationFormData {
  user_id?: number;
  role?: string;
  type: string;
  title: string;
  body?: string;
  metadata?: Record<string, unknown>;
  send_push?: boolean;
  send_sms?: boolean;
}