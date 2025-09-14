// src/components/LeadProfile.tsx
import React, { useState } from 'react'
import { type Lead } from '../data/mockLeads'
import { useTheme } from '../contexts/ThemeContext'

interface LeadProfileProps {
  lead: Lead;
  onBack: () => void;
  onEdit: (lead: Lead) => void;
}

export default function LeadProfile({ lead, onBack, onEdit }: LeadProfileProps) {
  const { themeConfig } = useTheme()
  const [isEditing, setIsEditing] = useState(false)
  const [editedLead, setEditedLead] = useState<Lead>(lead)

  const handleSave = () => {
    onEdit(editedLead)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedLead(lead)
    setIsEditing(false)
  }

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

  const getPriorityColor = (priority: Lead['priority']) => {
    const colors = {
      low: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
      medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      high: 'bg-red-500/20 text-red-300 border-red-500/30'
    }
    return colors[priority] || colors.low
  }

  if (isEditing) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={handleCancel}
              className="p-2 hover:bg-white/20 rounded-xl transition-colors duration-200"
            >
              ← Back
            </button>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Edit Lead
              </h2>
              <p className="text-gray-600 mt-1">Update lead information</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
            >
              Save Changes
            </button>
          </div>
        </div>

        {/* Edit Form */}
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={editedLead.firstName}
                onChange={(e) => setEditedLead({...editedLead, firstName: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={editedLead.lastName}
                onChange={(e) => setEditedLead({...editedLead, lastName: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={editedLead.email}
                onChange={(e) => setEditedLead({...editedLead, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={editedLead.phone}
                onChange={(e) => setEditedLead({...editedLead, phone: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                title="Lead status"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={editedLead.status}
                onChange={(e) => setEditedLead({...editedLead, status: e.target.value as Lead['status']})}
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="interested">Interested</option>
                <option value="scheduled">Scheduled</option>
                <option value="converted">Converted</option>
                <option value="lost">Lost</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                title="Lead priority"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={editedLead.priority}
                onChange={(e) => setEditedLead({...editedLead, priority: e.target.value as Lead['priority']})}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
              <textarea
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={editedLead.notes}
                onChange={(e) => setEditedLead({...editedLead, notes: e.target.value})}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className={`p-2 ${themeConfig.button} hover:${themeConfig.activeButton} rounded-xl transition-colors duration-200`}
          >
            ← Back
          </button>
          <div>
            <h2 className={`text-2xl font-bold ${themeConfig.text}`}>
              {lead.firstName} {lead.lastName}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(lead.status)}`}>
                {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
              </span>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(lead.priority)}`}>
                {lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1)} Priority
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
        >
          Edit Lead
        </button>
      </div>

      {/* Contact Information */}
      <div className={`${themeConfig.card} rounded-2xl border ${themeConfig.border} shadow-lg p-6`}>
        <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className={`text-sm ${themeConfig.secondaryText}`}>Email</div>
            <div className={`font-medium ${themeConfig.text}`}>{lead.email}</div>
          </div>
          <div>
            <div className={`text-sm ${themeConfig.secondaryText}`}>Phone</div>
            <div className={`font-medium ${themeConfig.text}`}>{lead.phone}</div>
          </div>
          <div>
            <div className={`text-sm ${themeConfig.secondaryText}`}>Preferred Contact</div>
            <div className={`font-medium capitalize ${themeConfig.text}`}>{lead.preferredContactMethod}</div>
          </div>
          <div>
            <div className={`text-sm ${themeConfig.secondaryText}`}>Best Time to Contact</div>
            <div className={`font-medium ${themeConfig.text}`}>{lead.bestTimeToContact}</div>
          </div>
        </div>
      </div>

      {/* Lead Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`${themeConfig.card} rounded-2xl border ${themeConfig.border} shadow-lg p-6`}>
          <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Lead Details</h3>
          <div className="space-y-3">
            <div>
              <div className={`text-sm ${themeConfig.secondaryText}`}>Source</div>
              <div className={`font-medium ${themeConfig.text}`}>{lead.source}</div>
            </div>
            <div>
              <div className={`text-sm ${themeConfig.secondaryText}`}>Date Created</div>
              <div className={`font-medium ${themeConfig.text}`}>{new Date(lead.dateCreated).toLocaleDateString()}</div>
            </div>
            <div>
              <div className={`text-sm ${themeConfig.secondaryText}`}>Estimated Value</div>
              <div className={`font-medium ${themeConfig.text}`}>${lead.estimatedValue.toLocaleString()}</div>
            </div>
            {lead.assignedTo && (
              <div>
                <div className={`text-sm ${themeConfig.secondaryText}`}>Assigned To</div>
                <div className={`font-medium ${themeConfig.text}`}>{lead.assignedTo}</div>
              </div>
            )}
          </div>
        </div>

        <div className={`${themeConfig.card} rounded-2xl border ${themeConfig.border} shadow-lg p-6`}>
          <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Programs of Interest</h3>
          <div className="flex flex-wrap gap-2">
            {lead.interestedPrograms.map((program, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200"
              >
                {program}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Follow-up Information */}
      <div className={`${themeConfig.card} rounded-2xl border ${themeConfig.border} shadow-lg p-6`}>
        <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Follow-up Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lead.lastContact && (
            <div>
              <div className="text-sm text-gray-600">Last Contact</div>
              <div className="font-medium">{new Date(lead.lastContact).toLocaleDateString()}</div>
            </div>
          )}
          {lead.nextFollowUp && (
            <div>
              <div className="text-sm text-gray-600">Next Follow-up</div>
              <div className="font-medium">{new Date(lead.nextFollowUp).toLocaleDateString()}</div>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {lead.notes && (
        <div className={`${themeConfig.card} rounded-2xl border ${themeConfig.border} shadow-lg p-6`}>
          <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Notes</h3>
          <p className={`${themeConfig.text} whitespace-pre-wrap`}>{lead.notes}</p>
        </div>
      )}

      {/* Parent Contact (if minor) */}
      {lead.isMinor && lead.parentContact && (
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Parent/Guardian Contact</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-600">Name</div>
              <div className="font-medium">{lead.parentContact.firstName} {lead.parentContact.lastName}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Relationship</div>
              <div className="font-medium">{lead.parentContact.relationship}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Email</div>
              <div className="font-medium">{lead.parentContact.email}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Phone</div>
              <div className="font-medium">{lead.parentContact.phone}</div>
            </div>
          </div>
        </div>
      )}

      {/* Address */}
      {lead.address && (
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Address</h3>
          <div className="text-gray-700">
            <div>{lead.address.street}</div>
            <div>{lead.address.city}, {lead.address.state} {lead.address.zipCode}</div>
          </div>
        </div>
      )}
    </div>
  )
}
