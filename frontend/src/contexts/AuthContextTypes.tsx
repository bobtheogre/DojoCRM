import { createContext } from 'react'
import type { Session, AuthError } from '@supabase/supabase-js'

// Define the user interface
export interface AuthUser {
  id: string
  email: string
  firstName?: string
  lastName?: string
  role?: string
  emailVerified?: boolean
}

// Define the context type
export interface AuthContextType {
  user: AuthUser | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error?: AuthError }>
  signInWithGoogle: () => Promise<{ error?: AuthError }>
  signUp: (email: string, password: string, metadata?: Record<string, unknown>) => Promise<{ error?: AuthError }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<AuthUser>) => Promise<{ error?: AuthError }>
}

// Create and export the context - this file should only export the context
export const AuthContext = createContext<AuthContextType | undefined>(undefined)