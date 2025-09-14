import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import CampaignCreationWizard from './CampaignCreationWizard'
import CampaignAnalytics from './CampaignAnalytics'
import SocialMediaScheduler from './SocialMediaScheduler'

export interface Campaign {
  id: string
  name: string
  description: string
  type: 'awareness' | 'conversion' | 'retargeting' | 'seasonal' | 'event'
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'completed'
  platforms: Platform[]
  budget: number
  spent: number
  startDate: string
  endDate: string
  targetAudience: TargetAudience
  content: CampaignContent[]
  metrics: CampaignMetrics
  createdAt: string
  updatedAt: string
}

export interface Platform {
  name: 'facebook' | 'instagram' | 'tiktok' | 'twitter' | 'linkedin' | 'youtube' | 'google'
  enabled: boolean
  budget: number
  adSets?: AdSet[]
}

interface AdSet {
  id: string
  name: string
  budget: number
  targetAudience: string
  status: 'active' | 'paused'
}

interface TargetAudience {
  ageRange: { min: number; max: number }
  gender: 'all' | 'male' | 'female'
  interests: string[]
  location: {
    country: string
    state?: string
    city?: string
    radius?: number
  }
  customAudiences?: string[]
}

interface CampaignContent {
  id: string
  type: 'image' | 'video' | 'carousel' | 'story'
  platform: string
  title: string
  description: string
  mediaUrl?: string
  cta: string
  scheduled?: string
  published?: boolean
}

interface CampaignMetrics {
  impressions: number
  clicks: number
  conversions: number
  spend: number
  ctr: number
  cpc: number
  roi: number
}

const CampaignManagement: React.FC = () => {
  const { themeConfig } = useTheme()
  const [activeTab, setActiveTab] = useState<'overview' | 'create' | 'analytics' | 'scheduler'>('overview')
  const [showCreateWizard, setShowCreateWizard] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null)
  const [campaigns, setCampaigns] = useState<Campaign[]>([
    {
      id: '1',
      name: 'Summer Enrollment Drive',
      description: 'Boost summer program enrollment with targeted social media ads',
      type: 'conversion',
      status: 'active',
      platforms: [
        { name: 'facebook', enabled: true, budget: 500 },
        { name: 'instagram', enabled: true, budget: 300 },
        { name: 'tiktok', enabled: true, budget: 200 }
      ],
      budget: 1000,
      spent: 456.78,
      startDate: '2024-06-01',
      endDate: '2024-08-31',
      targetAudience: {
        ageRange: { min: 25, max: 45 },
        gender: 'all',
        interests: ['martial arts', 'fitness', 'self-defense', 'parenting'],
        location: {
          country: 'USA',
          state: 'California',
          radius: 25
        }
      },
      content: [],
      metrics: {
        impressions: 125000,
        clicks: 3750,
        conversions: 87,
        spend: 456.78,
        ctr: 3.0,
        cpc: 0.12,
        roi: 285
      },
      createdAt: '2024-05-15',
      updatedAt: '2024-06-20'
    },
    {
      id: '2',
      name: 'Back to School Special',
      description: 'Target parents for after-school martial arts programs',
      type: 'awareness',
      status: 'scheduled',
      platforms: [
        { name: 'facebook', enabled: true, budget: 800 },
        { name: 'google', enabled: true, budget: 700 }
      ],
      budget: 1500,
      spent: 0,
      startDate: '2024-08-15',
      endDate: '2024-09-30',
      targetAudience: {
        ageRange: { min: 30, max: 50 },
        gender: 'all',
        interests: ['parenting', 'education', 'kids activities', 'after school programs'],
        location: {
          country: 'USA',
          state: 'California',
          city: 'Los Angeles',
          radius: 15
        }
      },
      content: [],
      metrics: {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        spend: 0,
        ctr: 0,
        cpc: 0,
        roi: 0
      },
      createdAt: '2024-06-01',
      updatedAt: '2024-06-01'
    }
  ])

  const platformIcons: Record<string, string> = {
    facebook: '📘',
    instagram: '📷',
    tiktok: '🎵',
    twitter: '🐦',
    linkedin: '💼',
    youtube: '📺',
    google: '🔍'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-300 border-green-500/30'
      case 'scheduled': return 'bg-blue-500/20 text-blue-300 border-blue-500/30'
      case 'paused': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
      case 'completed': return 'bg-gray-500/20 text-gray-300 border-gray-500/30'
      case 'draft': return 'bg-purple-500/20 text-purple-300 border-purple-500/30'
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30'
    }
  }

  const handleCreateCampaign = (campaignData: Partial<Campaign>) => {
    const newCampaign: Campaign = {
      id: Date.now().toString(),
      name: campaignData.name || '',
      description: campaignData.description || '',
      type: campaignData.type || 'awareness',
      status: 'draft',
      platforms: campaignData.platforms || [],
      budget: campaignData.budget || 0,
      spent: 0,
      startDate: campaignData.startDate || '',
      endDate: campaignData.endDate || '',
      targetAudience: campaignData.targetAudience || {
        ageRange: { min: 18, max: 65 },
        gender: 'all',
        interests: [],
        location: { country: 'USA' }
      },
      content: [],
      metrics: {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        spend: 0,
        ctr: 0,
        cpc: 0,
        roi: 0
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    setCampaigns([...campaigns, newCampaign])
    setShowCreateWizard(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className={`text-2xl font-bold ${themeConfig.text}`}>Campaign Management</h2>
          <p className={themeConfig.textSecondary}>Create, manage, and track your marketing campaigns</p>
        </div>
        <button
          onClick={() => setShowCreateWizard(true)}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200 flex items-center space-x-2"
        >
          <span>➕</span>
          <span>New Campaign</span>
        </button>
      </div>

      {/* Tabs */}
      <div className={`${themeConfig.card} rounded-xl p-1`}>
        <div className="flex space-x-1">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'create', label: 'Create', icon: '🎨' },
            { id: 'analytics', label: 'Analytics', icon: '📈' },
            { id: 'scheduler', label: 'Scheduler', icon: '📅' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-4 py-3 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 ${
                activeTab === tab.id
                  ? `${themeConfig.activeButton} ${themeConfig.activeBorder} border`
                  : `${themeConfig.button} hover:bg-white/10`
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Campaign Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className={`${themeConfig.card} rounded-xl p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={themeConfig.textSecondary}>Active Campaigns</p>
                  <p className={`text-2xl font-bold ${themeConfig.text}`}>
                    {campaigns.filter(c => c.status === 'active').length}
                  </p>
                </div>
                <div className="text-3xl">🚀</div>
              </div>
            </div>
            <div className={`${themeConfig.card} rounded-xl p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={themeConfig.textSecondary}>Total Spend</p>
                  <p className={`text-2xl font-bold ${themeConfig.text}`}>
                    ${campaigns.reduce((sum, c) => sum + c.spent, 0).toFixed(2)}
                  </p>
                </div>
                <div className="text-3xl">💰</div>
              </div>
            </div>
            <div className={`${themeConfig.card} rounded-xl p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={themeConfig.textSecondary}>Total Impressions</p>
                  <p className={`text-2xl font-bold ${themeConfig.text}`}>
                    {(campaigns.reduce((sum, c) => sum + c.metrics.impressions, 0) / 1000).toFixed(1)}K
                  </p>
                </div>
                <div className="text-3xl">👁️</div>
              </div>
            </div>
            <div className={`${themeConfig.card} rounded-xl p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={themeConfig.textSecondary}>Avg ROI</p>
                  <p className={`text-2xl font-bold ${themeConfig.text}`}>
                    {campaigns.filter(c => c.metrics.roi > 0).reduce((sum, c) => sum + c.metrics.roi, 0) / campaigns.filter(c => c.metrics.roi > 0).length || 0}%
                  </p>
                </div>
                <div className="text-3xl">📈</div>
              </div>
            </div>
          </div>

          {/* Campaign List */}
          <div className={`${themeConfig.card} rounded-xl p-6`}>
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>All Campaigns</h3>
            <div className="space-y-4">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className={`${themeConfig.card} rounded-lg p-4 hover:bg-white/5 transition-colors duration-200 cursor-pointer`}
                  onClick={() => setSelectedCampaign(campaign)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className={`font-semibold ${themeConfig.text}`}>{campaign.name}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full border ${getStatusColor(campaign.status)}`}>
                          {campaign.status}
                        </span>
                      </div>
                      <p className={`text-sm ${themeConfig.textSecondary} mt-1`}>{campaign.description}</p>
                      <div className="flex items-center space-x-4 mt-3">
                        <div className="flex items-center space-x-2">
                          {campaign.platforms.filter(p => p.enabled).map((platform) => (
                            <span key={platform.name} className="text-lg">
                              {platformIcons[platform.name]}
                            </span>
                          ))}
                        </div>
                        <span className={`text-sm ${themeConfig.textSecondary}`}>
                          Budget: ${campaign.budget} | Spent: ${campaign.spent.toFixed(2)}
                        </span>
                        <span className={`text-sm ${themeConfig.textSecondary}`}>
                          {campaign.startDate} - {campaign.endDate}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm ${themeConfig.textSecondary}`}>Performance</div>
                      <div className="flex items-center space-x-2 mt-1">
                        <div>
                          <span className={`text-xs ${themeConfig.textSecondary}`}>CTR</span>
                          <p className={`font-semibold ${themeConfig.text}`}>{campaign.metrics.ctr}%</p>
                        </div>
                        <div>
                          <span className={`text-xs ${themeConfig.textSecondary}`}>Conv</span>
                          <p className={`font-semibold ${themeConfig.text}`}>{campaign.metrics.conversions}</p>
                        </div>
                        <div>
                          <span className={`text-xs ${themeConfig.textSecondary}`}>ROI</span>
                          <p className={`font-semibold ${themeConfig.text} ${campaign.metrics.roi > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {campaign.metrics.roi > 0 ? '+' : ''}{campaign.metrics.roi}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'create' && (
        <div className={`${themeConfig.card} rounded-xl p-6`}>
          <CampaignCreationWizard
            onSubmit={handleCreateCampaign}
            onCancel={() => setActiveTab('overview')}
          />
        </div>
      )}

      {activeTab === 'analytics' && (
        <CampaignAnalytics campaigns={campaigns} />
      )}

      {activeTab === 'scheduler' && (
        <SocialMediaScheduler campaigns={campaigns} />
      )}

      {/* Create Campaign Wizard Modal */}
      {showCreateWizard && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${themeConfig.card} rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
            <CampaignCreationWizard
              onSubmit={handleCreateCampaign}
              onCancel={() => setShowCreateWizard(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default CampaignManagement