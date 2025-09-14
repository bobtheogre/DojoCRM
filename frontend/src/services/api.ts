// src/services/api.ts
import { supabase } from '../supabase'
import type {
  Profile,
  Student,
  Class,
  ClassEnrollment,
  Attendance,
  Payment,
  Event,
  DashboardStats,
  StudentWithDetails
} from './types'

// ===== PROFILE SERVICES =====
export const profileService = {
  // Get current user's profile
  async getCurrentProfile(): Promise<Profile | null> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
      return null
    }
    return data
  },

  // Get all profiles with optional role filter
  async getProfiles(role?: string): Promise<Profile[]> {
    let query = supabase.from('profiles').select('*').eq('active', true)
    
    if (role) {
      query = query.eq('role', role)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching profiles:', error)
      return []
    }
    return data || []
  },

  // Update profile
  async updateProfile(id: string, updates: Partial<Profile>): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating profile:', error)
      return null
    }
    return data
  }
}

// ===== STUDENT SERVICES =====
export const studentService = {
  // Get all students with profile information
  async getStudents(): Promise<StudentWithDetails[]> {
    const { data, error } = await supabase
      .from('students')
      .select(`
        *,
        profile:profiles(*),
        parent:profiles!students_parent_id_fkey(*)
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching students:', error)
      return []
    }
    return data || []
  },

  // Get student by ID
  async getStudent(id: string): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .select(`
        *,
        profile:profiles(*),
        parent:profiles!students_parent_id_fkey(*)
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching student:', error)
      return null
    }
    return data
  },

  // Create new student
  async createStudent(studentData: Omit<Student, 'id' | 'created_at' | 'updated_at'>): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .insert({
        ...studentData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating student:', error)
      return null
    }
    return data
  },

  // Update student
  async updateStudent(id: string, updates: Partial<Student>): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating student:', error)
      return null
    }
    return data
  },

  // Get student statistics
  async getStudentStats(studentId: string): Promise<{
    totalPayments: number
    totalPaid: number
    attendanceRate: number
    totalClasses: number
    lastPaymentDate: string | null
  }> {
    try {
      // Get payment stats
      const { data: payments } = await supabase
        .from('payments')
        .select('amount, payment_date')
        .eq('student_id', studentId)
        .eq('status', 'completed')

      // Get attendance stats
      const { data: attendance } = await supabase
        .from('attendance')
        .select('status')
        .eq('student_id', studentId)

      // Get enrolled classes count
      const { data: enrollments } = await supabase
        .from('class_enrollments')
        .select('id')
        .eq('student_id', studentId)
        .eq('status', 'active')

      const totalPayments = payments?.length || 0
      const totalPaid = payments?.reduce((sum, p) => sum + parseFloat(p.amount), 0) || 0
      const totalClasses = enrollments?.length || 0
      
      const presentCount = attendance?.filter(a => a.status === 'present').length || 0
      const totalAttendance = attendance?.length || 0
      const attendanceRate = totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 0

      const lastPaymentDate = payments?.length 
        ? payments.sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime())[0].payment_date
        : null

      return {
        totalPayments,
        totalPaid,
        attendanceRate,
        totalClasses,
        lastPaymentDate
      }
    } catch (error) {
      console.error('Error fetching student stats:', error)
      return {
        totalPayments: 0,
        totalPaid: 0,
        attendanceRate: 0,
        totalClasses: 0,
        lastPaymentDate: null
      }
    }
  }
}

// ===== CLASS SERVICES =====
export const classService = {
  // Get all classes with instructor information
  async getClasses(): Promise<Class[]> {
    const { data, error } = await supabase
      .from('classes')
      .select(`
        *,
        instructor:instructors(*)
      `)
      .order('day_of_week', { ascending: true })

    if (error) {
      console.error('Error fetching classes:', error)
      return []
    }
    return data || []
  },

  // Get class by ID
  async getClass(id: string): Promise<Class | null> {
    const { data, error } = await supabase
      .from('classes')
      .select(`
        *,
        instructor:instructors(*)
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching class:', error)
      return null
    }
    return data
  },

  // Get class enrollments
  async getClassEnrollments(classId: string): Promise<ClassEnrollment[]> {
    const { data, error } = await supabase
      .from('class_enrollments')
      .select(`
        *,
        student:students(
          *,
          profile:profiles(*)
        )
      `)
      .eq('class_id', classId)
      .eq('status', 'active')

    if (error) {
      console.error('Error fetching class enrollments:', error)
      return []
    }
    return data || []
  }
}

// ===== ATTENDANCE SERVICES =====
export const attendanceService = {
  // Get attendance for a specific class and date
  async getClassAttendance(classId: string, date: string): Promise<Attendance[]> {
    const { data, error } = await supabase
      .from('attendance')
      .select(`
        *,
        student:students(
          *,
          profile:profiles(*)
        )
      `)
      .eq('class_id', classId)
      .eq('date', date)

    if (error) {
      console.error('Error fetching attendance:', error)
      return []
    }
    return data || []
  },

  // Record attendance
  async recordAttendance(attendanceData: Omit<Attendance, 'id' | 'created_at' | 'updated_at'>): Promise<Attendance | null> {
    const { data, error } = await supabase
      .from('attendance')
      .insert({
        ...attendanceData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('Error recording attendance:', error)
      return null
    }
    return data
  },

  // Update attendance
  async updateAttendance(id: string, updates: Partial<Attendance>): Promise<Attendance | null> {
    const { data, error } = await supabase
      .from('attendance')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating attendance:', error)
      return null
    }
    return data
  }
}

// ===== PAYMENT SERVICES =====
export const paymentService = {
  // Get all payments with student information
  async getPayments(): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        student:students(
          *,
          profile:profiles(*)
        )
      `)
      .order('payment_date', { ascending: false })

    if (error) {
      console.error('Error fetching payments:', error)
      return []
    }
    return data || []
  },

  // Get payments for a specific student
  async getStudentPayments(studentId: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('student_id', studentId)
      .order('payment_date', { ascending: false })

    if (error) {
      console.error('Error fetching student payments:', error)
      return []
    }
    return data || []
  },

  // Create new payment
  async createPayment(paymentData: Omit<Payment, 'id' | 'created_at' | 'updated_at'>): Promise<Payment | null> {
    const { data, error } = await supabase
      .from('payments')
      .insert({
        ...paymentData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating payment:', error)
      return null
    }
    return data
  }
}

// ===== EVENT SERVICES =====
export const eventService = {
  // Get all events
  async getEvents(): Promise<Event[]> {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_date', { ascending: true })

    if (error) {
      console.error('Error fetching events:', error)
      return []
    }
    return data || []
  },

  // Get upcoming events
  async getUpcomingEvents(): Promise<Event[]> {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .gte('start_date', new Date().toISOString().split('T')[0])
      .in('status', ['planned', 'active'])
      .order('start_date', { ascending: true })
      .limit(5)

    if (error) {
      console.error('Error fetching upcoming events:', error)
      return []
    }
    return data || []
  }
}

// ===== DASHBOARD SERVICES =====
export const dashboardService = {
  // Get dashboard statistics
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      // Get student counts
      const { data: students } = await supabase
        .from('students')
        .select('status')

      const totalStudents = students?.length || 0
      const activeStudents = students?.filter(s => s.status === 'active').length || 0

      // Get class count
      const { data: classes } = await supabase
        .from('classes')
        .select('id')
        .eq('status', 'active')

      const totalClasses = classes?.length || 0

      // Get instructor count
      const { data: instructors } = await supabase
        .from('instructors')
        .select('id')
        .eq('status', 'active')

      const totalInstructors = instructors?.length || 0

      // Get monthly revenue (current month)
      const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM format
      const { data: payments } = await supabase
        .from('payments')
        .select('amount')
        .eq('status', 'completed')
        .gte('payment_date', `${currentMonth}-01`)
        .lt('payment_date', `${currentMonth}-32`)

      const monthlyRevenue = payments?.reduce((sum, p) => sum + parseFloat(p.amount), 0) || 0

      // Get upcoming events count
      const { data: upcomingEvents } = await supabase
        .from('events')
        .select('id')
        .gte('start_date', new Date().toISOString().split('T')[0])
        .in('status', ['planned', 'active'])

      // Get recent enrollments (this month)
      const { data: enrollments } = await supabase
        .from('class_enrollments')
        .select('id')
        .gte('enrollment_date', `${currentMonth}-01`)
        .lt('enrollment_date', `${currentMonth}-32`)

      const recentEnrollments = enrollments?.length || 0

      // Calculate average attendance rate
      const { data: attendance } = await supabase
        .from('attendance')
        .select('status')
        .gte('date', `${currentMonth}-01`)
        .lt('date', `${currentMonth}-32`)

      const totalAttendanceRecords = attendance?.length || 0
      const presentRecords = attendance?.filter(a => a.status === 'present').length || 0
      const averageAttendance = totalAttendanceRecords > 0 ? (presentRecords / totalAttendanceRecords) * 100 : 0

      return {
        totalStudents,
        activeStudents,
        totalClasses,
        totalInstructors,
        monthlyRevenue,
        upcomingEvents: upcomingEvents?.length || 0,
        recentEnrollments,
        averageAttendance
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      return {
        totalStudents: 0,
        activeStudents: 0,
        totalClasses: 0,
        totalInstructors: 0,
        monthlyRevenue: 0,
        upcomingEvents: 0,
        recentEnrollments: 0,
        averageAttendance: 0
      }
    }
  }
}
