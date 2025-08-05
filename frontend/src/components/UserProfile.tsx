// src/components/UserProfile.tsx
import React, { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../contexts/ThemeContext'

const UserProfile: React.FC = () => {
  const { user, signOut } = useAuth()
  const { themeConfig } = useTheme()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // Debug logging
  useEffect(() => {
    console.log('UserProfile - user state:', { user, hasUser: !!user })
  }, [user])

  if (!user) {
    console.log('UserProfile - no user, returning null')
    return null
  }

  console.log('UserProfile - rendering with user:', {
    displayName: user.displayName,
    email: user.primaryEmail,
    profileImageUrl: user.profileImageUrl
  })

  const getUserInitials = (name?: string | null) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map(n => n.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      setIsDropdownOpen(false)
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  return (
    <div className="relative">
      {/* Profile Button */}
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/20 transition-all duration-300 hover:scale-105"
      >
        {/* Avatar */}
        <div className="relative">
          {user.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt={user.displayName || 'User Avatar'}
              className="w-10 h-10 rounded-full border-2 border-white/50 object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm border-2 border-white/50">
              {getUserInitials(user.displayName)}
            </div>
          )}
          {/* Online indicator */}
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
        </div>

        {/* User Info */}
        <div className="hidden md:block text-left">
          <div className={`text-sm font-semibold ${themeConfig.text}`}>
            {user.displayName || 'User'}
          </div>
          <div className={`text-xs ${themeConfig.textSecondary}`}>
            {user.primaryEmail}
          </div>
        </div>

        {/* Dropdown Arrow */}
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${
            isDropdownOpen ? 'rotate-180' : ''
          } ${themeConfig.textSecondary}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isDropdownOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsDropdownOpen(false)}
          />
          
          {/* Dropdown Content */}
          <div className="absolute right-0 mt-2 w-72 bg-white/90 backdrop-blur-xl rounded-2xl border border-white/50 shadow-2xl z-50 overflow-hidden">
            {/* User Info Header */}
            <div className="p-4 bg-gradient-to-r from-blue-500/10 to-purple-600/10 border-b border-white/20">
              <div className="flex items-center gap-3">
                {user.profileImageUrl ? (
                  <img
                    src={user.profileImageUrl}
                    alt={user.displayName || 'User Avatar'}
                    className="w-12 h-12 rounded-full border-2 border-white/50 object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold border-2 border-white/50">
                    {getUserInitials(user.displayName)}
                  </div>
                )}
                <div>
                  <div className={`font-semibold ${themeConfig.text}`}>
                    {user.displayName || 'User'}
                  </div>
                  <div className={`text-sm ${themeConfig.textSecondary}`}>
                    {user.primaryEmail}
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-2">
              <button
                onClick={() => setIsDropdownOpen(false)}
                className={`w-full px-4 py-3 text-left hover:bg-white/20 transition-colors duration-200 flex items-center gap-3 ${themeConfig.text}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                View Profile
              </button>
              
              <button
                onClick={() => setIsDropdownOpen(false)}
                className={`w-full px-4 py-3 text-left hover:bg-white/20 transition-colors duration-200 flex items-center gap-3 ${themeConfig.text}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Settings
              </button>

              <div className="border-t border-white/20 my-2"></div>

              <button
                onClick={handleSignOut}
                className="w-full px-4 py-3 text-left hover:bg-red-50/20 transition-colors duration-200 flex items-center gap-3 text-red-600 hover:text-red-700"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default UserProfile
