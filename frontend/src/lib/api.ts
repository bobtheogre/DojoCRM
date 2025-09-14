// API client for the frontend to communicate with the backend

const API_BASE_URL = 'http://localhost:3001/api'

export interface Student {
  id: string
  email: string
  firstName: string
  lastName: string
  schoolName?: string
  organizationId?: string
  dateOfBirth?: string
  emergencyContactName?: string
  emergencyContactPhone?: string
  medicalConditions?: string
  beltRank?: string
  status?: 'active' | 'inactive'
  photoUrl?: string
  photoThumbnailUrl?: string
  createdAt: string
  updatedAt: string
}

export interface Lead {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  source?: string
  status?: 'new' | 'contacted' | 'converted' | 'lost'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'admin' | 'instructor' | 'student'
  organizationId?: string
  createdAt: string
  updatedAt: string
}

export interface Dojo {
  id: string
  name: string
  address: string
  city: string
  state: string
  stateProvince: string
  zipCode: string
  phone?: string
  email?: string
  website?: string
  description?: string
  martialArtsStyle?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Class {
  id: string
  name: string
  description?: string
  instructorId: string
  dojoId: string
  maxStudents: number
  currentStudents: number
  schedule: {
    dayOfWeek: number
    startTime: string
    endTime: string
  }[]
  duration: number
  ageGroup?: string
  skillLevel?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`
    
    // Get the Supabase session token
    const token = localStorage.getItem('supabase.auth.token')
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        throw new Error(`API call failed: ${response.status} ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('API request failed:', error)
      throw error
    }
  }

  // Student endpoints
  async getStudents(): Promise<Student[]> {
    return this.request<Student[]>('/students')
  }

  async getStudent(id: string): Promise<Student> {
    return this.request<Student>(`/students/${id}`)
  }

  async createStudent(studentData: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>): Promise<Student> {
    return this.request<Student>('/students', {
      method: 'POST',
      body: JSON.stringify(studentData),
    })
  }

  async updateStudent(id: string, studentData: Partial<Student>): Promise<Student> {
    return this.request<Student>(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(studentData),
    })
  }

  async deleteStudent(id: string): Promise<void> {
    return this.request<void>(`/students/${id}`, {
      method: 'DELETE',
    })
  }

  // Lead endpoints
  async getLeads(): Promise<Lead[]> {
    return this.request<Lead[]>('/leads')
  }

  async getLead(id: string): Promise<Lead> {
    return this.request<Lead>(`/leads/${id}`)
  }

  async createLead(leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead> {
    return this.request<Lead>('/leads', {
      method: 'POST',
      body: JSON.stringify(leadData),
    })
  }

  async updateLead(id: string, leadData: Partial<Lead>): Promise<Lead> {
    return this.request<Lead>(`/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(leadData),
    })
  }

  async deleteLead(id: string): Promise<void> {
    return this.request<void>(`/leads/${id}`, {
      method: 'DELETE',
    })
  }

  // User endpoints
  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/users')
  }

  async getUser(id: string): Promise<User> {
    return this.request<User>(`/users/${id}`)
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    })
  }
}

export const apiClient = new ApiClient()

// Service classes for backward compatibility
export class StudentsService {
  static async getAll(): Promise<Student[]> {
    try {
      return await apiClient.getStudents()
    } catch (error) {
      console.error('Failed to fetch students:', error)
      // Return empty array for now to prevent crashes
      return []
    }
  }

  static async getById(id: string): Promise<Student | null> {
    try {
      return await apiClient.getStudent(id)
    } catch (error) {
      console.error(`Failed to fetch student ${id}:`, error)
      return null
    }
  }

  static async create(studentData: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>): Promise<Student | null> {
    try {
      return await apiClient.createStudent(studentData)
    } catch (error) {
      console.error('Failed to create student:', error)
      return null
    }
  }

  static async update(id: string, studentData: Partial<Student>): Promise<Student | null> {
    try {
      return await apiClient.updateStudent(id, studentData)
    } catch (error) {
      console.error(`Failed to update student ${id}:`, error)
      return null
    }
  }

  static async delete(id: string): Promise<boolean> {
    try {
      await apiClient.deleteStudent(id)
      return true
    } catch (error) {
      console.error(`Failed to delete student ${id}:`, error)
      return false
    }
  }
}

export class LeadsService {
  static async getAll(): Promise<Lead[]> {
    try {
      return await apiClient.getLeads()
    } catch (error) {
      console.error('Failed to fetch leads:', error)
      return []
    }
  }

  static async getById(id: string): Promise<Lead | null> {
    try {
      return await apiClient.getLead(id)
    } catch (error) {
      console.error(`Failed to fetch lead ${id}:`, error)
      return null
    }
  }

  static async create(leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead | null> {
    try {
      return await apiClient.createLead(leadData)
    } catch (error) {
      console.error('Failed to create lead:', error)
      return null
    }
  }

  static async update(id: string, leadData: Partial<Lead>): Promise<Lead | null> {
    try {
      return await apiClient.updateLead(id, leadData)
    } catch (error) {
      console.error(`Failed to update lead ${id}:`, error)
      return null
    }
  }

  static async delete(id: string): Promise<boolean> {
    try {
      await apiClient.deleteLead(id)
      return true
    } catch (error) {
      console.error(`Failed to delete lead ${id}:`, error)
      return false
    }
  }
}

export class UsersService {
  static async getAll(): Promise<User[]> {
    try {
      return await apiClient.getUsers()
    } catch (error) {
      console.error('Failed to fetch users:', error)
      return []
    }
  }

  static async getById(id: string): Promise<User | null> {
    try {
      return await apiClient.getUser(id)
    } catch (error) {
      console.error(`Failed to fetch user ${id}:`, error)
      return null
    }
  }

  static async update(id: string, userData: Partial<User>): Promise<User | null> {
    try {
      return await apiClient.updateUser(id, userData)
    } catch (error) {
      console.error(`Failed to update user ${id}:`, error)
      return null
    }
  }
}

export class ClassesService {
  static async getAll(): Promise<Class[]> {
    try {
      const token = localStorage.getItem('supabase.auth.token')
      const response = await fetch(`${API_BASE_URL}/classes`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      })
      if (!response.ok) throw new Error('Failed to fetch classes')
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch classes:', error)
      return []
    }
  }

  static async getById(id: string): Promise<Class | null> {
    try {
      const token = localStorage.getItem('supabase.auth.token')
      const response = await fetch(`${API_BASE_URL}/classes/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      })
      if (!response.ok) throw new Error('Failed to fetch class')
      return await response.json()
    } catch (error) {
      console.error(`Failed to fetch class ${id}:`, error)
      return null
    }
  }
  
  static async recordAttendance(classId: string, studentId: string, attended: boolean): Promise<boolean> {
    try {
      const token = localStorage.getItem('supabase.auth.token')
      const response = await fetch(`${API_BASE_URL}/classes/${classId}/attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify({ studentId, attended })
      })
      return response.ok
    } catch (error) {
      console.error('Failed to record attendance:', error)
      return false
    }
  }
}

export class DojosService {
  static async getAll(): Promise<Dojo[]> {
    try {
      // TODO: Replace with actual API call when backend is ready
      return []
    } catch (error) {
      console.error('Failed to fetch dojos:', error)
      return []
    }
  }

  static async getDojoWithStats(id: string): Promise<Dojo | null> {
    try {
      // TODO: Replace with actual API call when backend is ready
      return null
    } catch (error) {
      console.error(`Failed to fetch dojo ${id} with stats:`, error)
      return null
    }
  }
}

export interface Campaign {
  id: string
  name: string
  source: string
  type: 'awareness' | 'conversion' | 'retargeting' | 'seasonal' | 'event'
  status: 'active' | 'paused' | 'completed'
  budget?: number
  spent?: number
  startDate: string
  endDate?: string
  targetMetrics?: any
  actualMetrics?: any
  createdAt: string
  updatedAt: string
}

export class CampaignsService {
  static async getAll(): Promise<Campaign[]> {
    try {
      const token = localStorage.getItem('supabase.auth.token')
      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      })
      if (!response.ok) throw new Error('Failed to fetch campaigns')
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch campaigns:', error)
      return []
    }
  }

  static async create(campaignData: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<Campaign | null> {
    try {
      const token = localStorage.getItem('supabase.auth.token')
      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify(campaignData)
      })
      if (!response.ok) throw new Error('Failed to create campaign')
      return await response.json()
    } catch (error) {
      console.error('Failed to create campaign:', error)
      return null
    }
  }

  static async getMetrics(campaignId: string): Promise<any> {
    try {
      const token = localStorage.getItem('supabase.auth.token')
      const response = await fetch(`${API_BASE_URL}/campaigns/${campaignId}/metrics`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      })
      if (!response.ok) throw new Error('Failed to fetch campaign metrics')
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch campaign metrics:', error)
      return null
    }
  }
}

export class DashboardService {
  static async getStats(): Promise<any> {
    try {
      // TODO: Replace with actual API call when backend is ready
      return {
        students: { total: 0, active: 0 },
        classes: { total: 0, active: 0 },
        leads: { 
          total: 0, 
          new: 0, 
          contacted: 0, 
          trialScheduled: 0, 
          enrolled: 0 
        }
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error)
      throw error
    }
  }

  static async getRecentActivity(): Promise<any> {
    try {
      // TODO: Replace with actual API call when backend is ready
      return {
        recentLeads: [],
        recentStudents: [],
        todaysAttendance: 0
      }
    } catch (error) {
      console.error('Failed to fetch recent activity:', error)
      throw error
    }
  }
}
