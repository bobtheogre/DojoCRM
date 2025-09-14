// src/components/StudentProfile.tsx
import React, { useState, useEffect } from 'react'

interface Student {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  rank: string
  belt: string
  joinDate: string
  lastClass: string
  status: 'active' | 'pending' | 'inactive'
  address: {
    street: string
    city: string
    state: string
    zipCode: string
  }
  primaryLocation: string
  totalRevenue: number
  attendance: {
    totalClasses: number
    attendedClasses: number
    attendanceRate: number
  }
  avatar?: string
  photoUrl?: string
  photoThumbnailUrl?: string
  isMinor: boolean
  guardians?: Guardian[]
  leadSource: string
}

interface Guardian {
  id: number
  firstName: string
  lastName: string
  relationship: string
  email: string
  phone: string
  avatar?: string
  photoUrl?: string
  photoThumbnailUrl?: string
  isPrimary: boolean
}

interface StudentProfileProps {
  student: Student
  onBack: () => void
  onEditStudent?: (student: Student) => void
  onTakePhoto?: (type: 'student' | 'guardian', id?: number) => void
}

const StudentProfile: React.FC<StudentProfileProps> = ({
  student,
  onBack,
  onEditStudent,
  onTakePhoto
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'payments' | 'guardians'>('overview')
  const [isEditingContact, setIsEditingContact] = useState(false)
  const [isEditingAddress, setIsEditingAddress] = useState(false)
  const [editedStudent, setEditedStudent] = useState(student)

  // Keep editedStudent in sync with student prop
  useEffect(() => {
    setEditedStudent(student)
  }, [student])

  // Calculate age from date of birth
  const calculateAge = (dateOfBirth: string): number => {
    const birthDate = new Date(dateOfBirth)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age
  }

  const handleSaveContact = () => {
    onEditStudent?.(editedStudent)
    setIsEditingContact(false)
  }

  const handleSaveAddress = () => {
    onEditStudent?.(editedStudent)
    setIsEditingAddress(false)
  }

  const handleCancelEdit = () => {
    setEditedStudent(student)
    setIsEditingContact(false)
    setIsEditingAddress(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-300 border-green-500/30'
      case 'pending': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
      case 'inactive': return 'bg-red-500/20 text-red-300 border-red-500/30'
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30'
    }
  }

  const getRankColor = (rank: string) => {
    const rankColors: { [key: string]: string } = {
      'White Belt': 'bg-gray-500/30',
      'Yellow Belt': 'bg-yellow-500/30',
      'Orange Belt': 'bg-orange-500/30',
      'Green Belt': 'bg-green-500/30',
      'Blue Belt': 'bg-blue-500/30',
      'Brown Belt': 'bg-amber-700/30',
      'Black Belt': 'bg-gray-900/50'
    }
    return rankColors[rank] || 'bg-gray-500/30'
  }

  const AvatarSection: React.FC<{ 
    src?: string
    name: string
    type: 'student' | 'guardian'
    guardianId?: number
    size?: 'sm' | 'lg'
  }> = ({ src, name, type, guardianId, size = 'lg' }) => {
    const sizeClasses = size === 'lg' ? 'w-24 h-24 sm:w-32 sm:h-32' : 'w-16 h-16'
    const textSize = size === 'lg' ? 'text-2xl sm:text-4xl' : 'text-xl'
    
    return (
      <div className="relative group">
        <div className={`${sizeClasses} rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold ${textSize} cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl border-4 border-white/20`}>
          {src ? (
            <img src={src} alt={name} className="w-full h-full rounded-full object-cover" />
          ) : (
            name.charAt(0).toUpperCase()
          )}
          <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
        </div>
        <button
          onClick={() => onTakePhoto?.(type, guardianId)}
          className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-200 hover:scale-110"
          title="Take Photo"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors duration-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Back to Dashboard</span>
        </button>
        <h1 className="text-white text-2xl sm:text-3xl font-bold">Student Profile</h1>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-6 sm:space-y-0 sm:space-x-8">
          {/* Avatar */}
          <AvatarSection
            src={student.photoUrl || student.avatar}
            name={`${student.firstName} ${student.lastName}`}
            type="student"
          />

          {/* Basic Info */}
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-white text-2xl sm:text-3xl font-bold">
                {student.firstName} {student.lastName}
              </h2>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(student.status)}`}>
                  {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium text-white border border-white/20 ${getRankColor(student.belt)}`}>
                  {student.belt}
                </span>
                {student.isMinor && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    Minor
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {!isEditingContact ? (
                <>
                  <div>
                    <span className="text-white/60">Email:</span>
                    <p className="text-white">{student.email}</p>
                  </div>
                  <div>
                    <span className="text-white/60">Phone:</span>
                    <p className="text-white">{student.phone}</p>
                  </div>
                  <div>
                    <span className="text-white/60">Age:</span>
                    <p className="text-white">{calculateAge(student.dateOfBirth)} years old</p>
                  </div>
                  <div>
                    <span className="text-white/60">Join Date:</span>
                    <p className="text-white">{student.joinDate}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-white/60">Primary Location:</span>
                    <p className="text-white">{student.primaryLocation}</p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label htmlFor="edit-email" className="text-white/60 block mb-1">Email:</label>
                    <input
                      id="edit-email"
                      type="email"
                      value={editedStudent.email}
                      onChange={(e) => setEditedStudent({...editedStudent, email: e.target.value})}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
                      placeholder="Enter email address"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-phone" className="text-white/60 block mb-1">Phone:</label>
                    <input
                      id="edit-phone"
                      type="tel"
                      value={editedStudent.phone}
                      onChange={(e) => setEditedStudent({...editedStudent, phone: e.target.value})}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <span className="text-white/60">Age:</span>
                    <p className="text-white">{calculateAge(student.dateOfBirth)} years old</p>
                  </div>
                  <div>
                    <span className="text-white/60">Join Date:</span>
                    <p className="text-white">{student.joinDate}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-white/60">Primary Location:</span>
                    <p className="text-white">{student.primaryLocation}</p>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center space-x-3">
              {!isEditingContact ? (
                <>
                  <button
                    onClick={() => onEditStudent?.(student)}
                    className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-lg border border-blue-500/30"
                  >
                    Edit Profile
                  </button>
                  <button
                    onClick={() => setIsEditingContact(true)}
                    className="bg-green-500/20 hover:bg-green-500/30 text-green-300 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-lg border border-green-500/30"
                  >
                    Edit Contact
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleSaveContact}
                    className="bg-green-500/20 hover:bg-green-500/30 text-green-300 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-lg border border-green-500/30"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-300 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-lg border border-red-500/30"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Attendance Rate</p>
              <p className="text-white text-2xl font-bold">{student.attendance.attendanceRate}%</p>
            </div>
            <div className="w-12 h-12 bg-green-500/30 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">📊</span>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Total Classes</p>
              <p className="text-white text-2xl font-bold">{student.attendance.attendedClasses}/{student.attendance.totalClasses}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">🥋</span>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Total Revenue</p>
              <p className="text-white text-2xl font-bold">${student.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/30 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">💰</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg">
        {/* Tab Navigation */}
        <div className="flex border-b border-white/10">
          {[
            { id: 'overview', label: 'Overview', icon: '📋' },
            { id: 'attendance', label: 'Attendance', icon: '📅' },
            { id: 'payments', label: 'Payments', icon: '💳' },
            ...(student.isMinor ? [{ id: 'guardians', label: 'Guardians', icon: '👨‍👩‍👧‍👦' }] : [])
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'overview' | 'attendance' | 'payments' | 'guardians')}
              className={`flex-1 flex items-center justify-center space-x-2 py-4 px-6 transition-all duration-200 ${
                activeTab === tab.id
                  ? 'text-white bg-white/10 border-b-2 border-blue-400'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white text-lg font-semibold">Address</h3>
                  {!isEditingAddress ? (
                    <button
                      onClick={() => setIsEditingAddress(true)}
                      className="bg-green-500/20 hover:bg-green-500/30 text-green-300 px-3 py-1 rounded-lg transition-all duration-200 hover:shadow-lg border border-green-500/30 text-sm"
                    >
                      Edit Address
                    </button>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleSaveAddress}
                        className="bg-green-500/20 hover:bg-green-500/30 text-green-300 px-3 py-1 rounded-lg transition-all duration-200 hover:shadow-lg border border-green-500/30 text-sm"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="bg-red-500/20 hover:bg-red-500/30 text-red-300 px-3 py-1 rounded-lg transition-all duration-200 hover:shadow-lg border border-red-500/30 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
                
                {!isEditingAddress ? (
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white">
                      {student.address.street}<br />
                      {student.address.city}, {student.address.state} {student.address.zipCode}
                    </p>
                  </div>
                ) : (
                  <div className="bg-white/5 rounded-lg p-4 space-y-4">
                    <div>
                      <label htmlFor="edit-street" className="text-white/60 block mb-1">Street Address:</label>
                      <input
                        id="edit-street"
                        type="text"
                        value={editedStudent.address.street}
                        onChange={(e) => setEditedStudent({
                          ...editedStudent,
                          address: { ...editedStudent.address, street: e.target.value }
                        })}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
                        placeholder="Enter street address"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="edit-city" className="text-white/60 block mb-1">City:</label>
                        <input
                          id="edit-city"
                          type="text"
                          value={editedStudent.address.city}
                          onChange={(e) => setEditedStudent({
                            ...editedStudent,
                            address: { ...editedStudent.address, city: e.target.value }
                          })}
                          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
                          placeholder="Enter city"
                        />
                      </div>
                      <div>
                        <label htmlFor="edit-state" className="text-white/60 block mb-1">State:</label>
                        <input
                          id="edit-state"
                          type="text"
                          value={editedStudent.address.state}
                          onChange={(e) => setEditedStudent({
                            ...editedStudent,
                            address: { ...editedStudent.address, state: e.target.value }
                          })}
                          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
                          placeholder="Enter state"
                        />
                      </div>
                      <div>
                        <label htmlFor="edit-zipcode" className="text-white/60 block mb-1">ZIP Code:</label>
                        <input
                          id="edit-zipcode"
                          type="text"
                          value={editedStudent.address.zipCode}
                          onChange={(e) => setEditedStudent({
                            ...editedStudent,
                            address: { ...editedStudent.address, zipCode: e.target.value }
                          })}
                          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
                          placeholder="Enter ZIP code"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-white text-lg font-semibold mb-4">Additional Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white/5 rounded-lg p-4">
                    <span className="text-white/60 text-sm">Date of Birth</span>
                    <p className="text-white">{student.dateOfBirth}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <span className="text-white/60 text-sm">Last Class</span>
                    <p className="text-white">{student.lastClass}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <span className="text-white/60 text-sm">Lead Source</span>
                    <p className="text-white">{student.leadSource}</p>
                  </div>
                </div>
              </div>

              {/* Show Guardian Summary for Minors */}
              {student.isMinor && student.guardians && student.guardians.length > 0 && (
                <div>
                  <h3 className="text-white text-lg font-semibold mb-4">Primary Guardian</h3>
                  <div className="bg-white/5 rounded-lg p-4">
                    {(() => {
                      const primaryGuardian = student.guardians.find(g => g.isPrimary) || student.guardians[0]
                      return (
                        <div className="flex items-center space-x-4">
                          <AvatarSection
                            src={primaryGuardian.photoUrl || primaryGuardian.avatar}
                            name={`${primaryGuardian.firstName} ${primaryGuardian.lastName}`}
                            type="guardian"
                            guardianId={primaryGuardian.id}
                            size="sm"
                          />
                          <div>
                            <h4 className="text-white font-semibold">
                              {primaryGuardian.firstName} {primaryGuardian.lastName}
                            </h4>
                            <p className="text-white/70 text-sm">{primaryGuardian.relationship}</p>
                            <p className="text-white/60 text-sm">{primaryGuardian.email}</p>
                            <p className="text-white/60 text-sm">{primaryGuardian.phone}</p>
                          </div>
                        </div>
                      )
                    })()}
                    <button
                      onClick={() => setActiveTab('guardians')}
                      className="mt-3 text-blue-300 hover:text-blue-200 text-sm underline"
                    >
                      View all guardians →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-white text-xl font-semibold mb-2">Attendance History</h3>
              <p className="text-white/70">Attendance tracking feature coming soon!</p>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">💳</div>
              <h3 className="text-white text-xl font-semibold mb-2">Payment History</h3>
              <p className="text-white/70">Payment tracking feature coming soon!</p>
            </div>
          )}

          {activeTab === 'guardians' && student.isMinor && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-white text-lg font-semibold">Guardians/Parents</h3>
                <button className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-lg border border-blue-500/30">
                  Add Guardian
                </button>
              </div>

              {student.guardians && student.guardians.length > 0 ? (
                <div className="space-y-4">
                  {student.guardians.map((guardian) => (
                    <div key={guardian.id} className="bg-white/5 rounded-lg p-6 hover:bg-white/10 transition-all duration-200">
                      <div className="flex items-start space-x-4">
                        <AvatarSection
                          src={guardian.photoUrl || guardian.avatar}
                          name={`${guardian.firstName} ${guardian.lastName}`}
                          type="guardian"
                          guardianId={guardian.id}
                          size="sm"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-3">
                              <h4 className="text-white font-semibold text-lg">
                                {guardian.firstName} {guardian.lastName}
                              </h4>
                              {guardian.isPrimary && (
                                <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full border border-green-500/30">
                                  Primary Contact
                                </span>
                              )}
                            </div>
                            <button 
                              className="text-white/60 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-all duration-200"
                              title="Edit Guardian"
                              aria-label="Edit Guardian"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                          </div>
                          <div className="mb-3">
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-sm rounded-full border border-blue-500/30">
                              {guardian.relationship}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center space-x-2">
                              <svg className="w-4 h-4 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              <div>
                                <span className="text-white/60">Email:</span>
                                <p className="text-white">{guardian.email}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <svg className="w-4 h-4 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              <div>
                                <span className="text-white/60">Phone:</span>
                                <p className="text-white">{guardian.phone}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white/5 rounded-lg">
                  <div className="text-6xl mb-4">👨‍👩‍👧‍👦</div>
                  <h4 className="text-white text-lg font-semibold mb-2">No guardians added yet</h4>
                  <p className="text-white/70 mb-4">Add a guardian to manage this minor student's account</p>
                  <button className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 px-6 py-3 rounded-lg transition-all duration-200 hover:shadow-lg border border-blue-500/30">
                    Add First Guardian
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default StudentProfile
