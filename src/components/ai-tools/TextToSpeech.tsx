'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

interface TTSOptions {
  voice: string;
  speed: number;
  volume: number;
}

const VOICES = [
  { id: 'tongtong', name: 'Tongtong (Default)', description: 'Natural female voice' },
  { id: 'chuichui', name: 'Chuichui', description: 'Soft female voice' },
  { id: 'xiaochen', name: 'Xiaochen', description: 'Young female voice' },
  { id: 'jam', name: 'Jam', description: 'Energetic male voice' },
  { id: 'kazi', name: 'Kazi', description: 'Clear male voice' },
  { id: 'douji', name: 'Douji', description: 'Friendly male voice' },
  { id: 'luodo', name: 'Luodo', description: 'Gentle male voice' },
];

export function TextToSpeech() {
  const [text, setText] = useState('');
  const [options, setOptions] = useState<TTSOptions>({
    voice: 'tongtong',
    speed: 1.0,
    volume: 1.0,
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  const handleReset = () => {
    setText('');
    setAudioUrl(null);
    setIsPlaying(false);
    setError(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };

  const generateSpeech = async () => {
    if (!text.trim()) {
      setError('Please enter some text to convert to speech');
      return;
    }

    if (text.length > 1024) {
      setError('Text is too long. Maximum 1024 characters allowed.');
      return;
    }

    try {
      setError(null);
      setIsGenerating(true);
      
      const response = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text.trim(),
          voice: options.voice,
          speed: options.speed,
          volume: options.volume,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate speech');
      }

      const audioBlob = await response.blob();
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
      setIsGenerating(false);
    } catch (err) {
      setError('Failed to generate speech. Please try again.');
      console.error('TTS error:', err);
      setIsGenerating(false);
    }
  };

  const selectedVoice = VOICES.find(v => v.id === options.voice);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Volume2 className="h-6 w-6" />
                Text-to-Speech
              </CardTitle>
              <CardDescription className="text-base mt-2">
                Convert written text into spoken audio for visually impaired students
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-sm">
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

          <div className="space-y-4">
            <div>
              <label htmlFor="tts-text" className="text-sm font-medium mb-2 block">
                Text to Convert (Max 1024 characters)
              </label>
              <Textarea
                id="tts-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter the text you want to convert to speech..."
                className="min-h-[150px] text-base"
                maxLength={1024}
                aria-label="Text to convert to speech"
              />
              <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                <span>{text.length} / 1024 characters</span>
              </div>
            </div>
          </div>

          {/* Voice Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Voice Selection</label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {VOICES.map((voice) => (
                <Button
                  key={voice.id}
                  variant={options.voice === voice.id ? 'default' : 'outline'}
                  onClick={() => setOptions({ ...options, voice: voice.id })}
                  className="h-auto py-3 px-4 flex flex-col items-start gap-1"
                >
                  <span className="font-medium">{voice.name}</span>
                  <span className="text-xs opacity-70">{voice.description}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Speed Control */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Speech Speed</label>
              <span className="text-sm text-muted-foreground">
                {options.speed.toFixed(1)}x
              </span>
            </div>
            <Slider
              value={[options.speed]}
              onValueChange={([value]) => setOptions({ ...options, speed: value })}
              min={0.5}
              max={2.0}
              step={0.1}
              className="w-full"
              aria-label="Speech speed"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0.5x (Slow)</span>
              <span>1.0x (Normal)</span>
              <span>2.0x (Fast)</span>
            </div>
          </div>

          {/* Volume Control */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Volume</label>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Volume2 className="h-4 w-4" />
                {options.volume.toFixed(1)}
              </span>
            </div>
            <Slider
              value={[options.volume]}
              onValueChange={([value]) => setOptions({ ...options, volume: value })}
              min={0.1}
              max={10}
              step={0.1}
              className="w-full"
              aria-label="Volume"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0.1 (Quiet)</span>
              <span>5.0 (Loud)</span>
              <span>10.0 (Maximum)</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={generateSpeech}
              disabled={isGenerating || !text.trim()}
              className="flex-1"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="mr-2"
                  >
                    <Volume2 className="h-5 w-5" />
                  </motion.div>
                  Generating...
                </>
              ) : (
                <>
                  <Volume2 className="h-5 w-5 mr-2" />
                  Generate Speech
                </>
              )}
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              size="lg"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              Reset
            </Button>
          </div>

          {/* Audio Player */}
          {audioUrl && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <Button
                    size="lg"
                    onClick={handlePlay}
                    className="rounded-full h-12 w-12"
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6" />
                    ) : (
                      <Play className="h-6 w-6" />
                    )}
                  </Button>
                  <div className="space-y-1">
                    <p className="font-medium flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Audio Generated
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedVoice?.name} • {options.speed.toFixed(1)}x speed
                    </p>
                  </div>
                </div>
                <Badge variant="outline">
                  <Volume2 className="w-3 h-3 mr-1" />
                  Ready to Play
                </Badge>
              </div>
              <audio
                ref={(el) => {
                  audioRef.current = el;
                  if (el) {
                    el.onEnded = handleEnded;
                  }
                }}
                src={audioUrl}
                className="hidden"
              />
            </motion.div>
          )}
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
              'Enter or paste the text you want to convert to speech',
              'Select a voice that suits your preferences',
              'Adjust the speech speed and volume as needed',
              'Click "Generate Speech" to create the audio',
              'Use the play button to listen to the generated audio',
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
