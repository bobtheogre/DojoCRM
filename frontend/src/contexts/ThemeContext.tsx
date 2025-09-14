import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export type Theme = 'light' | 'dark' | 'synthwave' | 'colorblind'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  themeConfig: ThemeConfig
}

interface ThemeConfig {
  name: string
  background: string
  sidebar: string
  card: string
  text: string
  textSecondary: string
  border: string
  accent: string
  button: string
  buttonHover: string
  activeButton: string
  activeBorder: string
  input: string
  dateInput: string
}

const themeConfigs: Record<Theme, ThemeConfig> = {
  dark: {
    name: 'Dark',
    background: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800',
    sidebar: 'bg-black/30 backdrop-blur-xl border-white/20',
    card: 'bg-white/10 backdrop-blur-xl border-white/20',
    text: 'text-white',
    textSecondary: 'text-white/70',
    border: 'border-white/20',
    accent: 'text-blue-400',
    button: 'bg-white/10 hover:bg-white/20 border-white/20',
    buttonHover: 'hover:bg-white/30',
    activeButton: 'bg-blue-500/30 backdrop-blur-md',
    activeBorder: 'border-blue-400/50',
    input: 'bg-white/10 text-white placeholder-white/50',
    dateInput: 'bg-white/10 text-white [color-scheme:dark]'
  },
  light: {
    name: 'Light',
    background: 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100',
    sidebar: 'bg-white/80 backdrop-blur-xl border-gray-200',
    card: 'bg-white/60 backdrop-blur-xl border-gray-200',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    border: 'border-gray-200',
    accent: 'text-blue-600',
    button: 'bg-gray-100/80 hover:bg-gray-200/80 border-gray-200',
    buttonHover: 'hover:bg-gray-300/80',
    activeButton: 'bg-blue-200/60 backdrop-blur-md',
    activeBorder: 'border-blue-400/60',
    input: 'bg-white text-gray-900 placeholder-gray-400',
    dateInput: 'bg-white text-gray-900 [color-scheme:light]'
  },
  synthwave: {
    name: 'Synthwave',
    background: 'bg-gradient-to-br from-purple-900 via-pink-900 to-cyan-900',
    sidebar: 'bg-black/40 backdrop-blur-xl border-cyan-400/30',
    card: 'bg-purple-900/20 backdrop-blur-xl border-pink-400/30',
    text: 'text-cyan-100',
    textSecondary: 'text-cyan-300/80',
    border: 'border-pink-400/30',
    accent: 'text-pink-400',
    button: 'bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400/30',
    buttonHover: 'hover:bg-pink-500/30',
    activeButton: 'bg-pink-500/40 backdrop-blur-md',
    activeBorder: 'border-pink-400/70',
    input: 'bg-purple-900/40 text-cyan-100 placeholder-cyan-300/50',
    dateInput: 'bg-purple-900/40 text-cyan-100 [color-scheme:dark]'
  },
  colorblind: {
    name: 'Colorblind Friendly',
    background: 'bg-gradient-to-br from-slate-800 via-gray-800 to-zinc-800',
    sidebar: 'bg-slate-900/80 backdrop-blur-xl border-slate-400/30',
    card: 'bg-slate-700/40 backdrop-blur-xl border-slate-400/30',
    text: 'text-slate-100',
    textSecondary: 'text-slate-300',
    border: 'border-slate-400/30',
    accent: 'text-amber-400',
    button: 'bg-slate-600/40 hover:bg-slate-600/60 border-slate-400/30',
    buttonHover: 'hover:bg-slate-500/60',
    activeButton: 'bg-amber-500/30 backdrop-blur-md',
    activeBorder: 'border-amber-400/60',
    input: 'bg-slate-700/60 text-slate-100 placeholder-slate-400',
    dateInput: 'bg-slate-700/60 text-slate-100 [color-scheme:dark]'
  }
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

interface ThemeProviderProps {
  children: ReactNode
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('dojo-theme')
    return (saved as Theme) || 'dark'
  })

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
    localStorage.setItem('dojo-theme', newTheme)
  }

  const themeConfig = themeConfigs[theme]

  useEffect(() => {
    // Apply theme class to document root for global styling
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const value: ThemeContextType = {
    theme,
    setTheme,
    themeConfig
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}
