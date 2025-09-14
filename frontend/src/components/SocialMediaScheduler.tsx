import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import type { Campaign } from './CampaignManagement'

interface SocialMediaSchedulerProps {
  campaigns: Campaign[]
}

interface ScheduledPost {
  id: string
  campaignId: string
  platform: string
  title: string
  content: string
  mediaUrl?: string
  scheduledTime: string
  status: 'scheduled' | 'published' | 'failed' | 'draft'
  engagement?: {
    likes: number
    comments: number
    shares: number
    clicks: number
  }
}

const SocialMediaScheduler: React.FC<SocialMediaSchedulerProps> = ({ campaigns }) => {
  const { themeConfig } = useTheme()
  const [selectedWeek, setSelectedWeek] = useState(0) // 0 = current week
  const [showPostCreator, setShowPostCreator] = useState(false)
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['all'])
  
  // Mock scheduled posts
  const [scheduledPosts] = useState<ScheduledPost[]>([
    {
      id: '1',
      campaignId: '1',
      platform: 'facebook',
      title: 'Summer Special - 50% Off First Month! 🥋',
      content: 'Start your martial arts journey this summer! Limited time offer for new students.',
      scheduledTime: '2024-06-22T10:00:00',
      status: 'scheduled'
    },
    {
      id: '2',
      campaignId: '1',
      platform: 'instagram',
      title: 'Student Spotlight: Sarah\'s Black Belt Journey',
      content: 'Celebrating 5 years of dedication and hard work! #MartialArts #StudentSuccess',
      mediaUrl: '/student-photo.jpg',
      scheduledTime: '2024-06-22T14:00:00',
      status: 'published',
      engagement: {
        likes: 234,
        comments: 45,
        shares: 12,
        clicks: 89
      }
    },
    {
      id: '3',
      campaignId: '1',
      platform: 'tiktok',
      title: 'Quick Self-Defense Tip #3',
      content: '3 moves that could save your life! Follow for more tips 🥷',
      mediaUrl: '/video.mp4',
      scheduledTime: '2024-06-23T18:00:00',
      status: 'scheduled'
    },
    {
      id: '4',
      campaignId: '2',
      platform: 'facebook',
      title: 'Back to School Special Starting Soon!',
      content: 'Register now for our after-school martial arts program. Build confidence, discipline, and make new friends!',
      scheduledTime: '2024-06-24T09:00:00',
      status: 'scheduled'
    },
    {
      id: '5',
      campaignId: '2',
      platform: 'linkedin',
      title: 'The Benefits of Martial Arts for Professional Development',
      content: 'How martial arts training can enhance leadership skills, discipline, and stress management in the workplace.',
      scheduledTime: '2024-06-25T12:00:00',
      status: 'draft'
    }
  ])

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const timeSlots = ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM']
  
  const platformIcons: Record<string, string> = {
    facebook: '📘',
    instagram: '📷',
    tiktok: '🎵',
    twitter: '🐦',
    linkedin: '💼',
    youtube: '📺'
  }

  const getPostsForSlot = (day: number, hour: number) => {
    return scheduledPosts.filter(post => {
      const postDate = new Date(post.scheduledTime)
      return postDate.getDay() === day && postDate.getHours() >= hour && postDate.getHours() < hour + 3
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-500/20 text-green-300'
      case 'scheduled': return 'bg-blue-500/20 text-blue-300'
      case 'draft': return 'bg-gray-500/20 text-gray-300'
      case 'failed': return 'bg-red-500/20 text-red-300'
      default: return 'bg-gray-500/20 text-gray-300'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className={`text-xl font-semibold ${themeConfig.text}`}>Social Media Scheduler</h3>
          <p className={`text-sm ${themeConfig.textSecondary} mt-1`}>
            Plan and schedule your social media content
          </p>
        </div>
        <div className="flex space-x-3">
          <select
            className={`px-4 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
            value={selectedPlatforms[0]}
            onChange={(e) => setSelectedPlatforms([e.target.value])}
          >
            <option value="all">All Platforms</option>
            <option value="facebook">Facebook</option>
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
            <option value="twitter">Twitter/X</option>
            <option value="linkedin">LinkedIn</option>
            <option value="youtube">YouTube</option>
          </select>
          <button
            onClick={() => setShowPostCreator(true)}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200"
          >
            + Create Post
          </button>
        </div>
      </div>

      {/* Calendar Navigation */}
      <div className={`${themeConfig.card} rounded-xl p-4`}>
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setSelectedWeek(selectedWeek - 1)}
            className={`p-2 rounded-lg ${themeConfig.button} hover:bg-white/10 transition-colors duration-200`}
          >
            ←
          </button>
          <h4 className={`font-semibold ${themeConfig.text}`}>
            {selectedWeek === 0 ? 'This Week' : selectedWeek === 1 ? 'Next Week' : `Week +${selectedWeek}`}
          </h4>
          <button
            onClick={() => setSelectedWeek(selectedWeek + 1)}
            className={`p-2 rounded-lg ${themeConfig.button} hover:bg-white/10 transition-colors duration-200`}
          >
            →
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className={`p-2 text-left ${themeConfig.textSecondary}`}>Time</th>
                {weekDays.map(day => (
                  <th key={day} className={`p-2 text-center ${themeConfig.text}`}>
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[6, 9, 12, 15, 18, 21].map(hour => (
                <tr key={hour} className={`border-t ${themeConfig.border}`}>
                  <td className={`p-2 ${themeConfig.textSecondary} text-sm`}>
                    {hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                  </td>
                  {weekDays.map((_, dayIndex) => {
                    const posts = getPostsForSlot(dayIndex, hour)
                    return (
                      <td key={dayIndex} className="p-2 min-w-[120px] align-top">
                        <div className="space-y-1">
                          {posts.map(post => (
                            <div
                              key={post.id}
                              className={`p-2 rounded-lg ${themeConfig.card} hover:bg-white/10 cursor-pointer transition-all duration-200`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-lg">{platformIcons[post.platform]}</span>
                                <span className={`text-xs px-1 py-0.5 rounded ${getStatusColor(post.status)}`}>
                                  {post.status}
                                </span>
                              </div>
                              <p className={`text-xs ${themeConfig.text} line-clamp-2`}>
                                {post.title}
                              </p>
                              {post.engagement && (
                                <div className="flex items-center space-x-2 mt-1">
                                  <span className={`text-xs ${themeConfig.textSecondary}`}>
                                    ❤️ {post.engagement.likes}
                                  </span>
                                  <span className={`text-xs ${themeConfig.textSecondary}`}>
                                    💬 {post.engagement.comments}
                                  </span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming Posts List */}
      <div className={`${themeConfig.card} rounded-xl p-6`}>
        <h4 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Upcoming Posts</h4>
        <div className="space-y-3">
          {scheduledPosts
            .filter(post => post.status === 'scheduled' || post.status === 'draft')
            .slice(0, 5)
            .map(post => {
              const campaign = campaigns.find(c => c.id === post.campaignId)
              return (
                <div
                  key={post.id}
                  className={`flex items-center justify-between p-4 ${themeConfig.card} rounded-lg hover:bg-white/5 transition-colors duration-200`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">{platformIcons[post.platform]}</div>
                    <div>
                      <p className={`font-medium ${themeConfig.text}`}>{post.title}</p>
                      <p className={`text-sm ${themeConfig.textSecondary} mt-1`}>
                        {campaign?.name} • {new Date(post.scheduledTime).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded text-xs ${getStatusColor(post.status)}`}>
                      {post.status}
                    </span>
                    <button className={`p-2 rounded-lg ${themeConfig.button} hover:bg-white/10`}>
                      ✏️
                    </button>
                    <button className={`p-2 rounded-lg ${themeConfig.button} hover:bg-white/10`}>
                      🗑️
                    </button>
                  </div>
                </div>
              )
            })}
        </div>
      </div>

      {/* Best Times to Post */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`${themeConfig.card} rounded-xl p-6`}>
          <h4 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Best Times to Post</h4>
          <div className="space-y-3">
            {Object.entries(platformIcons).slice(0, 5).map(([platform, icon]) => (
              <div key={platform} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{icon}</span>
                  <span className={`capitalize ${themeConfig.text}`}>{platform}</span>
                </div>
                <span className={`text-sm ${themeConfig.textSecondary}`}>
                  {platform === 'facebook' && 'Wed-Fri 1-3 PM'}
                  {platform === 'instagram' && 'Mon-Fri 11 AM-1 PM'}
                  {platform === 'tiktok' && 'Tue-Thu 6-10 AM'}
                  {platform === 'twitter' && 'Mon-Fri 9-10 AM'}
                  {platform === 'linkedin' && 'Tue-Thu 7-9 AM'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={`${themeConfig.card} rounded-xl p-6`}>
          <h4 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>Content Performance</h4>
          <div className="space-y-3">
            {[
              { type: 'Video', engagement: '45% higher', icon: '🎬' },
              { type: 'Carousel', engagement: '38% higher', icon: '🎠' },
              { type: 'Stories', engagement: '32% higher', icon: '📱' },
              { type: 'Images', engagement: 'Baseline', icon: '🖼️' },
              { type: 'Text Only', engagement: '15% lower', icon: '📝' }
            ].map(content => (
              <div key={content.type} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-xl">{content.icon}</span>
                  <span className={themeConfig.text}>{content.type}</span>
                </div>
                <span className={`text-sm ${
                  content.engagement.includes('higher') ? 'text-green-400' : 
                  content.engagement.includes('lower') ? 'text-red-400' : 
                  themeConfig.textSecondary
                }`}>
                  {content.engagement}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Post Creator Modal (placeholder) */}
      {showPostCreator && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${themeConfig.card} rounded-2xl max-w-2xl w-full p-6`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className={`text-xl font-semibold ${themeConfig.text}`}>Create Social Media Post</h3>
              <button
                onClick={() => setShowPostCreator(false)}
                className={`p-2 rounded-lg ${themeConfig.button} hover:bg-white/10`}
              >
                ✕
              </button>
            </div>
            <div className="text-center py-12">
              <div className="text-5xl mb-4">📝</div>
              <p className={`${themeConfig.text} mb-2`}>Post creation coming soon!</p>
              <p className={`text-sm ${themeConfig.textSecondary}`}>
                You'll be able to create, schedule, and publish posts across all platforms.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SocialMediaScheduler