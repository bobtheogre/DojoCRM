// src/contexts/StackAuthContext.tsx
import React, { createContext, useEffect, useState } from 'react'
import { stackAuth, type StackAuthUser, type AuthResponse } from '../lib/stackAuth'
import { backendAPI, type User } from '../lib/backendAPI'

interface AuthContextType {
  user: StackAuthUser | null
  dbUser: User | null // Our database user info
  loading: boolean
  signUp: (email: string, password: string, firstName: string, lastName: string, schoolName?: string) => Promise<AuthResponse>
  signIn: (email: string, password: string) => Promise<AuthResponse>
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<AuthResponse>
  updateProfile: (data: { firstName?: string; lastName?: string; schoolName?: string }) => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export { AuthContext } // Export for external use

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<StackAuthUser | null>(null)
  const [dbUser, setDbUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initialize Stack Auth on app load
    const initAuth = async () => {
      try {
        const { user: stackUser, token } = await stackAuth.initialize()
        
        if (stackUser && token) {
          setUser(stackUser)
          
          // Get our database user info
          try {
            // Set the token for backend API calls
            backendAPI.setAuthToken(token)
            const dbUserData = await backendAPI.makeRequest<User>('/stack-auth/me')
            setDbUser(dbUserData)
          } catch (error) {
            console.error('Failed to fetch database user:', error)
          }
        }
      } catch (error) {
        console.error('Auth initialization failed:', error)
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [])

  const signUp = async (
    email: string, 
    password: string, 
    firstName: string, 
    lastName: string, 
    schoolName?: string
  ): Promise<AuthResponse> => {
    try {
      setLoading(true)
      const displayName = `${firstName} ${lastName}`.trim()
      const response = await stackAuth.signUpWithEmailPassword(email, password, displayName)
      
      if (response.success && response.user && response.token) {
        setUser(response.user)
        
        // Set token and get database user
        backendAPI.setAuthToken(response.token)
        try {
          // Update profile with additional info
          if (firstName || lastName || schoolName) {
            await updateProfile({ firstName, lastName, schoolName })
          }
          
          const dbUserData = await backendAPI.makeRequest<User>('/stack-auth/me')
          setDbUser(dbUserData)
        } catch (error) {
          console.error('Failed to update profile or fetch user:', error)
        }
      }
      
      return response
    } catch (error) {
      console.error('Sign up failed:', error)
      return { success: false, message: 'Registration failed. Please try again.' }
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string): Promise<AuthResponse> => {
    try {
      setLoading(true)
      const response = await stackAuth.signInWithEmailPassword(email, password)
      
      if (response.success && response.user && response.token) {
        setUser(response.user)
        
        // Set token and get database user
        backendAPI.setAuthToken(response.token)
        try {
          const dbUserData = await backendAPI.makeRequest<User>('/stack-auth/me')
          setDbUser(dbUserData)
        } catch (error) {
          console.error('Failed to fetch database user:', error)
        }
      }
      
      return response
    } catch (error) {
      console.error('Sign in failed:', error)
      return { success: false, message: 'Login failed. Please try again.' }
    } finally {
      setLoading(false)
    }
  }

  const signInWithGoogle = async (): Promise<void> => {
    try {
      await stackAuth.signInWithGoogle()
      // The redirect will handle the rest
    } catch (error) {
      console.error('Google sign in failed:', error)
      throw error
    }
  }

  const signOut = async (): Promise<void> => {
    try {
      setLoading(true)
      await stackAuth.signOut()
      backendAPI.setAuthToken(null)
      setUser(null)
      setDbUser(null)
    } catch (error) {
      console.error('Sign out failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (_email: string): Promise<AuthResponse> => {
    // Stack Auth handles password reset through their API
    try {
      // This would need to be implemented with Stack Auth's password reset flow
      return { success: false, message: 'Password reset not yet implemented with Stack Auth' }
    } catch (_error) {
      return { success: false, message: 'Password reset failed' }
    }
  }

  const updateProfile = async (data: { 
    firstName?: string; 
    lastName?: string; 
    schoolName?: string 
  }): Promise<boolean> => {
    try {
      const token = stackAuth.getToken()
      if (!token) return false

      backendAPI.setAuthToken(token)
      await backendAPI.makeRequest('/stack-auth/profile', {
        method: 'PUT',
        body: JSON.stringify(data)
      })

      // Refresh user data
      const updatedDbUser = await backendAPI.makeRequest<User>('/stack-auth/me')
      setDbUser(updatedDbUser)
      
      return true
    } catch (error) {
      console.error('Update profile failed:', error)
      return false
    }
  }

  const value: AuthContextType = {
    user,
    dbUser,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    resetPassword,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Export both the original and Stack Auth contexts for migration
export { AuthProvider as StackAuthProvider }
