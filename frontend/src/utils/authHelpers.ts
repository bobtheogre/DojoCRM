// Helper to provide user-friendly auth error messages
export const getAuthErrorMessage = (error: { error_code?: string; message?: string } | null): string => {
  if (!error) return ''
  
  const errorCode = error.error_code || error.message
  
  switch (errorCode) {
    case 'email_not_confirmed':
      return '📧 Please check your email and click the confirmation link before signing in.'
    
    case 'email_address_invalid':
      // Check if this might be related to Google OAuth or test emails
      if (error.message?.includes('@example.com')) {
        return '❌ Test email domains like @example.com are not valid. Please use a real email address.'
      }
      if (error.message?.includes('Google') || error.message?.includes('OAuth')) {
        return '❌ Google sign-in failed due to email validation. Please ensure your Google account email is valid.'
      }
      return '❌ Invalid email address format. Please check and try again.'
    
    case 'invalid_credentials':
      return '🔐 Invalid email or password. Please check your credentials.'
    
    case 'signup_disabled':
      return '🚫 Registration is currently disabled.'
    
    case 'email_address_not_authorized':
      return '⛔ This email domain is not allowed to register.'
    
    case 'weak_password':
      return '💪 Password is too weak. Please use at least 6 characters.'
    
    default:
      return error.message || 'An authentication error occurred.'
  }
}

// Test if we can determine the auth configuration
export const checkAuthConfig = async () => {
  try {
    const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL
    const supabaseKey = import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
    
    const response = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: {
        'apikey': supabaseKey
      }
    })
    const settings = await response.json()
    
    return {
      emailConfirmationEnabled: !settings.disable_signup,
      signupEnabled: !settings.disable_signup,
      providers: Object.keys(settings.external || {}).filter(k => settings.external[k] === true)
    }
  } catch (error) {
    console.error('Could not check auth config:', error)
    return null
  }
}
