// src/components/ClassManagement.tsx
import { useState, useMemo } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { mockClasses, searchClasses, filterClassesByStatus, filterClassesByProgram, getTodaysClasses, type ClassSession } from '../data/mockClasses'

interface ClassManagementProps {
  onSelectClass: (classSession: ClassSession) => void;
}

export default function ClassManagement({ onSelectClass }: ClassManagementProps) {
  const { themeConfig } = useTheme()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [programFilter, setProgramFilter] = useState<string>('all')
  const [showTodayOnly, setShowTodayOnly] = useState(false)

  // Get unique programs for filter
  const programs = Array.from(new Set(mockClasses.map(c => c.program)))

  // Filter classes based on search query, status, program, and date
  const filteredClasses = useMemo(() => {
    let classes = mockClasses

    if (showTodayOnly) {
      classes = getTodaysClasses(classes)
    }

    if (searchQuery.trim()) {
      classes = searchClasses(classes, searchQuery)
    }

    if (statusFilter !== 'all') {
      classes = filterClassesByStatus(classes, statusFilter)
    }

    if (programFilter !== 'all') {
      classes = filterClassesByProgram(classes, programFilter)
    }

    return classes.sort((a, b) => {
      // Sort by date first, then by start time
      const dateCompare = a.date.localeCompare(b.date)
      if (dateCompare !== 0) return dateCompare
      return a.startTime.localeCompare(b.startTime)
    })
  }, [searchQuery, statusFilter, programFilter, showTodayOnly])

  const getStatusColor = (status: ClassSession['status']) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
      'in-progress': 'bg-green-100 text-green-800 border-green-200',
      completed: 'bg-gray-100 text-gray-800 border-gray-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    }
    return colors[status] || colors.scheduled
  }

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      'Beginner': 'bg-emerald-100 text-emerald-800',
      'Intermediate': 'bg-yellow-100 text-yellow-800',
      'Advanced': 'bg-red-100 text-red-800',
      'Mixed': 'bg-purple-100 text-purple-800',
      'All Levels': 'bg-blue-100 text-blue-800',
      'Competitive': 'bg-orange-100 text-orange-800'
    }
    return colors[level] || colors['All Levels']
  }

  const getCapacityColor = (current: number, max: number) => {
    const percentage = (current / max) * 100
    if (percentage >= 90) return 'text-red-600'
    if (percentage >= 75) return 'text-yellow-600'
    return 'text-green-600'
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
    return `${displayHour}:${minutes} ${ampm}`
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Class Management
          </h2>
          <p className={`${themeConfig.textSecondary} mt-1`}>Manage schedules and track attendance</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105">
            + Schedule Class
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105">
            Manage Schedule
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>Search Classes</label>
            <input
              type="text"
              placeholder="Search by name, instructor, program..."
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>Status</label>
            <select
              title="Filter classes by status"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Program Filter */}
          <div>
            <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>Program</label>
            <select
              title="Filter classes by program"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
            >
              <option value="all">All Programs</option>
              {programs.map((program) => (
                <option key={program} value={program}>{program}</option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div className="flex items-end">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={showTodayOnly}
                onChange={(e) => setShowTodayOnly(e.target.checked)}
              />
              <span className={`ml-2 text-sm font-medium ${themeConfig.text}`}>
                Today's Classes Only
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{mockClasses.length}</div>
            <div className={`text-sm ${themeConfig.textSecondary}`}>Total Classes</div>
          </div>
        </div>
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {getTodaysClasses(mockClasses).length}
            </div>
            <div className={`text-sm ${themeConfig.textSecondary}`}>Today's Classes</div>
          </div>
        </div>
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {filterClassesByStatus(mockClasses, 'in-progress').length}
            </div>
            <div className={`text-sm ${themeConfig.textSecondary}`}>In Progress</div>
          </div>
        </div>
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {mockClasses.reduce((total, c) => total + c.currentEnrollment, 0)}
            </div>
            <div className={`text-sm ${themeConfig.textSecondary}`}>Total Enrolled</div>
          </div>
        </div>
      </div>

      {/* Classes List */}
      <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg overflow-hidden">
        <div className="p-6 border-b border-white/20">
          <h3 className={`text-lg font-semibold ${themeConfig.text}`}>
            Classes ({filteredClasses.length})
          </h3>
        </div>
        <div className="divide-y divide-white/20">
          {filteredClasses.map((classSession) => (
            <div
              key={classSession.id}
              className="p-6 hover:bg-white/20 cursor-pointer transition-colors duration-200"
              onClick={() => onSelectClass(classSession)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className={`font-semibold ${themeConfig.text} text-lg`}>{classSession.name}</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(classSession.status)}`}>
                      {classSession.status.charAt(0).toUpperCase() + classSession.status.slice(1).replace('-', ' ')}
                    </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(classSession.level)}`}>
                      {classSession.level}
                    </span>
                  </div>
                  
                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 text-sm ${themeConfig.textSecondary}`}>
                    <div className="space-y-1">
                      <div><strong>Instructor:</strong> {classSession.instructor}</div>
                      <div><strong>Program:</strong> {classSession.program}</div>
                      <div><strong>Location:</strong> {classSession.location}</div>
                    </div>
                    <div className="space-y-1">
                      <div><strong>Date:</strong> {formatDate(classSession.date)}</div>
                      <div><strong>Time:</strong> {formatTime(classSession.startTime)} - {formatTime(classSession.endTime)}</div>
                      <div><strong>Cost:</strong> ${classSession.cost}</div>
                    </div>
                  </div>

                  {classSession.description && (
                    <div className={`mt-2 text-sm ${themeConfig.textSecondary}`}>
                      <strong>Description:</strong> {classSession.description}
                    </div>
                  )}
                </div>

                <div className="text-right ml-6 space-y-2">
                  {/* Capacity */}
                  <div className="text-sm">
                    <div className={`font-semibold ${getCapacityColor(classSession.currentEnrollment, classSession.maxCapacity)}`}>
                      {classSession.currentEnrollment}/{classSession.maxCapacity}
                    </div>
                    <div className={`${themeConfig.textSecondary}`}>Enrolled</div>
                  </div>

                  {/* Check-in Status */}
                  <div className="text-sm">
                    <div className="font-semibold text-blue-600">
                      {classSession.checkedInStudents.length}
                    </div>
                    <div className={`${themeConfig.textSecondary}`}>Checked In</div>
                  </div>

                  {/* Waiting List */}
                  {classSession.waitingList.length > 0 && (
                    <div className="text-sm">
                      <div className="font-semibold text-orange-600">
                        {classSession.waitingList.length}
                      </div>
                      <div className={`${themeConfig.textSecondary}`}>Waiting</div>
                    </div>
                  )}

                  {/* Action Button */}
                  <button 
                    className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs font-medium hover:bg-blue-600 transition-colors duration-200"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectClass(classSession)
                    }}
                  >
                    Check In
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {filteredClasses.length === 0 && (
          <div className={`p-12 text-center ${themeConfig.textSecondary}`}>
            <div className="text-4xl mb-4">🥋</div>
            <div className="text-lg font-medium">No classes found</div>
            <div className="text-sm">Try adjusting your search or filters</div>
          </div>
        )}
      </div>
    </div>
  )
}
