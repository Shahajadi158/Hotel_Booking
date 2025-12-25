export interface Room {
  id: string;
  name: string;
  type: string;
  price: number;
  capacity: number;
  size: number;
  image_url: string;
  facilities: string[];
  description: string;
  is_available: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  booking_id: string;
  room_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  guests: number;
  special_requests: string;
  total_price: number;
  status: string;
  created_at: string;
}

export interface BookingFormData {
  room_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  guests: number;
  special_requests: string;
}

export type Page = 'home' | 'rooms' | 'booking' | 'contact';
