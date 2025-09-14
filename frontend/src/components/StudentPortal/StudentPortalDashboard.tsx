import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  MessageSquare, 
  DollarSign, 
  Trophy, 
  Users, 
  ChevronRight,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Bell
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface DashboardData {
  student: {
    name: string;
    beltRank: string;
    program: string;
    nextClass?: {
      name: string;
      time: string;
      instructor: string;
    };
  };
  subscription: {
    status: string;
    plan: string;
    nextBillingDate: string;
    classesRemaining?: number;
  };
  upcomingEvents: Array<{
    id: string;
    name: string;
    date: string;
    type: string;
    registered: boolean;
  }>;
  recentMessages: Array<{
    id: string;
    from: string;
    subject: string;
    preview: string;
    time: string;
    unread: boolean;
  }>;
  announcements: Array<{
    id: string;
    title: string;
    content: string;
    priority: 'low' | 'normal' | 'high' | 'urgent';
    date: string;
  }>;
  attendance: {
    thisMonth: number;
    lastMonth: number;
    streak: number;
  };
  achievements: Array<{
    id: string;
    title: string;
    description: string;
    earnedDate: string;
    icon: string;
  }>;
}

export default function StudentPortalDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/portal/dashboard');
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">Failed to load dashboard data</p>
      </div>
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'normal': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {dashboardData.student.name}!
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-blue-100">
          <span className="flex items-center">
            <Trophy className="h-5 w-5 mr-2" />
            {dashboardData.student.beltRank}
          </span>
          <span className="flex items-center">
            <Users className="h-5 w-5 mr-2" />
            {dashboardData.student.program}
          </span>
          {dashboardData.attendance.streak > 0 && (
            <span className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              {dashboardData.attendance.streak} day streak!
            </span>
          )}
        </div>
      </div>

      {/* Next Class Card */}
      {dashboardData.student.nextClass && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Your Next Class</h2>
            <Link to="/portal/schedule" className="text-blue-600 hover:text-blue-700">
              View Schedule <ChevronRight className="inline h-4 w-4" />
            </Link>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">
                  {dashboardData.student.nextClass.name}
                </h3>
                <p className="text-gray-600 flex items-center mt-1">
                  <Clock className="h-4 w-4 mr-2" />
                  {dashboardData.student.nextClass.time}
                </p>
                <p className="text-gray-600 flex items-center mt-1">
                  <Users className="h-4 w-4 mr-2" />
                  Instructor: {dashboardData.student.nextClass.instructor}
                </p>
              </div>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                Check In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Important Announcements */}
      {dashboardData.announcements.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <Bell className="h-5 w-5 mr-2 text-blue-600" />
            <h2 className="text-lg font-semibold">Important Announcements</h2>
          </div>
          <div className="space-y-3">
            {dashboardData.announcements.map((announcement) => (
              <div 
                key={announcement.id} 
                className={`border rounded-lg p-4 ${getPriorityColor(announcement.priority)}`}
              >
                <h3 className="font-semibold mb-1">{announcement.title}</h3>
                <p className="text-sm">{announcement.content}</p>
                <p className="text-xs mt-2 opacity-75">{announcement.date}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Subscription Status */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Subscription</h2>
            <Link to="/portal/payments" className="text-blue-600 hover:text-blue-700">
              Manage <ChevronRight className="inline h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Status</span>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                dashboardData.subscription.status === 'active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {dashboardData.subscription.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Plan</span>
              <span className="font-medium">{dashboardData.subscription.plan}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Next Billing</span>
              <span className="font-medium">{dashboardData.subscription.nextBillingDate}</span>
            </div>
            {dashboardData.subscription.classesRemaining !== undefined && (
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Classes Remaining</span>
                <span className="font-medium">{dashboardData.subscription.classesRemaining}</span>
              </div>
            )}
          </div>
        </div>

        {/* Attendance Stats */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Attendance</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">This Month</span>
              <span className="text-2xl font-bold text-blue-600">
                {dashboardData.attendance.thisMonth}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Last Month</span>
              <span className="text-xl font-semibold text-gray-700">
                {dashboardData.attendance.lastMonth}
              </span>
            </div>
            {dashboardData.attendance.streak > 0 && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <div className="flex items-center text-green-700">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  <span className="font-medium">
                    {dashboardData.attendance.streak} day streak! Keep it up!
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Events */}
      {dashboardData.upcomingEvents.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Upcoming Events</h2>
            <Link to="/portal/events" className="text-blue-600 hover:text-blue-700">
              View All <ChevronRight className="inline h-4 w-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {dashboardData.upcomingEvents.slice(0, 4).map((event) => (
              <div key={event.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{event.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      <Calendar className="inline h-4 w-4 mr-1" />
                      {event.date}
                    </p>
                    <span className="inline-block mt-2 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      {event.type}
                    </span>
                  </div>
                  {event.registered ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <Link 
                      to={`/portal/events/${event.id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Register
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Messages */}
      {dashboardData.recentMessages.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Messages</h2>
            <Link to="/portal/messages" className="text-blue-600 hover:text-blue-700">
              View All <ChevronRight className="inline h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {dashboardData.recentMessages.map((message) => (
              <Link 
                key={message.id}
                to={`/portal/messages/${message.id}`}
                className={`block border rounded-lg p-4 hover:shadow-md transition-shadow ${
                  message.unread ? 'bg-blue-50 border-blue-200' : 'bg-white'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      {message.unread && (
                        <span className="h-2 w-2 bg-blue-600 rounded-full mr-2" />
                      )}
                      <h3 className="font-semibold">{message.from}</h3>
                      <span className="ml-auto text-sm text-gray-500">{message.time}</span>
                    </div>
                    <p className="font-medium text-sm mt-1">{message.subject}</p>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-1">{message.preview}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Achievements */}
      {dashboardData.achievements.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Achievements</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {dashboardData.achievements.map((achievement) => (
              <div key={achievement.id} className="text-center">
                <div className="text-4xl mb-2">{achievement.icon}</div>
                <h3 className="font-semibold">{achievement.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                <p className="text-xs text-gray-500 mt-2">{achievement.earnedDate}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}