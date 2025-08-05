import { SignUp } from '@stackframe/react'
import { useAuth } from '../hooks/useAuth'
import { Navigate } from 'react-router-dom'

export default function RegisterPage() {
  const { user, loading } = useAuth()

  // If already authenticated, redirect to dashboard
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
        <div className="bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-lg p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Join Dojo CRM</h1>
            <p className="text-white/80">Create your account to get started</p>
          </div>
          
          <SignUp />
        </div>
      </div>
    </div>
  )
}
