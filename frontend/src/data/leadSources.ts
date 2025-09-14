// Lead source configuration with social media channels and campaign tracking

export interface LeadSource {
  id: string
  name: string
  category: 'social' | 'paid' | 'organic' | 'referral' | 'event' | 'other'
  icon: string
  color: string
  trackingParams?: string[]
  requiresCampaign?: boolean
}

export interface Campaign {
  id: string
  name: string
  source: string
  type: 'awareness' | 'conversion' | 'retargeting' | 'seasonal' | 'event'
  status: 'active' | 'paused' | 'completed'
  budget?: number
  spent?: number
  startDate: string
  endDate?: string
  targetMetrics?: {
    impressions?: number
    clicks?: number
    conversions?: number
    costPerLead?: number
  }
  actualMetrics?: {
    impressions?: number
    clicks?: number
    conversions?: number
    costPerLead?: number
    leads?: number
  }
}

export interface LeadSourceMetrics {
  source: string
  totalLeads: number
  convertedLeads: number
  conversionRate: number
  averageValue: number
  totalRevenue: number
  costPerLead?: number
  roi?: number
}

export const leadSources: LeadSource[] = [
  // Social Media - Organic
  {
    id: 'facebook-organic',
    name: 'Facebook',
    category: 'social',
    icon: '📘',
    color: 'bg-blue-600',
    trackingParams: ['fb_page', 'fb_post_id']
  },
  {
    id: 'instagram-organic',
    name: 'Instagram',
    category: 'social',
    icon: '📷',
    color: 'bg-gradient-to-br from-purple-600 to-pink-500',
    trackingParams: ['ig_post', 'ig_story', 'ig_reel']
  },
  {
    id: 'youtube-organic',
    name: 'YouTube',
    category: 'social',
    icon: '📺',
    color: 'bg-red-600',
    trackingParams: ['yt_video', 'yt_channel', 'yt_description']
  },
  {
    id: 'tiktok-organic',
    name: 'TikTok',
    category: 'social',
    icon: '🎵',
    color: 'bg-black',
    trackingParams: ['tt_video', 'tt_profile']
  },
  {
    id: 'twitter-organic',
    name: 'X (Twitter)',
    category: 'social',
    icon: '🐦',
    color: 'bg-gray-900',
    trackingParams: ['tw_post', 'tw_profile']
  },
  {
    id: 'linkedin-organic',
    name: 'LinkedIn',
    category: 'social',
    icon: '💼',
    color: 'bg-blue-700',
    trackingParams: ['li_post', 'li_article', 'li_profile']
  },

  // Paid Advertising
  {
    id: 'facebook-ads',
    name: 'Facebook Ads',
    category: 'paid',
    icon: '📊',
    color: 'bg-blue-500',
    trackingParams: ['fb_campaign_id', 'fb_adset_id', 'fb_ad_id', 'fbclid'],
    requiresCampaign: true
  },
  {
    id: 'instagram-ads',
    name: 'Instagram Ads',
    category: 'paid',
    icon: '🎯',
    color: 'bg-gradient-to-br from-purple-500 to-pink-400',
    trackingParams: ['ig_campaign_id', 'ig_ad_id'],
    requiresCampaign: true
  },
  {
    id: 'google-ads',
    name: 'Google Ads',
    category: 'paid',
    icon: '🔍',
    color: 'bg-green-600',
    trackingParams: ['gclid', 'campaign', 'adgroup', 'keyword'],
    requiresCampaign: true
  },
  {
    id: 'youtube-ads',
    name: 'YouTube Ads',
    category: 'paid',
    icon: '▶️',
    color: 'bg-red-500',
    trackingParams: ['yt_campaign_id', 'yt_ad_id'],
    requiresCampaign: true
  },
  {
    id: 'tiktok-ads',
    name: 'TikTok Ads',
    category: 'paid',
    icon: '💰',
    color: 'bg-gray-800',
    trackingParams: ['tt_campaign_id', 'tt_ad_id', 'ttclid'],
    requiresCampaign: true
  },

  // Organic
  {
    id: 'website',
    name: 'Website',
    category: 'organic',
    icon: '🌐',
    color: 'bg-indigo-600',
    trackingParams: ['landing_page', 'form_id']
  },
  {
    id: 'google-search',
    name: 'Google Search',
    category: 'organic',
    icon: '🔎',
    color: 'bg-blue-500',
    trackingParams: ['search_term', 'landing_page']
  },
  {
    id: 'google-maps',
    name: 'Google Maps',
    category: 'organic',
    icon: '📍',
    color: 'bg-green-500',
    trackingParams: ['gmb_post', 'gmb_listing']
  },

  // Referral
  {
    id: 'student-referral',
    name: 'Student Referral',
    category: 'referral',
    icon: '👥',
    color: 'bg-purple-600',
    trackingParams: ['referrer_id', 'referrer_name']
  },
  {
    id: 'partner-referral',
    name: 'Partner Referral',
    category: 'referral',
    icon: '🤝',
    color: 'bg-indigo-500',
    trackingParams: ['partner_id', 'partner_name']
  },

  // Events
  {
    id: 'open-house',
    name: 'Open House',
    category: 'event',
    icon: '🏠',
    color: 'bg-yellow-500',
    trackingParams: ['event_date', 'event_name']
  },
  {
    id: 'tournament',
    name: 'Tournament',
    category: 'event',
    icon: '🏆',
    color: 'bg-yellow-600',
    trackingParams: ['tournament_name', 'tournament_date']
  },
  {
    id: 'demo-class',
    name: 'Demo Class',
    category: 'event',
    icon: '🥋',
    color: 'bg-orange-500',
    trackingParams: ['class_type', 'instructor']
  },
  {
    id: 'school-program',
    name: 'School Program',
    category: 'event',
    icon: '🏫',
    color: 'bg-blue-400',
    trackingParams: ['school_name', 'program_date']
  },

  // Other
  {
    id: 'walk-in',
    name: 'Walk-in',
    category: 'other',
    icon: '🚶',
    color: 'bg-gray-500'
  },
  {
    id: 'phone-call',
    name: 'Phone Call',
    category: 'other',
    icon: '📞',
    color: 'bg-green-400'
  },
  {
    id: 'email',
    name: 'Email',
    category: 'other',
    icon: '📧',
    color: 'bg-blue-400'
  },
  {
    id: 'other',
    name: 'Other',
    category: 'other',
    icon: '📝',
    color: 'bg-gray-400'
  }
]

// Sample campaigns for demonstration
export const sampleCampaigns: Campaign[] = [
  {
    id: 'fb-summer-2024',
    name: 'Summer Sign-Up Special',
    source: 'facebook-ads',
    type: 'conversion',
    status: 'active',
    budget: 2000,
    spent: 1250,
    startDate: '2024-06-01',
    endDate: '2024-08-31',
    targetMetrics: {
      impressions: 50000,
      clicks: 2500,
      conversions: 50,
      costPerLead: 40
    },
    actualMetrics: {
      impressions: 32000,
      clicks: 1600,
      conversions: 31,
      costPerLead: 40.32,
      leads: 31
    }
  },
  {
    id: 'google-brand-2024',
    name: 'Brand Awareness Campaign',
    source: 'google-ads',
    type: 'awareness',
    status: 'active',
    budget: 1500,
    spent: 890,
    startDate: '2024-01-01',
    targetMetrics: {
      impressions: 100000,
      clicks: 5000,
      costPerLead: 30
    },
    actualMetrics: {
      impressions: 67000,
      clicks: 3200,
      leads: 28,
      costPerLead: 31.78
    }
  },
  {
    id: 'ig-kids-program',
    name: 'Kids Karate Program',
    source: 'instagram-ads',
    type: 'conversion',
    status: 'active',
    budget: 1000,
    spent: 450,
    startDate: '2024-07-01',
    targetMetrics: {
      impressions: 30000,
      clicks: 1500,
      conversions: 20,
      costPerLead: 50
    },
    actualMetrics: {
      impressions: 15000,
      clicks: 750,
      conversions: 9,
      costPerLead: 50,
      leads: 9
    }
  },
  {
    id: 'yt-technique-series',
    name: 'Technique Tutorial Series',
    source: 'youtube-ads',
    type: 'awareness',
    status: 'completed',
    budget: 800,
    spent: 800,
    startDate: '2024-04-01',
    endDate: '2024-06-30',
    targetMetrics: {
      impressions: 40000,
      clicks: 800,
      costPerLead: 40
    },
    actualMetrics: {
      impressions: 42000,
      clicks: 920,
      leads: 20,
      costPerLead: 40
    }
  }
]

// Helper functions
export function getLeadSourceById(id: string): LeadSource | undefined {
  return leadSources.find(source => source.id === id)
}

export function getLeadSourcesByCategory(category: LeadSource['category']): LeadSource[] {
  return leadSources.filter(source => source.category === category)
}

export function getCampaignsBySource(sourceId: string): Campaign[] {
  return sampleCampaigns.filter(campaign => campaign.source === sourceId)
}

export function getActiveCampaigns(): Campaign[] {
  return sampleCampaigns.filter(campaign => campaign.status === 'active')
}

export function calculateCampaignROI(campaign: Campaign, averageCustomerValue: number = 1500): number {
  if (!campaign.actualMetrics?.leads || !campaign.spent) return 0
  const revenue = campaign.actualMetrics.leads * averageCustomerValue
  return ((revenue - campaign.spent) / campaign.spent) * 100
}

export function getSourceMetrics(sourceId: string, leads: any[]): LeadSourceMetrics {
  const sourceLeads = leads.filter(lead => lead.source === sourceId)
  const convertedLeads = sourceLeads.filter(lead => lead.status === 'converted')
  
  return {
    source: sourceId,
    totalLeads: sourceLeads.length,
    convertedLeads: convertedLeads.length,
    conversionRate: sourceLeads.length > 0 ? (convertedLeads.length / sourceLeads.length) * 100 : 0,
    averageValue: 1500, // Default average customer value
    totalRevenue: convertedLeads.length * 1500,
    costPerLead: 0, // Will be calculated from campaign data
    roi: 0 // Will be calculated from campaign data
  }
}