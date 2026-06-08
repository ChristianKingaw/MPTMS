export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: "tourist" | "guide" | "admin";
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TouristSpot {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  location: string | null;
  latitude: string | null;
  longitude: string | null;
  category: string | null;
  images: string[];
  opening_hours: string | null;
  entry_fee: string;
  rating: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TourPackage {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  duration_days: number;
  price_per_person: string;
  max_capacity: number;
  difficulty: "easy" | "moderate" | "challenging";
  cover_image: string | null;
  status: "draft" | "active" | "inactive";
  created_at: string;
  updated_at: string;
  spots?: (TouristSpot & {
    pivot: {
      tour_package_id: number;
      spot_id: number;
      visit_order: number;
      estimated_minutes: number;
    };
  })[];
}

export interface BookingParticipant {
  id: number;
  booking_id: number;
  full_name: string;
  age: number | null;
  id_type: string | null;
  id_number: string | null;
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
  created_at: string;
  updated_at: string;
}

export interface GuideAssignment {
  id: number;
  booking_id: number;
  guide_id: number;
  status: "assigned" | "accepted" | "declined" | "completed";
  notes: string | null;
  guide?: User;
}

export interface TourProgress {
  id: number;
  booking_id: number;
  spot_id: number;
  status: "pending" | "in_progress" | "visited" | "skipped";
  started_at: string | null;
  completed_at: string | null;
  updated_by: number | null;
  spot?: TouristSpot;
}

export interface Review {
  id: number;
  booking_id: number;
  user_id: number;
  tour_package_id: number;
  guide_id: number | null;
  rating: number;
  comment: string | null;
}

export interface Booking {
  id: number;
  booking_ref: string;
  user_id: number;
  tour_package_id: number;
  tour_date: string;
  number_of_people: number;
  total_price: string;
  status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled" | "no_show";
  payment_status: "unpaid" | "paid" | "refunded";
  special_requests: string | null;
  created_at: string;
  updated_at: string;
  tour_package?: TourPackage;
  participants?: BookingParticipant[];
  guide_assignment?: GuideAssignment;
  tour_progress?: TourProgress[];
  review?: Review;
}

export interface Notification {
  id: number;
  user_id: number;
  type: string;
  title: string;
  body: string | null;
  is_read: boolean;
  read_at: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number | null;
  last_page: number;
  last_page_url: string;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface CreateParticipantInput {
  full_name: string;
  age?: number | null;
  id_type?: string | null;
  id_number?: string | null;
}

export interface CreateBookingInput {
  tour_package_id: number;
  tour_date: string;
  participants: CreateParticipantInput[];
  special_requests?: string | null;
}

export interface PaymentCheckoutResponse {
  message: string;
  redirect_url?: string;
  source_id?: string;
  client_key?: string;
  payment_intent_id?: string;
  amount?: string;
  currency?: string;
}