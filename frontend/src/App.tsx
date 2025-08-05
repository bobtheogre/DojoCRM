import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { StackHandler, StackProvider, StackTheme } from '@stackframe/react'
import { Suspense } from 'react'
import { ThemeProvider } from './contexts/ThemeContext'
import HomePage from './components/HomePage'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import Dashboard from './components/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import { KnowledgeBase } from './components/KnowledgeBase'
import { KnowledgeBaseAdmin } from './components/KnowledgeBaseAdmin'
import { stackClientApp } from './stack'
import './App.css'

function HandlerRoutes() {
  const location = useLocation()
  return <StackHandler app={stackClientApp} location={location.pathname} fullPage />
}

export default function App() {
  return (
    <Suspense fallback={null}>
      <Router>
        <StackProvider app={stackClientApp}>
          <StackTheme>
            <ThemeProvider>
              <Routes>
                <Route path="/handler/*" element={<HandlerRoutes />} />
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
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
          </StackTheme>
        </StackProvider>
      </Router>
    </Suspense>
  )
}
