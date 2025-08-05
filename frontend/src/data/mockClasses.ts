// src/data/mockClasses.ts
export interface ClassSession {
  id: number
  name: string
  description: string
  instructor: string
  instructorId: number
  date: string
  startTime: string
  endTime: string
  location: string
  program: string
  level: string
  maxCapacity: number
  currentEnrollment: number
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
  enrolledStudents: number[]
  checkedInStudents: number[]
  waitingList: number[]
  notes?: string
  cost: number
  isRecurring: boolean
  recurringPattern?: 'weekly' | 'biweekly' | 'monthly'
  tags: string[]
}

export interface ClassAttendance {
  id: number
  studentId: number
  classId: number
  checkInTime?: string
  checkOutTime?: string
  status: 'enrolled' | 'checked-in' | 'attended' | 'absent' | 'late'
  notes?: string
}

export const mockClasses: ClassSession[] = [
  {
    id: 1,
    name: 'Adult Karate - Beginner',
    description: 'Introduction to Karate fundamentals including basic stances, blocks, and kicks',
    instructor: 'Sensei Williams',
    instructorId: 101,
    date: '2025-08-03',
    startTime: '18:00',
    endTime: '19:00',
    location: 'Main Dojo - Mat A',
    program: 'Karate',
    level: 'Beginner',
    maxCapacity: 20,
    currentEnrollment: 15,
    status: 'scheduled',
    enrolledStudents: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    checkedInStudents: [1, 3, 5, 7, 9, 11],
    waitingList: [],
    cost: 25,
    isRecurring: true,
    recurringPattern: 'weekly',
    tags: ['adult', 'beginner', 'karate', 'fundamentals']
  },
  {
    id: 2,
    name: 'Kids Taekwondo',
    description: 'Fun and engaging Taekwondo class for children ages 6-12',
    instructor: 'Master Lee',
    instructorId: 102,
    date: '2025-08-03',
    startTime: '19:30',
    endTime: '20:30',
    location: 'Main Dojo - Mat B',
    program: 'Taekwondo',
    level: 'Mixed',
    maxCapacity: 16,
    currentEnrollment: 12,
    status: 'scheduled',
    enrolledStudents: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27],
    checkedInStudents: [16, 18, 20, 22],
    waitingList: [28],
    cost: 20,
    isRecurring: true,
    recurringPattern: 'weekly',
    tags: ['kids', 'taekwondo', 'youth', 'character-building']
  },
  {
    id: 3,
    name: 'Advanced Sparring',
    description: 'Competitive sparring practice for advanced students',
    instructor: 'Sensei Garcia',
    instructorId: 103,
    date: '2025-08-03',
    startTime: '20:00',
    endTime: '21:30',
    location: 'Competition Ring',
    program: 'Mixed Martial Arts',
    level: 'Advanced',
    maxCapacity: 12,
    currentEnrollment: 8,
    status: 'scheduled',
    enrolledStudents: [1, 4, 6, 8, 12, 15, 29, 30],
    checkedInStudents: [1, 4, 6],
    waitingList: [],
    cost: 35,
    isRecurring: true,
    recurringPattern: 'weekly',
    tags: ['advanced', 'sparring', 'competition', 'tournament-prep']
  },
  {
    id: 4,
    name: 'Beginner Jiu-Jitsu',
    description: 'Ground fighting fundamentals and basic submissions',
    instructor: 'Professor Santos',
    instructorId: 104,
    date: '2025-08-04',
    startTime: '17:00',
    endTime: '18:00',
    location: 'Grappling Room',
    program: 'Brazilian Jiu-Jitsu',
    level: 'Beginner',
    maxCapacity: 14,
    currentEnrollment: 10,
    status: 'scheduled',
    enrolledStudents: [31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
    checkedInStudents: [],
    waitingList: [],
    cost: 30,
    isRecurring: true,
    recurringPattern: 'weekly',
    tags: ['bjj', 'beginner', 'grappling', 'ground-fighting']
  },
  {
    id: 5,
    name: 'Women\'s Self Defense',
    description: 'Practical self-defense techniques for women',
    instructor: 'Sensei Rodriguez',
    instructorId: 105,
    date: '2025-08-04',
    startTime: '11:00',
    endTime: '12:30',
    location: 'Main Dojo - Mat A',
    program: 'Self Defense',
    level: 'All Levels',
    maxCapacity: 18,
    currentEnrollment: 14,
    status: 'scheduled',
    enrolledStudents: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54],
    checkedInStudents: [],
    waitingList: [55, 56],
    cost: 25,
    isRecurring: false,
    tags: ['women', 'self-defense', 'empowerment', 'safety']
  },
  {
    id: 6,
    name: 'Competition Team Training',
    description: 'Intensive training for tournament competitors',
    instructor: 'Sensei Williams',
    instructorId: 101,
    date: '2025-08-05',
    startTime: '16:00',
    endTime: '18:00',
    location: 'Competition Ring',
    program: 'Tournament Preparation',
    level: 'Competitive',
    maxCapacity: 10,
    currentEnrollment: 8,
    status: 'scheduled',
    enrolledStudents: [1, 4, 6, 8, 12, 15, 29, 30],
    checkedInStudents: [],
    waitingList: [],
    cost: 45,
    isRecurring: true,
    recurringPattern: 'weekly',
    tags: ['competition', 'tournament', 'advanced', 'elite']
  }
]

export const mockAttendance: ClassAttendance[] = [
  { id: 1, studentId: 1, classId: 1, checkInTime: '17:55', status: 'checked-in' },
  { id: 2, studentId: 3, classId: 1, checkInTime: '17:58', status: 'checked-in' },
  { id: 3, studentId: 5, classId: 1, checkInTime: '18:02', status: 'checked-in' },
  { id: 4, studentId: 7, classId: 1, checkInTime: '18:00', status: 'checked-in' },
  { id: 5, studentId: 9, classId: 1, checkInTime: '17:59', status: 'checked-in' },
  { id: 6, studentId: 11, classId: 1, checkInTime: '18:05', status: 'checked-in' },
  { id: 7, studentId: 16, classId: 2, checkInTime: '19:25', status: 'checked-in' },
  { id: 8, studentId: 18, classId: 2, checkInTime: '19:28', status: 'checked-in' },
  { id: 9, studentId: 20, classId: 2, checkInTime: '19:30', status: 'checked-in' },
  { id: 10, studentId: 22, classId: 2, checkInTime: '19:32', status: 'checked-in' },
  { id: 11, studentId: 1, classId: 3, checkInTime: '19:55', status: 'checked-in' },
  { id: 12, studentId: 4, classId: 3, checkInTime: '19:58', status: 'checked-in' },
  { id: 13, studentId: 6, classId: 3, checkInTime: '20:00', status: 'checked-in' }
]

// Helper function to search classes
export const searchClasses = (classes: ClassSession[], query: string): ClassSession[] => {
  if (!query.trim()) return classes
  
  const lowercaseQuery = query.toLowerCase()
  return classes.filter(classSession => 
    classSession.name.toLowerCase().includes(lowercaseQuery) ||
    classSession.instructor.toLowerCase().includes(lowercaseQuery) ||
    classSession.program.toLowerCase().includes(lowercaseQuery) ||
    classSession.level.toLowerCase().includes(lowercaseQuery) ||
    classSession.location.toLowerCase().includes(lowercaseQuery) ||
    classSession.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
  )
}

// Helper function to filter classes by status
export const filterClassesByStatus = (classes: ClassSession[], status: string): ClassSession[] => {
  if (status === 'all') return classes
  return classes.filter(classSession => classSession.status === status)
}

// Helper function to filter classes by program
export const filterClassesByProgram = (classes: ClassSession[], program: string): ClassSession[] => {
  if (program === 'all') return classes
  return classes.filter(classSession => classSession.program === program)
}

// Helper function to get today's classes
export const getTodaysClasses = (classes: ClassSession[]): ClassSession[] => {
  const today = new Date().toISOString().split('T')[0]
  return classes.filter(classSession => classSession.date === today)
}

// Helper function to get classes that are currently in session
export const getActiveClasses = (classes: ClassSession[]): ClassSession[] => {
  return classes.filter(classSession => classSession.status === 'in-progress')
}

// Helper function to get upcoming classes (next 7 days)
export const getUpcomingClasses = (classes: ClassSession[]): ClassSession[] => {
  const today = new Date()
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
  
  return classes.filter(classSession => {
    const classDate = new Date(classSession.date)
    return classDate >= today && classDate <= nextWeek
  })
}

// Helper function to check if a student is enrolled in a class
export const isStudentEnrolled = (classSession: ClassSession, studentId: number): boolean => {
  return classSession.enrolledStudents.includes(studentId)
}

// Helper function to check if a student is checked in
export const isStudentCheckedIn = (classSession: ClassSession, studentId: number): boolean => {
  return classSession.checkedInStudents.includes(studentId)
}

// Helper function to get attendance percentage for a class
export const getAttendancePercentage = (classSession: ClassSession): number => {
  if (classSession.currentEnrollment === 0) return 0
  return Math.round((classSession.checkedInStudents.length / classSession.currentEnrollment) * 100)
}
