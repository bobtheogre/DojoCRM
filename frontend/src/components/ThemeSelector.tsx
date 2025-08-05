import React from 'react'
import { useTheme, type Theme } from '../contexts/ThemeContext'

const ThemeSelector: React.FC = () => {
  const { theme, setTheme, themeConfig } = useTheme()

  const themes: { value: Theme; label: string; icon: string }[] = [
    { value: 'dark', label: 'Dark', icon: '🌙' },
    { value: 'light', label: 'Light', icon: '☀️' },
    { value: 'synthwave', label: 'Synthwave', icon: '🌆' },
    { value: 'colorblind', label: 'Accessible', icon: '♿' }
  ]

  return (
    <div className="relative">
      <select
        value={theme}
        onChange={(e) => setTheme(e.target.value as Theme)}
        className={`${themeConfig.button} ${themeConfig.text} text-sm rounded-lg border ${themeConfig.border} px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-opacity-30 appearance-none cursor-pointer min-w-32`}
        aria-label="Select theme"
        title="Change theme"
      >
        {themes.map((themeOption) => (
          <option 
            key={themeOption.value} 
            value={themeOption.value}
            className="bg-gray-800 text-white"
          >
            {themeOption.icon} {themeOption.label}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
        <svg className={`w-4 h-4 ${themeConfig.textSecondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  )
}

export default ThemeSelector
