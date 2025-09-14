import React, { useState, useEffect } from 'react';
import { 
  leadSources, 
  sampleCampaigns, 
  getActiveCampaigns, 
  calculateCampaignROI,
  type Campaign 
} from '../data/leadSources';
import { mockLeads } from '../data/mockLeads';

export default function CampaignAnalytics() {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30days');
  const [selectedSource, setSelectedSource] = useState('all');
  const [campaigns, setCampaigns] = useState<Campaign[]>(sampleCampaigns);
  
  const timeframes = [
    { id: '7days', label: 'Last 7 Days' },
    { id: '30days', label: 'Last 30 Days' },
    { id: '90days', label: 'Last 90 Days' },
    { id: 'all', label: 'All Time' },
  ];

  // Calculate source metrics
  const sourceMetrics = leadSources.map(source => {
    const sourceLeads = mockLeads.filter(lead => lead.source === source.id);
    const convertedLeads = sourceLeads.filter(lead => lead.status === 'converted');
    const sourceCampaigns = campaigns.filter(c => c.source === source.id);
    const totalSpent = sourceCampaigns.reduce((sum, c) => sum + (c.spent || 0), 0);
    const totalLeads = sourceCampaigns.reduce((sum, c) => sum + (c.actualMetrics?.leads || 0), 0);
    
    return {
      source: source,
      totalLeads: sourceLeads.length + totalLeads,
      convertedLeads: convertedLeads.length,
      conversionRate: sourceLeads.length > 0 ? (convertedLeads.length / sourceLeads.length) * 100 : 0,
      totalSpent: totalSpent,
      costPerLead: totalLeads > 0 ? totalSpent / totalLeads : 0,
      roi: totalSpent > 0 ? ((convertedLeads.length * 1500 - totalSpent) / totalSpent) * 100 : 0,
    };
  }).filter(m => m.totalLeads > 0);

  // Overall metrics
  const overallMetrics = {
    totalLeads: sourceMetrics.reduce((sum, m) => sum + m.totalLeads, 0),
    totalConverted: sourceMetrics.reduce((sum, m) => sum + m.convertedLeads, 0),
    totalSpent: sourceMetrics.reduce((sum, m) => sum + m.totalSpent, 0),
    averageConversionRate: sourceMetrics.length > 0 
      ? sourceMetrics.reduce((sum, m) => sum + m.conversionRate, 0) / sourceMetrics.length 
      : 0,
  };

  const activeCampaigns = getActiveCampaigns();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Campaign Analytics</h2>
          <p className="text-white/60 mt-1">Track performance across all lead sources</p>
        </div>
        
        {/* Timeframe Selector */}
        <div className="flex gap-2">
          {timeframes.map(tf => (
            <button
              key={tf.id}
              onClick={() => setSelectedTimeframe(tf.id)}
              className={`px-4 py-2 rounded-lg text-sm transition-all duration-200 ${
                selectedTimeframe === tf.id
                  ? 'bg-blue-500/30 text-blue-200 border border-blue-500/50'
                  : 'bg-white/10 text-white/70 border border-white/20 hover:bg-white/20'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overall Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-blue-500/30 backdrop-blur-xl rounded-xl border border-white/20 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/80 text-sm">Total Leads</span>
            <span className="text-2xl">📊</span>
          </div>
          <p className="text-2xl font-bold text-white">{overallMetrics.totalLeads}</p>
          <p className="text-green-300 text-sm mt-1">↑ 12% from last period</p>
        </div>
        
        <div className="bg-green-500/30 backdrop-blur-xl rounded-xl border border-white/20 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/80 text-sm">Conversions</span>
            <span className="text-2xl">✅</span>
          </div>
          <p className="text-2xl font-bold text-white">{overallMetrics.totalConverted}</p>
          <p className="text-white/60 text-sm mt-1">
            {overallMetrics.averageConversionRate.toFixed(1)}% rate
          </p>
        </div>
        
        <div className="bg-purple-500/30 backdrop-blur-xl rounded-xl border border-white/20 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/80 text-sm">Ad Spend</span>
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-2xl font-bold text-white">${overallMetrics.totalSpent.toLocaleString()}</p>
          <p className="text-yellow-300 text-sm mt-1">Budget: $5,000</p>
        </div>
        
        <div className="bg-yellow-500/30 backdrop-blur-xl rounded-xl border border-white/20 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/80 text-sm">Avg. Cost/Lead</span>
            <span className="text-2xl">📈</span>
          </div>
          <p className="text-2xl font-bold text-white">
            ${overallMetrics.totalLeads > 0 ? (overallMetrics.totalSpent / overallMetrics.totalLeads).toFixed(2) : '0'}
          </p>
          <p className="text-white/60 text-sm mt-1">Target: $40</p>
        </div>
      </div>

      {/* Active Campaigns */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6">
        <h3 className="text-xl font-bold text-white mb-4">Active Campaigns</h3>
        <div className="space-y-4">
          {activeCampaigns.map(campaign => {
            const source = leadSources.find(s => s.id === campaign.source);
            const roi = calculateCampaignROI(campaign);
            const progress = campaign.budget ? (campaign.spent / campaign.budget) * 100 : 0;
            
            return (
              <div key={campaign.id} className="bg-white/5 rounded-xl border border-white/10 p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {source && (
                      <div className={`${source.color} p-2 rounded-lg text-white`}>
                        {source.icon}
                      </div>
                    )}
                    <div>
                      <h4 className="text-white font-semibold">{campaign.name}</h4>
                      <p className="text-white/60 text-sm">{source?.name} • {campaign.type}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    campaign.status === 'active' ? 'bg-green-500/20 text-green-300' :
                    campaign.status === 'paused' ? 'bg-yellow-500/20 text-yellow-300' :
                    'bg-gray-500/20 text-gray-300'
                  }`}>
                    {campaign.status}
                  </span>
                </div>
                
                {/* Campaign Metrics */}
                <div className="grid grid-cols-4 gap-4 mb-3">
                  <div>
                    <p className="text-white/60 text-xs">Leads</p>
                    <p className="text-white font-semibold">{campaign.actualMetrics?.leads || 0}</p>
                  </div>
                  <div>
                    <p className="text-white/60 text-xs">Cost/Lead</p>
                    <p className="text-white font-semibold">${campaign.actualMetrics?.costPerLead || 0}</p>
                  </div>
                  <div>
                    <p className="text-white/60 text-xs">Conversions</p>
                    <p className="text-white font-semibold">{campaign.actualMetrics?.conversions || 0}</p>
                  </div>
                  <div>
                    <p className="text-white/60 text-xs">ROI</p>
                    <p className={`font-semibold ${roi > 0 ? 'text-green-300' : 'text-red-300'}`}>
                      {roi > 0 ? '+' : ''}{roi.toFixed(0)}%
                    </p>
                  </div>
                </div>
                
                {/* Budget Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-white/60">Budget Used</span>
                    <span className="text-white">${campaign.spent} / ${campaign.budget}</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        progress > 80 ? 'bg-red-500' : progress > 60 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Source Performance Table */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden">
        <div className="p-6 border-b border-white/20">
          <h3 className="text-xl font-bold text-white">Source Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left p-4 text-white/80 font-medium">Source</th>
                <th className="text-center p-4 text-white/80 font-medium">Leads</th>
                <th className="text-center p-4 text-white/80 font-medium">Converted</th>
                <th className="text-center p-4 text-white/80 font-medium">Conv. Rate</th>
                <th className="text-center p-4 text-white/80 font-medium">Spent</th>
                <th className="text-center p-4 text-white/80 font-medium">Cost/Lead</th>
                <th className="text-center p-4 text-white/80 font-medium">ROI</th>
              </tr>
            </thead>
            <tbody>
              {sourceMetrics.map(metric => (
                <tr key={metric.source.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`${metric.source.color} p-2 rounded-lg text-white text-sm`}>
                        {metric.source.icon}
                      </div>
                      <span className="text-white font-medium">{metric.source.name}</span>
                    </div>
                  </td>
                  <td className="text-center p-4 text-white">{metric.totalLeads}</td>
                  <td className="text-center p-4 text-white">{metric.convertedLeads}</td>
                  <td className="text-center p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      metric.conversionRate > 20 ? 'bg-green-500/20 text-green-300' :
                      metric.conversionRate > 10 ? 'bg-yellow-500/20 text-yellow-300' :
                      'bg-red-500/20 text-red-300'
                    }`}>
                      {metric.conversionRate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="text-center p-4 text-white">
                    ${metric.totalSpent.toLocaleString()}
                  </td>
                  <td className="text-center p-4 text-white">
                    ${metric.costPerLead.toFixed(2)}
                  </td>
                  <td className="text-center p-4">
                    <span className={`font-semibold ${metric.roi > 0 ? 'text-green-300' : 'text-red-300'}`}>
                      {metric.roi > 0 ? '+' : ''}{metric.roi.toFixed(0)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}