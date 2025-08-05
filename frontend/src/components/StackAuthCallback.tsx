// src/components/StackAuthCallback.tsx
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { stackAuth } from '../lib/stackAuth'

const StackAuthCallback = () => {
  const navigate = useNavigate()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        console.log('Handling Stack Auth callback...')
        
        // Get the authorization code from URL params
        const urlParams = new URLSearchParams(window.location.search)
        const code = urlParams.get('code')
        
        if (!code) {
          console.error('No authorization code found in URL')
          navigate('/login', { replace: true })
          return
        }
        
        const result = await stackAuth.handleAuthCallback(code)
        
        if (result.success && result.user) {
          console.log('Auth callback successful, redirecting to dashboard')
          navigate('/dashboard', { replace: true })
        } else {
          console.error('Auth callback failed:', result.message)
          navigate('/login', { replace: true })
        }
      } catch (error) {
        console.error('Error in auth callback:', error)
        navigate('/login', { replace: true })
      }
    }

    handleCallback()
  }, [navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
      <div className="bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-lg p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p className="text-white text-lg">Completing sign in...</p>
      </div>
    </div>
  )
}

export default StackAuthCallback
