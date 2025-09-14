import React, { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { type Lead } from '../data/mockLeads'

interface ConversionStep {
  id: string
  title: string
  description: string
  icon: string
  completed: boolean
  required: boolean
}

interface LeadConversionModalProps {
  isOpen: boolean
  lead: Lead | null
  onClose: () => void
  onConvert: (studentData: any) => void
}

const LeadConversionModal: React.FC<LeadConversionModalProps> = ({
  isOpen,
  lead,
  onClose,
  onConvert
}) => {
  const { themeConfig } = useTheme()
  const [currentStep, setCurrentStep] = useState(0)
  const [conversionSteps, setConversionSteps] = useState<ConversionStep[]>([
    {
      id: 'verify',
      title: 'Verify Information',
      description: 'Confirm lead contact details',
      icon: '✅',
      completed: false,
      required: true
    },
    {
      id: 'program',
      title: 'Select Program',
      description: 'Choose enrollment program',
      icon: '🥋',
      completed: false,
      required: true
    },
    {
      id: 'payment',
      title: 'Payment Setup',
      description: 'Configure payment method',
      icon: '💳',
      completed: false,
      required: true
    },
    {
      id: 'documents',
      title: 'Documents',
      description: 'Complete required forms',
      icon: '📄',
      completed: false,
      required: true
    },
    {
      id: 'confirm',
      title: 'Confirmation',
      description: 'Review and confirm',
      icon: '🎉',
      completed: false,
      required: true
    }
  ])

  const [studentData, setStudentData] = useState({
    firstName: lead?.firstName || '',
    lastName: lead?.lastName || '',
    email: lead?.email || '',
    phone: lead?.phone || '',
    dateOfBirth: lead?.dateOfBirth || '',
    address: lead?.address || {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    },
    selectedProgram: '',
    beltRank: 'white',
    startDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'credit_card',
    monthlyFee: 0,
    registrationFee: 50,
    agreedToTerms: false,
    waiverSigned: false,
    photoRelease: false
  })

  const programs = [
    { id: '1', name: 'Little Dragons (4-6 years)', price: 99 },
    { id: '2', name: 'Kids Karate (7-12 years)', price: 129 },
    { id: '3', name: 'Teen Taekwondo (13-17 years)', price: 149 },
    { id: '4', name: 'Adult Brazilian Jiu-Jitsu', price: 169 },
    { id: '5', name: 'Family Package', price: 299 }
  ]

  if (!isOpen || !lead) return null

  const handleNextStep = () => {
    const newSteps = [...conversionSteps]
    newSteps[currentStep].completed = true
    setConversionSteps(newSteps)
    
    if (currentStep < conversionSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleConvert = () => {
    // Validate all required steps are completed
    const allRequiredComplete = conversionSteps
      .filter(step => step.required)
      .every(step => step.completed || currentStep === conversionSteps.length - 1)
    
    if (allRequiredComplete) {
      onConvert({
        ...studentData,
        leadId: lead.id,
        conversionDate: new Date().toISOString()
      })
      onClose()
    }
  }

  const renderStepContent = () => {
    switch (conversionSteps[currentStep].id) {
      case 'verify':
        return (
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
              Verify Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  First Name
                </label>
                <input
                  type="text"
                  value={studentData.firstName}
                  onChange={(e) => setStudentData({...studentData, firstName: e.target.value})}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  Last Name
                </label>
                <input
                  type="text"
                  value={studentData.lastName}
                  onChange={(e) => setStudentData({...studentData, lastName: e.target.value})}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  Email
                </label>
                <input
                  type="email"
                  value={studentData.email}
                  onChange={(e) => setStudentData({...studentData, email: e.target.value})}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  Phone
                </label>
                <input
                  type="tel"
                  value={studentData.phone}
                  onChange={(e) => setStudentData({...studentData, phone: e.target.value})}
                  className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={studentData.dateOfBirth}
                  onChange={(e) => setStudentData({...studentData, dateOfBirth: e.target.value})}
                  className={`w-full px-3 py-2 ${themeConfig.dateInput} ${themeConfig.border} rounded-lg`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                  Start Date
                </label>
                <input
                  type="date"
                  value={studentData.startDate}
                  onChange={(e) => setStudentData({...studentData, startDate: e.target.value})}
                  className={`w-full px-3 py-2 ${themeConfig.dateInput} ${themeConfig.border} rounded-lg`}
                />
              </div>
            </div>
            
            <div className="mt-6">
              <h4 className={`text-md font-semibold ${themeConfig.text} mb-3`}>Address</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <input
                    type="text"
                    placeholder="Street Address"
                    value={studentData.address.street}
                    onChange={(e) => setStudentData({
                      ...studentData,
                      address: {...studentData.address, street: e.target.value}
                    })}
                    className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="City"
                    value={studentData.address.city}
                    onChange={(e) => setStudentData({
                      ...studentData,
                      address: {...studentData.address, city: e.target.value}
                    })}
                    className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="State"
                    value={studentData.address.state}
                    onChange={(e) => setStudentData({
                      ...studentData,
                      address: {...studentData.address, state: e.target.value}
                    })}
                    className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  />
                  <input
                    type="text"
                    placeholder="ZIP"
                    value={studentData.address.zipCode}
                    onChange={(e) => setStudentData({
                      ...studentData,
                      address: {...studentData.address, zipCode: e.target.value}
                    })}
                    className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h4 className={`text-md font-semibold ${themeConfig.text} mb-3`}>Emergency Contact</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <input
                    type="text"
                    placeholder="Contact Name"
                    value={studentData.emergencyContact.name}
                    onChange={(e) => setStudentData({
                      ...studentData,
                      emergencyContact: {...studentData.emergencyContact, name: e.target.value}
                    })}
                    className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  />
                </div>
                <div>
                  <input
                    type="tel"
                    placeholder="Contact Phone"
                    value={studentData.emergencyContact.phone}
                    onChange={(e) => setStudentData({
                      ...studentData,
                      emergencyContact: {...studentData.emergencyContact, phone: e.target.value}
                    })}
                    className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Relationship"
                    value={studentData.emergencyContact.relationship}
                    onChange={(e) => setStudentData({
                      ...studentData,
                      emergencyContact: {...studentData.emergencyContact, relationship: e.target.value}
                    })}
                    className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 'program':
        return (
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
              Select Training Program
            </h3>
            <div className="space-y-3">
              {programs.map(program => (
                <div
                  key={program.id}
                  onClick={() => setStudentData({
                    ...studentData,
                    selectedProgram: program.id,
                    monthlyFee: program.price
                  })}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    studentData.selectedProgram === program.id
                      ? 'bg-blue-500/20 border-blue-500'
                      : `${themeConfig.card} ${themeConfig.border} hover:bg-white/10`
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className={`font-semibold ${themeConfig.text}`}>{program.name}</h4>
                      <p className={`text-sm ${themeConfig.secondaryText} mt-1`}>
                        Perfect for {program.name.includes('Little') ? 'young beginners' :
                                     program.name.includes('Kids') ? 'children' :
                                     program.name.includes('Teen') ? 'teenagers' :
                                     program.name.includes('Family') ? 'the whole family' : 'adults'}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${themeConfig.text}`}>
                        ${program.price}
                      </div>
                      <div className={`text-sm ${themeConfig.secondaryText}`}>per month</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6">
              <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                Current Belt Rank
              </label>
              <select
                value={studentData.beltRank}
                onChange={(e) => setStudentData({...studentData, beltRank: e.target.value})}
                className={`w-full px-3 py-2 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
              >
                <option value="white">White Belt (Beginner)</option>
                <option value="yellow">Yellow Belt</option>
                <option value="orange">Orange Belt</option>
                <option value="green">Green Belt</option>
                <option value="blue">Blue Belt</option>
                <option value="purple">Purple Belt</option>
                <option value="brown">Brown Belt</option>
                <option value="black">Black Belt</option>
              </select>
            </div>
          </div>
        )

      case 'payment':
        return (
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
              Payment Setup
            </h3>
            
            <div className={`${themeConfig.card} p-4 rounded-lg border ${themeConfig.border}`}>
              <h4 className={`font-semibold ${themeConfig.text} mb-3`}>Fees Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className={themeConfig.secondaryText}>Registration Fee (one-time)</span>
                  <span className={themeConfig.text}>${studentData.registrationFee}</span>
                </div>
                <div className="flex justify-between">
                  <span className={themeConfig.secondaryText}>Monthly Tuition</span>
                  <span className={themeConfig.text}>${studentData.monthlyFee}</span>
                </div>
                <div className="border-t border-gray-700 pt-2">
                  <div className="flex justify-between font-semibold">
                    <span className={themeConfig.text}>Due Today</span>
                    <span className="text-green-400">
                      ${studentData.registrationFee + studentData.monthlyFee}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium ${themeConfig.secondaryText} mb-2`}>
                Payment Method
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { value: 'credit_card', label: '💳 Credit Card', desc: 'Auto-pay enabled' },
                  { value: 'debit_card', label: '💳 Debit Card', desc: 'Auto-pay enabled' },
                  { value: 'bank_transfer', label: '🏦 Bank Transfer', desc: 'ACH transfer' },
                  { value: 'cash', label: '💵 Cash', desc: 'Pay at front desk' }
                ].map(method => (
                  <div
                    key={method.value}
                    onClick={() => setStudentData({...studentData, paymentMethod: method.value})}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      studentData.paymentMethod === method.value
                        ? 'bg-blue-500/20 border-blue-500'
                        : `${themeConfig.card} ${themeConfig.border} hover:bg-white/10`
                    }`}
                  >
                    <div className="font-medium">{method.label}</div>
                    <div className={`text-sm ${themeConfig.secondaryText}`}>{method.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {(studentData.paymentMethod === 'credit_card' || studentData.paymentMethod === 'debit_card') && (
              <div className={`mt-4 p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <p className={`${themeConfig.secondaryText} text-sm`}>
                  💳 Card details will be collected securely after enrollment confirmation.
                  Auto-pay will be set up for monthly tuition on the 1st of each month.
                </p>
              </div>
            )}

            <div className="mt-6">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 rounded"
                  checked={studentData.agreedToTerms}
                  onChange={(e) => setStudentData({...studentData, agreedToTerms: e.target.checked})}
                />
                <span className={`text-sm ${themeConfig.secondaryText}`}>
                  I agree to the monthly auto-payment terms and understand that I can cancel
                  with 30 days written notice.
                </span>
              </label>
            </div>
          </div>
        )

      case 'documents':
        return (
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
              Required Documents
            </h3>
            
            <div className="space-y-3">
              <div className={`p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 rounded"
                    checked={studentData.waiverSigned}
                    onChange={(e) => setStudentData({...studentData, waiverSigned: e.target.checked})}
                  />
                  <div className="flex-1">
                    <h4 className={`font-medium ${themeConfig.text}`}>
                      📄 Liability Waiver & Release
                    </h4>
                    <p className={`text-sm ${themeConfig.secondaryText} mt-1`}>
                      Required for participation in all activities
                    </p>
                    <button className="mt-2 text-sm text-blue-400 hover:text-blue-300">
                      View Document →
                    </button>
                  </div>
                </div>
              </div>

              <div className={`p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 rounded"
                    checked={studentData.photoRelease}
                    onChange={(e) => setStudentData({...studentData, photoRelease: e.target.checked})}
                  />
                  <div className="flex-1">
                    <h4 className={`font-medium ${themeConfig.text}`}>
                      📸 Photo/Video Release
                    </h4>
                    <p className={`text-sm ${themeConfig.secondaryText} mt-1`}>
                      Optional - Allows us to use photos for promotional purposes
                    </p>
                    <button className="mt-2 text-sm text-blue-400 hover:text-blue-300">
                      View Document →
                    </button>
                  </div>
                </div>
              </div>

              <div className={`p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className={`font-medium ${themeConfig.text}`}>
                      🏥 Medical Information Form
                    </h4>
                    <p className={`text-sm ${themeConfig.secondaryText} mt-1`}>
                      List any medical conditions or allergies
                    </p>
                  </div>
                  <button className="px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 rounded-lg text-sm">
                    Fill Out
                  </button>
                </div>
              </div>

              <div className={`p-4 ${themeConfig.card} rounded-lg border ${themeConfig.border}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className={`font-medium ${themeConfig.text}`}>
                      📋 Student Handbook
                    </h4>
                    <p className={`text-sm ${themeConfig.secondaryText} mt-1`}>
                      Rules, policies, and expectations
                    </p>
                  </div>
                  <span className="text-sm text-green-400">✓ Acknowledged</span>
                </div>
              </div>
            </div>

            <div className={`mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg`}>
              <p className={`text-sm text-yellow-300`}>
                ⚠️ All required documents must be completed before the student can participate in classes.
              </p>
            </div>
          </div>
        )

      case 'confirm':
        const selectedProgramData = programs.find(p => p.id === studentData.selectedProgram)
        return (
          <div className="space-y-4">
            <h3 className={`text-lg font-semibold ${themeConfig.text} mb-4`}>
              Review & Confirm Enrollment
            </h3>
            
            <div className={`${themeConfig.card} p-4 rounded-lg border ${themeConfig.border}`}>
              <h4 className={`font-semibold ${themeConfig.text} mb-3`}>Student Information</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className={themeConfig.secondaryText}>Name:</span>
                  <span className={`ml-2 ${themeConfig.text}`}>
                    {studentData.firstName} {studentData.lastName}
                  </span>
                </div>
                <div>
                  <span className={themeConfig.secondaryText}>Email:</span>
                  <span className={`ml-2 ${themeConfig.text}`}>{studentData.email}</span>
                </div>
                <div>
                  <span className={themeConfig.secondaryText}>Phone:</span>
                  <span className={`ml-2 ${themeConfig.text}`}>{studentData.phone}</span>
                </div>
                <div>
                  <span className={themeConfig.secondaryText}>Start Date:</span>
                  <span className={`ml-2 ${themeConfig.text}`}>
                    {new Date(studentData.startDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className={`${themeConfig.card} p-4 rounded-lg border ${themeConfig.border}`}>
              <h4 className={`font-semibold ${themeConfig.text} mb-3`}>Program & Payment</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className={themeConfig.secondaryText}>Program:</span>
                  <span className={`ml-2 ${themeConfig.text}`}>
                    {selectedProgramData?.name}
                  </span>
                </div>
                <div>
                  <span className={themeConfig.secondaryText}>Belt Rank:</span>
                  <span className={`ml-2 ${themeConfig.text} capitalize`}>
                    {studentData.beltRank} Belt
                  </span>
                </div>
                <div>
                  <span className={themeConfig.secondaryText}>Monthly Fee:</span>
                  <span className={`ml-2 ${themeConfig.text}`}>${studentData.monthlyFee}</span>
                </div>
                <div>
                  <span className={themeConfig.secondaryText}>Payment Method:</span>
                  <span className={`ml-2 ${themeConfig.text} capitalize`}>
                    {studentData.paymentMethod.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>

            <div className={`${themeConfig.card} p-4 rounded-lg border ${themeConfig.border}`}>
              <h4 className={`font-semibold ${themeConfig.text} mb-3`}>Documents Status</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className={studentData.waiverSigned ? '✅' : '⭕'}</span>
                  <span className={`text-sm ${themeConfig.text}`}>Liability Waiver</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={studentData.photoRelease ? '✅' : '⭕'}</span>
                  <span className={`text-sm ${themeConfig.text}`}>Photo Release (Optional)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✅</span>
                  <span className={`text-sm ${themeConfig.text}`}>Medical Information</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✅</span>
                  <span className={`text-sm ${themeConfig.text}`}>Student Handbook</span>
                </div>
              </div>
            </div>

            <div className={`p-4 bg-green-500/10 border border-green-500/30 rounded-lg`}>
              <p className={`text-sm text-green-300 text-center`}>
                🎉 Ready to complete enrollment! Click "Convert to Student" to finalize.
              </p>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`${themeConfig.background} rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col`}>
        {/* Header */}
        <div className={`${themeConfig.card} p-6 border-b ${themeConfig.border}`}>
          <div className="flex justify-between items-center">
            <div>
              <h2 className={`text-2xl font-bold ${themeConfig.text}`}>
                Convert Lead to Student
              </h2>
              <p className={`${themeConfig.secondaryText} mt-1`}>
                Converting: {lead.firstName} {lead.lastName}
              </p>
            </div>
            <button
              onClick={onClose}
              className={`${themeConfig.text} hover:${themeConfig.activeText} text-2xl`}
            >
              ×
            </button>
          </div>
        </div>

        {/* Progress Steps */}
        <div className={`${themeConfig.card} p-4 border-b ${themeConfig.border}`}>
          <div className="flex justify-between">
            {conversionSteps.map((step, index) => (
              <div
                key={step.id}
                className={`flex items-center ${index < conversionSteps.length - 1 ? 'flex-1' : ''}`}
              >
                <div
                  className={`flex items-center cursor-pointer`}
                  onClick={() => index <= currentStep && setCurrentStep(index)}
                >
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-lg
                    ${index === currentStep ? 'bg-blue-500 text-white' :
                      index < currentStep ? 'bg-green-500 text-white' :
                      'bg-gray-700 text-gray-400'}
                  `}>
                    {index < currentStep ? '✓' : step.icon}
                  </div>
                  <div className="ml-3 hidden md:block">
                    <div className={`text-sm font-medium ${
                      index === currentStep ? themeConfig.text : themeConfig.secondaryText
                    }`}>
                      {step.title}
                    </div>
                  </div>
                </div>
                {index < conversionSteps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 ${
                    index < currentStep ? 'bg-green-500' : 'bg-gray-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {renderStepContent()}
        </div>

        {/* Footer Actions */}
        <div className={`${themeConfig.card} p-6 border-t ${themeConfig.border}`}>
          <div className="flex justify-between">
            <button
              onClick={handlePreviousStep}
              disabled={currentStep === 0}
              className={`px-6 py-2 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              ← Previous
            </button>
            
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className={`px-6 py-2 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg font-medium transition-colors`}
              >
                Cancel
              </button>
              
              {currentStep === conversionSteps.length - 1 ? (
                <button
                  onClick={handleConvert}
                  className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
                >
                  🎉 Convert to Student
                </button>
              ) : (
                <button
                  onClick={handleNextStep}
                  className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LeadConversionModal