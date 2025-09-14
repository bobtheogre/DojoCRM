import React, { useEffect, useState } from 'react'
import type { User, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../supabase'
import { AuthContext, type AuthUser, type AuthContextType } from './AuthContextTypes'

interface AuthProviderProps {
  children: React.ReactNode
}

const mapSupabaseUserToAuthUser = (user: User | null): AuthUser | null => {
  if (!user) return null
  
  return {
    id: user.id,
    email: user.email || '',
    firstName: user.user_metadata?.first_name,
    lastName: user.user_metadata?.last_name,
    role: user.user_metadata?.role || 'student',
    emailVerified: !!user.email_confirmed_at,
  }
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)
      setUser(mapSupabaseUserToAuthUser(session?.user || null))
      setLoading(false)
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session)
        setUser(mapSupabaseUserToAuthUser(session?.user || null))
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      console.log('🔐 Attempting sign in with email:', email)
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) {
        console.error('❌ Sign in error:', error)
        console.error('Error details:', {
          message: error.message,
          status: error.status,
          statusCode: error.status
        })
        return { error }
      }
      
      console.log('✅ Sign in successful:', data)
      return { error: undefined }
    } catch (error) {
      return { error: error as AuthError }
    }
  }

  const signUp = async (email: string, password: string, metadata?: Record<string, unknown>) => {
    try {
      console.log('📝 Attempting sign up with email:', email)
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata || {}
        }
      })
      
      if (error) {
        console.error('❌ Sign up error:', error)
        console.error('Error details:', {
          message: error.message,
          status: error.status,
          statusCode: error.status
        })
        return { error }
      }
      
      console.log('✅ Sign up successful:', data)
      return { error: undefined }
    } catch (error) {
      return { error: error as AuthError }
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  const updateProfile = async (updates: Partial<AuthUser>) => {
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          first_name: updates.firstName,
          last_name: updates.lastName,
          role: updates.role,
        }
      })
      
      if (error) {
        return { error }
      }
      
      return { error: undefined }
    } catch (error) {
      return { error: error as AuthError }
    }
  }

  const signInWithGoogle = async () => {
    try {
      console.log('🔧 Attempting Google OAuth sign-in...')
      
      // For Google OAuth, we don't use skipBrowserRedirect - we want the redirect to happen
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        }
      })
      
      if (error) {
        console.error('❌ Google OAuth error:', error)
        if (error.message.includes('Provider google is not enabled') || error.message.includes('provider_not_found')) {
          console.error('Google provider is not enabled in Supabase dashboard')
        }
        if (error.message.includes('Invalid redirect URI') || error.message.includes('redirect_uri')) {
          console.error('Invalid redirect URI configuration')
        }
        return { error }
      }
      
      console.log('✅ Google OAuth redirect initiated successfully')
      // The redirect will happen automatically, so we don't return here
      return { error: undefined }
    } catch (error) {
      console.error('❌ Google OAuth exception:', error)
      return { error: error as AuthError }
    }
  }

  const value: AuthContextType = {
    user,
    session,
    loading,
    signIn,
    signInWithGoogle,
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
