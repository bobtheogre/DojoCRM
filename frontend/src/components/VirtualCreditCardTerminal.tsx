import React, { useState, useRef, useCallback } from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface CardData {
  cardNumber: string
  cardholderName: string
  expiryMonth: string
  expiryYear: string
  cvv: string
}

interface VirtualCreditCardTerminalProps {
  onPaymentSubmit: (cardData: CardData, amount: number) => void
  onClose: () => void
  amount?: number
  studentName?: string
}

const VirtualCreditCardTerminal: React.FC<VirtualCreditCardTerminalProps> = ({
  onPaymentSubmit,
  onClose,
  amount: initialAmount = 0,
  studentName = ''
}) => {
  const { themeConfig } = useTheme()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  const [amount, setAmount] = useState(initialAmount.toString())
  const [cardData, setCardData] = useState<CardData>({
    cardNumber: '',
    cardholderName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  })
  
  const [isProcessing, setIsProcessing] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)
  const [scanError, setScanError] = useState('')
  const [cardType, setCardType] = useState('')

  // Format card number with spaces
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s+/g, '').replace(/[^0-9]/g, '')
    const matches = cleaned.match(/.{1,4}/g)
    return matches ? matches.join(' ') : cleaned
  }

  // Detect card type based on number
  const detectCardType = (number: string) => {
    const cleaned = number.replace(/\s+/g, '')
    if (cleaned.startsWith('4')) return 'visa'
    if (cleaned.startsWith('5')) return 'mastercard'
    if (cleaned.startsWith('3')) return 'amex'
    if (cleaned.startsWith('6')) return 'discover'
    return ''
  }

  // Validate card number using Luhn algorithm
  const validateCardNumber = (number: string) => {
    const cleaned = number.replace(/\s+/g, '')
    if (cleaned.length < 13 || cleaned.length > 19) return false
    
    let sum = 0
    let isEven = false
    
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i], 10)
      
      if (isEven) {
        digit *= 2
        if (digit > 9) digit -= 9
      }
      
      sum += digit
      isEven = !isEven
    }
    
    return sum % 10 === 0
  }

  // Handle card number input
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value)
    if (formatted.replace(/\s+/g, '').length <= 19) {
      setCardData({ ...cardData, cardNumber: formatted })
      setCardType(detectCardType(formatted))
    }
  }

  // Handle expiry date input
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '')
    
    if (value.length >= 2) {
      const month = value.substring(0, 2)
      const year = value.substring(2, 4)
      
      setCardData({
        ...cardData,
        expiryMonth: month,
        expiryYear: year
      })
      
      // Format display
      if (value.length > 2) {
        e.target.value = `${month}/${year}`
      }
    } else {
      setCardData({
        ...cardData,
        expiryMonth: value,
        expiryYear: ''
      })
    }
  }

  // Start camera for card scanning
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      
      setCameraStream(stream)
      setShowCamera(true)
      setScanError('')
    } catch (err) {
      setScanError('Unable to access camera. Please use manual entry.')
      console.error('Camera error:', err)
    }
  }

  // Stop camera
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop())
      setCameraStream(null)
    }
    setShowCamera(false)
  }

  // Capture image from camera
  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d')
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth
        canvasRef.current.height = videoRef.current.videoHeight
        context.drawImage(videoRef.current, 0, 0)
        
        // Get image data for processing
        canvasRef.current.toBlob((blob) => {
          if (blob) {
            processCardImage(blob)
          }
        })
        
        stopCamera()
      }
    }
  }

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processCardImage(file)
    }
  }

  // Process card image (mock OCR - in production, use real OCR service)
  const processCardImage = async (imageBlob: Blob) => {
    setIsProcessing(true)
    setScanError('')
    
    try {
      // In production, you would send this to an OCR service
      // For demo purposes, we'll simulate OCR with sample data
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Mock extracted data (in production, this would come from OCR)
      const mockExtractedData: CardData = {
        cardNumber: '4532 1234 5678 9012',
        cardholderName: 'JOHN DOE',
        expiryMonth: '12',
        expiryYear: '25',
        cvv: ''
      }
      
      setCardData(mockExtractedData)
      setCardType(detectCardType(mockExtractedData.cardNumber))
      
      // Show success message
      setScanError('Card details extracted successfully! Please verify and complete CVV.')
    } catch (err) {
      setScanError('Failed to extract card details. Please try again or enter manually.')
      console.error('OCR error:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  // Handle payment submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate card number
    if (!validateCardNumber(cardData.cardNumber)) {
      setScanError('Invalid card number')
      return
    }
    
    // Validate expiry
    const currentYear = new Date().getFullYear() % 100
    const currentMonth = new Date().getMonth() + 1
    const expYear = parseInt(cardData.expiryYear)
    const expMonth = parseInt(cardData.expiryMonth)
    
    if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
      setScanError('Card has expired')
      return
    }
    
    // Process payment
    setIsProcessing(true)
    
    // Simulate payment processing
    setTimeout(() => {
      onPaymentSubmit(cardData, parseFloat(amount))
      setIsProcessing(false)
    }, 2000)
  }

  // Get card type icon
  const getCardIcon = () => {
    switch (cardType) {
      case 'visa':
        return '💳 Visa'
      case 'mastercard':
        return '💳 Mastercard'
      case 'amex':
        return '💳 Amex'
      case 'discover':
        return '💳 Discover'
      default:
        return '💳'
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`${themeConfig.background} rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        {/* Header */}
        <div className={`${themeConfig.card} p-6 border-b ${themeConfig.border}`}>
          <div className="flex justify-between items-center">
            <h2 className={`text-2xl font-bold ${themeConfig.text}`}>
              Virtual Payment Terminal
            </h2>
            <button
              onClick={onClose}
              className={`${themeConfig.text} hover:${themeConfig.activeText} text-2xl`}
            >
              ×
            </button>
          </div>
          {studentName && (
            <p className={`mt-2 ${themeConfig.secondaryText}`}>
              Payment for: {studentName}
            </p>
          )}
        </div>

        {/* Camera View */}
        {showCamera && (
          <div className="relative p-6 bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full rounded-lg"
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-4">
              <button
                onClick={captureImage}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
              >
                📸 Capture Card
              </button>
              <button
                onClick={stopCamera}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-semibold"
              >
                ✕ Cancel
              </button>
            </div>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Amount */}
          <div>
            <label className={`block ${themeConfig.text} font-semibold mb-2`}>
              Amount
            </label>
            <div className="relative">
              <span className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${themeConfig.secondaryText} text-xl`}>
                $
              </span>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg text-lg font-semibold`}
                placeholder="0.00"
                required
              />
            </div>
          </div>

          {/* Card Scanning Options */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startCamera}
              className={`flex-1 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} px-4 py-3 rounded-lg font-medium transition-colors`}
              disabled={isProcessing}
            >
              📷 Scan Card with Camera
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`flex-1 ${themeConfig.button} ${themeConfig.border} hover:${themeConfig.activeButton} px-4 py-3 rounded-lg font-medium transition-colors`}
              disabled={isProcessing}
            >
              📁 Upload Card Image
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Error/Success Messages */}
          {scanError && (
            <div className={`p-3 rounded-lg ${scanError.includes('success') ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
              {scanError}
            </div>
          )}

          {/* Card Number */}
          <div>
            <label className={`block ${themeConfig.text} font-semibold mb-2`}>
              Card Number
            </label>
            <div className="relative">
              <input
                type="text"
                value={cardData.cardNumber}
                onChange={handleCardNumberChange}
                className={`w-full pr-12 pl-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg font-mono`}
                placeholder="1234 5678 9012 3456"
                maxLength={23}
                required
              />
              <span className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${themeConfig.secondaryText}`}>
                {getCardIcon()}
              </span>
            </div>
          </div>

          {/* Cardholder Name */}
          <div>
            <label className={`block ${themeConfig.text} font-semibold mb-2`}>
              Cardholder Name
            </label>
            <input
              type="text"
              value={cardData.cardholderName}
              onChange={(e) => setCardData({ ...cardData, cardholderName: e.target.value.toUpperCase() })}
              className={`w-full px-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg`}
              placeholder="JOHN DOE"
              required
            />
          </div>

          {/* Expiry and CVV */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block ${themeConfig.text} font-semibold mb-2`}>
                Expiry Date
              </label>
              <input
                type="text"
                value={`${cardData.expiryMonth}${cardData.expiryYear ? '/' + cardData.expiryYear : ''}`}
                onChange={handleExpiryChange}
                className={`w-full px-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg font-mono`}
                placeholder="MM/YY"
                maxLength={5}
                required
              />
            </div>
            <div>
              <label className={`block ${themeConfig.text} font-semibold mb-2`}>
                CVV
              </label>
              <input
                type="text"
                value={cardData.cvv}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '')
                  if (value.length <= 4) {
                    setCardData({ ...cardData, cvv: value })
                  }
                }}
                className={`w-full px-4 py-3 ${themeConfig.input} ${themeConfig.border} rounded-lg font-mono`}
                placeholder="123"
                maxLength={4}
                required
              />
            </div>
          </div>

          {/* Security Notice */}
          <div className={`p-4 rounded-lg bg-blue-500/10 border border-blue-500/30`}>
            <div className="flex items-start space-x-3">
              <span className="text-blue-400 text-xl">🔒</span>
              <div>
                <p className={`${themeConfig.text} font-semibold mb-1`}>
                  Secure Payment
                </p>
                <p className={`${themeConfig.secondaryText} text-sm`}>
                  Your payment information is encrypted and secure. Card details are not stored.
                </p>
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={isProcessing}
              className={`flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold transition-colors`}
            >
              {isProcessing ? (
                <span className="flex items-center justify-center">
                  <span className="animate-spin mr-2">⚪</span>
                  Processing...
                </span>
              ) : (
                `Process Payment $${amount || '0.00'}`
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
      </div>
    </div>
  )
}

export default VirtualCreditCardTerminal