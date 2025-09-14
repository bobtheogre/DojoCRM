// src/services/types.ts
export interface Profile {
  id: string
  email: string
  full_name: string | null
  role: 'owner' | 'instructor' | 'parent' | 'student'
  phone: string | null
  emergency_contact: string | null
  emergency_phone: string | null
  date_of_birth: string | null
  address: string | null
  medical_conditions: string | null
  avatar_url: string | null
  active: boolean
  created_at: string
  updated_at: string
}

export interface Student {
  id: string
  profile_id: string | null
  student_id: string
  belt_rank: string
  enrollment_date: string
  status: 'active' | 'inactive' | 'on_hold' | 'graduated'
  parent_id: string | null
  notes: string | null
  created_at: string
  updated_at: string
  profile?: Profile
  parent?: Profile
}

export interface Instructor {
  id: string
  profile_id: string | null
  instructor_id: string
  belt_rank: string
  specializations: string[] | null
  hire_date: string
  status: 'active' | 'inactive' | 'on_leave'
  hourly_rate: number | null
  bio: string | null
  created_at: string
  updated_at: string
  profile?: Profile
}

export interface Class {
  id: string
  name: string
  description: string | null
  instructor_id: string | null
  max_students: number
  age_group: string | null
  skill_level: string | null
  duration_minutes: number
  day_of_week: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday' | null
  start_time: string | null
  end_time: string | null
  status: 'active' | 'inactive' | 'canceled'
  created_at: string
  updated_at: string
  instructor?: Instructor
}

export interface ClassEnrollment {
  id: string
  class_id: string | null
  student_id: string | null
  enrollment_date: string
  status: 'active' | 'inactive' | 'dropped'
  created_at: string
  updated_at: string
  class?: Class
  student?: Student
}

export interface Attendance {
  id: string
  class_id: string | null
  student_id: string | null
  date: string
  status: 'present' | 'absent' | 'late' | 'excused'
  notes: string | null
  created_at: string
  updated_at: string
  class?: Class
  student?: Student
}

export interface Payment {
  id: string
  student_id: string | null
  amount: number
  payment_date: string
  payment_method: 'cash' | 'card' | 'check' | 'online' | 'bank_transfer'
  payment_type: 'tuition' | 'equipment' | 'testing' | 'tournament' | 'other'
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  transaction_id: string | null
  notes: string | null
  created_at: string
  updated_at: string
  student?: Student
}

export interface Event {
  id: string
  name: string
  description: string | null
  event_type: 'tournament' | 'workshop' | 'testing' | 'demo' | 'social' | 'other'
  start_date: string
  end_date: string | null
  start_time: string | null
  end_time: string | null
  location: string | null
  max_participants: number | null
  registration_fee: number | null
  status: 'planned' | 'active' | 'completed' | 'canceled'
  created_at: string
  updated_at: string
}

export interface EventRegistration {
  id: string
  event_id: string | null
  student_id: string | null
  registration_date: string
  status: 'registered' | 'attended' | 'no_show' | 'canceled'
  payment_status: 'pending' | 'paid' | 'refunded'
  created_at: string
  updated_at: string
  event?: Event
  student?: Student
}

export interface BeltPromotion {
  id: string
  student_id: string | null
  from_belt: string
  to_belt: string
  promotion_date: string
  instructor_id: string | null
  notes: string | null
  created_at: string
  updated_at: string
  student?: Student
  instructor?: Instructor
}

// Dashboard Statistics Types
export interface DashboardStats {
  totalStudents: number
  activeStudents: number
  totalClasses: number
  totalInstructors: number
  monthlyRevenue: number
  upcomingEvents: number
  recentEnrollments: number
  averageAttendance: number
}

export interface StudentWithDetails extends Student {
  total_payments?: number
  last_payment_date?: string
  attendance_rate?: number
  total_classes?: number
}
