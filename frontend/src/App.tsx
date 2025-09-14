import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Suspense } from 'react'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthProvider } from './contexts/AuthProvider'
import HomePage from './components/HomePage'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import Dashboard from './components/Dashboard'
import DiagnosticsPage from './components/DiagnosticsPage'
import ProtectedRoute from './components/ProtectedRoute'
import { KnowledgeBase } from './components/KnowledgeBase'
import { KnowledgeBaseAdmin } from './components/KnowledgeBaseAdmin'
// import './utils/supabaseTest' // Import test utility to run connection test
// import './test-auth' // Import auth test
// import './test-supabase-auth' // Import detailed Supabase auth test
import './App.css'

export default function App() {
  return (
    <Suspense fallback={null}>
      <Router>
        <AuthProvider>
          <ThemeProvider>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/diagnostics" element={<DiagnosticsPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/knowledge-base"
                element={
                  <ProtectedRoute>
                    <KnowledgeBase />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/knowledge-base/admin"
                element={
                  <ProtectedRoute>
                    <KnowledgeBaseAdmin />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ThemeProvider>
        </AuthProvider>
      </Router>
    </Suspense>
  )
}
