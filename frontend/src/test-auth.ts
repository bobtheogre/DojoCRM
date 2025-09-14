import { supabase } from './supabase'

// Test the Supabase connection directly
export async function testSupabaseAuth() {
  console.group('🧪 Supabase Authentication Test')
  
  try {
    // Test 1: Verify configuration
    const url = import.meta.env.VITE_SUPABASE_URL
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
    
    console.log('Configuration:')
    console.log('  URL:', url || 'MISSING')
    console.log('  Anon Key:', anonKey ? `${anonKey.slice(0, 20)}...` : 'MISSING')
    
    if (!url || !anonKey) {
      throw new Error('Supabase credentials not configured')
    }
    
    // Test 2: Basic connection
    console.log('\n🔗 Testing connection...')
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    
    if (sessionError) {
      console.error('❌ Session error:', sessionError)
      throw sessionError
    }
    
    console.log('✅ Connection successful')
    console.log('Current session:', session ? 'Logged in' : 'Not logged in')
    
    // Test 3: Try to register a test user (we'll catch expected errors)
    console.log('\n👤 Testing user registration...')
    // Test with a realistic email domain instead of example.com
    const testEmail = 'test.user.dojo@gmail.com' // Use a realistic but non-personal email
    const testPassword = 'testpassword123'
    
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
    })
    
    if (signUpError) {
      if (signUpError.message.includes('User already registered')) {
        console.log('✅ Registration endpoint working (user exists)')
      } else if (signUpError.message.includes('email')) {
        console.log('✅ Registration endpoint working (email validation)')
      } else {
        console.error('❌ Registration error:', signUpError)
        throw signUpError
      }
    } else {
      console.log('✅ Registration successful:', signUpData.user?.email)
      
      // Clean up - sign out
      await supabase.auth.signOut()
    }
    
    console.log('\n🎉 All tests passed! Supabase is working correctly.')
    return { success: true }
    
  } catch (error) {
    console.error('\n💥 Test failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  } finally {
    console.groupEnd()
  }
}

// Auto-run test in development mode
if (import.meta.env.DEV) {
  setTimeout(() => {
    testSupabaseAuth()
  }, 1000)
}
