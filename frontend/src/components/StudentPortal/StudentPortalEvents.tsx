import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  DollarSign, 
  Filter,
  Search,
  ChevronRight,
  Star,
  Award,
  Tag,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

interface Event {
  id: string;
  name: string;
  description: string;
  type: 'tournament' | 'seminar' | 'grading' | 'camp' | 'workshop' | 'social' | 'fundraiser' | 'other';
  startDate: string;
  endDate: string;
  location: string;
  maxParticipants: number;
  currentParticipants: number;
  memberPrice: number;
  nonMemberPrice: number;
  earlyBirdPrice?: number;
  earlyBirdDeadline?: string;
  minAge?: number;
  maxAge?: number;
  minBeltRank?: string;
  requiredEquipment?: string[];
  imageUrl?: string;
  isRegistered: boolean;
  registrationStatus?: 'pending' | 'confirmed' | 'waitlisted';
  registrationCloses: string;
  tags: string[];
}

export default function StudentPortalEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, searchQuery, filterType]);

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/portal/events');
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = () => {
    let filtered = events;

    if (filterType !== 'all') {
      filtered = filtered.filter(event => event.type === filterType);
    }

    if (searchQuery) {
      filtered = filtered.filter(event =>
        event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredEvents(filtered);
  };

  const registerForEvent = async (eventId: string) => {
    setRegistering(true);
    try {
      const response = await fetch(`/api/portal/events/${eventId}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        // Update local state
        setEvents(prev => prev.map(event =>
          event.id === eventId
            ? { ...event, isRegistered: true, registrationStatus: data.status }
            : event
        ));
        setShowRegistrationModal(false);
        setSelectedEvent(null);
      }
    } catch (error) {
      console.error('Failed to register for event:', error);
    } finally {
      setRegistering(false);
    }
  };

  const getEventTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      tournament: 'bg-red-100 text-red-800',
      seminar: 'bg-blue-100 text-blue-800',
      grading: 'bg-purple-100 text-purple-800',
      camp: 'bg-green-100 text-green-800',
      workshop: 'bg-yellow-100 text-yellow-800',
      social: 'bg-pink-100 text-pink-800',
      fundraiser: 'bg-orange-100 text-orange-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[type] || colors.other;
  };

  const formatDate = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start.toDateString() === end.toDateString()) {
      return start.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } else {
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Upcoming Events</h1>
        
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Events</option>
            <option value="tournament">Tournaments</option>
            <option value="seminar">Seminars</option>
            <option value="grading">Gradings</option>
            <option value="camp">Camps</option>
            <option value="workshop">Workshops</option>
            <option value="social">Social Events</option>
            <option value="fundraiser">Fundraisers</option>
          </select>
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No events found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <div key={event.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
              {event.imageUrl && (
                <img 
                  src={event.imageUrl} 
                  alt={event.name}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
              )}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold">{event.name}</h3>
                  {event.isRegistered && (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  )}
                </div>
                
                <span className={`inline-block px-2 py-1 text-xs rounded ${getEventTypeColor(event.type)}`}>
                  {event.type}
                </span>

                <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                  {event.description}
                </p>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="h-4 w-4 mr-2" />
                    {formatDate(event.startDate, event.endDate)}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {event.location}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Users className="h-4 w-4 mr-2" />
                    {event.currentParticipants}/{event.maxParticipants} participants
                  </div>
                  <div className="flex items-center text-gray-600">
                    <DollarSign className="h-4 w-4 mr-2" />
                    ${event.memberPrice} (Members)
                    {event.earlyBirdPrice && new Date(event.earlyBirdDeadline!) > new Date() && (
                      <span className="ml-2 text-green-600">
                        ${event.earlyBirdPrice} Early Bird!
                      </span>
                    )}
                  </div>
                </div>

                {event.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {event.tags.map((tag, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-4 border-t">
                  {event.isRegistered ? (
                    <div className="flex items-center justify-between">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        event.registrationStatus === 'confirmed'
                          ? 'bg-green-100 text-green-800'
                          : event.registrationStatus === 'waitlisted'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {event.registrationStatus === 'confirmed' && 'Registered'}
                        {event.registrationStatus === 'waitlisted' && 'Waitlisted'}
                        {event.registrationStatus === 'pending' && 'Pending'}
                      </span>
                      <button
                        onClick={() => setSelectedEvent(event)}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        View Details
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedEvent(event);
                        setShowRegistrationModal(true);
                      }}
                      className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      disabled={event.currentParticipants >= event.maxParticipants}
                    >
                      {event.currentParticipants >= event.maxParticipants
                        ? 'Event Full'
                        : 'Register Now'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Registration Modal */}
      {showRegistrationModal && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Register for {selectedEvent.name}</h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Event Details</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>Date:</strong> {formatDate(selectedEvent.startDate, selectedEvent.endDate)}</p>
                    <p><strong>Location:</strong> {selectedEvent.location}</p>
                    <p><strong>Type:</strong> {selectedEvent.type}</p>
                    {selectedEvent.minAge && (
                      <p><strong>Age Requirements:</strong> {selectedEvent.minAge}-{selectedEvent.maxAge} years</p>
                    )}
                    {selectedEvent.minBeltRank && (
                      <p><strong>Minimum Belt:</strong> {selectedEvent.minBeltRank}</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Pricing</h3>
                  <div className="space-y-1 text-sm">
                    <p>Member Price: <strong>${selectedEvent.memberPrice}</strong></p>
                    <p>Non-Member Price: <strong>${selectedEvent.nonMemberPrice}</strong></p>
                    {selectedEvent.earlyBirdPrice && new Date(selectedEvent.earlyBirdDeadline!) > new Date() && (
                      <p className="text-green-600">
                        Early Bird Special: <strong>${selectedEvent.earlyBirdPrice}</strong>
                        <span className="text-xs ml-2">
                          (until {new Date(selectedEvent.earlyBirdDeadline!).toLocaleDateString()})
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                {selectedEvent.requiredEquipment && selectedEvent.requiredEquipment.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Required Equipment</h3>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {selectedEvent.requiredEquipment.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-semibold text-yellow-800">Registration closes:</p>
                      <p className="text-yellow-700">
                        {new Date(selectedEvent.registrationCloses).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setShowRegistrationModal(false);
                    setSelectedEvent(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  disabled={registering}
                >
                  Cancel
                </button>
                <button
                  onClick={() => registerForEvent(selectedEvent.id)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  disabled={registering}
                >
                  {registering ? 'Registering...' : 'Confirm Registration'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}