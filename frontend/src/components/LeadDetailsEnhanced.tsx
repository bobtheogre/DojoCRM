import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { type Lead } from '../data/mockLeads'

interface Activity {
  id: string
  type: 'call' | 'email' | 'meeting' | 'note' | 'trial' | 'status_change'
  title: string
  description: string
  timestamp: Date
  user: string
  icon: string
}

interface LeadDetailsEnhancedProps {
  lead: Lead
  onBack: () => void
  onEdit: (lead: Lead) => void
  onConvert?: (lead: Lead) => void
  onScheduleTrial?: (lead: Lead) => void
}

const LeadDetailsEnhanced: React.FC<LeadDetailsEnhancedProps> = ({
  lead,
  onBack,
  onEdit,
  onConvert,
  onScheduleTrial
}) => {
  const { themeConfig } = useTheme()
  const [activeTab, setActiveTab] = useState<'overview' | 'activity' | 'tasks' | 'documents'>('overview')
  const [showAddActivity, setShowAddActivity] = useState(false)
  const [showScheduleFollowUp, setShowScheduleFollowUp] = useState(false)
  const [activities] = useState<Activity[]>([
    {
      id: '1',
      type: 'status_change',
      title: 'Lead Created',
      description: 'Lead was added to the system',
      timestamp: new Date(lead.dateCreated),
      user: 'System',
      icon: '🆕'
    },
    {
      id: '2',
      type: 'call',
      title: 'Initial Contact Call',
      description: 'Spoke with parent about kids program. Very interested in trial class.',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      user: 'John Instructor',
      icon: '📞'
    },
    {
      id: '3',
      type: 'email',
      title: 'Follow-up Email Sent',
      description: 'Sent program details and pricing information',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      user: 'Sarah Admin',
      icon: '📧'
    }
  ])

  const getStatusColor = (status: Lead['status']) => {
    const colors = {
      new: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      contacted: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      interested: 'bg-green-500/20 text-green-300 border-green-500/30',
      scheduled: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      converted: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      lost: 'bg-red-500/20 text-red-300 border-red-500/30'
    }
    return colors[status] || colors.new
  }

  const getPriorityIcon = (priority: Lead['priority']) => {
    const icons = {
      low: '🔵',
      medium: '🟡',
      high: '🔴'
    }
    return icons[priority] || icons.medium
  }

  const getLeadScore = () => {
    let score = 0
    
    // Status scoring
    if (lead.status === 'interested') score += 30
    if (lead.status === 'scheduled') score += 40
    if (lead.status === 'contacted') score += 20
    
    // Priority scoring
    if (lead.priority === 'high') score += 20
    if (lead.priority === 'medium') score += 10
    
    // Contact info scoring
    if (lead.email) score += 10
    if (lead.phone) score += 10
    
    // Programs scoring
    if (lead.interestedPrograms.length > 0) score += 10
    
    return Math.min(score, 100)
  }

  const leadScore = getLeadScore()

  return (
    <div className="min-h-screen">
      {/* Header with Back Button */}
      <div className={`${themeConfig.card} p-6 mb-6 rounded-xl border ${themeConfig.border}`}>
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-4">
            <button
              onClick={onBack}
              className={`p-2 ${themeConfig.button} rounded-lg hover:${themeConfig.activeButton} transition-colors`}
            >
              ← Back
            </button>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className={`text-3xl font-bold ${themeConfig.text}`}>
                  {lead.firstName} {lead.lastName}
                </h1>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(lead.status)}`}>
                  {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                </span>
                <span className="text-2xl" title={`${lead.priority} priority`}>
                  {getPriorityIcon(lead.priority)}
                </span>
              </div>
              <div className={`flex items-center gap-4 text-sm ${themeConfig.secondaryText}`}>
                <span>📧 {lead.email}</span>
                <span>📱 {lead.phone}</span>
                <span>📅 Added {new Date(lead.dateCreated).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(lead)}
              className={`px-4 py-2 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg font-medium transition-colors`}
            >
              ✏️ Edit
            </button>
            {lead.status !== 'converted' && lead.status !== 'lost' && (
              <>
                <button
                  onClick={() => onScheduleTrial?.(lead)}
                  className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 rounded-lg font-medium transition-colors"
                >
                  🥋 Schedule Trial
                </button>
                <button
                  onClick={() => onConvert?.(lead)}
                  className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30 rounded-lg font-medium transition-colors"
                >
                  ✅ Convert to Student
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Lead Score and Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className={`${themeConfig.card} p-4 rounded-xl border ${themeConfig.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${themeConfig.secondaryText}`}>Lead Score</span>
            <span className="text-2xl">🎯</span>
          </div>
          <div className="relative pt-1">
            <div className="flex mb-2 items-center justify-between">
              <div>
                <span className={`text-2xl font-bold ${leadScore >= 70 ? 'text-green-400' : leadScore >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {leadScore}%
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-700">
              <div 
                style={{ width: `${leadScore}%` }}
                className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${
                  leadScore >= 70 ? 'bg-green-500' : leadScore >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
              />
            </div>
          </div>
        </div>

        <div className={`${themeConfig.card} p-4 rounded-xl border ${themeConfig.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${themeConfig.secondaryText}`}>Days in Pipeline</span>
            <span className="text-2xl">📊</span>
          </div>
          <div className={`text-2xl font-bold ${themeConfig.text}`}>
            {Math.floor((Date.now() - new Date(lead.dateCreated).getTime()) / (1000 * 60 * 60 * 24))}
          </div>
        </div>

        <div className={`${themeConfig.card} p-4 rounded-xl border ${themeConfig.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${themeConfig.secondaryText}`}>Est. Value</span>
            <span className="text-2xl">💰</span>
          </div>
          <div className={`text-2xl font-bold ${themeConfig.text}`}>
            ${lead.estimatedValue}/mo
          </div>
        </div>

        <div className={`${themeConfig.card} p-4 rounded-xl border ${themeConfig.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${themeConfig.secondaryText}`}>Follow-up</span>
            <span className="text-2xl">📅</span>
          </div>
          <div className={`text-lg font-bold ${lead.nextFollowUp && new Date(lead.nextFollowUp) < new Date() ? 'text-red-400' : themeConfig.text}`}>
            {lead.nextFollowUp ? new Date(lead.nextFollowUp).toLocaleDateString() : 'Not set'}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-gray-800/50 p-1 rounded-lg">
          {(['overview', 'activity', 'tasks', 'documents'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === tab
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  : `${themeConfig.button} hover:${themeConfig.activeButton}`
              }`}
            >
              {tab === 'overview' && '📋 Overview'}
              {tab === 'activity' && '📊 Activity'}
              {tab === 'tasks' && '✅ Tasks'}
              {tab === 'documents' && '📁 Documents'}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contact Information */}
          <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Contact Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className={themeConfig.secondaryText}>Email:</span>
                <span className={themeConfig.text}>{lead.email}</span>
              </div>
              <div className="flex justify-between">
                <span className={themeConfig.secondaryText}>Phone:</span>
                <span className={themeConfig.text}>{lead.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className={themeConfig.secondaryText}>Preferred Contact:</span>
                <span className={themeConfig.text}>{lead.preferredContactMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className={themeConfig.secondaryText}>Best Time:</span>
                <span className={themeConfig.text}>{lead.bestTimeToContact}</span>
              </div>
              {lead.dateOfBirth && (
                <div className="flex justify-between">
                  <span className={themeConfig.secondaryText}>Age:</span>
                  <span className={themeConfig.text}>
                    {new Date().getFullYear() - new Date(lead.dateOfBirth).getFullYear()} years
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Programs of Interest */}
          <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Programs of Interest</h3>
            <div className="flex flex-wrap gap-2">
              {lead.interestedPrograms.map((program, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30"
                >
                  {program}
                </span>
              ))}
              {lead.interestedPrograms.length === 0 && (
                <span className={themeConfig.secondaryText}>No programs selected yet</span>
              )}
            </div>
          </div>

          {/* Lead Source & Details */}
          <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Lead Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className={themeConfig.secondaryText}>Source:</span>
                <span className={themeConfig.text}>{lead.source}</span>
              </div>
              <div className="flex justify-between">
                <span className={themeConfig.secondaryText}>Priority:</span>
                <span className={themeConfig.text}>
                  {getPriorityIcon(lead.priority)} {lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className={themeConfig.secondaryText}>Assigned To:</span>
                <span className={themeConfig.text}>{lead.assignedTo || 'Unassigned'}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Notes</h3>
            <p className={`${themeConfig.secondaryText} whitespace-pre-wrap`}>
              {lead.notes || 'No notes added yet'}
            </p>
          </div>

          {/* Parent/Guardian Info (if minor) */}
          {lead.isMinor && lead.parentContact && (
            <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border} lg:col-span-2`}>
              <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Parent/Guardian Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className={themeConfig.secondaryText}>Name:</span>
                    <span className={themeConfig.text}>
                      {lead.parentContact.firstName} {lead.parentContact.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={themeConfig.secondaryText}>Relationship:</span>
                    <span className={themeConfig.text}>{lead.parentContact.relationship}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className={themeConfig.secondaryText}>Email:</span>
                    <span className={themeConfig.text}>{lead.parentContact.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={themeConfig.secondaryText}>Phone:</span>
                    <span className={themeConfig.text}>{lead.parentContact.phone}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className={`text-lg font-semibold ${themeConfig.text}`}>Activity Timeline</h3>
            <button
              onClick={() => setShowAddActivity(!showAddActivity)}
              className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 rounded-lg font-medium transition-colors"
            >
              + Add Activity
            </button>
          </div>

          {/* Add Activity Form */}
          {showAddActivity && (
            <div className={`mb-6 p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                    Activity Type
                  </label>
                  <select className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}>
                    <option value="call">📞 Phone Call</option>
                    <option value="email">📧 Email</option>
                    <option value="meeting">👥 Meeting</option>
                    <option value="note">📝 Note</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    className={`w-full px-3 py-2 ${themeConfig.dateInput} ${themeConfig.border} rounded-lg`}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  Description
                </label>
                <textarea
                  rows={3}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  placeholder="Add details about this activity..."
                />
              </div>
              <div className="mt-4 flex gap-2">
                <button className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30 rounded-lg font-medium transition-colors">
                  Save Activity
                </button>
                <button
                  onClick={() => setShowAddActivity(false)}
                  className={`px-4 py-2 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg font-medium transition-colors`}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Activity Timeline */}
          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-700"></div>
            <div className="space-y-6">
              {activities.map((activity, index) => (
                <div key={activity.id} className="relative flex items-start">
                  <div className="absolute left-5 w-6 h-6 bg-gray-800 border-2 border-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-xs">{activity.icon}</span>
                  </div>
                  <div className="ml-16 flex-1">
                    <div className={`${themeConfig.card} p-4 rounded-lg border ${themeConfig.border}`}>
                      <div className="flex justify-between items-start mb-2">
                        <h4 className={`font-semibold ${themeConfig.text}`}>{activity.title}</h4>
                        <span className={`text-sm ${themeConfig.secondaryText}`}>
                          {activity.timestamp.toLocaleDateString()} {activity.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <p className={themeConfig.secondaryText}>{activity.description}</p>
                      <div className={`mt-2 text-sm ${themeConfig.secondaryText}`}>
                        By: {activity.user}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className={`text-lg font-semibold ${themeConfig.text}`}>Tasks & Follow-ups</h3>
            <button
              onClick={() => setShowScheduleFollowUp(!showScheduleFollowUp)}
              className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 rounded-lg font-medium transition-colors"
            >
              + Schedule Follow-up
            </button>
          </div>

          {/* Schedule Follow-up Form */}
          {showScheduleFollowUp && (
            <div className={`mb-6 p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                    Task Type
                  </label>
                  <select className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}>
                    <option value="call">📞 Call Lead</option>
                    <option value="email">📧 Send Email</option>
                    <option value="trial">🥋 Schedule Trial</option>
                    <option value="followup">📅 General Follow-up</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                    Due Date
                  </label>
                  <input
                    type="datetime-local"
                    className={`w-full px-3 py-2 ${themeConfig.dateInput} ${themeConfig.border} rounded-lg`}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  Notes
                </label>
                <textarea
                  rows={2}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  placeholder="Add task details..."
                />
              </div>
              <div className="mt-4 flex gap-2">
                <button className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30 rounded-lg font-medium transition-colors">
                  Create Task
                </button>
                <button
                  onClick={() => setShowScheduleFollowUp(false)}
                  className={`px-4 py-2 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg font-medium transition-colors`}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Tasks List */}
          <div className="space-y-3">
            <div className={`p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
              <div className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 rounded" />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className={`font-medium ${themeConfig.text}`}>📞 Follow-up Call</h4>
                      <p className={`text-sm ${themeConfig.secondaryText} mt-1`}>
                        Call to discuss trial class availability
                      </p>
                    </div>
                    <span className="text-sm text-yellow-400">Due Tomorrow</span>
                  </div>
                </div>
              </div>
            </div>

            <div className={`p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
              <div className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 rounded" />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className={`font-medium ${themeConfig.text}`}>📧 Send Program Info</h4>
                      <p className={`text-sm ${themeConfig.secondaryText} mt-1`}>
                        Email detailed program information and pricing
                      </p>
                    </div>
                    <span className="text-sm text-green-400">Due in 3 days</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'documents' && (
        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className={`text-lg font-semibold ${themeConfig.text}`}>Documents</h3>
            <button className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 rounded-lg font-medium transition-colors">
              📤 Upload Document
            </button>
          </div>

          <div className="space-y-3">
            <div className={`p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">📄</span>
                <div>
                  <h4 className={`font-medium ${themeConfig.text}`}>Trial Class Waiver.pdf</h4>
                  <p className={`text-sm ${themeConfig.secondaryText}`}>Uploaded 2 days ago</p>
                </div>
              </div>
              <button className={`px-3 py-1 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg text-sm`}>
                View
              </button>
            </div>

            <div className={`p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">📋</span>
                <div>
                  <h4 className={`font-medium ${themeConfig.text}`}>Registration Form.docx</h4>
                  <p className={`text-sm ${themeConfig.secondaryText}`}>Uploaded 5 days ago</p>
                </div>
              </div>
              <button className={`px-3 py-1 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg text-sm`}>
                View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LeadDetailsEnhanced