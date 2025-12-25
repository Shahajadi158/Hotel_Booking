import { useEffect, useState } from 'react';
import { Calendar, Users, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Room, BookingFormData } from '../types';

interface BookingProps {
  selectedRoomId?: string;
}

export default function Booking({ selectedRoomId }: BookingProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string>('');

  const [formData, setFormData] = useState<BookingFormData>({
    room_id: selectedRoomId || '',
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    check_in: '',
    check_out: '',
    guests: 1,
    special_requests: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof BookingFormData, string>>>({});

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (selectedRoomId && rooms.length > 0) {
      const room = rooms.find((r) => r.id === selectedRoomId);
      if (room) {
        setSelectedRoom(room);
        setFormData((prev) => ({ ...prev, room_id: selectedRoomId }));
      }
    }
  }, [selectedRoomId, rooms]);

  useEffect(() => {
    if (formData.room_id) {
      const room = rooms.find((r) => r.id === formData.room_id);
      setSelectedRoom(room || null);
    }
  }, [formData.room_id, rooms]);

  const fetchRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_available', true)
        .order('price', { ascending: true });

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof BookingFormData, string>> = {};

    if (!formData.room_id) errors.room_id = 'Please select a room';
    if (!formData.guest_name.trim()) errors.guest_name = 'Name is required';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.guest_email.trim()) {
      errors.guest_email = 'Email is required';
    } else if (!emailRegex.test(formData.guest_email)) {
      errors.guest_email = 'Invalid email';
    }

    if (!formData.guest_phone.trim()) errors.guest_phone = 'Phone is required';
    if (!formData.check_in) errors.check_in = 'Check-in date required';
    if (!formData.check_out) errors.check_out = 'Check-out date required';
    
    if (formData.check_in && formData.check_out) {
      const checkIn = new Date(formData.check_in);
      const checkOut = new Date(formData.check_out);
      if (checkOut <= checkIn) {
        errors.check_out = 'Check-out must be after check-in';
      }
    }

    if (formData.guests < 1) errors.guests = 'At least 1 guest required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const calculateTotalPrice = (): number => {
    if (!selectedRoom || !formData.check_in || !formData.check_out) return 0;

    const checkIn = new Date(formData.check_in);
    const checkOut = new Date(formData.check_out);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));

    return nights > 0 ? nights * selectedRoom.price : 0;
  };

  const generateBookingId = (): string => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `BK${timestamp}${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const totalPrice = calculateTotalPrice();
      const newBookingId = generateBookingId();

      const { error: insertError } = await supabase.from('bookings').insert({
        booking_id: newBookingId,
        room_id: formData.room_id,
        guest_name: formData.guest_name,
        guest_email: formData.guest_email,
        guest_phone: formData.guest_phone,
        check_in: formData.check_in,
        check_out: formData.check_out,
        guests: formData.guests,
        special_requests: formData.special_requests,
        total_price: totalPrice,
        status: 'confirmed',
      });

      if (insertError) throw insertError;

      setBookingId(newBookingId);
      setSuccess(true);
      setFormData({
        room_id: '',
        guest_name: '',
        guest_email: '',
        guest_phone: '',
        check_in: '',
        check_out: '',
        guests: 1,
        special_requests: '',
      });
      setSelectedRoom(null);
    } catch (error) {
      console.error('Error creating booking:', error);
      setError('Failed to create booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'guests' ? parseInt(value) || 1 : value,
    }));

    if (formErrors[name as keyof BookingFormData]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const totalPrice = calculateTotalPrice();
  const nights = formData.check_in && formData.check_out
    ? Math.ceil(
        (new Date(formData.check_out).getTime() - new Date(formData.check_in).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Confirmed</h2>
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 mb-1">Booking ID</p>
              <p className="text-2xl font-bold text-blue-600">{bookingId}</p>
            </div>
            <button
              onClick={() => {
                setSuccess(false);
                setError(null);
              }}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              Make Another Booking
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Book Your Stay</h1>
          <p className="text-xl">Reserve a room</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Booking Details</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Room *
                  </label>
                  <select
                    name="room_id"
                    value={formData.room_id}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.room_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Choose a room</option>
                    {rooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name} - ${room.price}/night
                      </option>
                    ))}
                  </select>
                  {formErrors.room_id && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.room_id}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="guest_name"
                      value={formData.guest_name}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.guest_name ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="John Doe"
                    />
                    {formErrors.guest_name && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.guest_name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="guest_email"
                      value={formData.guest_email}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.guest_email ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="john@example.com"
                    />
                    {formErrors.guest_email && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.guest_email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="guest_phone"
                    value={formData.guest_phone}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.guest_phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="+1 (555) 123-4567"
                  />
                  {formErrors.guest_phone && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.guest_phone}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="inline h-4 w-4 mr-1" />
                      Check-in Date *
                    </label>
                    <input
                      type="date"
                      name="check_in"
                      value={formData.check_in}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.check_in ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {formErrors.check_in && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.check_in}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="inline h-4 w-4 mr-1" />
                      Check-out Date *
                    </label>
                    <input
                      type="date"
                      name="check_out"
                      value={formData.check_out}
                      onChange={handleInputChange}
                      min={
                        formData.check_in ||
                        new Date(Date.now() + 86400000).toISOString().split('T')[0]
                      }
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.check_out ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {formErrors.check_out && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.check_out}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users className="inline h-4 w-4 mr-1" />
                    Number of Guests *
                  </label>
                  <input
                    type="number"
                    name="guests"
                    value={formData.guests}
                    onChange={handleInputChange}
                    min="1"
                    max={selectedRoom?.capacity || 10}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.guests ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.guests && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.guests}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Requests
                  </label>
                  <textarea
                    name="special_requests"
                    value={formData.special_requests}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Any special requirements or requests..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Processing...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Booking Summary</h3>

              {selectedRoom ? (
                <div>
                  <img
                    src={selectedRoom.image_url}
                    alt={selectedRoom.name}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                  <h4 className="font-semibold text-gray-900 mb-2">{selectedRoom.name}</h4>
                  <p className="text-sm text-gray-600 mb-4">{selectedRoom.type}</p>

                  <div className="space-y-3 border-t pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Price per night:</span>
                      <span className="font-semibold">${selectedRoom.price}</span>
                    </div>

                    {nights > 0 && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Number of nights:</span>
                          <span className="font-semibold">{nights}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold border-t pt-3">
                          <span>Total:</span>
                          <span className="text-blue-600">${totalPrice}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  Select a room to see booking details
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
