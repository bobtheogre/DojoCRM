import React, { useState } from 'react';
import { leadSources, getLeadSourcesByCategory, type LeadSource } from '../data/leadSources';

interface LeadSourceSelectorProps {
  value: string;
  onChange: (source: string, details?: any) => void;
  className?: string;
}

export default function LeadSourceSelector({ value, onChange, className = '' }: LeadSourceSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<LeadSource['category'] | 'all'>('all');
  const [showCampaignDetails, setShowCampaignDetails] = useState(false);
  const [campaignDetails, setCampaignDetails] = useState({
    campaignId: '',
    adSetId: '',
    adId: '',
  });

  const categories = [
    { id: 'all', name: 'All Sources', icon: '📋' },
    { id: 'social', name: 'Social Media', icon: '💬' },
    { id: 'paid', name: 'Paid Ads', icon: '💰' },
    { id: 'organic', name: 'Organic', icon: '🌱' },
    { id: 'referral', name: 'Referral', icon: '👥' },
    { id: 'event', name: 'Events', icon: '📅' },
    { id: 'other', name: 'Other', icon: '📝' },
  ];

  const filteredSources = selectedCategory === 'all' 
    ? leadSources 
    : getLeadSourcesByCategory(selectedCategory as LeadSource['category']);

  const handleSourceSelect = (source: LeadSource) => {
    if (source.requiresCampaign) {
      setShowCampaignDetails(true);
    } else {
      onChange(source.id);
      setShowCampaignDetails(false);
    }
  };

  const handleCampaignSubmit = (source: LeadSource) => {
    onChange(source.id, {
      campaignId: campaignDetails.campaignId,
      adSetId: campaignDetails.adSetId,
      adId: campaignDetails.adId,
    });
    setShowCampaignDetails(false);
    setCampaignDetails({ campaignId: '', adSetId: '', adId: '' });
  };

  const selectedSource = leadSources.find(s => s.id === value);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Selected Source Display */}
      {selectedSource && (
        <div className="bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`${selectedSource.color} p-2 rounded-lg text-white text-xl`}>
                {selectedSource.icon}
              </div>
              <div>
                <p className="text-white font-medium">{selectedSource.name}</p>
                <p className="text-white/60 text-sm capitalize">{selectedSource.category}</p>
              </div>
            </div>
            <button
              onClick={() => onChange('')}
              className="text-white/60 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Category Selector */}
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id as any)}
            className={`px-3 py-2 rounded-lg transition-all duration-200 ${
              selectedCategory === category.id
                ? 'bg-blue-500/30 text-blue-200 border border-blue-500/50'
                : 'bg-white/10 text-white/70 border border-white/20 hover:bg-white/20'
            }`}
          >
            <span className="mr-2">{category.icon}</span>
            {category.name}
          </button>
        ))}
      </div>

      {/* Source Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {filteredSources.map(source => (
          <button
            key={source.id}
            onClick={() => handleSourceSelect(source)}
            className={`p-4 rounded-xl border transition-all duration-200 hover:scale-105 ${
              value === source.id
                ? 'bg-blue-500/30 border-blue-500/50'
                : 'bg-white/10 border-white/20 hover:bg-white/20'
            }`}
          >
            <div className={`${source.color} p-3 rounded-lg text-white text-2xl mb-2 mx-auto w-fit`}>
              {source.icon}
            </div>
            <p className="text-white font-medium text-sm">{source.name}</p>
            {source.requiresCampaign && (
              <p className="text-yellow-300/70 text-xs mt-1">Campaign Required</p>
            )}
          </button>
        ))}
      </div>

      {/* Campaign Details Modal */}
      {showCampaignDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 rounded-2xl border border-white/20 p-6 max-w-md w-full">
            <h3 className="text-white text-xl font-bold mb-4">Campaign Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-white/80 text-sm mb-2">Campaign ID</label>
                <input
                  type="text"
                  value={campaignDetails.campaignId}
                  onChange={(e) => setCampaignDetails({...campaignDetails, campaignId: e.target.value})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50"
                  placeholder="Enter campaign ID"
                />
              </div>
              <div>
                <label className="block text-white/80 text-sm mb-2">Ad Set ID (Optional)</label>
                <input
                  type="text"
                  value={campaignDetails.adSetId}
                  onChange={(e) => setCampaignDetails({...campaignDetails, adSetId: e.target.value})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50"
                  placeholder="Enter ad set ID"
                />
              </div>
              <div>
                <label className="block text-white/80 text-sm mb-2">Ad ID (Optional)</label>
                <input
                  type="text"
                  value={campaignDetails.adId}
                  onChange={(e) => setCampaignDetails({...campaignDetails, adId: e.target.value})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50"
                  placeholder="Enter ad ID"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    const source = filteredSources.find(s => s.requiresCampaign);
                    if (source) handleCampaignSubmit(source);
                  }}
                  disabled={!campaignDetails.campaignId}
                  className="flex-1 bg-blue-500/30 hover:bg-blue-500/50 disabled:bg-gray-500/20 disabled:text-gray-400 text-blue-200 py-2 rounded-lg transition-all duration-200"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setShowCampaignDetails(false);
                    setCampaignDetails({ campaignId: '', adSetId: '', adId: '' });
                  }}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}