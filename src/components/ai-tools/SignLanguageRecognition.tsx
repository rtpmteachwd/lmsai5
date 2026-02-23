'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Hand,
  Upload,
  Camera,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Video,
  CameraOff,
} from 'lucide-react';

interface RecognitionResult {
  text: string;
  confidence: number;
  suggestions: string[];
}

export function SignLanguageRecognition() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Live camera mode state
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Start live camera feed
  const startLiveMode = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setVideoStream(stream);
      setIsLiveMode(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      // Start periodic analysis (every 3 seconds)
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
      
      analysisIntervalRef.current = setInterval(async () => {
        await captureAndAnalyzeFrame();
      }, 3000);
    } catch (err) {
      setError('Failed to access camera. Please ensure camera permissions are granted.');
      console.error('Camera error:', err);
    }
  };

  // Stop live camera feed
  const stopLiveMode = () => {
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop());
      setVideoStream(null);
    }
    
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    
    setIsLiveMode(false);
  };

  // Capture and analyze a single frame from live feed
  const captureAndAnalyzeFrame = async () => {
    if (!videoRef.current || !canvasRef.current || !videoRef.current.readyState || videoRef.current.readyState < 2) {
      return;
    }

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], `frame-${Date.now()}.jpg`, { type: 'image/jpeg' });
            const reader = new FileReader();
            reader.onloadend = async () => {
              const base64Image = reader.result as string;
              
              const response = await fetch('/api/vlm/sign-language', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  image: base64Image,
                }),
              });

              if (response.ok) {
                const data = await response.json();
                setResult(data.result);
              }
            };
            reader.readAsDataURL(file);
          }
        }, 'image/jpeg', 0.8);
      }
    } catch (err) {
      console.error('Frame analysis error:', err);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLiveMode();
    };
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError('Image file is too large. Maximum 10MB allowed.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setImageFile(file);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      
      const context = canvas.getContext('2d');
      
      // Capture after a short delay to allow camera to initialize
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (context && video.readyState >= 2) {
        context.drawImage(video, 0, 0, 640, 480);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
            const reader = new FileReader();
            reader.onloadend = () => {
              setImagePreview(reader.result as string);
              setImageFile(file);
              setError(null);
            };
            reader.readAsDataURL(file);
          }
        }, 'image/jpeg', 0.8);
      }

      // Stop camera
      stream.getTracks().forEach(track => track.stop());
    } catch (err) {
      setError('Failed to access camera. Please ensure camera permissions are granted.');
      console.error('Camera error:', err);
    }
  };

  const analyzeImage = async () => {
    if (!imageFile) {
      setError('Please select or capture an image first');
      return;
    }

    try {
      setError(null);
      setIsAnalyzing(true);
      
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result as string;
        
        const response = await fetch('/api/vlm/sign-language', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            image: base64Image,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to analyze sign language');
        }

        const data = await response.json();
        setResult(data.result);
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(imageFile);
    } catch (err) {
      setError('Failed to analyze sign language. Please try again.');
      console.error('Analysis error:', err);
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = () => {
    if (result?.text) {
      navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const clearAll = () => {
    stopLiveMode();
    setImagePreview(null);
    setImageFile(null);
    setResult(null);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Hand className="h-6 w-6" />
                Sign Language Recognition
              </CardTitle>
              <CardDescription className="text-base mt-2">
                AI-powered detection and translation of sign language gestures into text
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-sm">
              <Sparkles className="w-4 h-4 mr-1" />
              AI Powered
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Image Upload & Live Camera Section */}
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              aria-label="Upload image"
            />
            
            {!isLiveMode ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Upload Button */}
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1"
                >
                  <Upload className="h-5 w-5 mr-2" />
                  Upload Image
                </Button>
                
                {/* Capture Photo Button */}
                <Button
                  onClick={handleCameraCapture}
                  variant="outline"
                  className="flex-1"
                >
                  <Camera className="h-5 w-5 mr-2" />
                  Take Photo
                </Button>
                
                {/* Live Mode Button */}
                <Button
                  onClick={startLiveMode}
                  className="flex-1"
                >
                  <Video className="h-5 w-5 mr-2" />
                  Live Mode
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="animate-pulse">
                      <Video className="w-3 h-3 mr-1" />
                      Live
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Camera analyzing every 3 seconds...
                    </span>
                  </div>
                  <Button
                    onClick={stopLiveMode}
                    variant="destructive"
                    size="sm"
                  >
                    <CameraOff className="h-4 w-4 mr-2" />
                    Stop
                  </Button>
                </div>
                
                {/* Live Video Feed */}
                <div className="relative rounded-lg overflow-hidden border bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full"
                    style={{ maxHeight: '400px' }}
                  />
                  {/* Hidden canvas for frame capture */}
                  <canvas
                    ref={canvasRef}
                    width={640}
                    height={480}
                    className="hidden"
                  />
                  {/* Analysis indicator */}
                  {isAnalyzing && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="animate-pulse">
                        <RefreshCw className="w-3 h-3 mr-1" />
                        Analyzing...
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Image Preview (non-live mode) */}
            {!isLiveMode && (
              <>
                {!imagePreview ? (
                  <div className="flex flex-col items-center gap-4 p-8 border-2 border-dashed rounded-lg">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <ImageIcon className="h-8 w-8 text-primary" />
                    </div>
                    <div className="text-center space-y-2">
                      <p className="font-medium">No Image Selected</p>
                      <p className="text-sm text-muted-foreground">
                        Upload an image or use live camera mode
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative rounded-lg overflow-hidden border">
                      <img
                        src={imagePreview}
                        alt="Sign language gesture"
                        className="w-full max-h-[400px] object-contain bg-muted"
                      />
                      <div className="absolute top-2 right-2">
                        <Badge variant="secondary">
                          <ImageIcon className="w-3 h-3 mr-1" />
                          Ready to Analyze
                        </Badge>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={analyzeImage}
                        disabled={isAnalyzing}
                        className="flex-1"
                      >
                        {isAnalyzing ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                              className="mr-2"
                            >
                              <RefreshCw className="h-5 w-5" />
                            </motion.div>
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Hand className="h-5 w-5 mr-2" />
                            Recognize Sign
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={clearAll}
                        variant="outline"
                      >
                        <Trash2 className="h-5 w-5 mr-2" />
                        Clear
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Recognition Result */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-primary" />
                      <span className="font-semibold">Recognition Result</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {Math.round(result.confidence * 100)}% Confidence
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={copyToClipboard}
                        className="h-8"
                      >
                        {copied ? 'Copied!' : 'Copy'}
                      </Button>
                    </div>
                  </div>
                  <Textarea
                    value={result.text}
                    readOnly
                    className="min-h-[100px] text-base"
                    aria-label="Recognition result"
                  />
                </div>

                {/* Alternative Suggestions */}
                {result.suggestions && result.suggestions.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      Alternative Interpretations
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {result.suggestions.map((suggestion, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          onClick={() => setResult({ ...result, text: suggestion })}
                          className="text-left justify-start h-auto py-3"
                        >
                          <span className="text-sm">{suggestion}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Instructions Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">How to Use</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {[
              'Upload an image showing a sign language gesture or hand sign',
              'Or use the camera to take a photo directly',
              'Ensure the gesture is clearly visible and well-lit',
              'Click "Recognize Sign" to analyze the image with AI',
              'Review the recognition result and alternative suggestions',
            ].map((instruction, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-medium">{index + 1}</span>
                </div>
                <span className="text-sm">{instruction}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
