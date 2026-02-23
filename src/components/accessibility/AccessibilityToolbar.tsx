'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useAccessibilityStore } from '@/lib/store/accessibility';
import {
  Eye,
  EyeOff,
  Type,
  Minus,
  Volume2,
  VolumeX,
  Accessibility,
  Moon,
  Sun,
} from 'lucide-react';

export function AccessibilityToolbar() {
  const [isOpen, setIsOpen] = useState(false);
  const settings = useAccessibilityStore();

  const textSizeOptions = [
    { value: 'small' as const, label: 'Small', size: 'text-sm' },
    { value: 'normal' as const, label: 'Normal', size: 'text-base' },
    { value: 'large' as const, label: 'Large', size: 'text-lg' },
    { value: 'extra-large' as const, label: 'Extra Large', size: 'text-xl' },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            size="lg"
            className="rounded-full h-16 w-16 shadow-lg bg-primary hover:bg-primary/90"
            aria-label="Accessibility Settings"
          >
            <Accessibility className="h-8 w-8" />
          </Button>
        </SheetTrigger>
        <SheetContent className="w-[400px] sm:w-[500px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-2xl flex items-center gap-2">
              <Accessibility className="h-6 w-6" />
              Accessibility Settings
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-6 mt-6">
            {/* High Contrast Mode */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {settings.highContrast ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                  <label htmlFor="high-contrast" className="text-lg font-medium">
                    High Contrast Mode
                  </label>
                </div>
                <Switch
                  id="high-contrast"
                  checked={settings.highContrast}
                  onCheckedChange={settings.toggleHighContrast}
                />
              </div>
              <p className="text-sm text-muted-foreground ml-7">
                Increases color contrast for better readability
              </p>
            </div>

            {/* Text Size */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Type className="h-5 w-5" />
                <label className="text-lg font-medium">Text Size</label>
              </div>
              <div className="grid grid-cols-4 gap-2 ml-7">
                {textSizeOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={settings.textSize === option.value ? 'default' : 'outline'}
                    onClick={() => settings.setTextSize(option.value)}
                    className={option.size}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
              <div className="ml-7">
                <Slider
                  value={[textSizeOptions.findIndex((o) => o.value === settings.textSize)]}
                  min={0}
                  max={3}
                  step={1}
                  onValueChange={([value]) => settings.setTextSize(textSizeOptions[value].value)}
                  className="mt-2"
                />
              </div>
            </div>

            {/* Reduced Motion */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {settings.reducedMotion ? <Minus className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                  <label htmlFor="reduced-motion" className="text-lg font-medium">
                    Reduced Motion
                  </label>
                </div>
                <Switch
                  id="reduced-motion"
                  checked={settings.reducedMotion}
                  onCheckedChange={settings.toggleReducedMotion}
                />
              </div>
              <p className="text-sm text-muted-foreground ml-7">
                Minimizes animations for reduced motion preferences
              </p>
            </div>

            {/* Keyboard Focus Visible */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sun className="h-5 w-5" />
                  <label htmlFor="keyboard-focus" className="text-lg font-medium">
                    Show Keyboard Focus
                  </label>
                </div>
                <Switch
                  id="keyboard-focus"
                  checked={settings.keyboardFocusVisible}
                  onCheckedChange={settings.toggleKeyboardFocusVisible}
                />
              </div>
              <p className="text-sm text-muted-foreground ml-7">
                Makes keyboard focus indicators more visible
              </p>
            </div>

            {/* Text-to-Speech */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {settings.textToSpeechEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                  <label htmlFor="text-to-speech" className="text-lg font-medium">
                    Text-to-Speech
                  </label>
                </div>
                <Switch
                  id="text-to-speech"
                  checked={settings.textToSpeechEnabled}
                  onCheckedChange={settings.toggleTextToSpeech}
                />
              </div>
              <p className="text-sm text-muted-foreground ml-7">
                Enable text-to-speech for screen content
              </p>
            </div>

            {/* Auto Play TTS */}
            {settings.textToSpeechEnabled && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <label htmlFor="auto-play-tts" className="text-lg font-medium">
                    Auto Play Text-to-Speech
                  </label>
                  <Switch
                    id="auto-play-tts"
                    checked={settings.autoPlayTTS}
                    onCheckedChange={settings.toggleAutoPlayTTS}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Automatically read text content when it appears
                </p>
              </motion.div>
            )}

            {/* Reset Button */}
            <div className="pt-4 border-t">
              <Button
                variant="outline"
                className="w-full"
                onClick={settings.resetSettings}
              >
                Reset to Default Settings
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
