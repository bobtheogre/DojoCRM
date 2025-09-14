import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { type Lead } from '../data/mockLeads'

interface TrialClass {
  id: string
  programName: string
  instructor: string
  date: string
  time: string
  duration: number
  spotsAvailable: number
  maxSpots: number
}

interface TrialClassSchedulerProps {
  isOpen: boolean
  lead: Lead | null
  onClose: () => void
  onSchedule: (classData: any) => void
}

const TrialClassScheduler: React.FC<TrialClassSchedulerProps> = ({
  isOpen,
  lead,
  onClose,
  onSchedule
}) => {
  const { themeConfig } = useTheme()
  const [selectedProgram, setSelectedProgram] = useState('')
  const [selectedClass, setSelectedClass] = useState<TrialClass | null>(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  const [sendReminder, setSendReminder] = useState(true)
  const [reminderMethod, setReminderMethod] = useState<'email' | 'sms' | 'both'>('both')

  // Mock available trial classes - in production, fetch from API
  const [availableClasses] = useState<TrialClass[]>([
    {
      id: '1',
      programName: 'Little Dragons (4-6 years)',
      instructor: 'Sensei Mike',
      date: '2024-01-15',
      time: '10:00 AM',
      duration: 45,
      spotsAvailable: 3,
      maxSpots: 8
    },
    {
      id: '2',
      programName: 'Kids Karate (7-12 years)',
      instructor: 'Sensei Sarah',
      date: '2024-01-15',
      time: '4:00 PM',
      duration: 60,
      spotsAvailable: 5,
      maxSpots: 12
    },
    {
      id: '3',
      programName: 'Kids Karate (7-12 years)',
      instructor: 'Sensei John',
      date: '2024-01-16',
      time: '5:00 PM',
      duration: 60,
      spotsAvailable: 2,
      maxSpots: 12
    },
    {
      id: '4',
      programName: 'Teen Taekwondo (13-17 years)',
      instructor: 'Master Kim',
      date: '2024-01-16',
      time: '6:00 PM',
      duration: 60,
      spotsAvailable: 7,
      maxSpots: 15
    },
    {
      id: '5',
      programName: 'Adult Brazilian Jiu-Jitsu',
      instructor: 'Coach Carlos',
      date: '2024-01-17',
      time: '7:00 PM',
      duration: 90,
      spotsAvailable: 4,
      maxSpots: 20
    }
  ])

  const programs = [
    'All Programs',
    'Little Dragons (4-6 years)',
    'Kids Karate (7-12 years)',
    'Teen Taekwondo (13-17 years)',
    'Adult Brazilian Jiu-Jitsu'
  ]

  const filteredClasses = availableClasses.filter(cls => {
    if (selectedProgram && selectedProgram !== 'All Programs') {
      return cls.programName === selectedProgram
    }
    return true
  })

  const groupedClasses = filteredClasses.reduce((acc, cls) => {
    if (!acc[cls.date]) {
      acc[cls.date] = []
    }
    acc[cls.date].push(cls)
    return acc
  }, {} as Record<string, TrialClass[]>)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow'
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    }
  }

  const handleSchedule = () => {
    if (!selectedClass || !lead) return

    const scheduleData = {
      leadId: lead.id,
      classId: selectedClass.id,
      programName: selectedClass.programName,
      instructor: selectedClass.instructor,
      date: selectedClass.date,
      time: selectedClass.time,
      duration: selectedClass.duration,
      notes,
      sendReminder,
      reminderMethod,
      scheduledAt: new Date().toISOString()
    }

    onSchedule(scheduleData)
    onClose()
  }

  if (!isOpen || !lead) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`${themeConfig.background} rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col`}>
        {/* Header */}
        <div className={`${themeConfig.card} p-6 border-b ${themeConfig.border}`}>
          <div className="flex justify-between items-center">
            <div>
              <h2 className={`text-2xl font-bold ${themeConfig.text}`}>
                Schedule Trial Class
              </h2>
              <p className={`${themeConfig.secondaryText} mt-1`}>
                For: {lead.firstName} {lead.lastName}
              </p>
            </div>
            <button
              onClick={onClose}
              className={`${themeConfig.text} hover:${themeConfig.activeText} text-2xl`}
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Program Filter */}
          <div className="mb-6">
            <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
              Filter by Program
            </label>
            <div className="flex flex-wrap gap-2">
              {programs.map(program => (
                <button
                  key={program}
                  onClick={() => setSelectedProgram(program === 'All Programs' ? '' : program)}
                  className={`px-4 py-2 rounded-lg border transition-all ${
                    (selectedProgram === program) || (!selectedProgram && program === 'All Programs')
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500'
                      : `${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton}`
                  }`}
                >
                  {program}
                </button>
              ))}
            </div>
          </div>

          {/* Lead's Interested Programs */}
          {lead.interestedPrograms.length > 0 && (
            <div className={`mb-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg`}>
              <p className={`text-sm text-blue-300`}>
                💡 Lead is interested in: {lead.interestedPrograms.join(', ')}
              </p>
            </div>
          )}

          {/* Available Classes */}
          <div className="space-y-6">
            {Object.entries(groupedClasses).map(([date, classes]) => (
              <div key={date}>
                <h3 className={`text-lg font-semibold ${themeConfig.text} mb-3`}>
                  {formatDate(date)}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {classes.map(cls => (
                    <div
                      key={cls.id}
                      onClick={() => setSelectedClass(cls)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedClass?.id === cls.id
                          ? 'bg-blue-500/20 border-blue-500'
                          : `${themeConfig.card} ${themeConfig.border} hover:bg-white/10`
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className={`font-semibold ${themeConfig.text}`}>
                            {cls.time}
                          </h4>
                          <p className={`text-sm ${themeConfig.secondaryText}`}>
                            {cls.duration} minutes
                          </p>
                        </div>
                        <div className={`text-sm ${
                          cls.spotsAvailable <= 2 ? 'text-red-400' : 
                          cls.spotsAvailable <= 5 ? 'text-yellow-400' : 
                          'text-green-400'
                        }`}>
                          {cls.spotsAvailable} spots left
                        </div>
                      </div>
                      <div className={`${themeConfig.secondaryText} text-sm space-y-1`}>
                        <div>📚 {cls.programName}</div>
                        <div>👨‍🏫 {cls.instructor}</div>
                      </div>
                      <div className="mt-3">
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              cls.spotsAvailable <= 2 ? 'bg-red-500' :
                              cls.spotsAvailable <= 5 ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}
                            style={{ width: `${((cls.maxSpots - cls.spotsAvailable) / cls.maxSpots) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {selectedClass && (
            <>
              {/* Selected Class Summary */}
              <div className={`mt-6 p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <h4 className={`font-semibold ${themeConfig.text} mb-3`}>Selected Trial Class</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className={themeConfig.secondaryText}>Date:</span>
                    <span className={`ml-2 ${themeConfig.text}`}>
                      {formatDate(selectedClass.date)}
                    </span>
                  </div>
                  <div>
                    <span className={themeConfig.secondaryText}>Time:</span>
                    <span className={`ml-2 ${themeConfig.text}`}>{selectedClass.time}</span>
                  </div>
                  <div>
                    <span className={themeConfig.secondaryText}>Program:</span>
                    <span className={`ml-2 ${themeConfig.text}`}>{selectedClass.programName}</span>
                  </div>
                  <div>
                    <span className={themeConfig.secondaryText}>Instructor:</span>
                    <span className={`ml-2 ${themeConfig.text}`}>{selectedClass.instructor}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="mt-6">
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special requirements or notes for this trial class..."
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  rows={3}
                />
              </div>

              {/* Reminder Settings */}
              <div className="mt-6">
                <label className="flex items-center gap-3 mb-4">
                  <input
                    type="checkbox"
                    checked={sendReminder}
                    onChange={(e) => setSendReminder(e.target.checked)}
                    className="rounded"
                  />
                  <span className={`${themeConfig.text}`}>Send reminder to lead</span>
                </label>
                
                {sendReminder && (
                  <div className="ml-7 space-y-3">
                    <label className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="reminder"
                        checked={reminderMethod === 'email'}
                        onChange={() => setReminderMethod('email')}
                      />
                      <span className={`${themeConfig.secondaryText} text-sm`}>
                        📧 Email only ({lead.email})
                      </span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="reminder"
                        checked={reminderMethod === 'sms'}
                        onChange={() => setReminderMethod('sms')}
                      />
                      <span className={`${themeConfig.secondaryText} text-sm`}>
                        📱 SMS only ({lead.phone})
                      </span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="reminder"
                        checked={reminderMethod === 'both'}
                        onChange={() => setReminderMethod('both')}
                      />
                      <span className={`${themeConfig.secondaryText} text-sm`}>
                        📧📱 Both Email and SMS
                      </span>
                    </label>
                    <p className={`text-sm ${themeConfig.secondaryText} mt-2`}>
                      Reminder will be sent 24 hours before the class
                    </p>
                  </div>
                )}
              </div>

              {/* What to Bring */}
              <div className={`mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg`}>
                <h4 className={`font-medium text-yellow-300 mb-2`}>
                  📋 What to Bring to Trial Class
                </h4>
                <ul className="text-sm text-yellow-200 space-y-1">
                  <li>• Comfortable workout clothes</li>
                  <li>• Water bottle</li>
                  <li>• Signed waiver form (will be emailed)</li>
                  <li>• Positive attitude!</li>
                </ul>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className={`${themeConfig.card} p-6 border-t ${themeConfig.border}`}>
          <div className="flex justify-between">
            <button
              onClick={onClose}
              className={`px-6 py-2 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg font-medium transition-colors`}
            >
              Cancel
            </button>
            <button
              onClick={handleSchedule}
              disabled={!selectedClass}
              className={`px-6 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors`}
            >
              🥋 Schedule Trial Class
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TrialClassScheduler