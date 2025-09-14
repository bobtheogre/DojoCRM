import React, { useState, useMemo } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { type Lead } from '../data/mockLeads'

interface LeadAnalyticsDashboardProps {
  leads: Lead[]
}

const LeadAnalyticsDashboard: React.FC<LeadAnalyticsDashboardProps> = ({ leads }) => {
  const { themeConfig } = useTheme()
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month')
  const [selectedMetric, setSelectedMetric] = useState<'status' | 'source' | 'program' | 'conversion'>('status')

  // Calculate date ranges
  const getDateRange = () => {
    const end = new Date()
    const start = new Date()
    
    switch(dateRange) {
      case 'week':
        start.setDate(end.getDate() - 7)
        break
      case 'month':
        start.setMonth(end.getMonth() - 1)
        break
      case 'quarter':
        start.setMonth(end.getMonth() - 3)
        break
      case 'year':
        start.setFullYear(end.getFullYear() - 1)
        break
    }
    
    return { start, end }
  }

  // Filter leads by date range
  const filteredLeads = useMemo(() => {
    const { start } = getDateRange()
    return leads.filter(lead => new Date(lead.dateCreated) >= start)
  }, [leads, dateRange])

  // Calculate metrics
  const metrics = useMemo(() => {
    const total = filteredLeads.length
    const converted = filteredLeads.filter(l => l.status === 'converted').length
    const lost = filteredLeads.filter(l => l.status === 'lost').length
    const active = total - converted - lost
    const conversionRate = total > 0 ? (converted / total * 100).toFixed(1) : '0'
    
    // Average time to conversion (mock data - in days)
    const avgConversionTime = 14 // This would be calculated from actual conversion dates
    
    // Lead value
    const totalValue = filteredLeads.reduce((sum, lead) => sum + (lead.estimatedValue || 0), 0)
    const avgValue = total > 0 ? Math.round(totalValue / total) : 0
    
    return {
      total,
      converted,
      lost,
      active,
      conversionRate,
      avgConversionTime,
      totalValue,
      avgValue
    }
  }, [filteredLeads])

  // Group leads by status
  const statusBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {}
    filteredLeads.forEach(lead => {
      breakdown[lead.status] = (breakdown[lead.status] || 0) + 1
    })
    return breakdown
  }, [filteredLeads])

  // Group leads by source
  const sourceBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {}
    filteredLeads.forEach(lead => {
      breakdown[lead.source] = (breakdown[lead.source] || 0) + 1
    })
    return breakdown
  }, [filteredLeads])

  // Group leads by program interest
  const programBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {}
    filteredLeads.forEach(lead => {
      lead.interestedPrograms.forEach(program => {
        breakdown[program] = (breakdown[program] || 0) + 1
      })
    })
    return breakdown
  }, [filteredLeads])

  // Calculate conversion funnel
  const conversionFunnel = useMemo(() => {
    const funnel = [
      { stage: 'New Leads', count: filteredLeads.filter(l => l.status === 'new').length, percentage: 100 },
      { stage: 'Contacted', count: filteredLeads.filter(l => l.status === 'contacted').length, percentage: 0 },
      { stage: 'Interested', count: filteredLeads.filter(l => l.status === 'interested').length, percentage: 0 },
      { stage: 'Trial Scheduled', count: filteredLeads.filter(l => l.status === 'scheduled').length, percentage: 0 },
      { stage: 'Converted', count: filteredLeads.filter(l => l.status === 'converted').length, percentage: 0 }
    ]
    
    // Calculate percentages relative to new leads
    const newLeads = funnel[0].count || 1
    funnel.forEach(stage => {
      stage.percentage = Math.round((stage.count / newLeads) * 100)
    })
    
    return funnel
  }, [filteredLeads])

  // Top performing sources
  const topSources = useMemo(() => {
    return Object.entries(sourceBreakdown)
      .map(([source, count]) => {
        const sourceLeads = filteredLeads.filter(l => l.source === source)
        const converted = sourceLeads.filter(l => l.status === 'converted').length
        const conversionRate = count > 0 ? (converted / count * 100).toFixed(1) : '0'
        return { source, count, converted, conversionRate }
      })
      .sort((a, b) => parseFloat(b.conversionRate) - parseFloat(a.conversionRate))
      .slice(0, 5)
  }, [filteredLeads, sourceBreakdown])

  return (
    <div className="space-y-6">
      {/* Header with Date Range Selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className={`text-2xl font-bold ${themeConfig.text}`}>Lead Analytics</h2>
        <div className="flex gap-2">
          {(['week', 'month', 'quarter', 'year'] as const).map(range => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-4 py-2 rounded-lg capitalize transition-all ${
                dateRange === range
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  : `${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton}`
              }`}
            >
              {range === 'week' ? 'Last 7 Days' : `Last ${range}`}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${themeConfig.secondaryText}`}>Total Leads</span>
            <span className="text-2xl">📊</span>
          </div>
          <div className={`text-3xl font-bold ${themeConfig.text}`}>{metrics.total}</div>
          <div className={`text-sm ${themeConfig.secondaryText} mt-2`}>
            {metrics.active} active
          </div>
        </div>

        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${themeConfig.secondaryText}`}>Conversion Rate</span>
            <span className="text-2xl">📈</span>
          </div>
          <div className={`text-3xl font-bold ${
            parseFloat(metrics.conversionRate) >= 20 ? 'text-green-400' :
            parseFloat(metrics.conversionRate) >= 10 ? 'text-yellow-400' :
            'text-red-400'
          }`}>
            {metrics.conversionRate}%
          </div>
          <div className={`text-sm ${themeConfig.secondaryText} mt-2`}>
            {metrics.converted} converted
          </div>
        </div>

        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${themeConfig.secondaryText}`}>Avg. Conversion Time</span>
            <span className="text-2xl">⏱️</span>
          </div>
          <div className={`text-3xl font-bold ${themeConfig.text}`}>{metrics.avgConversionTime}</div>
          <div className={`text-sm ${themeConfig.secondaryText} mt-2`}>days</div>
        </div>

        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${themeConfig.secondaryText}`}>Potential Value</span>
            <span className="text-2xl">💰</span>
          </div>
          <div className={`text-3xl font-bold ${themeConfig.text}`}>
            ${metrics.totalValue.toLocaleString()}
          </div>
          <div className={`text-sm ${themeConfig.secondaryText} mt-2`}>
            ${metrics.avgValue} avg/lead
          </div>
        </div>
      </div>

      {/* Conversion Funnel */}
      <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
        <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Conversion Funnel</h3>
        <div className="space-y-4">
          {conversionFunnel.map((stage, index) => (
            <div key={stage.stage}>
              <div className="flex justify-between items-center mb-2">
                <span className={`${themeConfig.text} font-medium`}>{stage.stage}</span>
                <span className={`${themeConfig.secondaryText}`}>
                  {stage.count} ({stage.percentage}%)
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    index === 0 ? 'bg-blue-500' :
                    index === conversionFunnel.length - 1 ? 'bg-green-500' :
                    'bg-purple-500'
                  }`}
                  style={{ width: `${stage.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Sources Performance */}
        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Top Lead Sources</h3>
          <div className="space-y-3">
            {topSources.map(source => (
              <div key={source.source} className={`p-3 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className={`${themeConfig.text} font-medium capitalize`}>
                    {source.source}
                  </span>
                  <span className={`text-sm ${themeConfig.secondaryText}`}>
                    {source.count} leads
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-blue-500"
                        style={{ width: `${source.conversionRate}%` }}
                      />
                    </div>
                  </div>
                  <span className={`text-sm font-medium ${
                    parseFloat(source.conversionRate) >= 20 ? 'text-green-400' :
                    parseFloat(source.conversionRate) >= 10 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {source.conversionRate}%
                  </span>
                </div>
                <div className={`text-xs ${themeConfig.secondaryText} mt-1`}>
                  {source.converted} converted
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Distribution */}
        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Lead Status Distribution</h3>
          <div className="space-y-3">
            {Object.entries(statusBreakdown).map(([status, count]) => {
              const percentage = metrics.total > 0 ? ((count / metrics.total) * 100).toFixed(1) : '0'
              const statusColors: Record<string, string> = {
                new: 'bg-blue-500',
                contacted: 'bg-yellow-500',
                interested: 'bg-green-500',
                scheduled: 'bg-purple-500',
                converted: 'bg-emerald-500',
                lost: 'bg-red-500'
              }
              
              return (
                <div key={status}>
                  <div className="flex justify-between items-center mb-1">
                    <span className={`${themeConfig.text} capitalize`}>{status}</span>
                    <span className={`${themeConfig.secondaryText} text-sm`}>
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${statusColors[status] || 'bg-gray-500'}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Program Interest */}
      <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
        <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Program Interest</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(programBreakdown)
            .sort((a, b) => b[1] - a[1])
            .map(([program, count]) => (
              <div key={program} className={`p-3 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <div className="flex justify-between items-center">
                  <span className={`${themeConfig.text} text-sm`}>{program}</span>
                  <span className={`font-bold ${themeConfig.text}`}>{count}</span>
                </div>
                <div className="mt-2 w-full bg-gray-700 rounded-full h-1">
                  <div 
                    className="h-1 rounded-full bg-blue-500"
                    style={{ width: `${(count / Math.max(...Object.values(programBreakdown))) * 100}%` }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Recent Activity Timeline */}
      <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
        <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Recent Lead Activity</h3>
        <div className="space-y-3">
          {filteredLeads
            .sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime())
            .slice(0, 5)
            .map(lead => (
              <div key={lead.id} className={`flex items-center gap-4 p-3 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <div className={`w-2 h-2 rounded-full ${
                  lead.status === 'new' ? 'bg-blue-500' :
                  lead.status === 'converted' ? 'bg-green-500' :
                  lead.status === 'lost' ? 'bg-red-500' :
                  'bg-yellow-500'
                }`} />
                <div className="flex-1">
                  <div className={`${themeConfig.text} font-medium`}>
                    {lead.firstName} {lead.lastName}
                  </div>
                  <div className={`text-sm ${themeConfig.secondaryText}`}>
                    {lead.source} • {new Date(lead.dateCreated).toLocaleDateString()}
                  </div>
                </div>
                <span className={`text-sm px-2 py-1 rounded-full capitalize ${
                  lead.status === 'new' ? 'bg-blue-500/20 text-blue-300' :
                  lead.status === 'converted' ? 'bg-green-500/20 text-green-300' :
                  lead.status === 'lost' ? 'bg-red-500/20 text-red-300' :
                  'bg-yellow-500/20 text-yellow-300'
                }`}>
                  {lead.status}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}

export default LeadAnalyticsDashboard