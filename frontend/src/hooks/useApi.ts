// src/hooks/useApi.ts
import { useState, useEffect, useCallback } from 'react'
import {
  studentService,
  classService,
  attendanceService,
  paymentService,
  eventService,
  dashboardService,
  profileService
} from '../services/api'
import type {
  Student,
  Class,
  Attendance,
  Payment,
  Event,
  DashboardStats,
  Profile,
  StudentWithDetails
} from '../services/types'

// Generic hook for async operations
function useAsyncOperation<T>() {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async (operation: () => Promise<T>) => {
    setLoading(true)
    setError(null)
    try {
      const result = await operation()
      setData(result)
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return { data, loading, error, execute, setData }
}

// Hook for dashboard statistics
export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await dashboardService.getDashboardStats()
      setStats(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard stats')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return { stats, loading, error, refetch: fetchStats }
}

// Hook for students
export function useStudents() {
  const [students, setStudents] = useState<StudentWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStudents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await studentService.getStudents()
      setStudents(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load students')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const addStudent = useCallback(async (studentData: Omit<Student, 'id' | 'created_at' | 'updated_at'>) => {
    const newStudent = await studentService.createStudent(studentData)
    if (newStudent) {
      await fetchStudents() // Refresh the list
    }
    return newStudent
  }, [fetchStudents])

  const updateStudent = useCallback(async (id: string, updates: Partial<Student>) => {
    const updatedStudent = await studentService.updateStudent(id, updates)
    if (updatedStudent) {
      await fetchStudents() // Refresh the list
    }
    return updatedStudent
  }, [fetchStudents])

  return { 
    students, 
    loading, 
    error, 
    refetch: fetchStudents,
    addStudent,
    updateStudent
  }
}

// Hook for a single student
export function useStudent(studentId: string | null) {
  const [student, setStudent] = useState<Student | null>(null)
  const [stats, setStats] = useState<{
    totalPayments: number
    totalPaid: number
    attendanceRate: number
    totalClasses: number
    lastPaymentDate: string | null
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStudent = useCallback(async () => {
    if (!studentId) return

    setLoading(true)
    setError(null)
    try {
      const [studentData, studentStats] = await Promise.all([
        studentService.getStudent(studentId),
        studentService.getStudentStats(studentId)
      ])
      setStudent(studentData)
      setStats(studentStats)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load student')
    } finally {
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => {
    fetchStudent()
  }, [fetchStudent])

  return { student, stats, loading, error, refetch: fetchStudent }
}

// Hook for classes
export function useClasses() {
  const [classes, setClasses] = useState<Class[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchClasses = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await classService.getClasses()
      setClasses(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load classes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchClasses()
  }, [fetchClasses])

  return { classes, loading, error, refetch: fetchClasses }
}

// Hook for class enrollments
export function useClassEnrollments(classId: string | null) {
  const { data: enrollments, loading, error, execute } = useAsyncOperation()

  const fetchEnrollments = useCallback(async () => {
    if (!classId) return []
    return await execute(() => classService.getClassEnrollments(classId))
  }, [classId, execute])

  useEffect(() => {
    fetchEnrollments()
  }, [fetchEnrollments])

  return { enrollments, loading, error, refetch: fetchEnrollments }
}

// Hook for attendance
export function useAttendance(classId: string | null, date: string | null) {
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAttendance = useCallback(async () => {
    if (!classId || !date) return

    setLoading(true)
    setError(null)
    try {
      const data = await attendanceService.getClassAttendance(classId, date)
      setAttendance(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load attendance')
    } finally {
      setLoading(false)
    }
  }, [classId, date])

  useEffect(() => {
    fetchAttendance()
  }, [fetchAttendance])

  const recordAttendance = useCallback(async (attendanceData: Omit<Attendance, 'id' | 'created_at' | 'updated_at'>) => {
    const newAttendance = await attendanceService.recordAttendance(attendanceData)
    if (newAttendance) {
      await fetchAttendance() // Refresh the list
    }
    return newAttendance
  }, [fetchAttendance])

  const updateAttendance = useCallback(async (id: string, updates: Partial<Attendance>) => {
    const updatedAttendance = await attendanceService.updateAttendance(id, updates)
    if (updatedAttendance) {
      await fetchAttendance() // Refresh the list
    }
    return updatedAttendance
  }, [fetchAttendance])

  return { 
    attendance, 
    loading, 
    error, 
    refetch: fetchAttendance,
    recordAttendance,
    updateAttendance
  }
}

// Hook for payments
export function usePayments() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await paymentService.getPayments()
      setPayments(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load payments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  const addPayment = useCallback(async (paymentData: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => {
    const newPayment = await paymentService.createPayment(paymentData)
    if (newPayment) {
      await fetchPayments() // Refresh the list
    }
    return newPayment
  }, [fetchPayments])

  return { 
    payments, 
    loading, 
    error, 
    refetch: fetchPayments,
    addPayment
  }
}

// Hook for student payments
export function useStudentPayments(studentId: string | null) {
  const { data: payments, loading, error, execute } = useAsyncOperation()

  const fetchPayments = useCallback(async () => {
    if (!studentId) return []
    return await execute(() => paymentService.getStudentPayments(studentId))
  }, [studentId, execute])

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  return { payments, loading, error, refetch: fetchPayments }
}

// Hook for events
export function useEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await eventService.getEvents()
      setEvents(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  return { events, loading, error, refetch: fetchEvents }
}

// Hook for upcoming events
export function useUpcomingEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await eventService.getUpcomingEvents()
      setEvents(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load upcoming events')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  return { events, loading, error, refetch: fetchEvents }
}

// Hook for current user profile
export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProfile = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await profileService.getCurrentProfile()
      setProfile(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const updateProfile = useCallback(async (updates: Partial<Profile>) => {
    if (!profile) return null
    
    const updatedProfile = await profileService.updateProfile(profile.id, updates)
    if (updatedProfile) {
      setProfile(updatedProfile)
    }
    return updatedProfile
  }, [profile])

  return { profile, loading, error, refetch: fetchProfile, updateProfile }
}
