import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface DojoSettings {
  dojoName: string
  email: string
  phone: string
  address: string
  currency: string
  timeZone: string
  logo: string | null
  photos: string[]
  billing: {
    cardNumber: string
    expiryDate: string
    cardHolder: string
    plan: 'basic' | 'pro' | 'enterprise'
  }
}

interface User {
  id: string
  name: string
  email: string
  role: 'owner' | 'instructor' | 'staff'
  status: 'active' | 'inactive'
}

interface Location {
  id: string
  name: string
  address: string
  capacity: number
  facilities: string[]
}

interface ClassType {
  id: string
  name: string
  description: string
  duration: number
  maxStudents: number
  color: string
}

interface RankCategory {
  id: string
  name: string
  color: string
  ranks: Rank[]
}

interface Rank {
  id: string
  name: string
  order: number
  color: string
  requirements: Requirement[]
}

interface Requirement {
  id: string
  name: string
  description: string
  type: 'technique' | 'time' | 'knowledge' | 'physical'
}

const DojoAdmin: React.FC = () => {
  const { themeConfig } = useTheme()
  const [activeSection, setActiveSection] = useState('general')
  
  // Mock data - in a real app, this would come from your API
  const [settings, setSettings] = useState<DojoSettings>({
    dojoName: 'Dragon Martial Arts Academy',
    email: 'info@dragonmartialarts.com',
    phone: '+1 (555) 123-4567',
    address: '123 Martial Arts Blvd, Dojo City, DC 12345',
    currency: 'USD',
    timeZone: 'America/New_York',
    logo: null,
    photos: [],
    billing: {
      cardNumber: '**** **** **** 1234',
      expiryDate: '12/25',
      cardHolder: 'John Doe',
      plan: 'pro'
    }
  })

  const [users, _setUsers] = useState<User[]>([
    { id: '1', name: 'John Doe', email: 'john@dragonmartialarts.com', role: 'owner', status: 'active' },
    { id: '2', name: 'Jane Smith', email: 'jane@dragonmartialarts.com', role: 'instructor', status: 'active' },
    { id: '3', name: 'Mike Johnson', email: 'mike@dragonmartialarts.com', role: 'staff', status: 'inactive' }
  ])

  const [locations, _setLocations] = useState<Location[]>([
    { 
      id: '1', 
      name: 'Main Dojo', 
      address: '123 Martial Arts Blvd', 
      capacity: 50, 
      facilities: ['Mats', 'Mirrors', 'Sound System', 'Changing Rooms'] 
    },
    { 
      id: '2', 
      name: 'Training Center', 
      address: '456 Training St', 
      capacity: 30, 
      facilities: ['Mats', 'Heavy Bags', 'Mirrors'] 
    }
  ])

  const [classTypes, _setClassTypes] = useState<ClassType[]>([
    { id: '1', name: 'Karate Basics', description: 'Fundamental karate techniques', duration: 60, maxStudents: 20, color: 'blue' },
    { id: '2', name: 'Advanced Sparring', description: 'Advanced sparring techniques', duration: 90, maxStudents: 15, color: 'red' },
    { id: '3', name: 'Kids Karate', description: 'Karate for children', duration: 45, maxStudents: 12, color: 'green' }
  ])

  const [rankCategories, _setRankCategories] = useState<RankCategory[]>([
    {
      id: '1',
      name: 'Karate Belts',
      color: 'orange',
      ranks: [
        {
          id: '1',
          name: 'White Belt',
          order: 1,
          color: 'white',
          requirements: [
            { id: '1', name: 'Basic Stance', description: 'Master basic fighting stance', type: 'technique' },
            { id: '2', name: 'Front Kick', description: 'Execute proper front kick', type: 'technique' }
          ]
        },
        {
          id: '2',
          name: 'Yellow Belt',
          order: 2,
          color: 'yellow',
          requirements: [
            { id: '3', name: 'Side Kick', description: 'Execute proper side kick', type: 'technique' },
            { id: '4', name: '3 Months Training', description: 'Complete 3 months of training', type: 'time' }
          ]
        }
      ]
    }
  ])

  const sections = [
    { id: 'general', name: 'General Settings', icon: '⚙️' },
    { id: 'billing', name: 'Billing & Subscription', icon: '💳' },
    { id: 'branding', name: 'Branding', icon: '🎨' },
    { id: 'users', name: 'Users & Staff', icon: '👥' },
    { id: 'locations', name: 'Locations', icon: '📍' },
    { id: 'classtypes', name: 'Class Types', icon: '🥋' },
    { id: 'ranks', name: 'Rank System', icon: '🏆' }
  ]

  const currencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' }
  ]

  const timeZones = [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Asia/Tokyo',
    'Australia/Sydney'
  ]

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <h3 className={`${themeConfig.text} text-xl font-bold mb-4`}>General Settings</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className={`block ${themeConfig.text} text-sm font-medium mb-2`}>Dojo Name</label>
          <input
            type="text"
            value={settings.dojoName}
            onChange={(e) => setSettings({...settings, dojoName: e.target.value})}
            className={`w-full px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl border ${themeConfig.border} focus:outline-none focus:ring-2 focus:ring-white/30`}
            placeholder="Enter dojo name"
            aria-label="Dojo name"
          />
        </div>
        
        <div>
          <label className={`block ${themeConfig.text} text-sm font-medium mb-2`}>Email</label>
          <input
            type="email"
            value={settings.email}
            onChange={(e) => setSettings({...settings, email: e.target.value})}
            className={`w-full px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl border ${themeConfig.border} focus:outline-none focus:ring-2 focus:ring-white/30`}
            placeholder="Enter email address"
            aria-label="Email address"
          />
        </div>
        
        <div>
          <label className={`block ${themeConfig.text} text-sm font-medium mb-2`}>Phone</label>
          <input
            type="tel"
            value={settings.phone}
            onChange={(e) => setSettings({...settings, phone: e.target.value})}
            className={`w-full px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl border ${themeConfig.border} focus:outline-none focus:ring-2 focus:ring-white/30`}
            placeholder="Enter phone number"
            aria-label="Phone number"
          />
        </div>
        
        <div>
          <label className={`block ${themeConfig.text} text-sm font-medium mb-2`}>Currency</label>
          <select
            value={settings.currency}
            onChange={(e) => setSettings({...settings, currency: e.target.value})}
            className={`w-full px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl border ${themeConfig.border} focus:outline-none focus:ring-2 focus:ring-white/30`}
            aria-label="Select currency"
            title="Currency selection"
          >
            {currencies.map(currency => (
              <option key={currency.code} value={currency.code}>
                {currency.symbol} {currency.name} ({currency.code})
              </option>
            ))}
          </select>
        </div>
        
        <div className="md:col-span-2">
          <label className={`block ${themeConfig.text} text-sm font-medium mb-2`}>Time Zone</label>
          <select
            value={settings.timeZone}
            onChange={(e) => setSettings({...settings, timeZone: e.target.value})}
            className={`w-full px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl border ${themeConfig.border} focus:outline-none focus:ring-2 focus:ring-white/30`}
            aria-label="Select time zone"
            title="Time zone selection"
          >
            {timeZones.map(tz => (
              <option key={tz} value={tz} className="bg-gray-800">{tz}</option>
            ))}
          </select>
        </div>
        
        <div className="md:col-span-2">
          <label className={`block ${themeConfig.text} text-sm font-medium mb-2`}>Address</label>
          <textarea
            value={settings.address}
            onChange={(e) => setSettings({...settings, address: e.target.value})}
            rows={3}
            className={`w-full px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl border ${themeConfig.border} focus:outline-none focus:ring-2 focus:ring-white/30`}
            placeholder="Enter dojo address"
            aria-label="Dojo address"
          />
        </div>
      </div>
    </div>
  )

  const renderBillingSettings = () => (
    <div className="space-y-6">
      <h3 className={`${themeConfig.text} text-xl font-bold mb-4`}>Billing & Subscription</h3>
      
      <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
        <h4 className={`${themeConfig.text} text-lg font-semibold mb-4`}>Current Plan: Pro</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block ${themeConfig.text} text-sm font-medium mb-2`}>Card Holder</label>
            <input
              type="text"
              value={settings.billing.cardHolder}
              className={`w-full px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl border ${themeConfig.border} focus:outline-none focus:ring-2 focus:ring-white/30`}
              readOnly
              aria-label="Card holder name"
            />
          </div>
          
          <div>
            <label className={`block ${themeConfig.text} text-sm font-medium mb-2`}>Card Number</label>
            <input
              type="text"
              value={settings.billing.cardNumber}
              className={`w-full px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl border ${themeConfig.border} focus:outline-none focus:ring-2 focus:ring-white/30`}
              readOnly
              aria-label="Card number"
            />
          </div>
        </div>
        
        <div className="mt-6 flex space-x-4">
          <button className={`px-6 py-3 ${themeConfig.activeButton} text-white rounded-xl hover:opacity-90 transition-opacity`}>
            Update Payment Method
          </button>
          <button className={`px-6 py-3 ${themeConfig.button} rounded-xl border ${themeConfig.border} hover:bg-white/10 transition-colors`}>
            View Billing History
          </button>
        </div>
      </div>
    </div>
  )

  const renderBrandingSettings = () => (
    <div className="space-y-6">
      <h3 className={`${themeConfig.text} text-xl font-bold mb-4`}>Branding</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <h4 className={`${themeConfig.text} text-lg font-semibold mb-4`}>Logo</h4>
          <div className="border-2 border-dashed border-white/30 rounded-xl p-8 text-center">
            <div className="text-6xl mb-4">🥋</div>
            <p className={`${themeConfig.textSecondary} mb-4`}>Upload your dojo logo</p>
            <button className={`px-6 py-3 ${themeConfig.activeButton} text-white rounded-xl hover:opacity-90 transition-opacity`}>
              Choose File
            </button>
          </div>
        </div>
        
        <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <h4 className={`${themeConfig.text} text-lg font-semibold mb-4`}>Dojo Photos</h4>
          <div className="border-2 border-dashed border-white/30 rounded-xl p-8 text-center">
            <div className="text-6xl mb-4">📸</div>
            <p className={`${themeConfig.textSecondary} mb-4`}>Upload photos of your dojo</p>
            <button className={`px-6 py-3 ${themeConfig.activeButton} text-white rounded-xl hover:opacity-90 transition-opacity`}>
              Add Photos
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const renderUsersSettings = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className={`${themeConfig.text} text-xl font-bold`}>Users & Staff</h3>
        <button className={`px-6 py-3 ${themeConfig.activeButton} text-white rounded-xl hover:opacity-90 transition-opacity`}>
          Add User
        </button>
      </div>
      
      <div className="space-y-4">
        {users.map(user => (
          <div key={user.id} className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border} flex items-center justify-between`}>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                {user.name.charAt(0)}
              </div>
              <div>
                <h4 className={`${themeConfig.text} font-semibold`}>{user.name}</h4>
                <p className={`${themeConfig.textSecondary} text-sm`}>{user.email}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                user.role === 'owner' ? 'bg-purple-500/20 text-purple-300' :
                user.role === 'instructor' ? 'bg-blue-500/20 text-blue-300' :
                'bg-gray-500/20 text-gray-300'
              }`}>
                {user.role}
              </span>
              
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                user.status === 'active' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {user.status}
              </span>
              
              <button className={`px-4 py-2 ${themeConfig.button} rounded-lg border ${themeConfig.border} hover:bg-white/10 transition-colors text-sm`}>
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderLocationsSettings = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className={`${themeConfig.text} text-xl font-bold`}>Locations</h3>
        <button className={`px-6 py-3 ${themeConfig.activeButton} text-white rounded-xl hover:opacity-90 transition-opacity`}>
          Add Location
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {locations.map(location => (
          <div key={location.id} className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
            <div className="flex justify-between items-start mb-4">
              <h4 className={`${themeConfig.text} text-lg font-semibold`}>{location.name}</h4>
              <button className={`px-4 py-2 ${themeConfig.button} rounded-lg border ${themeConfig.border} hover:bg-white/10 transition-colors text-sm`}>
                Edit
              </button>
            </div>
            
            <p className={`${themeConfig.textSecondary} text-sm mb-3`}>{location.address}</p>
            <p className={`${themeConfig.text} text-sm mb-4`}>Capacity: {location.capacity} students</p>
            
            <div>
              <p className={`${themeConfig.text} text-sm font-medium mb-2`}>Facilities:</p>
              <div className="flex flex-wrap gap-2">
                {location.facilities.map((facility, index) => (
                  <span key={index} className="px-3 py-1 bg-white/10 rounded-full text-xs text-white">
                    {facility}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderClassTypesSettings = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className={`${themeConfig.text} text-xl font-bold`}>Class Types</h3>
        <button className={`px-6 py-3 ${themeConfig.activeButton} text-white rounded-xl hover:opacity-90 transition-opacity`}>
          Add Class Type
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {classTypes.map(classType => (
          <div key={classType.id} className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full bg-${classType.color}-500`}></div>
                <h4 className={`${themeConfig.text} text-lg font-semibold`}>{classType.name}</h4>
              </div>
              <button className={`px-4 py-2 ${themeConfig.button} rounded-lg border ${themeConfig.border} hover:bg-white/10 transition-colors text-sm`}>
                Edit
              </button>
            </div>
            
            <p className={`${themeConfig.textSecondary} text-sm mb-4`}>{classType.description}</p>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className={`${themeConfig.text} font-medium`}>Duration:</span>
                <p className={`${themeConfig.textSecondary}`}>{classType.duration} minutes</p>
              </div>
              <div>
                <span className={`${themeConfig.text} font-medium`}>Max Students:</span>
                <p className={`${themeConfig.textSecondary}`}>{classType.maxStudents}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderRankSettings = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className={`${themeConfig.text} text-xl font-bold`}>Rank System</h3>
        <button className={`px-6 py-3 ${themeConfig.activeButton} text-white rounded-xl hover:opacity-90 transition-opacity`}>
          Add Rank Category
        </button>
      </div>
      
      {rankCategories.map(category => (
        <div key={category.id} className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className={`w-4 h-4 rounded-full bg-${category.color}-500`}></div>
              <h4 className={`${themeConfig.text} text-lg font-semibold`}>{category.name}</h4>
            </div>
            <button className={`px-4 py-2 ${themeConfig.button} rounded-lg border ${themeConfig.border} hover:bg-white/10 transition-colors text-sm`}>
              Add Rank
            </button>
          </div>
          
          <div className="space-y-4">
            {category.ranks.map(rank => (
              <div key={rank.id} className="bg-white/5 p-4 rounded-xl">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full bg-${rank.color}-500 border-2 border-white`}></div>
                    <h5 className={`${themeConfig.text} font-medium`}>{rank.name}</h5>
                  </div>
                  <button className={`px-3 py-1 ${themeConfig.button} rounded-lg border ${themeConfig.border} hover:bg-white/10 transition-colors text-xs`}>
                    Edit Requirements
                  </button>
                </div>
                
                <div className="ml-6 space-y-2">
                  {rank.requirements.map(req => (
                    <div key={req.id} className="flex items-center space-x-2 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        req.type === 'technique' ? 'bg-blue-500/20 text-blue-300' :
                        req.type === 'time' ? 'bg-green-500/20 text-green-300' :
                        req.type === 'knowledge' ? 'bg-purple-500/20 text-purple-300' :
                        'bg-orange-500/20 text-orange-300'
                      }`}>
                        {req.type}
                      </span>
                      <span className={`${themeConfig.text}`}>{req.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  const renderContent = () => {
    switch (activeSection) {
      case 'general': return renderGeneralSettings()
      case 'billing': return renderBillingSettings()
      case 'branding': return renderBrandingSettings()
      case 'users': return renderUsersSettings()
      case 'locations': return renderLocationsSettings()
      case 'classtypes': return renderClassTypesSettings()
      case 'ranks': return renderRankSettings()
      default: return renderGeneralSettings()
    }
  }

  return (
    <div className="space-y-6 h-full">
      {/* Header */}
      <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
        <h1 className={`${themeConfig.text} text-2xl font-bold mb-2`}>Dojo Administration</h1>
        <p className={`${themeConfig.textSecondary}`}>
          Configure your dojo settings, manage staff, and customize your martial arts management system.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full min-h-0">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className={`${themeConfig.card} p-4 rounded-xl border ${themeConfig.border} sticky top-0`}>
            <nav className="space-y-2">
              {sections.map(section => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-colors flex items-center space-x-3 ${
                    activeSection === section.id 
                      ? `${themeConfig.activeButton} text-white` 
                      : `${themeConfig.button} border ${themeConfig.border} hover:bg-white/10`
                  }`}
                >
                  <span className="text-lg">{section.icon}</span>
                  <span className="font-medium">{section.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 min-h-0">
          <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border} h-full overflow-y-auto`}>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DojoAdmin
