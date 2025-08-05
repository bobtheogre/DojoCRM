// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react'
import { BackendAPIClient, type User } from '../lib/backendAPI'

interface AuthResponse {
  success: boolean
  message?: string
  user?: User
  token?: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  signUp: (email: string, password: string, firstName: string, lastName: string, schoolName?: string) => Promise<AuthResponse>
  signIn: (email: string, password: string) => Promise<AuthResponse>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<AuthResponse>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken')
        if (token) {
          const apiClient = new BackendAPIClient()
          const profile = await apiClient.getCurrentUser()
          setUser(profile)
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        localStorage.removeItem('authToken')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const signUp = async (email: string, password: string, firstName: string, lastName: string, schoolName?: string): Promise<AuthResponse> => {
    try {
      setLoading(true)
      const apiClient = new BackendAPIClient()
      const result = await apiClient.register({
        email,
        password,
        name: `${firstName} ${lastName}`,
        organizationName: schoolName || 'Default Organization'
      })
      
      setUser(result.user)
      
      return { success: true, user: result.user, token: result.token }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed'
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string): Promise<AuthResponse> => {
    try {
      setLoading(true)
      const apiClient = new BackendAPIClient()
      const result = await apiClient.login(email, password)
      
      setUser(result.user)
      
      return { success: true, user: result.user, token: result.token }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed'
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const signOut = async (): Promise<void> => {
    try {
      setLoading(true)
      localStorage.removeItem('authToken')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (_email: string): Promise<AuthResponse> => {
    try {
      // TODO: Implement password reset in backend
      return { success: false, message: 'Password reset not implemented yet' }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Password reset failed'
      return { success: false, message: errorMessage }
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
