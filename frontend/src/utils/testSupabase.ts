// Test Supabase connection and setup
import { supabase } from '../supabase'

export const testSupabaseConnection = async () => {
  console.log('🔧 Testing Supabase connection...')
  console.log('📍 URL:', import.meta.env.VITE_SUPABASE_URL)
  console.log('🔑 Anon Key:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'configured' : 'missing')

  try {
    // Test 1: Basic connection
    const { data, error } = await supabase.auth.getUser()
    if (error && error.message.includes('relation') && error.message.includes('does not exist')) {
      console.error('❌ Supabase auth schema is not set up properly!')
      console.error('This usually means:')
      console.error('1. The Supabase project is not fully initialized')
      console.error('2. Authentication is not enabled in your Supabase dashboard')
      console.error('3. You might be using an incorrect project URL or key')
      return false
    }

    // Test 2: Try to query a simple auth endpoint
    const { data: session } = await supabase.auth.getSession()
    console.log('✅ Supabase connection successful!')
    console.log('👤 Current session:', session?.session ? 'Active' : 'None')

    return true
  } catch (error) {
    console.error('❌ Supabase connection test failed!')
    console.error('Error:', error)
    console.error('URL:', import.meta.env.VITE_SUPABASE_URL)
    console.error('Anon Key:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'configured' : 'missing')
    return false
  }
}

// Test if we can access database tables
export const testSupabaseDatabase = async () => {
  try {
    console.log('🔧 Testing database access...')
    
    // Try to access profiles table
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .limit(1)
    
    if (error) {
      console.error('❌ Database access failed:', error.message)
      if (error.message.includes('relation') && error.message.includes('does not exist')) {
        console.error('The profiles table does not exist. You may need to run your database migrations.')
      }
      return false
    }
    
    console.log('✅ Database access successful!')
    return true
  } catch (error) {
    console.error('❌ Database test failed:', error)
    return false
  }
}

// Test Google OAuth configuration
export const testGoogleOAuth = async () => {
  console.log('🔧 Testing Google OAuth setup...')
  
  try {
    // First, let's check if we can access the auth settings
    const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL
    const supabaseKey = import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
    
    console.log('🔍 Checking auth settings endpoint...')
    const settingsResponse = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: {
        'apikey': supabaseKey,
        'Content-Type': 'application/json'
      }
    })
    
    if (settingsResponse.ok) {
      const settings = await settingsResponse.json()
      console.log('✅ Auth settings retrieved:', settings)
      
      // Check if signup is enabled
      if (!settings.signup) {
        console.error('❌ CRITICAL: Signup is disabled in your Supabase project!')
        console.error('This prevents Google OAuth from working.')
        console.error('To fix:')
        console.error('1. Go to https://supabase.com/dashboard')
        console.error('2. Select your project')
        console.error('3. Go to Authentication → Settings')
        console.error('4. Enable "Allow new users to sign up"')
        console.error('📋 See SUPABASE-GOOGLE-OAUTH-SETUP.md for detailed instructions')
        return false
      } else {
        console.log('✅ Signup is enabled')
      }
      
      if (settings.external?.google) {
        console.log('✅ Google provider is enabled in settings')
      } else {
        console.error('❌ Google provider is not enabled in Supabase settings')
        console.error('Available providers:', Object.keys(settings.external || {}))
        console.error('📋 See SUPABASE-GOOGLE-OAUTH-SETUP.md for setup instructions')
        return false
      }
    } else {
      console.error('❌ Could not retrieve auth settings')
      return false
    }
    
    // Test OAuth configuration without actually redirecting
    console.log('🔍 Testing OAuth provider configuration...')
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
        skipBrowserRedirect: true // Don't actually redirect, just test config
      }
    })

    if (error) {
      console.error('❌ Google OAuth error details:', error)
      if (error.message.includes('Provider google is not enabled') || error.message.includes('provider_not_found')) {
        console.error('❌ Google OAuth provider is not enabled!')
        console.error('To fix this:')
        console.error('1. Go to https://supabase.com/dashboard')
        console.error('2. Select your project')
        console.error('3. Go to Authentication > Providers')
        console.error('4. Enable Google provider and configure credentials')
        return false
      }
      if (error.message.includes('Invalid redirect URI') || error.message.includes('redirect_uri')) {
        console.error('❌ Invalid redirect URI configuration!')
        console.error('Make sure your Google OAuth app has this redirect URI:')
        console.error(`${supabaseUrl}/auth/v1/callback`)
        return false
      }
      console.error('❌ Google OAuth configuration error:', error.message)
      return false
    }

    console.log('✅ Google OAuth is properly configured!')
    console.log('📋 OAuth data:', data)
    return true
  } catch (error) {
    console.error('❌ Google OAuth test failed:', error)
    return false
  }
}
