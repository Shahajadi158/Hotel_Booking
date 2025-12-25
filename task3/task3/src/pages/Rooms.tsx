import { useEffect, useState } from 'react';
import { Users, Maximize, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Room, Page } from '../types';

interface RoomsProps {
  onNavigate: (page: Page, roomId?: string) => void;
}

export default function Rooms({ onNavigate }: RoomsProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRooms();
  }, []);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Rooms</h1>
          <p className="text-xl">Find your perfect room</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">{rooms.map((room) => (
              <div
                key={room.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition-shadow"
              >
                <div className="relative h-64">
                  <img
                    src={room.image_url}
                    alt={room.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {room.type}
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{room.name}</h3>

                  <div className="flex items-center space-x-4 text-gray-600 mb-4">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      <span className="text-sm">{room.capacity} Guests</span>
                    </div>
                    <div className="flex items-center">
                      <Maximize className="h-4 w-4 mr-1" />
                      <span className="text-sm">{room.size} m²</span>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-4 line-clamp-2">{room.description}</p>

                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Facilities:</h4>
                    <div className="flex flex-wrap gap-2">
                      {room.facilities.slice(0, 4).map((facility, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                        >
                          <Check className="h-3 w-3 mr-1 text-green-600" />
                          {facility}
                        </span>
                      ))}
                      {room.facilities.length > 4 && (
                        <span className="text-xs text-gray-500 px-2 py-1">
                          +{room.facilities.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div>
                      <span className="text-3xl font-bold text-blue-600">${room.price}</span>
                      <span className="text-gray-600 ml-2">/ night</span>
                    </div>
                    <button
                      onClick={() => onNavigate('booking', room.id)}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
      </div>
    </div>
  );
}
