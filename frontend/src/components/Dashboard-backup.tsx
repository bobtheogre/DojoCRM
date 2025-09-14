// src/components/Dashboard.tsx
import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../contexts/  // Student handlers (disabled for now while StudentProfile is being updated)
  const handleStudentClick = (student: Student) => {
    console.log('Student clicked:', student)
    // TODO: Re-enable when StudentProfile is updated for new data structure
    // setSelectedStudent(student)
  }ort { useNavigate } from 'react-router-dom'
import { useDashboardStats, useStudents } from '../hooks/useApi'
import ThemeSelector from './ThemeSelector'
import SearchBar from './SearchBar'
import QuickActions from './QuickActions'
import UserProfile from './UserProfile'
import DojoAdmin from './DojoAdmin'
import LeadManagement from './LeadManagement'
import LeadProfile from './LeadProfile'
import ClassManagement from './ClassManagement'
import ClassCheckIn from './ClassCheckIn'
import AddStudentForm from './AddStudentForm'
import { mockLeads, type Lead } from '../data/mockLeads'
import { type ClassSession } from '../data/mockClasses'
import type { Student } from '../services/types'

const Dashboard: React.FC = () => {
  const { user, signOut } = useAuth()
  const { themeConfig } = useTheme()
  const navigate = useNavigate()
  
  // Use new API hooks
  const { stats: dashboardStats } = useDashboardStats()
  const { students } = useStudents()
  
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [selectedClass, setSelectedClass] = useState<ClassSession | null>(null)
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [showAddStudentForm, setShowAddStudentForm] = useState(false)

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
  }) => {
    try {
      // Add a default organization ID for now (this should come from user context in a real app)
      const studentWithOrg = {
        ...studentData,
        organizationId: 'default-org-id' // This should be dynamic based on user's organization
      }

      // TODO: Implement student creation with new API
      console.log('Creating student:', studentWithOrg)
      
      // Close the form and refresh the students list
      setShowAddStudentForm(false)
      
      // TODO: Refresh the students list from the API
      // For now, we could switch to the students tab
      setActiveTab('students')
      
      // Show success message (you might want to add a toast notification here)
      console.log('Student created successfully')
      
    } catch (error) {
      console.error('Error creating student:', error)
      // Error is handled in the form component
      throw error
    }
  }

  const handleScheduleClass = () => {
    setActiveTab('classes')
    console.log('Schedule Class clicked')
    // TODO: Open schedule class modal or navigate to class management
  }

  const handleRecordPayment = () => {
    setActiveTab('payments')
    console.log('Record Payment clicked')
    // TODO: Open payment recording modal or navigate to payments
  }

  // Search handler
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    console.log('Search query:', query)
  }

  // Student handlers
  const handleStudentClick = (student: Student) => {
    setSelectedStudent(student)
  }

  const handleBackToDashboard = () => {
    setSelectedStudent(null)
  }

  const handleEditStudent = (student: Student) => {
    console.log('Edit student:', student)
    // TODO: Implement edit student modal or form
  }

  const handleTakePhoto = (type: 'student' | 'guardian', guardianId?: number) => {
    console.log('Take photo for:', type, guardianId)
    // TODO: Implement camera functionality
  }

  const StatCard: React.FC<{ title: string; value: string | number; icon: string; color: string; onClick?: () => void }> = 
    ({ title, value, icon, color, onClick }) => (
      <div 
        className={`bg-white/20 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/30 shadow-lg p-3 sm:p-4 lg:p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 ${onClick ? 'cursor-pointer' : ''}`}
        onClick={onClick}
      >
        <div className="flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-white/70 text-xs sm:text-sm font-medium truncate">{title}</p>
            <p className="text-white text-lg sm:text-xl lg:text-2xl font-bold mt-1">{value}</p>
          </div>
          <div className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-lg sm:rounded-xl ${color} flex items-center justify-center text-white text-sm sm:text-lg lg:text-xl flex-shrink-0 ml-2`}>
            {icon}
          </div>
        </div>
      </div>
    )

  return (
    <div className={`min-h-screen h-screen overflow-hidden ${themeConfig.background} flex`}>
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} transition-all duration-300 ease-in-out flex-shrink-0 ${themeConfig.sidebar} border-r ${themeConfig.border}`}>
        <div className="h-full flex flex-col">
          {/* Sidebar Header */}
          <div className={`flex items-center justify-between p-4 border-b ${themeConfig.border}`}>
            <div className={`${sidebarOpen ? 'block' : 'hidden'} ${themeConfig.text} font-bold text-lg`}>
              🥋 DojoCRM
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`${themeConfig.text} hover:${themeConfig.activeButton} p-2 rounded-lg transition-all duration-200 hover:shadow-md`}
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              <svg className="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {sidebarOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                )}
              </svg>
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 p-4 space-y-1">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'students', label: 'Students', icon: '👥' },
              { id: 'leads', label: 'Leads', icon: '🎯' },
              { id: 'classes', label: 'Classes', icon: '🥋' },
              { id: 'payments', label: 'Payments', icon: '💳' },
              { id: 'reports', label: 'Reports', icon: '📈' },
              { id: 'settings', label: 'Settings', icon: '⚙️' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center ${sidebarOpen ? 'space-x-3' : 'justify-center'} p-3 rounded-xl transition-all duration-200 ${
                  activeTab === item.id
                    ? `${themeConfig.activeButton} ${themeConfig.text} shadow-lg border ${themeConfig.activeBorder} font-semibold`
                    : `${themeConfig.textSecondary} hover:${themeConfig.button} hover:${themeConfig.text} hover:shadow-md`
                }`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <span className={`text-lg flex-shrink-0 ${!sidebarOpen ? 'mx-0' : ''}`}>{item.icon}</span>
                <span className={`${sidebarOpen ? 'block' : 'hidden'} font-medium truncate`}>
                  {item.label}
                </span>
              </button>
            ))}
          </nav>

          {/* User Section */}
          <div className={`p-4 border-t ${themeConfig.border}`}>
            <div className={`${sidebarOpen ? 'block' : 'hidden'} mb-3`}>
              <div className={`${themeConfig.textSecondary} text-xs uppercase tracking-wider mb-1`}>Account</div>
              <div className={`${themeConfig.text} text-sm truncate`}>
                {user?.email?.split('@')[0] || 'User'}
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className={`w-full flex items-center ${sidebarOpen ? 'space-x-3' : 'justify-center'} p-3 rounded-lg bg-red-500/20 hover:bg-red-500/30 ${themeConfig.text} transition-all duration-200`}
              title={!sidebarOpen ? 'Sign Out' : undefined}
            >
              <span className={`text-lg flex-shrink-0 ${!sidebarOpen ? 'mx-0' : ''}`}>🚪</span>
              <span className={`${sidebarOpen ? 'block' : 'hidden'} font-medium`}>
                Sign Out
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className={`${themeConfig.card} border-b ${themeConfig.border} flex-shrink-0`}>
          <div className="max-w-full mx-auto px-3 sm:px-4 lg:px-6 xl:px-8">
            <div className="flex justify-between items-center h-16 sm:h-18 space-x-4">
              {/* Left Side - Title */}
              <div className="flex items-center space-x-4 min-w-0">
                <h1 className={`${themeConfig.text} text-lg sm:text-xl font-bold capitalize truncate`}>
                  {activeTab === 'overview' ? 'DigiDojo' : activeTab}
                </h1>
              </div>

              {/* Center - Search Bar (hidden on mobile) */}
              <div className="hidden lg:flex flex-1 justify-center max-w-md">
                <SearchBar onSearch={handleSearch} />
              </div>
              
              {/* Right Side - Actions and Controls */}
              <div className="flex items-center space-x-2 flex-shrink-0">
                {/* Quick Actions - show on larger screens */}
                <div className="hidden xl:block">
                  <QuickActions 
                    onAddStudent={handleAddStudent}
                    onScheduleClass={handleScheduleClass}
                    onRecordPayment={handleRecordPayment}
                  />
                </div>

                {/* Theme Selector - show on larger screens */}
                <div className="hidden sm:block">
                  <ThemeSelector />
                </div>
                
                {/* User Profile - show on larger screens */}
                <div className="hidden sm:block">
                  <UserProfile />
                </div>
                
                {/* Mobile navigation dropdown - only show on small screens */}
                <div className="lg:hidden">
                  <select 
                    value={activeTab} 
                    onChange={(e) => setActiveTab(e.target.value)}
                    className="bg-white/10 backdrop-blur-md text-white text-sm rounded-lg border border-white/20 px-3 py-1 focus:outline-none focus:ring-2 focus:ring-white/30"
                    aria-label="Select dashboard section"
                    title="Dashboard Navigation"
                  >
                    <option value="overview" className="bg-gray-800">Overview</option>
                    <option value="students" className="bg-gray-800">Students</option>
                    <option value="leads" className="bg-gray-800">Leads</option>
                    <option value="classes" className="bg-gray-800">Classes</option>
                    <option value="payments" className="bg-gray-800">Payments</option>
                    <option value="reports" className="bg-gray-800">Reports</option>
                    <option value="settings" className="bg-gray-800">Settings</option>
                  </select>
                </div>
                
                {/* Mobile theme selector and user profile */}
                <div className="sm:hidden flex items-center space-x-2">
                  <ThemeSelector />
                  <UserProfile />
                </div>
              </div>
            </div>

            {/* Mobile Search Bar - show below main header on small screens */}
            <div className="lg:hidden pb-3 border-t border-white/10 mt-3 pt-3">
              <SearchBar onSearch={handleSearch} />
            </div>

            {/* Mobile Quick Actions - show below search on small screens */}
            <div className="xl:hidden pb-3">
              <div className="flex justify-center">
                <QuickActions 
                  onAddStudent={handleAddStudent}
                  onScheduleClass={handleScheduleClass}
                  onRecordPayment={handleRecordPayment}
                />
              </div>
            </div>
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
                  />
                  <StatCard 
                    title="Active Leads" 
                    value={activeLeadsCount} 
                    icon="🎯" 
                    color="bg-orange-500/30"
                    onClick={() => setActiveTab('leads')}
                  />
                  <StatCard 
                    title="Active Classes" 
                    value={stats.activeClasses} 
                    icon="🥋" 
                    color="bg-green-500/30"
                  />
                  <StatCard 
                    title="Monthly Revenue" 
                    value={`$${stats.monthlyRevenue.toLocaleString()}`} 
                    icon="💰" 
                    color="bg-yellow-500/30"
                  />
                  <StatCard 
                    title="Upcoming Events" 
                    value={stats.upcomingEvents} 
                    icon="📅" 
                    color="bg-purple-500/30"
                  />
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 flex-1 min-h-0">
                  {/* Recent Students */}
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
                              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base flex-shrink-0">
                                {nameInitial}
                              </div>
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
                    <button className="w-full mt-3 sm:mt-4 bg-white/10 hover:bg-white/20 text-white py-2 sm:py-3 text-sm sm:text-base rounded-lg sm:rounded-xl backdrop-blur-md border border-white/20 transition-all duration-300 hover:shadow-lg flex-shrink-0">
                      View All Students
                    </button>
                  </div>

                  {/* Today's Classes */}
                  <div className="bg-white/10 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/20 shadow-lg p-4 sm:p-6 flex flex-col min-h-0">
                    <h2 className="text-white text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex-shrink-0">Today's Classes</h2>
                    <div className="space-y-3 sm:space-y-4 flex-1 overflow-y-auto">
                      {upcomingClasses.map((class_) => (
                        <div key={class_.id} className="p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 flex-shrink-0">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-white font-semibold text-sm sm:text-base">{class_.name}</h3>
                            <span className="text-white/80 text-xs sm:text-sm font-medium flex-shrink-0 ml-2">{class_.time}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <p className="text-white/60 text-xs sm:text-sm truncate">{class_.instructor}</p>
                            <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                              <span className="text-white/80 text-xs sm:text-sm">{class_.students} students</span>
                              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="w-full mt-3 sm:mt-4 bg-white/10 hover:bg-white/20 text-white py-2 sm:py-3 text-sm sm:text-base rounded-lg sm:rounded-xl backdrop-blur-md border border-white/20 transition-all duration-300 hover:shadow-lg flex-shrink-0">
                      Manage Schedule
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Students section */}
            {activeTab === 'students' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-white text-2xl font-bold">Students Management</h2>
                  <button 
                    onClick={() => console.log('Add new student')}
                    className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-lg border border-blue-500/30"
                  >
                    Add New Student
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
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                              {nameInitial}
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="text-white font-semibold truncate">{fullName}</h3>
                              <p className="text-white/60 text-sm">{student.belt_rank}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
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
                        </div>
                      )
                    })}
                  </div>

                  {filteredStudents.length === 0 && (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-4">🔍</div>
                      <h3 className="text-white text-xl font-semibold mb-2">No Students Found</h3>
                      <p className="text-white/70">Try adjusting your search terms</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Settings section - Dojo Admin */}
            {activeTab === 'settings' && (
              <DojoAdmin />
            )}

            {/* Leads section */}
            {activeTab === 'leads' && (
              selectedLead ? (
                <LeadProfile 
                  lead={selectedLead}
                  onBack={() => setSelectedLead(null)}
                  onEdit={(updatedLead) => {
                    // TODO: Update lead in data store
                    console.log('Lead updated:', updatedLead)
                    setSelectedLead(updatedLead)
                  }}
                />
              ) : (
                <LeadManagement 
                  onSelectLead={setSelectedLead}
                />
              )
            )}

            {/* Classes section */}
            {activeTab === 'classes' && (
              selectedClass ? (
                <ClassCheckIn 
                  classSession={selectedClass}
                  onBack={() => setSelectedClass(null)}
                />
              ) : (
                <ClassManagement 
                  onSelectClass={setSelectedClass}
                />
              )
            )}

            {/* Placeholder content for other tabs */}
            {activeTab !== 'overview' && activeTab !== 'settings' && activeTab !== 'students' && activeTab !== 'leads' && activeTab !== 'classes' && (
              <div className="bg-white/10 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/20 shadow-lg p-6 sm:p-8 text-center h-full flex flex-col justify-center">
                <div className="text-4xl sm:text-6xl mb-4">
                  {activeTab === 'students' && '👥'}
                  {activeTab === 'classes' && '🥋'}
                  {activeTab === 'payments' && '💳'}
                  {activeTab === 'reports' && '📈'}
                  {activeTab === 'leads' && '🎯'}
                </div>
                <h2 className="text-white text-xl sm:text-2xl font-bold mb-4">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Section
                </h2>
                <p className="text-white/70 text-base sm:text-lg mb-6">
                  This section is coming soon! We'll build out the {activeTab} management features next.
                </p>
                <button 
                  onClick={() => setActiveTab('overview')}
                  className="bg-white/20 hover:bg-white/30 text-white px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base rounded-lg sm:rounded-xl backdrop-blur-md border border-white/30 transition-all duration-300 hover:shadow-lg mx-auto"
                >
                  Back to Overview
                </button>
              </div>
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
      </div>
    </div>
  )
}

export default Dashboard
