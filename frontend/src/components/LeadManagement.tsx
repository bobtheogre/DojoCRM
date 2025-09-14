// src/components/LeadManagement.tsx
import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { useLeads } from '../hooks/useCrmData'
import { mockLeads, searchLeads, filterLeadsByStatus, getLeadsNeedingFollowUp, type Lead } from '../data/mockLeads'
import type { Lead as DbLead } from '../lib/api'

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
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-300 ml-2">
          🔥 Follow-up Due
        </span>
      )
    }
    return null
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Leads</h1>
        <button className="bg-blue-500/30 hover:bg-blue-500/50 text-blue-200 px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl backdrop-blur-md border border-blue-500/30 transition-all duration-300 hover:shadow-lg text-sm sm:text-base">
          + Add Lead
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white/10 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/20 shadow-lg p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Search Leads</label>
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg sm:rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Status</label>
            <select
              title="Filter leads by status"
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg sm:rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                className="rounded border-white/20 bg-white/10 text-blue-500 focus:ring-blue-500"
                checked={showFollowUpOnly}
                onChange={(e) => setShowFollowUpOnly(e.target.checked)}
              />
              <span className="ml-2 text-sm font-medium text-white/80">
                Needs Follow-up Only
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-blue-500/30 backdrop-blur-xl rounded-lg sm:rounded-xl border border-white/20 shadow-lg p-3 sm:p-4">
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-bold text-white">{mockLeads.length}</div>
            <div className="text-xs sm:text-sm text-white/80">Total Leads</div>
          </div>
        </div>
        <div className="bg-green-500/30 backdrop-blur-xl rounded-lg sm:rounded-xl border border-white/20 shadow-lg p-3 sm:p-4">
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-bold text-white">
              {filterLeadsByStatus(mockLeads, 'interested').length}
            </div>
            <div className="text-xs sm:text-sm text-white/80">Interested</div>
          </div>
        </div>
        <div className="bg-purple-500/30 backdrop-blur-xl rounded-lg sm:rounded-xl border border-white/20 shadow-lg p-3 sm:p-4">
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-bold text-white">
              {filterLeadsByStatus(mockLeads, 'scheduled').length}
            </div>
            <div className="text-xs sm:text-sm text-white/80">Scheduled</div>
          </div>
        </div>
        <div className="bg-red-500/30 backdrop-blur-xl rounded-lg sm:rounded-xl border border-white/20 shadow-lg p-3 sm:p-4">
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-bold text-white">
              {getLeadsNeedingFollowUp(mockLeads).length}
            </div>
            <div className="text-xs sm:text-sm text-white/80">Need Follow-up</div>
          </div>
        </div>
      </div>

      {/* Leads List */}
      <div className="bg-white/10 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/20 shadow-lg overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-white/20">
          <h3 className="text-lg font-semibold text-white">
            Leads ({filteredLeads.length})
          </h3>
        </div>
        <div className="divide-y divide-white/20">
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="p-4 sm:p-6 hover:bg-white/10 cursor-pointer transition-all duration-200 hover:scale-[1.01]"
              onClick={() => {
                console.log('Lead clicked:', lead)
                onSelectLead(lead)
              }}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-semibold text-white">{lead.firstName} {lead.lastName}</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      lead.status === 'new' ? 'bg-blue-500/20 text-blue-300' :
                      lead.status === 'contacted' ? 'bg-yellow-500/20 text-yellow-300' :
                      lead.status === 'interested' ? 'bg-green-500/20 text-green-300' :
                      lead.status === 'scheduled' ? 'bg-purple-500/20 text-purple-300' :
                      lead.status === 'converted' ? 'bg-emerald-500/20 text-emerald-300' :
                      'bg-red-500/20 text-red-300'
                    }`}>
                      {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                    </span>
                    {getUrgencyIndicator(lead)}
                  </div>
                  <div className="mt-1 text-sm text-white/60">
                    <div>{lead.email}</div>
                    <div>{lead.phone}</div>
                  </div>
                  <div className="mt-2 text-sm text-white/80">
                    <div><strong>Source:</strong> {lead.source}</div>
                    <div><strong>Programs:</strong> {lead.interestedPrograms.join(', ')}</div>
                    {lead.notes && (
                      <div className="mt-1"><strong>Notes:</strong> {lead.notes}</div>
                    )}
                  </div>
                </div>
                <div className="text-right text-sm text-white/60 flex-shrink-0">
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
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-white mb-2">No Leads Found</h3>
            <p className="text-white/60 mb-6">
              {searchQuery ? 'No leads match your search criteria.' : 'Get started by adding your first lead.'}
            </p>
            <button className="bg-blue-500/30 hover:bg-blue-500/50 text-blue-200 px-6 py-3 rounded-xl transition-all duration-300">
              + Add First Lead
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
