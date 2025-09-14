import React, { useEffect, useState } from 'react'
import { AuthContext, type AuthUser, type AuthContextType } from './AuthContextTypes'

interface AuthProviderProps {
  children: React.ReactNode
}

// Mock AuthProvider that doesn't require external services
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(false) // Set to false to skip loading state

  useEffect(() => {
    // Simulate a logged-in user for development
    const mockUser: AuthUser = {
      id: 'mock-user-id',
      email: 'demo@example.com',
      firstName: 'Demo',
      lastName: 'User',
      role: 'admin',
      emailVerified: true,
    }
    
    setUser(mockUser)
    setSession({ user: mockUser })
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      // Mock successful sign in
      const mockUser: AuthUser = {
        id: 'mock-user-id',
        email: email,
        firstName: 'Demo',
        lastName: 'User',
        role: 'admin',
        emailVerified: true,
      }
      
      setUser(mockUser)
      setSession({ user: mockUser })
      
      return { error: undefined }
    } catch (error) {
      return { error: error as any }
    }
  }

  const signUp = async (email: string, password: string, metadata?: Record<string, unknown>) => {
    try {
      // Mock successful sign up
      const mockUser: AuthUser = {
        id: 'mock-user-id',
        email: email,
        firstName: metadata?.firstName as string || 'New',
        lastName: metadata?.lastName as string || 'User',
        role: 'student',
        emailVerified: true,
      }
      
      setUser(mockUser)
      setSession({ user: mockUser })
      
      return { error: undefined }
    } catch (error) {
      return { error: error as any }
    }
  }

  const signOut = async () => {
    setUser(null)
    setSession(null)
  }

  const updateProfile = async (updates: Partial<AuthUser>) => {
    try {
      if (user) {
        const updatedUser = { ...user, ...updates }
        setUser(updatedUser)
        setSession({ user: updatedUser })
      }
      
      return { error: undefined }
    } catch (error) {
      return { error: error as any }
    }
  }

  const value: AuthContextType = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    updateProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
