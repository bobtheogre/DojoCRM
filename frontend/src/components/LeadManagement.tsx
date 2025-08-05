// src/components/LeadManagement.tsx
import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { useLeads } from '../hooks/useCrmData'
import { mockLeads, searchLeads, filterLeadsByStatus, getLeadsNeedingFollowUp, type Lead } from '../data/mockLeads'
import type { Lead as DbLead } from '../lib/schema'

interface LeadManagementProps {
  onSelectLead: (lead: Lead) => void;
}

export default function LeadManagement({ onSelectLead }: LeadManagementProps) {
  const { theme } = useTheme()
  const { leads: dbLeads, isLoading, error } = useLeads()
  const themeConfig = {
    dark: { text: 'text-white', textSecondary: 'text-white/70' },
    light: { text: 'text-gray-900', textSecondary: 'text-gray-600' },
    synthwave: { text: 'text-cyan-100', textSecondary: 'text-cyan-200/70' },
    colorblind: { text: 'text-blue-100', textSecondary: 'text-blue-200/70' }
  }[theme]
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showFollowUpOnly, setShowFollowUpOnly] = useState(false)

  // Use live data if available, fallback to mock data
  const allLeads = dbLeads.length > 0 ? dbLeads.map((dbLead): Lead => ({
    id: parseInt(dbLead.id.slice(-8), 16), // Convert UUID to number for compatibility
    firstName: dbLead.firstName,
    lastName: dbLead.lastName,
    phone: dbLead.phone || '',
    email: dbLead.email || '',
    dateOfBirth: undefined, // Not stored in our current schema
    source: dbLead.source || 'unknown',
    status: dbLead.status as Lead['status'],
    priority: 'medium' as const, // Default priority since not in our schema
    interestedPrograms: [], // Not stored in our current schema
    notes: dbLead.notes || '',
    dateCreated: dbLead.createdAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
    lastContact: dbLead.updatedAt?.toISOString().split('T')[0],
    nextFollowUp: dbLead.updatedAt ? new Date(new Date(dbLead.updatedAt).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    address: undefined, // Not stored in our current schema
    isMinor: false, // Default since not in our schema
    parentContact: undefined, // Not stored in our current schema
    preferredContactMethod: 'phone' as const, // Default since not in our schema
    bestTimeToContact: 'anytime', // Default since not in our schema
    estimatedValue: 150, // Default value since not in our schema
    assignedTo: undefined // TODO: Map from assignedTo UUID
  })) : mockLeads

  // Filter leads based on search query, status, and follow-up needs
  const filteredLeads = React.useMemo(() => {
    let leads = allLeads

    if (searchQuery.trim()) {
      leads = searchLeads(leads, searchQuery)
    }

    if (statusFilter !== 'all') {
      leads = filterLeadsByStatus(leads, statusFilter)
    }

    if (showFollowUpOnly) {
      const followUpLeads = getLeadsNeedingFollowUp(mockLeads)
      leads = leads.filter(lead => followUpLeads.some(f => f.id === lead.id))
    }

    return leads
  }, [searchQuery, statusFilter, showFollowUpOnly, allLeads])

  const getStatusColor = (status: Lead['status']) => {
    const colors = {
      new: 'bg-blue-100 text-blue-800 border-blue-200',
      contacted: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      interested: 'bg-green-100 text-green-800 border-green-200',
      scheduled: 'bg-purple-100 text-purple-800 border-purple-200',
      converted: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      lost: 'bg-red-100 text-red-800 border-red-200'
    }
    return colors[status] || colors.new
  }

  const getUrgencyIndicator = (lead: Lead) => {
    const needsFollowUp = getLeadsNeedingFollowUp(mockLeads).some(f => f.id === lead.id)
    if (needsFollowUp) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200 ml-2">
          🔥 Follow-up Due
        </span>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Lead Management
          </h2>
          <p className={`${themeConfig.textSecondary} mt-1`}>Track and manage potential students</p>
        </div>
        <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105">
          + Add New Lead
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>Search Leads</label>
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              title="Filter leads by status"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="interested">Interested</option>
              <option value="scheduled">Scheduled</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          {/* Follow-up Filter */}
          <div className="flex items-end">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={showFollowUpOnly}
                onChange={(e) => setShowFollowUpOnly(e.target.checked)}
              />
              <span className="ml-2 text-sm font-medium text-gray-700">
                Needs Follow-up Only
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{mockLeads.length}</div>
            <div className="text-sm text-gray-600">Total Leads</div>
          </div>
        </div>
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {filterLeadsByStatus(mockLeads, 'interested').length}
            </div>
            <div className="text-sm text-gray-600">Interested</div>
          </div>
        </div>
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {filterLeadsByStatus(mockLeads, 'scheduled').length}
            </div>
            <div className="text-sm text-gray-600">Scheduled</div>
          </div>
        </div>
        <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {getLeadsNeedingFollowUp(mockLeads).length}
            </div>
            <div className="text-sm text-gray-600">Need Follow-up</div>
          </div>
        </div>
      </div>

      {/* Leads List */}
      <div className="bg-white/30 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg overflow-hidden">
        <div className="p-6 border-b border-white/20">
          <h3 className="text-lg font-semibold text-gray-800">
            Leads ({filteredLeads.length})
          </h3>
        </div>
        <div className="divide-y divide-white/20">
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="p-6 hover:bg-white/20 cursor-pointer transition-colors duration-200"
              onClick={() => onSelectLead(lead)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-800">{lead.firstName} {lead.lastName}</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(lead.status)}`}>
                      {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                    </span>
                    {getUrgencyIndicator(lead)}
                  </div>
                  <div className="mt-1 text-sm text-gray-600">
                    <div>{lead.email}</div>
                    <div>{lead.phone}</div>
                  </div>
                  <div className="mt-2 text-sm text-gray-700">
                    <div><strong>Source:</strong> {lead.source}</div>
                    <div><strong>Programs:</strong> {lead.interestedPrograms.join(', ')}</div>
                    {lead.notes && (
                      <div className="mt-1"><strong>Notes:</strong> {lead.notes}</div>
                    )}
                  </div>
                </div>
                <div className="text-right text-sm text-gray-600">
                  <div>Created: {new Date(lead.dateCreated).toLocaleDateString()}</div>
                  {lead.lastContact && (
                    <div>Last Contact: {new Date(lead.lastContact).toLocaleDateString()}</div>
                  )}
                  {lead.nextFollowUp && (
                    <div>Next Follow-up: {new Date(lead.nextFollowUp).toLocaleDateString()}</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        {filteredLeads.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            <div className="text-4xl mb-4">🔍</div>
            <div className="text-lg font-medium">No leads found</div>
            <div className="text-sm">Try adjusting your search or filters</div>
          </div>
        )}
      </div>
    </div>
  )
}
