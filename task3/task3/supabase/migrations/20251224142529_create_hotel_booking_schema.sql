/*
  # Hotel Booking System Schema

  1. New Tables
    - `rooms`
      - `id` (uuid, primary key)
      - `name` (text) - Room name/title
      - `type` (text) - Room type (e.g., Single, Double, Suite)
      - `price` (numeric) - Price per night
      - `capacity` (integer) - Maximum guests
      - `size` (integer) - Room size in square meters
      - `image_url` (text) - Room image URL
      - `facilities` (jsonb) - Array of facilities/amenities
      - `description` (text) - Room description
      - `is_available` (boolean) - Availability status
      - `created_at` (timestamptz) - Creation timestamp

    - `bookings`
      - `id` (uuid, primary key)
      - `booking_id` (text, unique) - Human-readable booking ID
      - `room_id` (uuid, foreign key) - Reference to rooms table
      - `guest_name` (text) - Guest full name
      - `guest_email` (text) - Guest email
      - `guest_phone` (text) - Guest phone number
      - `check_in` (date) - Check-in date
      - `check_out` (date) - Check-out date
      - `guests` (integer) - Number of guests
      - `special_requests` (text) - Special requests or notes
      - `total_price` (numeric) - Total booking price
      - `status` (text) - Booking status (pending, confirmed, cancelled)
      - `created_at` (timestamptz) - Booking creation timestamp

  2. Security
    - Enable RLS on both tables
    - Public read access for rooms (anyone can view available rooms)
    - Public insert access for bookings (anyone can make a booking)
    - Public read access for bookings (guests can view their booking)

  3. Sample Data
    - Insert sample rooms with various types and prices
*/

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL,
  price numeric NOT NULL,
  capacity integer NOT NULL DEFAULT 2,
  size integer NOT NULL,
  image_url text NOT NULL,
  facilities jsonb DEFAULT '[]'::jsonb,
  description text NOT NULL,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id text UNIQUE NOT NULL,
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  guest_phone text NOT NULL,
  check_in date NOT NULL,
  check_out date NOT NULL,
  guests integer NOT NULL,
  special_requests text DEFAULT '',
  total_price numeric NOT NULL,
  status text DEFAULT 'confirmed',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for rooms
CREATE POLICY "Anyone can view available rooms"
  ON rooms FOR SELECT
  USING (true);

-- RLS Policies for bookings
CREATE POLICY "Anyone can create bookings"
  ON bookings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view bookings"
  ON bookings FOR SELECT
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_rooms_type ON rooms(type);
CREATE INDEX IF NOT EXISTS idx_rooms_available ON rooms(is_available);
CREATE INDEX IF NOT EXISTS idx_bookings_room_id ON bookings(room_id);
CREATE INDEX IF NOT EXISTS idx_bookings_booking_id ON bookings(booking_id);
CREATE INDEX IF NOT EXISTS idx_bookings_check_in ON bookings(check_in);
CREATE INDEX IF NOT EXISTS idx_bookings_check_out ON bookings(check_out);

-- Insert sample rooms
INSERT INTO rooms (name, type, price, capacity, size, image_url, facilities, description, is_available) VALUES
  ('Deluxe Ocean View', 'Deluxe', 199, 2, 35, 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=1200', 
   '["Ocean View", "King Bed", "Free WiFi", "Air Conditioning", "Mini Bar", "Smart TV"]'::jsonb,
   'Experience luxury with breathtaking ocean views from your private balcony. This elegantly designed room features a king-size bed and modern amenities.', true),
  
  ('Executive Suite', 'Suite', 349, 4, 65, 'https://images.pexels.com/photos/1743229/pexels-photo-1743229.jpeg?auto=compress&cs=tinysrgb&w=1200',
   '["City View", "2 Bedrooms", "Free WiFi", "Air Conditioning", "Kitchenette", "Living Area", "Smart TV", "Jacuzzi"]'::jsonb,
   'Our most spacious accommodation featuring separate living and sleeping areas, perfect for families or extended stays.', true),
  
  ('Classic Double', 'Standard', 129, 2, 28, 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1200',
   '["Garden View", "Double Bed", "Free WiFi", "Air Conditioning", "Work Desk"]'::jsonb,
   'Comfortable and affordable accommodation with all essential amenities. Perfect for business travelers or couples.', true),
  
  ('Premium Twin', 'Deluxe', 169, 2, 32, 'https://images.pexels.com/photos/271618/pexels-photo-271618.jpeg?auto=compress&cs=tinysrgb&w=1200',
   '["City View", "Twin Beds", "Free WiFi", "Air Conditioning", "Mini Bar", "Coffee Maker", "Smart TV"]'::jsonb,
   'Spacious room with two comfortable beds, ideal for friends or colleagues traveling together.', true),
  
  ('Presidential Suite', 'Suite', 599, 6, 120, 'https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=1200',
   '["Panoramic View", "3 Bedrooms", "Free WiFi", "Air Conditioning", "Full Kitchen", "Dining Area", "Private Terrace", "Hot Tub", "Butler Service"]'::jsonb,
   'The ultimate in luxury accommodation. Featuring panoramic views, private terrace with hot tub, and personalized butler service.', true),
  
  ('Cozy Single', 'Standard', 89, 1, 20, 'https://images.pexels.com/photos/262048/pexels-photo-262048.jpeg?auto=compress&cs=tinysrgb&w=1200',
   '["Garden View", "Single Bed", "Free WiFi", "Air Conditioning", "Work Desk"]'::jsonb,
   'Perfect for solo travelers seeking comfort and value. Compact yet well-appointed with everything you need.', true),
  
  ('Family Room', 'Family', 249, 5, 50, 'https://images.pexels.com/photos/1743231/pexels-photo-1743231.jpeg?auto=compress&cs=tinysrgb&w=1200',
   '["Garden View", "King Bed + Bunk Beds", "Free WiFi", "Air Conditioning", "Mini Fridge", "Play Area", "Smart TV"]'::jsonb,
   'Specially designed for families with children. Features a king bed, bunk beds, and a dedicated play area.', true),
  
  ('Romantic Honeymoon Suite', 'Suite', 449, 2, 55, 'https://images.pexels.com/photos/1329711/pexels-photo-1329711.jpeg?auto=compress&cs=tinysrgb&w=1200',
   '["Ocean View", "King Bed", "Free WiFi", "Air Conditioning", "Champagne on Arrival", "Rose Petals", "Private Balcony", "Jacuzzi", "Smart TV"]'::jsonb,
   'Create unforgettable memories in our romantic suite featuring ocean views, private jacuzzi, and special honeymoon amenities.', true);
