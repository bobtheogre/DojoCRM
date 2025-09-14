import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import PhotoCapture from './PhotoCapture'

export interface Guardian {
  id?: string
  firstName: string
  lastName: string
  relationship: 'mother' | 'father' | 'guardian' | 'grandparent' | 'other'
  email: string
  phone: string
  alternatePhone?: string
  address?: {
    street: string
    city: string
    state: string
    zipCode: string
  }
  isPrimary: boolean
  canPickup: boolean
  receiveNotifications: boolean
  notes?: string
  photoUrl?: string
  photoThumbnailUrl?: string
}

interface ParentGuardianFormProps {
  guardians: Guardian[]
  onGuardiansChange: (guardians: Guardian[]) => void
  isMinor?: boolean
}

const ParentGuardianForm: React.FC<ParentGuardianFormProps> = ({
  guardians,
  onGuardiansChange,
  isMinor = true
}) => {
  const { themeConfig } = useTheme()
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [guardianPhoto, setGuardianPhoto] = useState<string | null>(null)
  const [currentGuardian, setCurrentGuardian] = useState<Guardian>({
    firstName: '',
    lastName: '',
    relationship: 'mother',
    email: '',
    phone: '',
    isPrimary: guardians.length === 0,
    canPickup: true,
    receiveNotifications: true,
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    }
  })

  const relationshipOptions = [
    { value: 'mother', label: 'Mother' },
    { value: 'father', label: 'Father' },
    { value: 'guardian', label: 'Legal Guardian' },
    { value: 'grandparent', label: 'Grandparent' },
    { value: 'other', label: 'Other' }
  ]

  const handleAddGuardian = () => {
    if (currentGuardian.firstName && currentGuardian.lastName && currentGuardian.phone) {
      const newGuardians = [...guardians]

      const guardianWithPhoto = {
        ...currentGuardian,
        photoUrl: guardianPhoto || undefined,
        photoThumbnailUrl: guardianPhoto || undefined
      }

      if (editingIndex !== null) {
        newGuardians[editingIndex] = guardianWithPhoto
        setEditingIndex(null)
      } else {
        // If this is the first guardian or marked as primary, make others non-primary
        if (guardianWithPhoto.isPrimary) {
          newGuardians.forEach(g => g.isPrimary = false)
        }
        newGuardians.push({
          ...guardianWithPhoto,
          id: Date.now().toString()
        })
      }

      onGuardiansChange(newGuardians)
      resetForm()
    }
  }

  const handleEditGuardian = (index: number) => {
    const guardian = guardians[index]
    setCurrentGuardian(guardian)
    setGuardianPhoto(guardian.photoUrl || null)
    setEditingIndex(index)
    setShowAddForm(true)
  }

  const handleDeleteGuardian = (index: number) => {
    const newGuardians = guardians.filter((_, i) => i !== index)
    // If we deleted the primary contact and there are others, make the first one primary
    if (guardians[index].isPrimary && newGuardians.length > 0) {
      newGuardians[0].isPrimary = true
    }
    onGuardiansChange(newGuardians)
  }

  const handleSetPrimary = (index: number) => {
    const newGuardians = guardians.map((g, i) => ({
      ...g,
      isPrimary: i === index
    }))
    onGuardiansChange(newGuardians)
  }

  const resetForm = () => {
    setCurrentGuardian({
      firstName: '',
      lastName: '',
      relationship: 'mother',
      email: '',
      phone: '',
      isPrimary: guardians.length === 0,
      canPickup: true,
      receiveNotifications: true,
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: ''
      }
    })
    setGuardianPhoto(null)
    setShowAddForm(false)
    setEditingIndex(null)
  }

  const formatPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '')
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
    }
    return phone
  }

  return (
    <div className={`${themeConfig.card} p-6 rounded-xl border ${themeConfig.border}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className={`text-lg font-semibold ${themeConfig.text}`}>
            {isMinor ? 'Parent/Guardian Information' : 'Emergency Contacts'}
          </h3>
          <p className={`text-sm ${themeConfig.secondaryText} mt-1`}>
            {isMinor 
              ? 'Add parent or guardian contact information. At least one is required for minors.'
              : 'Add emergency contact information for this student.'}
          </p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 rounded-lg font-medium transition-colors"
          >
            + Add {isMinor ? 'Parent/Guardian' : 'Contact'}
          </button>
        )}
      </div>

      {/* List of existing guardians */}
      {guardians.length > 0 && !showAddForm && (
        <div className="space-y-3 mb-6">
          {guardians.map((guardian, index) => (
            <div
              key={guardian.id || index}
              className={`p-4 rounded-lg border ${
                guardian.isPrimary
                  ? 'bg-blue-500/10 border-blue-500/30'
                  : `${themeConfig.card} ${themeConfig.border}`
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-4">
                  {/* Guardian Photo */}
                  {guardian.photoUrl && (
                    <div className="flex-shrink-0">
                      <img
                        src={guardian.photoUrl}
                        alt={`${guardian.firstName} ${guardian.lastName}`}
                        className="w-16 h-16 rounded-full object-cover border-2 border-gray-300"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className={`font-semibold ${themeConfig.text}`}>
                      {guardian.firstName} {guardian.lastName}
                    </h4>
                    {guardian.isPrimary && (
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full">
                        Primary Contact
                      </span>
                    )}
                    <span className={`text-sm ${themeConfig.secondaryText} capitalize`}>
                      ({guardian.relationship})
                    </span>
                  </div>
                  
                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-2 text-sm ${themeConfig.secondaryText}`}>
                    <div>📱 {formatPhone(guardian.phone)}</div>
                    <div>📧 {guardian.email}</div>
                    {guardian.alternatePhone && (
                      <div>📞 Alt: {formatPhone(guardian.alternatePhone)}</div>
                    )}
                    {guardian.address?.street && (
                      <div className="md:col-span-2">
                        📍 {guardian.address.street}, {guardian.address.city}, {guardian.address.state} {guardian.address.zipCode}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4 mt-3 text-sm">
                    {guardian.canPickup && (
                      <span className="text-green-400">✓ Can pickup</span>
                    )}
                    {guardian.receiveNotifications && (
                      <span className="text-blue-400">✓ Receives notifications</span>
                    )}
                  </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {!guardian.isPrimary && guardians.length > 1 && (
                    <button
                      onClick={() => handleSetPrimary(index)}
                      className={`px-3 py-1 text-xs ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded`}
                    >
                      Set Primary
                    </button>
                  )}
                  <button
                    onClick={() => handleEditGuardian(index)}
                    className={`px-3 py-1 text-xs ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded`}
                  >
                    Edit
                  </button>
                  {(guardians.length > 1 || !guardian.isPrimary) && (
                    <button
                      onClick={() => handleDeleteGuardian(index)}
                      className="px-3 py-1 text-xs bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 rounded"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className={`${themeConfig.card} p-4 rounded-lg border ${themeConfig.border}`}>
          <h4 className={`font-semibold ${themeConfig.text} mb-4`}>
            {editingIndex !== null ? 'Edit' : 'Add'} {isMinor ? 'Parent/Guardian' : 'Emergency Contact'}
          </h4>

          {/* Photo Capture Section */}
          <div className="mb-6 flex justify-center">
            <PhotoCapture
              currentPhotoUrl={guardianPhoto || undefined}
              onPhotoCapture={(photoData) => setGuardianPhoto(photoData)}
              onPhotoRemove={() => setGuardianPhoto(null)}
              label={`${currentGuardian.relationship === 'mother' ? 'Mother' :
                      currentGuardian.relationship === 'father' ? 'Father' :
                      'Guardian'} Photo`}
              circular={true}
              className="max-w-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name Fields */}
            <div>
              <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-1`}>
                First Name *
              </label>
              <input
                type="text"
                value={currentGuardian.firstName}
                onChange={(e) => setCurrentGuardian({...currentGuardian, firstName: e.target.value})}
                className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                required
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-1`}>
                Last Name *
              </label>
              <input
                type="text"
                value={currentGuardian.lastName}
                onChange={(e) => setCurrentGuardian({...currentGuardian, lastName: e.target.value})}
                className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                required
              />
            </div>

            {/* Relationship */}
            <div>
              <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-1`}>
                Relationship *
              </label>
              <select
                value={currentGuardian.relationship}
                onChange={(e) => setCurrentGuardian({...currentGuardian, relationship: e.target.value as Guardian['relationship']})}
                className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
              >
                {relationshipOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Contact Information */}
            <div>
              <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-1`}>
                Primary Phone *
              </label>
              <input
                type="tel"
                value={currentGuardian.phone}
                onChange={(e) => setCurrentGuardian({...currentGuardian, phone: e.target.value})}
                className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                placeholder="(555) 123-4567"
                required
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-1`}>
                Alternate Phone
              </label>
              <input
                type="tel"
                value={currentGuardian.alternatePhone || ''}
                onChange={(e) => setCurrentGuardian({...currentGuardian, alternatePhone: e.target.value})}
                className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                placeholder="(555) 123-4567"
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-1`}>
                Email Address
              </label>
              <input
                type="email"
                value={currentGuardian.email}
                onChange={(e) => setCurrentGuardian({...currentGuardian, email: e.target.value})}
                className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                placeholder="parent@example.com"
              />
            </div>
          </div>

          {/* Address Section */}
          <div className="mt-4">
            <h5 className={`font-medium ${themeConfig.text} mb-2`}>Address (Optional)</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={currentGuardian.address?.street || ''}
                  onChange={(e) => setCurrentGuardian({
                    ...currentGuardian,
                    address: {...currentGuardian.address!, street: e.target.value}
                  })}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  placeholder="Street Address"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={currentGuardian.address?.city || ''}
                  onChange={(e) => setCurrentGuardian({
                    ...currentGuardian,
                    address: {...currentGuardian.address!, city: e.target.value}
                  })}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  placeholder="City"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentGuardian.address?.state || ''}
                  onChange={(e) => setCurrentGuardian({
                    ...currentGuardian,
                    address: {...currentGuardian.address!, state: e.target.value}
                  })}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  placeholder="State"
                  maxLength={2}
                />
                <input
                  type="text"
                  value={currentGuardian.address?.zipCode || ''}
                  onChange={(e) => setCurrentGuardian({
                    ...currentGuardian,
                    address: {...currentGuardian.address!, zipCode: e.target.value}
                  })}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  placeholder="ZIP"
                  maxLength={5}
                />
              </div>
            </div>
          </div>

          {/* Permissions */}
          <div className="mt-4 space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={currentGuardian.isPrimary}
                onChange={(e) => setCurrentGuardian({...currentGuardian, isPrimary: e.target.checked})}
                className="rounded"
                disabled={guardians.length === 0}
              />
              <span className={`text-sm ${themeConfig.text}`}>Primary Contact</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={currentGuardian.canPickup}
                onChange={(e) => setCurrentGuardian({...currentGuardian, canPickup: e.target.checked})}
                className="rounded"
              />
              <span className={`text-sm ${themeConfig.text}`}>Authorized to pick up student</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={currentGuardian.receiveNotifications}
                onChange={(e) => setCurrentGuardian({...currentGuardian, receiveNotifications: e.target.checked})}
                className="rounded"
              />
              <span className={`text-sm ${themeConfig.text}`}>Receive notifications (email/SMS)</span>
            </label>
          </div>

          {/* Notes */}
          <div className="mt-4">
            <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-1`}>
              Additional Notes
            </label>
            <textarea
              value={currentGuardian.notes || ''}
              onChange={(e) => setCurrentGuardian({...currentGuardian, notes: e.target.value})}
              className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
              rows={2}
              placeholder="Any special instructions or notes..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleAddGuardian}
              className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30 rounded-lg font-medium transition-colors"
            >
              {editingIndex !== null ? 'Update' : 'Add'} {isMinor ? 'Guardian' : 'Contact'}
            </button>
            <button
              onClick={resetForm}
              className={`px-4 py-2 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg font-medium transition-colors`}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Validation Message */}
      {isMinor && guardians.length === 0 && !showAddForm && (
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <p className="text-yellow-300 text-sm">
            ⚠️ At least one parent or guardian is required for minor students.
          </p>
        </div>
      )}
    </div>
  )
}

export default ParentGuardianForm