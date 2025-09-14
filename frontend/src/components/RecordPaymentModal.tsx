import React, { useState, useEffect } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import VirtualCreditCardTerminal from './VirtualCreditCardTerminal'

interface Student {
  id: string
  name: string
  balance: number
  programs: string[]
}

interface PaymentRecord {
  id: string
  studentId: string
  amount: number
  method: 'cash' | 'check' | 'credit_card' | 'debit_card' | 'bank_transfer' | 'other'
  reference?: string
  notes?: string
  timestamp: Date
}

interface RecordPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  onPaymentRecorded?: (payment: PaymentRecord) => void
  preSelectedStudent?: Student
}

const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  onPaymentRecorded,
  preSelectedStudent
}) => {
  const { themeConfig } = useTheme()
  const [showTerminal, setShowTerminal] = useState(false)
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(preSelectedStudent || null)
  const [searchQuery, setSearchQuery] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentRecord['method']>('credit_card')
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  
  // Mock student data - replace with API call
  const [students] = useState<Student[]>([
    { id: '1', name: 'John Smith', balance: 150.00, programs: ['Karate Kids'] },
    { id: '2', name: 'Sarah Johnson', balance: 200.00, programs: ['Teen Taekwondo'] },
    { id: '3', name: 'Mike Chen', balance: 0, programs: ['Adult BJJ'] },
    { id: '4', name: 'Emily Davis', balance: 75.00, programs: ['Little Dragons'] },
  ])

  // Filter students based on search
  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Reset form when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedStudent(preSelectedStudent || null)
      setAmount('')
      setReference('')
      setNotes('')
      setShowSuccess(false)
      setShowTerminal(false)
    }
  }, [isOpen, preSelectedStudent])

  // Handle payment submission from terminal
  const handleTerminalPayment = (cardData: any, amount: number) => {
    setShowTerminal(false)
    setAmount(amount.toString())
    setReference(`****${cardData.cardNumber.slice(-4)}`)
    handlePaymentSubmit()
  }

  // Handle form submission
  const handlePaymentSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    
    if (!selectedStudent || !amount) return
    
    setIsProcessing(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const payment: PaymentRecord = {
        id: Date.now().toString(),
        studentId: selectedStudent.id,
        amount: parseFloat(amount),
        method: paymentMethod,
        reference,
        notes,
        timestamp: new Date()
      }
      
      onPaymentRecorded?.(payment)
      setShowSuccess(true)
      
      // Auto close after success
      setTimeout(() => {
        onClose()
      }, 2000)
    } catch (error) {
      console.error('Payment processing failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  // Show virtual terminal if requested
  if (showTerminal) {
    return (
      <VirtualCreditCardTerminal
        onPaymentSubmit={handleTerminalPayment}
        onClose={() => setShowTerminal(false)}
        amount={parseFloat(amount) || selectedStudent?.balance || 0}
        studentName={selectedStudent?.name}
      />
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`${themeConfig.background} rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        {/* Header */}
        <div className={`${themeConfig.card} p-6 border-b ${themeConfig.border}`}>
          <div className="flex justify-between items-center">
            <h2 className={`text-2xl font-bold ${themeConfig.text}`}>
              Record Payment
            </h2>
            <button
              onClick={onClose}
              className={`${themeConfig.text} hover:${themeConfig.activeText} text-2xl`}
            >
              ×
            </button>
          </div>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="p-6">
            <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-6 text-center">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-green-400 text-xl font-semibold mb-2">
                Payment Recorded Successfully!
              </h3>
              <p className={themeConfig.secondaryText}>
                ${amount} payment for {selectedStudent?.name} has been processed.
              </p>
            </div>
          </div>
        )}

        {/* Main Form */}
        {!showSuccess && (
          <form onSubmit={handlePaymentSubmit} className="p-6 space-y-6">
            {/* Student Selection */}
            <div>
              <label className={`block ${themeConfig.text} font-semibold mb-2`}>
                Select Student
              </label>
              {!selectedStudent ? (
                <>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full px-4 py-2 mb-3 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                    placeholder="Search students..."
                  />
                  <div className={`max-h-48 overflow-y-auto space-y-2 ${themeConfig.card} rounded-lg p-2`}>
                    {filteredStudents.map(student => (
                      <button
                        key={student.id}
                        type="button"
                        onClick={() => {
                          setSelectedStudent(student)
                          setAmount(student.balance.toString())
                        }}
                        className={`w-full text-left px-4 py-3 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} rounded-lg transition-colors`}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className={`font-semibold ${themeConfig.text}`}>
                              {student.name}
                            </p>
                            <p className={`text-sm ${themeConfig.secondaryText}`}>
                              {student.programs.join(', ')}
                            </p>
                          </div>
                          {student.balance > 0 && (
                            <span className="text-yellow-400 font-semibold">
                              ${student.balance.toFixed(2)} due
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className={`${themeConfig.card} p-4 rounded-lg border ${themeConfig.border}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className={`font-semibold ${themeConfig.text}`}>
                        {selectedStudent.name}
                      </p>
                      <p className={`text-sm ${themeConfig.secondaryText}`}>
                        {selectedStudent.programs.join(', ')}
                      </p>
                      {selectedStudent.balance > 0 && (
                        <p className="text-yellow-400 text-sm mt-1">
                          Outstanding balance: ${selectedStudent.balance.toFixed(2)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(null)}
                      className={`${themeConfig.secondaryText} hover:${themeConfig.text}`}
                    >
                      Change
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div>
              <label className={`block ${themeConfig.text} font-semibold mb-2`}>
                Payment Method
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { value: 'credit_card', label: '💳 Credit Card', icon: '💳' },
                  { value: 'debit_card', label: '💳 Debit Card', icon: '💳' },
                  { value: 'cash', label: '💵 Cash', icon: '💵' },
                  { value: 'check', label: '📝 Check', icon: '📝' },
                  { value: 'bank_transfer', label: '🏦 Bank Transfer', icon: '🏦' },
                  { value: 'other', label: '📋 Other', icon: '📋' }
                ].map(method => (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => setPaymentMethod(method.value as PaymentRecord['method'])}
                    className={`
                      px-4 py-3 rounded-lg border transition-all
                      ${paymentMethod === method.value
                        ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                        : `${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton}`
                      }
                    `}
                  >
                    <span className="text-2xl mb-1">{method.icon}</span>
                    <p className={`text-sm font-medium ${paymentMethod === method.value ? 'text-blue-400' : themeConfig.text}`}>
                      {method.label.split(' ')[1]}
                    </p>
                  </button>
                ))}
              </div>

              {/* Virtual Terminal Button for Card Payments */}
              {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
                <button
                  type="button"
                  onClick={() => setShowTerminal(true)}
                  className="mt-3 w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-4 py-3 rounded-lg font-semibold transition-all flex items-center justify-center space-x-2"
                >
                  <span>💳</span>
                  <span>Open Virtual Card Terminal</span>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded">
                    With Card Scanner
                  </span>
                </button>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className={`block ${themeConfig.text} font-semibold mb-2`}>
                Amount
              </label>
              <div className="relative">
                <span className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${themeConfig.secondaryText}`}>
                  $
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  placeholder="0.00"
                  required
                />
              </div>
              {selectedStudent && selectedStudent.balance > 0 && (
                <button
                  type="button"
                  onClick={() => setAmount(selectedStudent.balance.toString())}
                  className={`mt-2 text-sm ${themeConfig.secondaryText} hover:${themeConfig.text}`}
                >
                  Use outstanding balance (${selectedStudent.balance.toFixed(2)})
                </button>
              )}
            </div>

            {/* Reference Number */}
            {(paymentMethod === 'check' || paymentMethod === 'bank_transfer') && (
              <div>
                <label className={`block ${themeConfig.text} font-semibold mb-2`}>
                  {paymentMethod === 'check' ? 'Check Number' : 'Reference Number'}
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className={`w-full px-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                  placeholder={paymentMethod === 'check' ? 'Enter check number' : 'Enter reference number'}
                />
              </div>
            )}

            {/* Notes */}
            <div>
              <label className={`block ${themeConfig.text} font-semibold mb-2`}>
                Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={`w-full px-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
                rows={3}
                placeholder="Add any additional notes..."
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={!selectedStudent || !amount || isProcessing}
                className={`flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold transition-colors`}
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center">
                    <span className="animate-spin mr-2">⚪</span>
                    Processing...
                  </span>
                ) : (
                  'Record Payment'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className={`${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} px-6 py-3 rounded-lg font-semibold transition-colors`}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default RecordPaymentModal