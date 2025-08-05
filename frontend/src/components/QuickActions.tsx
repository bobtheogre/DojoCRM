import React from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface QuickAction {
  id: string
  label: string
  icon: string
  onClick: () => void
  color?: string
}

interface QuickActionsProps {
  onAddStudent: () => void
  onScheduleClass: () => void
  onRecordPayment: () => void
}

const QuickActions: React.FC<QuickActionsProps> = ({ onAddStudent, onScheduleClass, onRecordPayment }) => {
  const { themeConfig } = useTheme()

  const actions: QuickAction[] = [
    {
      id: 'add-student',
      label: 'Add Student',
      icon: '👤',
      onClick: onAddStudent,
      color: 'blue'
    },
    {
      id: 'schedule-class',
      label: 'Schedule Class',
      icon: '📚',
      onClick: onScheduleClass,
      color: 'green'
    },
    {
      id: 'record-payment',
      label: 'Record Payment',
      icon: '💳',
      onClick: onRecordPayment,
      color: 'purple'
    }
  ]

  return (
    <div className="flex items-center space-x-2">
      {actions.map((action) => (
        <button
          key={action.id}
          onClick={action.onClick}
          className={`${themeConfig.button} ${themeConfig.text} hover:${themeConfig.activeButton} px-3 py-2 rounded-lg border ${themeConfig.border} transition-all duration-200 hover:shadow-md flex items-center space-x-2 text-sm font-medium`}
          title={action.label}
          aria-label={action.label}
        >
          <span className="text-base">{action.icon}</span>
          <span className="hidden lg:inline">{action.label}</span>
        </button>
      ))}
    </div>
  )
}

export default QuickActions
