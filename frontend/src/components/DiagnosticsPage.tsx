import React, { useState, useEffect } from 'react'
import { testSupabaseConnection, testSupabaseDatabase, testGoogleOAuth } from '../utils/testSupabase'

export default function DiagnosticsPage() {
  const [results, setResults] = useState({
    connection: null as boolean | null,
    database: null as boolean | null,
    googleOAuth: null as boolean | null,
  })
  const [isRunning, setIsRunning] = useState(false)

  const runAllTests = async () => {
    setIsRunning(true)
    setResults({ connection: null, database: null, googleOAuth: null })

    try {
      // Test connection
      const connectionResult = await testSupabaseConnection()
      setResults(prev => ({ ...prev, connection: connectionResult }))

      // Test database
      const databaseResult = await testSupabaseDatabase()
      setResults(prev => ({ ...prev, database: databaseResult }))

      // Test Google OAuth
      const googleResult = await testGoogleOAuth()
      setResults(prev => ({ ...prev, googleOAuth: googleResult }))
    } catch (error) {
      console.error('Diagnostic test failed:', error)
    } finally {
      setIsRunning(false)
    }
  }

  useEffect(() => {
    // Run tests on component mount
    runAllTests()
  }, [])

  const getStatusIcon = (result: boolean | null) => {
    if (result === null) return '⏳'
    return result ? '✅' : '❌'
  }

  const getStatusText = (result: boolean | null) => {
    if (result === null) return 'Testing...'
    return result ? 'Pass' : 'Fail'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/30 shadow-lg p-8">
          <h1 className="text-3xl font-bold text-white mb-8">Supabase Diagnostics</h1>
          
          <div className="grid gap-6 md:grid-cols-3">
            {/* Connection Test */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/20">
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-3">{getStatusIcon(results.connection)}</span>
                <h3 className="text-xl font-semibold text-white">Connection</h3>
              </div>
              <p className="text-white/80 mb-2">
                Status: <span className="font-bold">{getStatusText(results.connection)}</span>
              </p>
              <p className="text-white/60 text-sm">
                Tests basic Supabase auth connection and session handling.
              </p>
            </div>

            {/* Database Test */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/20">
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-3">{getStatusIcon(results.database)}</span>
                <h3 className="text-xl font-semibold text-white">Database</h3>
              </div>
              <p className="text-white/80 mb-2">
                Status: <span className="font-bold">{getStatusText(results.database)}</span>
              </p>
              <p className="text-white/60 text-sm">
                Tests access to your Supabase database tables.
              </p>
            </div>

            {/* Google OAuth Test */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/20">
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-3">{getStatusIcon(results.googleOAuth)}</span>
                <h3 className="text-xl font-semibold text-white">Google OAuth</h3>
              </div>
              <p className="text-white/80 mb-2">
                Status: <span className="font-bold">{getStatusText(results.googleOAuth)}</span>
              </p>
              <p className="text-white/60 text-sm">
                Tests Google OAuth provider configuration.
              </p>
            </div>
          </div>

          {/* Environment Info */}
          <div className="mt-8 bg-white/5 rounded-xl p-6 border border-white/20">
            <h3 className="text-xl font-semibold text-white mb-4">Environment Configuration</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-white/80">
                  <strong>Supabase URL:</strong><br />
                  <code className="text-purple-300 text-sm break-all">
                    {import.meta.env.VITE_SUPABASE_URL || 'Not configured'}
                  </code>
                </p>
              </div>
              <div>
                <p className="text-white/80">
                  <strong>Anon Key:</strong><br />
                  <code className="text-purple-300 text-sm">
                    {import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Configured ✓' : 'Not configured ❌'}
                  </code>
                </p>
              </div>
            </div>
          </div>

          {/* Troubleshooting Guide */}
          <div className="mt-8 bg-white/5 rounded-xl p-6 border border-white/20">
            <h3 className="text-xl font-semibold text-white mb-4">Troubleshooting Guide</h3>
            <div className="space-y-4 text-white/80">
              <div>
                <h4 className="font-semibold text-white mb-2">Connection Issues:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Check your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env file</li>
                  <li>Verify your Supabase project is active and not paused</li>
                  <li>Ensure the API keys are correct and not expired</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-white mb-2">Database Issues:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Run your database migrations to create required tables</li>
                  <li>Check if the 'profiles' table exists in your Supabase database</li>
                  <li>Verify Row Level Security (RLS) policies are configured correctly</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-2">Google OAuth Issues:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Enable Google provider in Supabase Dashboard → Authentication → Providers</li>
                  <li>Configure Google Cloud Console OAuth 2.0 credentials</li>
                  <li>Add correct redirect URI: https://your-project.supabase.co/auth/v1/callback</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex gap-4">
            <button
              onClick={runAllTests}
              disabled={isRunning}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isRunning ? 'Running Tests...' : 'Run All Tests'}
            </button>
            
            <button
              onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
              className="px-6 py-3 bg-white/10 border border-white/30 text-white font-semibold rounded-lg hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
            >
              Open Supabase Dashboard
            </button>
          </div>

          {/* Console Log Note */}
          <div className="mt-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg">
            <p className="text-blue-200 text-sm">
              💡 <strong>Tip:</strong> Open your browser's developer console (F12) to see detailed diagnostic logs and error messages.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
