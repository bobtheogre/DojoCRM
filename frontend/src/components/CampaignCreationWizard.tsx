import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import type { Campaign, Platform } from './CampaignManagement'

interface CampaignCreationWizardProps {
  onSubmit: (campaign: Partial<Campaign>) => void
  onCancel: () => void
}

const CampaignCreationWizard: React.FC<CampaignCreationWizardProps> = ({ onSubmit, onCancel }) => {
  const { themeConfig } = useTheme()
  const [currentStep, setCurrentStep] = useState(0)
  const [campaignData, setCampaignData] = useState<Partial<Campaign>>({
    name: '',
    description: '',
    type: 'awareness',
    platforms: [],
    budget: 1000,
    startDate: '',
    endDate: '',
    targetAudience: {
      ageRange: { min: 18, max: 65 },
      gender: 'all',
      interests: [],
      location: {
        country: 'USA',
        state: '',
        city: '',
        radius: 25
      }
    }
  })

  const steps = [
    { id: 'basics', title: 'Campaign Basics', icon: '📝' },
    { id: 'platforms', title: 'Select Platforms', icon: '🌐' },
    { id: 'audience', title: 'Target Audience', icon: '🎯' },
    { id: 'budget', title: 'Budget & Schedule', icon: '💰' },
    { id: 'content', title: 'Content Strategy', icon: '🎨' },
    { id: 'review', title: 'Review & Launch', icon: '🚀' }
  ]

  const platforms = [
    { 
      id: 'facebook', 
      name: 'Facebook', 
      icon: '📘',
      features: ['Feed Ads', 'Stories', 'Reels', 'Messenger'],
      audience: '2.9B users',
      bestFor: 'Brand awareness, Lead generation'
    },
    { 
      id: 'instagram', 
      name: 'Instagram', 
      icon: '📷',
      features: ['Feed Posts', 'Stories', 'Reels', 'IGTV'],
      audience: '2B users',
      bestFor: 'Visual content, Younger demographics'
    },
    { 
      id: 'tiktok', 
      name: 'TikTok', 
      icon: '🎵',
      features: ['In-Feed Ads', 'TopView', 'Brand Takeover'],
      audience: '1B users',
      bestFor: 'Viral content, Gen Z audience'
    },
    { 
      id: 'twitter', 
      name: 'Twitter/X', 
      icon: '🐦',
      features: ['Promoted Tweets', 'Promoted Accounts', 'Promoted Trends'],
      audience: '450M users',
      bestFor: 'Real-time engagement, News'
    },
    { 
      id: 'linkedin', 
      name: 'LinkedIn', 
      icon: '💼',
      features: ['Sponsored Content', 'Message Ads', 'Dynamic Ads'],
      audience: '900M users',
      bestFor: 'B2B marketing, Professional audience'
    },
    { 
      id: 'youtube', 
      name: 'YouTube', 
      icon: '📺',
      features: ['Video Ads', 'Display Ads', 'Overlay Ads'],
      audience: '2.7B users',
      bestFor: 'Video content, Tutorials'
    },
    { 
      id: 'google', 
      name: 'Google Ads', 
      icon: '🔍',
      features: ['Search Ads', 'Display Network', 'Shopping Ads'],
      audience: 'Billions of searches',
      bestFor: 'Intent-based marketing, Local ads'
    }
  ]

  const interests = [
    'Martial Arts', 'Self Defense', 'Fitness', 'Sports', 'Parenting',
    'Education', 'After School Programs', 'Kids Activities', 'Health & Wellness',
    'Personal Development', 'Competition', 'Discipline', 'Leadership',
    'Anti-Bullying', 'Confidence Building', 'Family Activities'
  ]

  const handlePlatformToggle = (platformId: string) => {
    const currentPlatforms = campaignData.platforms || []
    const existingPlatform = currentPlatforms.find(p => p.name === platformId as any)
    
    if (existingPlatform) {
      setCampaignData({
        ...campaignData,
        platforms: currentPlatforms.filter(p => p.name !== platformId)
      })
    } else {
      setCampaignData({
        ...campaignData,
        platforms: [...currentPlatforms, { 
          name: platformId as any, 
          enabled: true, 
          budget: Math.floor((campaignData.budget || 1000) / ((currentPlatforms.length || 1) + 1))
        }]
      })
    }
  }

  const handleInterestToggle = (interest: string) => {
    const currentInterests = campaignData.targetAudience?.interests || []
    if (currentInterests.includes(interest)) {
      setCampaignData({
        ...campaignData,
        targetAudience: {
          ...campaignData.targetAudience!,
          interests: currentInterests.filter(i => i !== interest)
        }
      })
    } else {
      setCampaignData({
        ...campaignData,
        targetAudience: {
          ...campaignData.targetAudience!,
          interests: [...currentInterests, interest]
        }
      })
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Basics
        return (
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                Campaign Name *
              </label>
              <input
                type="text"
                value={campaignData.name}
                onChange={(e) => setCampaignData({ ...campaignData, name: e.target.value })}
                className={`w-full px-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                placeholder="e.g., Summer Enrollment Drive 2024"
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                Description
              </label>
              <textarea
                value={campaignData.description}
                onChange={(e) => setCampaignData({ ...campaignData, description: e.target.value })}
                className={`w-full px-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                rows={3}
                placeholder="Describe your campaign objectives and strategy..."
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                Campaign Type
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { value: 'awareness', label: 'Brand Awareness', icon: '👁️' },
                  { value: 'conversion', label: 'Conversions', icon: '🎯' },
                  { value: 'retargeting', label: 'Retargeting', icon: '🔄' },
                  { value: 'seasonal', label: 'Seasonal', icon: '🎄' },
                  { value: 'event', label: 'Event', icon: '📅' }
                ].map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setCampaignData({ ...campaignData, type: type.value as any })}
                    className={`p-3 rounded-lg border transition-all duration-200 ${
                      campaignData.type === type.value
                        ? `${themeConfig.activeButton} ${themeConfig.activeBorder}`
                        : `${themeConfig.card} ${themeConfig.border} hover:bg-white/10`
                    }`}
                  >
                    <div className="text-2xl mb-1">{type.icon}</div>
                    <div className={`text-sm ${themeConfig.text}`}>{type.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )

      case 1: // Platforms
        return (
          <div className="space-y-6">
            <div>
              <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
                Select Advertising Platforms
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {platforms.map((platform) => {
                  const isSelected = campaignData.platforms?.some(p => p.name === platform.id)
                  return (
                    <div
                      key={platform.id}
                      onClick={() => handlePlatformToggle(platform.id)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? `${themeConfig.activeButton} ${themeConfig.activeBorder}`
                          : `${themeConfig.card} ${themeConfig.border} hover:bg-white/10`
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="text-3xl">{platform.icon}</div>
                        <div className="flex-1">
                          <h4 className={`font-semibold ${themeConfig.text}`}>{platform.name}</h4>
                          <p className={`text-xs ${themeConfig.textSecondary} mt-1`}>{platform.audience}</p>
                          <p className={`text-xs ${themeConfig.textSecondary} mt-2`}>
                            Best for: {platform.bestFor}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {platform.features.map((feature) => (
                              <span
                                key={feature}
                                className={`text-xs px-2 py-1 rounded-full ${themeConfig.card} ${themeConfig.border}`}
                              >
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="text-green-400">
                            ✓
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )

      case 2: // Audience
        return (
          <div className="space-y-6">
            <div>
              <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
                Define Your Target Audience
              </h3>

              {/* Age Range */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                  Age Range
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="number"
                    value={campaignData.targetAudience?.ageRange.min}
                    onChange={(e) => setCampaignData({
                      ...campaignData,
                      targetAudience: {
                        ...campaignData.targetAudience!,
                        ageRange: {
                          ...campaignData.targetAudience!.ageRange,
                          min: parseInt(e.target.value)
                        }
                      }
                    })}
                    className={`w-20 px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                    min="13"
                    max="65"
                  />
                  <span className={themeConfig.text}>to</span>
                  <input
                    type="number"
                    value={campaignData.targetAudience?.ageRange.max}
                    onChange={(e) => setCampaignData({
                      ...campaignData,
                      targetAudience: {
                        ...campaignData.targetAudience!,
                        ageRange: {
                          ...campaignData.targetAudience!.ageRange,
                          max: parseInt(e.target.value)
                        }
                      }
                    })}
                    className={`w-20 px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                    min="13"
                    max="65"
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                  Gender
                </label>
                <div className="flex space-x-3">
                  {['all', 'male', 'female'].map((gender) => (
                    <button
                      key={gender}
                      onClick={() => setCampaignData({
                        ...campaignData,
                        targetAudience: {
                          ...campaignData.targetAudience!,
                          gender: gender as any
                        }
                      })}
                      className={`px-4 py-2 rounded-lg border transition-all duration-200 ${
                        campaignData.targetAudience?.gender === gender
                          ? `${themeConfig.activeButton} ${themeConfig.activeBorder}`
                          : `${themeConfig.card} ${themeConfig.border} hover:bg-white/10`
                      }`}
                    >
                      {gender.charAt(0).toUpperCase() + gender.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Location */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                  Location
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={campaignData.targetAudience?.location.state}
                    onChange={(e) => setCampaignData({
                      ...campaignData,
                      targetAudience: {
                        ...campaignData.targetAudience!,
                        location: {
                          ...campaignData.targetAudience!.location,
                          state: e.target.value
                        }
                      }
                    })}
                    className={`px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                    placeholder="State"
                  />
                  <input
                    type="text"
                    value={campaignData.targetAudience?.location.city}
                    onChange={(e) => setCampaignData({
                      ...campaignData,
                      targetAudience: {
                        ...campaignData.targetAudience!,
                        location: {
                          ...campaignData.targetAudience!.location,
                          city: e.target.value
                        }
                      }
                    })}
                    className={`px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                    placeholder="City"
                  />
                </div>
                <div className="mt-3">
                  <label className={`text-sm ${themeConfig.textSecondary}`}>
                    Radius (miles)
                  </label>
                  <input
                    type="number"
                    value={campaignData.targetAudience?.location.radius}
                    onChange={(e) => setCampaignData({
                      ...campaignData,
                      targetAudience: {
                        ...campaignData.targetAudience!,
                        location: {
                          ...campaignData.targetAudience!.location,
                          radius: parseInt(e.target.value)
                        }
                      }
                    })}
                    className={`w-24 ml-3 px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                    min="1"
                    max="100"
                  />
                </div>
              </div>

              {/* Interests */}
              <div>
                <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                  Interests
                </label>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest) => {
                    const isSelected = campaignData.targetAudience?.interests.includes(interest)
                    return (
                      <button
                        key={interest}
                        onClick={() => handleInterestToggle(interest)}
                        className={`px-3 py-1 rounded-full text-sm border transition-all duration-200 ${
                          isSelected
                            ? `${themeConfig.activeButton} ${themeConfig.activeBorder}`
                            : `${themeConfig.card} ${themeConfig.border} hover:bg-white/10`
                        }`}
                      >
                        {interest}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )

      case 3: // Budget & Schedule
        return (
          <div className="space-y-6">
            <div>
              <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
                Set Budget & Schedule
              </h3>

              {/* Total Budget */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                  Total Campaign Budget
                </label>
                <div className="relative">
                  <span className={`absolute left-3 top-3 ${themeConfig.text}`}>$</span>
                  <input
                    type="number"
                    value={campaignData.budget}
                    onChange={(e) => setCampaignData({ ...campaignData, budget: parseFloat(e.target.value) })}
                    className={`w-full pl-8 pr-3 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                    min="100"
                    step="100"
                  />
                </div>
              </div>

              {/* Platform Budget Allocation */}
              {campaignData.platforms && campaignData.platforms.length > 0 && (
                <div className="mb-6">
                  <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                    Platform Budget Allocation
                  </label>
                  <div className="space-y-3">
                    {campaignData.platforms.map((platform) => (
                      <div key={platform.name} className="flex items-center space-x-3">
                        <span className={`w-24 ${themeConfig.text}`}>
                          {platform.name.charAt(0).toUpperCase() + platform.name.slice(1)}
                        </span>
                        <input
                          type="number"
                          value={platform.budget}
                          onChange={(e) => {
                            const newPlatforms = campaignData.platforms!.map(p =>
                              p.name === platform.name
                                ? { ...p, budget: parseFloat(e.target.value) }
                                : p
                            )
                            setCampaignData({ ...campaignData, platforms: newPlatforms })
                          }}
                          className={`flex-1 px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                          min="0"
                          step="50"
                        />
                        <span className={themeConfig.textSecondary}>
                          {((platform.budget / (campaignData.budget || 1)) * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Schedule */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={campaignData.startDate}
                    onChange={(e) => setCampaignData({ ...campaignData, startDate: e.target.value })}
                    className={`w-full px-3 py-3 ${themeConfig.dateInput} ${themeConfig.border} rounded-lg`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium ${themeConfig.text} mb-2`}>
                    End Date
                  </label>
                  <input
                    type="date"
                    value={campaignData.endDate}
                    onChange={(e) => setCampaignData({ ...campaignData, endDate: e.target.value })}
                    className={`w-full px-3 py-3 ${themeConfig.dateInput} ${themeConfig.border} rounded-lg`}
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 4: // Content Strategy
        return (
          <div className="space-y-6">
            <div>
              <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
                Content Strategy
              </h3>
              <div className={`${themeConfig.card} rounded-lg p-6 text-center`}>
                <div className="text-5xl mb-4">🎨</div>
                <p className={`${themeConfig.text} mb-2`}>Content creation features coming soon!</p>
                <p className={`text-sm ${themeConfig.textSecondary}`}>
                  You'll be able to create and schedule posts, upload media, and manage your content calendar.
                </p>
              </div>
            </div>
          </div>
        )

      case 5: // Review
        return (
          <div className="space-y-6">
            <div>
              <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
                Review Your Campaign
              </h3>
              
              <div className="space-y-4">
                <div className={`${themeConfig.card} rounded-lg p-4`}>
                  <h4 className={`font-semibold ${themeConfig.text} mb-2`}>Campaign Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className={themeConfig.textSecondary}>Name:</span>
                      <span className={themeConfig.text}>{campaignData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={themeConfig.textSecondary}>Type:</span>
                      <span className={themeConfig.text}>{campaignData.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={themeConfig.textSecondary}>Budget:</span>
                      <span className={themeConfig.text}>${campaignData.budget}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={themeConfig.textSecondary}>Duration:</span>
                      <span className={themeConfig.text}>{campaignData.startDate} to {campaignData.endDate}</span>
                    </div>
                  </div>
                </div>

                <div className={`${themeConfig.card} rounded-lg p-4`}>
                  <h4 className={`font-semibold ${themeConfig.text} mb-2`}>Selected Platforms</h4>
                  <div className="flex flex-wrap gap-2">
                    {campaignData.platforms?.map((platform) => (
                      <span
                        key={platform.name}
                        className={`px-3 py-1 rounded-full text-sm ${themeConfig.activeButton} ${themeConfig.activeBorder} border`}
                      >
                        {platform.name} (${platform.budget})
                      </span>
                    ))}
                  </div>
                </div>

                <div className={`${themeConfig.card} rounded-lg p-4`}>
                  <h4 className={`font-semibold ${themeConfig.text} mb-2`}>Target Audience</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className={themeConfig.textSecondary}>Age:</span>
                      <span className={themeConfig.text}>
                        {campaignData.targetAudience?.ageRange.min}-{campaignData.targetAudience?.ageRange.max}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className={themeConfig.textSecondary}>Gender:</span>
                      <span className={themeConfig.text}>{campaignData.targetAudience?.gender}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={themeConfig.textSecondary}>Location:</span>
                      <span className={themeConfig.text}>
                        {campaignData.targetAudience?.location.city || campaignData.targetAudience?.location.state || 'USA'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-2xl font-bold ${themeConfig.text}`}>Create New Campaign</h2>
        <button
          onClick={onCancel}
          className={`p-2 rounded-lg ${themeConfig.button} hover:bg-white/10 transition-colors duration-200`}
        >
          ✕
        </button>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 ${
                index <= currentStep
                  ? 'bg-blue-500 text-white'
                  : `${themeConfig.card} ${themeConfig.textSecondary}`
              }`}
            >
              {index < currentStep ? '✓' : step.icon}
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-full h-0.5 mx-2 transition-all duration-200 ${
                  index < currentStep ? 'bg-blue-500' : 'bg-gray-600'
                }`}
                style={{ width: '50px' }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="min-h-[400px]">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-8">
        <button
          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
          className={`px-6 py-2 rounded-lg transition-all duration-200 ${
            currentStep === 0
              ? 'opacity-50 cursor-not-allowed bg-gray-600'
              : `${themeConfig.button} hover:bg-white/10`
          }`}
        >
          Previous
        </button>
        
        {currentStep === steps.length - 1 ? (
          <button
            onClick={() => onSubmit(campaignData)}
            className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors duration-200"
          >
            Launch Campaign
          </button>
        ) : (
          <button
            onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200"
          >
            Next
          </button>
        )}
      </div>
    </div>
  )
}

export default CampaignCreationWizard