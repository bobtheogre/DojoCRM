// src/data/mockStudents.ts
export interface Student {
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
  isMinor: boolean
  guardians?: Guardian[]
  leadSource: string
}

export interface Guardian {
  id: number
  firstName: string
  lastName: string
  relationship: string
  email: string
  phone: string
  avatar?: string
  isPrimary: boolean
}

export const mockStudents: Student[] = [
  {
    id: 1,
    firstName: 'Sarah',
    lastName: 'Chen',
    email: 'sarah.chen@email.com',
    phone: '(555) 123-4567',
    dateOfBirth: '1995-03-15',
    rank: 'Advanced',
    belt: 'Blue Belt',
    joinDate: '2022-01-15',
    lastClass: '2 hours ago',
    status: 'active',
    address: {
      street: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102'
    },
    primaryLocation: 'Downtown Dojo',
    totalRevenue: 2400,
    attendance: {
      totalClasses: 96,
      attendedClasses: 84,
      attendanceRate: 87
    },
    isMinor: false,
    leadSource: 'Google Ads'
  },
  {
    id: 2,
    firstName: 'Mike',
    lastName: 'Rodriguez',
    email: 'mike.rodriguez@email.com',
    phone: '(555) 234-5678',
    dateOfBirth: '1988-07-22',
    rank: 'Intermediate',
    belt: 'Green Belt',
    joinDate: '2021-09-10',
    lastClass: '1 day ago',
    status: 'active',
    address: {
      street: '456 Oak Ave',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94103'
    },
    primaryLocation: 'Downtown Dojo',
    totalRevenue: 3200,
    attendance: {
      totalClasses: 120,
      attendedClasses: 108,
      attendanceRate: 90
    },
    isMinor: false,
    leadSource: 'Facebook Ads'
  },
  {
    id: 3,
    firstName: 'Emma',
    lastName: 'Johnson',
    email: 'emma.johnson@email.com',
    phone: '(555) 345-6789',
    dateOfBirth: '2010-11-08',
    rank: 'Beginner',
    belt: 'White Belt',
    joinDate: '2024-06-01',
    lastClass: '3 days ago',
    status: 'pending',
    address: {
      street: '789 Pine St',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94104'
    },
    primaryLocation: 'West Side Dojo',
    totalRevenue: 480,
    attendance: {
      totalClasses: 24,
      attendedClasses: 18,
      attendanceRate: 75
    },
    isMinor: true,
    leadSource: 'Word of Mouth',
    guardians: [
      {
        id: 1,
        firstName: 'Jennifer',
        lastName: 'Johnson',
        relationship: 'Mother',
        email: 'jennifer.johnson@email.com',
        phone: '(555) 345-6789',
        isPrimary: true
      },
      {
        id: 2,
        firstName: 'Robert',
        lastName: 'Johnson',
        relationship: 'Father',
        email: 'robert.johnson@email.com',
        phone: '(555) 345-6790',
        isPrimary: false
      }
    ]
  },
  {
    id: 4,
    firstName: 'David',
    lastName: 'Kim',
    email: 'david.kim@email.com',
    phone: '(555) 456-7890',
    dateOfBirth: '1992-12-03',
    rank: 'Advanced',
    belt: 'Brown Belt',
    joinDate: '2020-03-20',
    lastClass: '1 week ago',
    status: 'inactive',
    address: {
      street: '321 Cedar Blvd',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105'
    },
    primaryLocation: 'Downtown Dojo',
    totalRevenue: 4800,
    attendance: {
      totalClasses: 180,
      attendedClasses: 162,
      attendanceRate: 90
    },
    isMinor: false,
    leadSource: 'Walk-in'
  },
  {
    id: 5,
    firstName: 'Aisha',
    lastName: 'Patel',
    email: 'aisha.patel@email.com',
    phone: '(555) 567-8901',
    dateOfBirth: '1999-05-18',
    rank: 'Intermediate',
    belt: 'Green Belt',
    joinDate: '2023-02-14',
    lastClass: '4 hours ago',
    status: 'active',
    address: {
      street: '654 Elm Dr',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94106'
    },
    primaryLocation: 'West Side Dojo',
    totalRevenue: 1800,
    attendance: {
      totalClasses: 72,
      attendedClasses: 68,
      attendanceRate: 94
    },
    isMinor: false,
    leadSource: 'Website'
  },
  {
    id: 6,
    firstName: 'Lucas',
    lastName: 'Thompson',
    email: 'lucas.thompson@email.com',
    phone: '(555) 678-9012',
    dateOfBirth: '2012-09-25',
    rank: 'Beginner',
    belt: 'Yellow Belt',
    joinDate: '2024-01-10',
    lastClass: '1 day ago',
    status: 'active',
    address: {
      street: '987 Birch Way',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94107'
    },
    primaryLocation: 'West Side Dojo',
    totalRevenue: 720,
    attendance: {
      totalClasses: 36,
      attendedClasses: 32,
      attendanceRate: 89
    },
    isMinor: true,
    leadSource: 'Referral',
    guardians: [
      {
        id: 3,
        firstName: 'Michael',
        lastName: 'Thompson',
        relationship: 'Father',
        email: 'michael.thompson@email.com',
        phone: '(555) 678-9012',
        isPrimary: true
      }
    ]
  }
]

// Helper function to search students
export const searchStudents = (students: Student[], query: string): Student[] => {
  if (!query.trim()) return students
  
  const lowercaseQuery = query.toLowerCase()
  return students.filter(student => 
    student.firstName.toLowerCase().includes(lowercaseQuery) ||
    student.lastName.toLowerCase().includes(lowercaseQuery) ||
    student.email.toLowerCase().includes(lowercaseQuery) ||
    student.belt.toLowerCase().includes(lowercaseQuery) ||
    student.status.toLowerCase().includes(lowercaseQuery) ||
    student.primaryLocation.toLowerCase().includes(lowercaseQuery) ||
    student.leadSource.toLowerCase().includes(lowercaseQuery)
  )
}
