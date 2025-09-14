import { supabase } from '../supabase'

// Simple test function to verify Supabase connection
export const testSupabaseConnection = async (): Promise<{
  success: boolean
  error?: string
  url?: string
  anonKey?: string
}> => {
  try {
    // Test 1: Check if client is configured
    const url = import.meta.env.VITE_SUPABASE_URL
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
    
    if (!url || !anonKey) {
      return {
        success: false,
        error: 'Supabase URL or Anon Key not configured',
        url,
        anonKey: anonKey ? 'configured' : 'missing'
      }
    }

    // Test 2: Try to get session (this should work even with no user logged in)
    const { error: sessionError } = await supabase.auth.getSession()
    
    if (sessionError) {
      return {
        success: false,
        error: `Session error: ${sessionError.message}`,
        url,
        anonKey: 'configured'
      }
    }

    // Test 3: Try a simple ping to verify the connection
    const { error: pingError } = await supabase.from('auth.users').select('count').limit(1)
    
    if (pingError && !pingError.message.includes('permission denied')) {
      // Permission denied is expected, but other errors indicate connection issues
      return {
        success: false,
        error: `Connection error: ${pingError.message}`,
        url,
        anonKey: 'configured'
      }
    }

    return {
      success: true,
      url,
      anonKey: 'configured'
    }

  } catch (error) {
    return {
      success: false,
      error: `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      url: import.meta.env.VITE_SUPABASE_URL,
      anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ? 'configured' : 'missing'
    }
  }
}

// Console test function that can be called from browser dev tools
export const runSupabaseTest = async () => {
  console.log('🧪 Testing Supabase connection...')
  const result = await testSupabaseConnection()
  
  if (result.success) {
    console.log('✅ Supabase connection test passed!')
    console.log(`URL: ${result.url}`)
    console.log(`Anon Key: ${result.anonKey}`)
  } else {
    console.error('❌ Supabase connection test failed!')
    console.error(`Error: ${result.error}`)
    console.error(`URL: ${result.url}`)
    console.error(`Anon Key: ${result.anonKey}`)
  }
  
  return result
}

// Auto-run test in development
if (import.meta.env.DEV) {
  // Make test function available globally
  (window as typeof window & { runSupabaseTest: typeof runSupabaseTest }).runSupabaseTest = runSupabaseTest;
  
  // Auto-run test after a short delay
  setTimeout(async () => {
    await runSupabaseTest()
  }, 2000)
}
