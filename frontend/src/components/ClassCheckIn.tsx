// src/components/ClassCheckIn.tsx
import { useState, useEffect } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { mockStudents } from '../data/mockStudents'
import { mockAttendance, type ClassSession, type ClassAttendance } from '../data/mockClasses'

interface ClassCheckInProps {
  classSession: ClassSession
  onBack: () => void
}

export default function ClassCheckIn({ classSession, onBack }: ClassCheckInProps) {
  const { theme } = useTheme()
  const themeConfig = {
    dark: {
      text: 'text-white',
      textSecondary: 'text-white/70'
    },
    light: {
      text: 'text-gray-900',
      textSecondary: 'text-gray-600'
    },
    synthwave: {
      text: 'text-cyan-100',
      textSecondary: 'text-cyan-200/70'
    },
    colorblind: {
      text: 'text-blue-100',
      textSecondary: 'text-blue-200/70'
    }
  }[theme]
  const [searchQuery, setSearchQuery] = useState('')
  const [attendance, setAttendance] = useState<ClassAttendance[]>([])
  const [localClass, setLocalClass] = useState<ClassSession>(classSession)

  // Initialize attendance data
  useEffect(() => {
    const classAttendance = mockAttendance.filter(a => a.classId === classSession.id)
    setAttendance(classAttendance)
  }, [classSession.id])

  // Filter students based on search query
  const filteredStudents = mockStudents.filter(student => {
    const query = searchQuery.toLowerCase()
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase()
    return (
      fullName.includes(query) ||
      student.email.toLowerCase().includes(query) ||
      student.phone.toLowerCase().includes(query) ||
      student.primaryLocation.toLowerCase().includes(query)
    )
  })

  // Get check-in status for a student
  const getCheckInStatus = (studentId: number) => {
    const record = attendance.find(a => a.studentId === studentId)
    return record ? {
      isCheckedIn: record.status === 'checked-in',
      checkInTime: record.checkInTime,
      checkOutTime: record.checkOutTime
    } : { isCheckedIn: false, checkInTime: null, checkOutTime: null }
  }

  // Handle check-in/check-out
  const handleCheckInOut = (studentId: number) => {
    const currentStatus = getCheckInStatus(studentId)
    const now = new Date().toISOString()

    if (!currentStatus.isCheckedIn) {
      // Check in
      const newRecord: ClassAttendance = {
        id: Date.now(),
        classId: classSession.id,
        studentId,
        status: 'checked-in',
        checkInTime: now,
        checkOutTime: undefined,
        notes: ''
      }
      setAttendance(prev => [...prev.filter(a => a.studentId !== studentId), newRecord])
      
      // Update local class state
      setLocalClass(prev => ({
        ...prev,
        checkedInStudents: [...prev.checkedInStudents.filter(id => id !== studentId), studentId]
      }))
    } else {
      // Check out
      setAttendance(prev => 
        prev.map(a => 
          a.studentId === studentId 
            ? { ...a, checkOutTime: now }
            : a
        )
      )
      
      // Update local class state
      setLocalClass(prev => ({
        ...prev,
        checkedInStudents: prev.checkedInStudents.filter(id => id !== studentId)
      }))
    }
  }

  // Handle bulk check-in for enrolled students
  const handleBulkCheckIn = () => {
    const now = new Date().toISOString()
    const enrolledStudents = mockStudents
      .filter(student => classSession.enrolledStudents.includes(student.id))
      .filter(student => !getCheckInStatus(student.id).isCheckedIn)

    const newRecords: ClassAttendance[] = enrolledStudents.map(student => ({
      id: Date.now() + student.id,
      classId: classSession.id,
      studentId: student.id,
      status: 'checked-in' as const,
      checkInTime: now,
      checkOutTime: undefined,
      notes: 'Bulk check-in'
    }))

    setAttendance(prev => [
      ...prev.filter(a => !enrolledStudents.some(s => s.id === a.studentId)),
      ...newRecords
    ])

    setLocalClass(prev => ({
      ...prev,
      checkedInStudents: Array.from(new Set([
        ...prev.checkedInStudents,
        ...enrolledStudents.map(s => s.id)
      ]))
    }))
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
    return `${displayHour}:${minutes} ${ampm}`
  }

  const formatDateTime = (dateTime: string | null | undefined) => {
    if (!dateTime) return ''
    const date = new Date(dateTime)
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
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

  const getStatusColor = (status: ClassSession['status']) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
      'in-progress': 'bg-green-100 text-green-800 border-green-200',
      completed: 'bg-gray-100 text-gray-800 border-gray-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    }
    return colors[status] || colors.scheduled
  }

  // Statistics
  const enrolledCount = classSession.enrolledStudents.length
  const checkedInCount = localClass.checkedInStudents.length
  const attendanceRate = enrolledCount > 0 ? Math.round((checkedInCount / enrolledCount) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            title="Go back to class management"
            className="p-2 rounded-xl bg-white/30 backdrop-blur-xl border border-white/50 hover:bg-white/40 transition-colors duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {classSession.name}
            </h2>
            <p className={`${themeConfig.textSecondary}`}>Check-in Management</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleBulkCheckIn}
            className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            Bulk Check-In
          </button>
        </div>
      </div>

      {/* Class Info */}
      <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className={`font-semibold ${themeConfig.text} mb-3`}>Class Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(classSession.status)}`}>
                  {classSession.status.charAt(0).toUpperCase() + classSession.status.slice(1).replace('-', ' ')}
                </span>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(classSession.level)}`}>
                  {classSession.level}
                </span>
              </div>
              <div><strong>Instructor:</strong> {classSession.instructor}</div>
              <div><strong>Program:</strong> {classSession.program}</div>
              <div><strong>Time:</strong> {formatTime(classSession.startTime)} - {formatTime(classSession.endTime)}</div>
              <div><strong>Location:</strong> {classSession.location}</div>
            </div>
          </div>

          <div>
            <h3 className={`font-semibold ${themeConfig.text} mb-3`}>Enrollment</h3>
            <div className="space-y-2 text-sm">
              <div><strong>Capacity:</strong> {classSession.currentEnrollment}/{classSession.maxCapacity}</div>
              <div><strong>Enrolled:</strong> {enrolledCount} students</div>
              <div><strong>Waiting List:</strong> {classSession.waitingList.length} students</div>
              <div><strong>Cost:</strong> ${classSession.cost}</div>
            </div>
          </div>

          <div>
            <h3 className={`font-semibold ${themeConfig.text} mb-3`}>Attendance</h3>
            <div className="space-y-2 text-sm">
              <div><strong>Checked In:</strong> <span className="text-green-600">{checkedInCount}</span></div>
              <div><strong>Attendance Rate:</strong> <span className="text-blue-600">{attendanceRate}%</span></div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className={`bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-300`}
                  style={{ width: `${Math.min(attendanceRate, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-6">
        <div className="max-w-md">
          <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>Search Students</label>
          <input
            type="text"
            placeholder="Search by name, email, phone, or program..."
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Students List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Enrolled Students */}
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg overflow-hidden">
          <div className="p-6 border-b border-white/20">
            <h3 className={`text-lg font-semibold ${themeConfig.text}`}>
              Enrolled Students ({enrolledCount})
            </h3>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {mockStudents
              .filter(student => classSession.enrolledStudents.includes(student.id))
              .filter(student => {
                const query = searchQuery.toLowerCase()
                const fullName = `${student.firstName} ${student.lastName}`.toLowerCase()
                return (
                  fullName.includes(query) ||
                  student.email.toLowerCase().includes(query) ||
                  student.phone.toLowerCase().includes(query) ||
                  student.primaryLocation.toLowerCase().includes(query)
                )
              })
              .map((student) => {
                const status = getCheckInStatus(student.id)
                return (
                  <div key={student.id} className="p-4 border-b border-white/10 last:border-b-0">
                    <div className="flex justify-between items-center">
                      <div className="flex-1">
                        <div className={`font-semibold ${themeConfig.text}`}>{student.firstName} {student.lastName}</div>
                        <div className={`text-sm ${themeConfig.textSecondary}`}>{student.primaryLocation} • {student.rank}</div>
                        <div className={`text-xs ${themeConfig.textSecondary}`}>{student.phone}</div>
                        {status.isCheckedIn && (
                          <div className="text-xs text-green-600 mt-1">
                            ✓ Checked in at {formatDateTime(status.checkInTime)}
                            {status.checkOutTime && (
                              <span className="text-orange-600">
                                • Checked out at {formatDateTime(status.checkOutTime)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleCheckInOut(student.id)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-200 ${
                          status.isCheckedIn
                            ? status.checkOutTime
                              ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                              : 'bg-orange-500 text-white hover:bg-orange-600'
                            : 'bg-green-500 text-white hover:bg-green-600'
                        }`}
                        disabled={status.isCheckedIn && !!status.checkOutTime}
                      >
                        {status.isCheckedIn
                          ? status.checkOutTime
                            ? 'Completed'
                            : 'Check Out'
                          : 'Check In'
                        }
                      </button>
                    </div>
                  </div>
                )
              })}
          </div>
        </div>

        {/* Other Students */}
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg overflow-hidden">
          <div className="p-6 border-b border-white/20">
            <h3 className={`text-lg font-semibold ${themeConfig.text}`}>
              All Students ({filteredStudents.length})
            </h3>
            <p className={`text-sm ${themeConfig.textSecondary}`}>Walk-ins and other students</p>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {filteredStudents.map((student) => {
              const status = getCheckInStatus(student.id)
              const isEnrolled = classSession.enrolledStudents.includes(student.id)
              
              return (
                <div key={student.id} className={`p-4 border-b border-white/10 last:border-b-0 ${isEnrolled ? 'bg-blue-50/50' : ''}`}>
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className={`font-semibold ${themeConfig.text}`}>
                        {student.firstName} {student.lastName}
                        {isEnrolled && (
                          <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            Enrolled
                          </span>
                        )}
                      </div>
                      <div className={`text-sm ${themeConfig.textSecondary}`}>{student.primaryLocation} • {student.rank}</div>
                      <div className={`text-xs ${themeConfig.textSecondary}`}>{student.phone}</div>
                      {status.isCheckedIn && (
                        <div className="text-xs text-green-600 mt-1">
                          ✓ Checked in at {formatDateTime(status.checkInTime)}
                          {status.checkOutTime && (
                            <span className="text-orange-600">
                              • Checked out at {formatDateTime(status.checkOutTime)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleCheckInOut(student.id)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-200 ${
                        status.isCheckedIn
                          ? status.checkOutTime
                            ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                            : 'bg-orange-500 text-white hover:bg-orange-600'
                          : 'bg-green-500 text-white hover:bg-green-600'
                      }`}
                      disabled={status.isCheckedIn && !!status.checkOutTime}
                    >
                      {status.isCheckedIn
                        ? status.checkOutTime
                          ? 'Completed'
                          : 'Check Out'
                        : 'Check In'
                      }
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
