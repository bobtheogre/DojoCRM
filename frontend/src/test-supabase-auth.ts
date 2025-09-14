import { supabase } from './supabase'

// Test authentication endpoints
export async function testSupabaseAuth() {
  console.group('🧪 Supabase Authentication Endpoints Test')
  
  try {
    // Test 1: Check auth settings (using public endpoint)
    console.log('1️⃣ Testing auth settings...')
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
        headers: {
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY
        }
      })
      const settings = await response.json()
      console.log('✅ Auth settings retrieved:', {
        signup: settings.external?.anonymous_users !== false,
        providers: Object.keys(settings.external || {}).filter(k => settings.external[k])
      })
    } catch (settingsError) {
      console.error('❌ Settings error:', settingsError)
    }
    
    // Test 2: Try to sign up with a test user
    console.log('\n2️⃣ Testing user registration...')
    // Use a realistic email domain (don't use example.com as it's often rejected)
    const testEmail = `test.dojo.${Date.now()}@gmail.com`
    const testPassword = 'TestPassword123!'
    
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
    })
    
    if (signUpError) {
      console.error('❌ Registration error:', {
        message: signUpError.message,
        status: signUpError.status,
        details: signUpError
      })
      
      // Check if it's a specific error type
      if (signUpError.message.includes('signup')) {
        console.log('ℹ️ Registration might be disabled in Supabase settings')
      }
      if (signUpError.message.includes('email')) {
        console.log('ℹ️ Email-related configuration issue')
      }
    } else {
      console.log('✅ Registration successful:', {
        user: signUpData.user?.email,
        session: signUpData.session ? 'Created' : 'Email confirmation needed'
      })
      
      // Clean up - try to delete the test user (will fail with anon key, but that's ok)
      if (signUpData.session) {
        await supabase.auth.signOut()
      }
    }
    
    // Test 3: Check current session
    console.log('\n3️⃣ Testing session...')
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    
    if (sessionError) {
      console.error('❌ Session error:', sessionError)
    } else {
      console.log('✅ Session check successful:', session ? 'Logged in' : 'Not logged in')
    }
    
  } catch (error) {
    console.error('💥 Unexpected error:', error)
  } finally {
    console.groupEnd()
  }
}

// Auto-run in development
// Commented out to prevent automatic test runs
// Uncomment the lines below to test authentication
// if (import.meta.env.DEV) {
//   setTimeout(() => {
//     testSupabaseAuth()
//   }, 2000)
// }
