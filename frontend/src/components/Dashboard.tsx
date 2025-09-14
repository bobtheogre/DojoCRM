// src/components/Dashboard.tsx
import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { useDashboardStats, useStudents } from '../hooks/useApi'
import { StudentsService } from '../lib/api'
import ThemeSelector from './ThemeSelector'
import SearchBar from './SearchBar'
import QuickActions from './QuickActions'
import RecordPaymentModal from './RecordPaymentModal'
import UserProfile from './UserProfile'
import DojoAdmin from './DojoAdmin'
import LeadManagement from './LeadManagement'
import LeadDetailsEnhanced from './LeadDetailsEnhanced'
import ClassManagement from './ClassManagement'
import ClassCheckIn from './ClassCheckIn'
import AddStudentForm from './AddStudentForm'
import CampaignManagement from './CampaignManagement'
import { uploadPhoto, ensureStorageBucket } from '../utils/photoUpload'
import { mockLeads, type Lead } from '../data/mockLeads'
import { type ClassSession } from '../data/mockClasses'
import type { Student } from '../services/types'

const Dashboard: React.FC = () => {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  
  // Use new API hooks
  const { stats: dashboardStats } = useDashboardStats()
  const { students } = useStudents()
  
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [selectedClass, setSelectedClass] = useState<ClassSession | null>(null)
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [showAddStudentForm, setShowAddStudentForm] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  // Update filtered students when students data changes
  React.useEffect(() => {
    if (students) {
      const filtered = students.filter((student) => {
        const profile = student.profile
        if (!profile) return false
        
        const fullName = (profile.full_name || '').toLowerCase()
        const searchLower = searchQuery.toLowerCase()
        
        return fullName.includes(searchLower) ||
               profile.email?.toLowerCase().includes(searchLower) ||
               profile.phone?.includes(searchQuery) ||
               student.student_id.toLowerCase().includes(searchLower)
      })
      setFilteredStudents(filtered)
    }
  }, [students, searchQuery])

  // Use real data if available, fallback to mock data
  const stats = dashboardStats ? {
    totalStudents: dashboardStats.totalStudents,
    activeClasses: dashboardStats.totalClasses,
    monthlyRevenue: dashboardStats.monthlyRevenue,
    upcomingEvents: dashboardStats.upcomingEvents
  } : {
    totalStudents: 127,
    activeClasses: 8,
    monthlyRevenue: 12450,
    upcomingEvents: 3
  }

  // Calculate active leads from mock data for now
  const activeLeadsCount = mockLeads.filter(lead => !['converted', 'lost'].includes(lead.status)).length

  const upcomingClasses = [
    { id: 1, name: 'Adult Karate', time: '6:00 PM', students: 15, instructor: 'Sensei Williams' },
    { id: 2, name: 'Kids Taekwondo', time: '7:30 PM', students: 12, instructor: 'Master Lee' },
    { id: 3, name: 'Advanced Sparring', time: '8:00 PM', students: 8, instructor: 'Sensei Garcia' }
  ]

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/login')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  // Quick action handlers
  const handleAddStudent = () => {
    setShowAddStudentForm(true)
  }

  const handleCloseAddStudentForm = () => {
    setShowAddStudentForm(false)
  }

  const handleSubmitStudent = async (studentData: {
    email: string;
    firstName: string;
    lastName: string;
    schoolName?: string;
    organizationId?: string;
    dateOfBirth?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    medicalConditions?: string;
    beltRank?: string;
    status?: string;
    guardians?: any[];
    photoUrl?: string;
    photoThumbnailUrl?: string;
  }) => {
    try {
      // Ensure storage bucket exists
      await ensureStorageBucket();

      let photoUrls = { photoUrl: undefined as string | undefined, photoThumbnailUrl: undefined as string | undefined };

      // Handle photo upload if provided
      if (studentData.photoUrl && studentData.photoUrl.startsWith('data:')) {
        // For now, store the base64 image directly
        // We'll upload to Supabase storage after the bucket is properly configured
        photoUrls.photoUrl = studentData.photoUrl;
        photoUrls.photoThumbnailUrl = studentData.photoUrl;

        // Try to upload to Supabase storage (will fallback to local storage if it fails)
        const tempId = `temp_${Date.now()}`;
        const uploadResult = await uploadPhoto(studentData.photoUrl, 'students', tempId);
        if (uploadResult) {
          photoUrls = uploadResult;
        }
      }

      // Add a default organization ID for now (this should come from user context in a real app)
      const studentWithOrg = {
        ...studentData,
        organizationId: studentData.organizationId || 'default-org-id',
        photoUrl: photoUrls.photoUrl,
        photoThumbnailUrl: photoUrls.photoThumbnailUrl
      }

      // Don't send base64 data to API, only URLs
      // If we're using base64 (local storage), don't send it to the backend
      if (studentWithOrg.photoUrl && studentWithOrg.photoUrl.startsWith('data:')) {
        delete (studentWithOrg as any).photoUrl;
        delete (studentWithOrg as any).photoThumbnailUrl;
      }

      // Create the student using the API
      console.log('Creating student:', studentWithOrg)
      const createdStudent = await StudentsService.create({
        ...studentWithOrg,
        photoUrl: photoUrls.photoUrl,
        photoThumbnailUrl: photoUrls.photoThumbnailUrl
      });

      if (!createdStudent) {
        throw new Error('Failed to create student')
      }

      console.log('Student created successfully:', createdStudent)

      // Handle guardian photos if any
      if (studentData.guardians && studentData.guardians.length > 0) {
        for (const guardian of studentData.guardians) {
          if (guardian.photoUrl && guardian.photoUrl.startsWith('data:')) {
            const guardianPhotoResult = await uploadPhoto(
              guardian.photoUrl,
              'guardians',
              `${createdStudent.id}_${guardian.id || Date.now()}`
            );
            if (guardianPhotoResult) {
              guardian.photoUrl = guardianPhotoResult.photoUrl;
              guardian.photoThumbnailUrl = guardianPhotoResult.thumbnailUrl;
            }
          }
        }
        console.log('Guardian creation with photos will be implemented separately:', studentData.guardians)
      }

      // Close the form and refresh the students list
      setShowAddStudentForm(false)

      // Switch to the students tab to show the new student
      setActiveTab('students')

    } catch (error) {
      console.error('Error creating student:', error)
      // Re-throw error so the form can handle it
      throw error
    }
  }

  const handleScheduleClass = () => {
    setActiveTab('classes')
    console.log('Schedule Class clicked')
    // TODO: Open schedule class modal or navigate to class management
  }

  const handleRecordPayment = () => {
    setShowPaymentModal(true)
  }

  const handlePaymentRecorded = (payment: any) => {
    console.log('Payment recorded:', payment)
    // TODO: Send payment to backend API
    // For now, just show success
    setActiveTab('payments')
  }

  // Search handler
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    console.log('Search query:', query)
  }

  // Student handlers (disabled for now while StudentProfile is being updated)
  const handleStudentClick = (student: Student) => {
    console.log('Student clicked:', student)
    // TODO: Re-enable when StudentProfile is updated for new data structure
  }

  const handleDeleteStudent = async (studentId: string) => {
    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      try {
        const success = await StudentsService.delete(studentId);
        if (success) {
          console.log(`Student ${studentId} deleted successfully.`);
          // Refresh the student list by filtering out the deleted student
          setFilteredStudents(prevStudents => prevStudents.filter(s => s.id !== studentId));
        } else {
          console.error(`Failed to delete student ${studentId}.`);
          // Optionally, show an error message to the user
          alert('Failed to delete student. Please try again.');
        }
      } catch (error) {
        console.error('An error occurred while deleting the student:', error);
        alert('An error occurred. Please try again.');
      }
    }
  };

  const StatCard: React.FC<{ title: string; value: string | number; icon: string; color: string; onClick?: () => void }> = 
    ({ title, value, icon, color, onClick }) => (
      <div 
        onClick={onClick}
        className={`${color} backdrop-blur-xl rounded-lg sm:rounded-xl lg:rounded-2xl border border-white/20 shadow-lg p-3 sm:p-4 lg:p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer`}
      >
        <div className="flex items-center justify-between">
          <div className="text-white">
            <p className="text-xs sm:text-sm lg:text-base text-white/80">{title}</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold mt-1">{value}</p>
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl opacity-80">
            {icon}
          </div>
        </div>
      </div>
    )

  const navItems = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'students', label: 'Students', icon: '👥', count: stats.totalStudents },
    { id: 'classes', label: 'Classes', icon: '🥋', count: stats.activeClasses },
    { id: 'leads', label: 'Leads', icon: '🎯', count: activeLeadsCount },
    { id: 'campaigns', label: 'Campaigns', icon: '📢' },
    { id: 'payments', label: 'Payments', icon: '💰' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ]

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white/10 backdrop-blur-xl border-r border-white/20 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 sm:p-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg sm:text-xl">🥋</span>
              </div>
              <div className="text-white">
                <h1 className="font-bold text-lg sm:text-xl">DojoCRM</h1>
                <p className="text-xs sm:text-sm text-white/60">Martial Arts Management</p>
              </div>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white hover:bg-white/10 p-2 rounded-lg"
            >
              ✕
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 pb-4">
            <div className="space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id)
                    setSidebarOpen(false)
                  }}
                  className={`w-full flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl text-left transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-lg sm:text-xl">{item.icon}</span>
                    <span className="font-medium text-sm sm:text-base">{item.label}</span>
                  </div>
                  {item.count !== undefined && (
                    <span className="bg-white/20 text-white px-2 py-1 rounded-full text-xs font-medium">
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-white/20">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">
                  {user?.email?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm truncate">
                  {user?.email?.split('@')[0] || 'User'}
                </p>
                <p className="text-white/60 text-xs">Administrator</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-300 py-2 rounded-lg text-sm transition-all duration-200"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white/10 backdrop-blur-xl border-b border-white/20 px-3 sm:px-4 lg:px-6 xl:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden text-white hover:bg-white/10 p-2 rounded-lg"
              >
                ☰
              </button>
              
              {/* Search Bar */}
              <div className="hidden sm:block">
                <SearchBar onSearch={handleSearch} />
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <QuickActions 
                onAddStudent={handleAddStudent}
                onScheduleClass={handleScheduleClass}
                onRecordPayment={handleRecordPayment}
              />
              <ThemeSelector />
              <UserProfile />
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="mt-3 sm:hidden">
            <SearchBar onSearch={handleSearch} />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-transparent">
          <div className="max-w-full mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-4 sm:py-6 lg:py-8 h-full">
            {/* TODO: StudentProfile component needs to be updated for new database Student type */}
            {/* Main Dashboard Content */}
            {activeTab === 'overview' && (
              <div className="space-y-4 sm:space-y-6 lg:space-y-8 h-full">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
                  <StatCard 
                    title="Total Students" 
                    value={stats.totalStudents} 
                    icon="👥" 
                    color="bg-blue-500/30"
                    onClick={() => setActiveTab('students')}
                  />
                  <StatCard 
                    title="Active Leads" 
                    value={activeLeadsCount} 
                    icon="🎯" 
                    color="bg-green-500/30"
                    onClick={() => setActiveTab('leads')}
                  />
                  <StatCard 
                    title="Active Classes" 
                    value={stats.activeClasses} 
                    icon="🥋" 
                    color="bg-purple-500/30"
                    onClick={() => setActiveTab('classes')}
                  />
                  <StatCard 
                    title="Monthly Revenue" 
                    value={`$${stats.monthlyRevenue.toLocaleString()}`} 
                    icon="💰" 
                    color="bg-yellow-500/30"
                    onClick={() => setActiveTab('payments')}
                  />
                  <StatCard 
                    title="Upcoming Events" 
                    value={stats.upcomingEvents} 
                    icon="📅" 
                    color="bg-red-500/30"
                  />
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 flex-1 min-h-0">
                  {/* Recent Student Activity */}
                  <div className="bg-white/10 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/20 shadow-lg p-4 sm:p-6 flex flex-col min-h-0">
                    <h2 className="text-white text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex-shrink-0">Recent Student Activity</h2>
                    <div className="space-y-3 sm:space-y-4 flex-1 overflow-y-auto">
                      {filteredStudents.slice(0, 6).map((student) => {
                        const profile = student.profile
                        const fullName = profile?.full_name || 'Unknown'
                        const nameInitial = fullName.charAt(0).toUpperCase()
                        return (
                          <div 
                            key={student.id} 
                            onClick={() => handleStudentClick(student)}
                            className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 flex-shrink-0 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
                          >
                            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                              {profile?.avatar_url ? (
                                <img
                                  src={profile.avatar_url}
                                  alt={fullName}
                                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover flex-shrink-0 border-2 border-white/20"
                                />
                              ) : (
                                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base flex-shrink-0">
                                  {nameInitial}
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="text-white font-medium text-sm sm:text-base truncate">{fullName}</p>
                                <p className="text-white/60 text-xs sm:text-sm">{student.belt_rank}</p>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0 ml-2">
                              <p className="text-white/80 text-xs sm:text-sm">#{student.student_id}</p>
                              <span className={`inline-block px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium ${
                                student.status === 'active' ? 'bg-green-500/20 text-green-300' :
                                student.status === 'inactive' ? 'bg-gray-500/20 text-gray-300' :
                                student.status === 'on_hold' ? 'bg-yellow-500/20 text-yellow-300' :
                                'bg-blue-500/20 text-blue-300'
                              }`}>
                                {student.status}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    <button 
                      onClick={() => setActiveTab('students')}
                      className="w-full mt-3 sm:mt-4 bg-white/10 hover:bg-white/20 text-white py-2 sm:py-3 text-sm sm:text-base rounded-lg sm:rounded-xl backdrop-blur-md border border-white/20 transition-all duration-300 hover:shadow-lg flex-shrink-0"
                    >
                      View All Students
                    </button>
                  </div>

                  {/* Today's Classes */}
                  <div className="bg-white/10 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/20 shadow-lg p-4 sm:p-6 flex flex-col min-h-0">
                    <h2 className="text-white text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex-shrink-0">Today's Classes</h2>
                    <div className="space-y-3 sm:space-y-4 flex-1 overflow-y-auto">
                      {upcomingClasses.map((class_) => (
                        <div key={class_.id} className="p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 flex-shrink-0">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-white font-semibold text-sm sm:text-base">{class_.name}</h3>
                            <span className="text-white/60 text-xs sm:text-sm">{class_.time}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="text-white/80">
                              {class_.students} students • {class_.instructor}
                            </span>
                            <button className="bg-green-500/20 hover:bg-green-500/30 text-green-300 px-2 py-1 rounded text-xs transition-colors">
                              Check In
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={() => setActiveTab('classes')}
                      className="w-full mt-3 sm:mt-4 bg-white/10 hover:bg-white/20 text-white py-2 sm:py-3 text-sm sm:text-base rounded-lg sm:rounded-xl backdrop-blur-md border border-white/20 transition-all duration-300 hover:shadow-lg flex-shrink-0"
                    >
                      View All Classes
                    </button>
                  </div>

                  {/* Quick Actions & Notifications */}
                  <div className="bg-white/10 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/20 shadow-lg p-4 sm:p-6 flex flex-col">
                    <h2 className="text-white text-lg sm:text-xl font-bold mb-4 sm:mb-6">Quick Actions</h2>
                    <div className="space-y-3 mb-6">
                      <button 
                        onClick={handleAddStudent}
                        className="w-full bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 py-3 rounded-lg transition-all duration-200 text-sm sm:text-base"
                      >
                        + Add New Student
                      </button>
                      <button 
                        onClick={handleScheduleClass}
                        className="w-full bg-green-500/20 hover:bg-green-500/30 text-green-300 py-3 rounded-lg transition-all duration-200 text-sm sm:text-base"
                      >
                        📅 Schedule Class
                      </button>
                      <button 
                        onClick={handleRecordPayment}
                        className="w-full bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 py-3 rounded-lg transition-all duration-200 text-sm sm:text-base"
                      >
                        💰 Record Payment
                      </button>
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-3 text-sm sm:text-base">Notifications</h3>
                      <div className="space-y-2">
                        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-3 text-xs sm:text-sm">
                          <span className="text-yellow-300 font-medium">⚠️ Payment Due:</span>
                          <span className="text-white ml-2">3 students have overdue payments</span>
                        </div>
                        <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-3 text-xs sm:text-sm">
                          <span className="text-blue-300 font-medium">📋 Belt Test:</span>
                          <span className="text-white ml-2">5 students eligible for promotion</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'students' && (
              <div className="space-y-6 h-full">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white">Students</h1>
                  <button 
                    onClick={handleAddStudent}
                    className="bg-blue-500/30 hover:bg-blue-500/50 text-blue-200 px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl backdrop-blur-md border border-blue-500/30 transition-all duration-300 hover:shadow-lg text-sm sm:text-base"
                  >
                    + Add Student
                  </button>
                </div>

                {/* Search Results */}
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredStudents.map((student) => {
                      const profile = student.profile
                      const fullName = profile?.full_name || 'Unknown'
                      const nameInitial = fullName.charAt(0).toUpperCase()
                      return (
                        <div 
                          key={student.id}
                          onClick={() => handleStudentClick(student)}
                          className="bg-white/5 backdrop-blur-md rounded-xl border border-white/10 p-4 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
                        >
                          <div className="flex items-center space-x-3 mb-3">
                            {profile?.avatar_url ? (
                              <img
                                src={profile.avatar_url}
                                alt={fullName}
                                className="w-12 h-12 rounded-full object-cover flex-shrink-0 border-2 border-white/20"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                                {nameInitial}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <h3 className="text-white font-semibold truncate">{fullName}</h3>
                              <p className="text-white/60 text-sm">{student.belt_rank}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between items-center">
                              <span className="text-white/60">Status:</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                student.status === 'active' ? 'bg-green-500/20 text-green-300' :
                                student.status === 'inactive' ? 'bg-gray-500/20 text-gray-300' :
                                student.status === 'on_hold' ? 'bg-yellow-500/20 text-yellow-300' :
                                'bg-blue-500/20 text-blue-300'
                              }`}>
                                {student.status}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-white/60">Student ID:</span>
                              <span className="text-white">#{student.student_id}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-white/60">Enrolled:</span>
                              <span className="text-white">{new Date(student.enrollment_date).toLocaleDateString()}</span>
                            </div>
                          </div>
                           <div className="mt-4 flex justify-end">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteStudent(student.id);
                                }}
                                className="text-red-400 hover:text-red-300 text-xs font-semibold"
                              >
                                Delete
                              </button>
                            </div>
                        </div>
                      )
                    })}
                  </div>

                  {filteredStudents.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-6xl mb-4">👥</div>
                      <h3 className="text-xl font-semibold text-white mb-2">No Students Found</h3>
                      <p className="text-white/60 mb-6">
                        {searchQuery ? 'No students match your search criteria.' : 'Get started by adding your first student.'}
                      </p>
                      <button 
                        onClick={handleAddStudent}
                        className="bg-blue-500/30 hover:bg-blue-500/50 text-blue-200 px-6 py-3 rounded-xl transition-all duration-300"
                      >
                        + Add First Student
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'leads' && (
              selectedLead ? (
                <LeadDetailsEnhanced 
                  lead={selectedLead}
                  onBack={() => setSelectedLead(null)}
                  onEdit={(updatedLead) => {
                    console.log('Lead updated:', updatedLead)
                    setSelectedLead(null)
                  }}
                  onConvert={(lead) => {
                    console.log('Converting lead to student:', lead)
                    // TODO: Implement conversion logic
                  }}
                  onScheduleTrial={(lead) => {
                    console.log('Scheduling trial for lead:', lead)
                    // TODO: Implement trial scheduling
                  }}
                />
              ) : (
                <LeadManagement onSelectLead={setSelectedLead} />
              )
            )}
            {activeTab === 'classes' && <ClassManagement onSelectClass={setSelectedClass} />}
            {activeTab === 'campaigns' && <CampaignManagement />}
            {activeTab === 'settings' && <DojoAdmin />}

            {selectedClass && (
              <ClassCheckIn 
                classSession={selectedClass}
                onBack={() => setSelectedClass(null)}
              />
            )}
          </div>
        </main>
        
        {/* Add Student Form Modal */}
        {showAddStudentForm && (
          <AddStudentForm 
            onSubmit={handleSubmitStudent}
            onCancel={handleCloseAddStudentForm}
            organizationId="default-org-id"
          />
        )}

        {/* Record Payment Modal */}
        <RecordPaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          onPaymentRecorded={handlePaymentRecorded}
        />
      </div>
    </div>
  )
}

export default Dashboard
