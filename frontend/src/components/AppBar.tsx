// src/components/AppBar.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import UserProfile from './UserProfile';
import ThemeSelector from './ThemeSelector';

const AppBar: React.FC = () => {
  const { user, loading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Debug logging
  useEffect(() => {
    console.log('AppBar - auth state:', { user, loading, hasUser: !!user })
  }, [user, loading])

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <nav className="container mx-auto px-6 py-4">
        <div className="glass-card">
          <div className="flex items-center justify-between px-6 py-3">
            <Link to="/" className="text-2xl font-bold gradient-text">DojoCRM</Link>
            
            <div className="flex items-center gap-4">
              {/* Desktop Navigation Links */}
              <div className="hidden md:flex items-center">
                <a href="#features" className="text-gray-300 hover:text-blue-400 mx-4 transition-colors duration-300">Features</a>
                <a href="#pricing" className="text-gray-300 hover:text-blue-400 mx-4 transition-colors duration-300">Pricing</a>
                <a href="#contact" className="text-gray-300 hover:text-blue-400 mx-4 transition-colors duration-300">Contact</a>
              </div>

              {/* Theme Selector - Always visible */}
              <ThemeSelector />

              {/* Authentication Section */}
              {loading ? (
                // Loading state
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                  <span className="text-gray-300 text-sm">Loading...</span>
                </div>
              ) : user ? (
                // Authenticated state - show user profile
                <>
                  <div className="text-gray-300 text-sm hidden md:block">
                    Welcome, {user.displayName || user.primaryEmail}
                  </div>
                  <UserProfile />
                </>
              ) : (
                // Unauthenticated state - show login button and mobile menu
                <div className="flex items-center gap-2">
                  {/* Mobile Menu Button */}
                  <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="md:hidden p-2 text-gray-300 hover:text-blue-400 transition-colors duration-300"
                    aria-label="Toggle mobile menu"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {isMobileMenuOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      )}
                    </svg>
                  </button>

                  {/* Desktop Login Button */}
                  <Link 
                    to="/login" 
                    className="hidden md:block glass-button glass-button-primary py-2 px-6"
                  >
                    Login
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && !user && (
            <div className="md:hidden border-t border-white/20 px-6 py-4">
              <div className="flex flex-col space-y-4">
                <a 
                  href="#features" 
                  className="text-gray-300 hover:text-blue-400 transition-colors duration-300"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Features
                </a>
                <a 
                  href="#pricing" 
                  className="text-gray-300 hover:text-blue-400 transition-colors duration-300"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Pricing
                </a>
                <a 
                  href="#contact" 
                  className="text-gray-300 hover:text-blue-400 transition-colors duration-300"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Contact
                </a>
                <Link 
                  to="/login" 
                  className="glass-button glass-button-primary py-2 px-6 text-center"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Login
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default AppBar;
