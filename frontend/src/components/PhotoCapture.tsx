import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Upload, X, RotateCw, User } from 'lucide-react';

interface PhotoCaptureProps {
  currentPhotoUrl?: string;
  onPhotoCapture: (photoData: string) => void;
  onPhotoRemove?: () => void;
  label?: string;
  className?: string;
  circular?: boolean;
}

export default function PhotoCapture({
  currentPhotoUrl,
  onPhotoCapture,
  onPhotoRemove,
  label = "Photo",
  className = "",
  circular = true
}: PhotoCaptureProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(currentPhotoUrl || null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up camera stream when component unmounts or capture ends
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setIsCapturing(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please check permissions or use file upload instead.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCapturing(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw the video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert to base64 image
        const photoData = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedPhoto(photoData);
        onPhotoCapture(photoData);
        stopCamera();
      }
    }
  };

  const switchCamera = () => {
    stopCamera();
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    // Camera will restart with new facing mode when startCamera is called again
    setTimeout(() => startCamera(), 100);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('File size must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setCapturedPhoto(result);
        onPhotoCapture(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setCapturedPhoto(null);
    if (onPhotoRemove) {
      onPhotoRemove();
    }
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    startCamera();
  };

  return (
    <div className={`photo-capture-container ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      {!isCapturing && !capturedPhoto && (
        <div className={`photo-placeholder ${circular ? 'rounded-full' : 'rounded-lg'} bg-gray-100 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center p-8 cursor-pointer hover:bg-gray-50 transition-colors`}>
          <User className="w-16 h-16 text-gray-400 mb-4" />
          <p className="text-sm text-gray-600 mb-4">No photo yet</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={startCamera}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2 text-sm"
            >
              <Camera className="w-4 h-4" />
              Take Photo
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center gap-2 text-sm"
            >
              <Upload className="w-4 h-4" />
              Upload
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      )}

      {isCapturing && (
        <div className="camera-capture-area">
          <div className={`video-container relative ${circular ? 'rounded-full overflow-hidden' : 'rounded-lg'} bg-black`}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ maxHeight: '400px' }}
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="camera-controls flex justify-center gap-3 mt-4">
            <button
              type="button"
              onClick={capturePhoto}
              className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center gap-2"
            >
              <Camera className="w-5 h-5" />
              Capture
            </button>
            <button
              type="button"
              onClick={switchCamera}
              className="px-4 py-3 bg-gray-600 text-white rounded-full hover:bg-gray-700"
              title="Switch Camera"
            >
              <RotateCw className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700"
              title="Cancel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {capturedPhoto && !isCapturing && (
        <div className="captured-photo-container">
          <div className={`photo-display relative ${circular ? 'rounded-full overflow-hidden' : 'rounded-lg'} bg-gray-100`}>
            <img
              src={capturedPhoto}
              alt={label}
              className="w-full h-full object-cover"
              style={{ maxHeight: '300px', maxWidth: '300px' }}
            />
            <div className="absolute top-2 right-2 flex gap-2">
              <button
                type="button"
                onClick={retakePhoto}
                className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100"
                title="Retake Photo"
              >
                <Camera className="w-4 h-4 text-gray-700" />
              </button>
              <button
                type="button"
                onClick={removePhoto}
                className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100"
                title="Remove Photo"
              >
                <X className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}