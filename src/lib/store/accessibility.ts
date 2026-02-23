import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AccessibilitySettings {
  highContrast: boolean;
  textSize: 'small' | 'normal' | 'large' | 'extra-large';
  reducedMotion: boolean;
  screenReaderMode: boolean;
  keyboardFocusVisible: boolean;
  textToSpeechEnabled: boolean;
  autoPlayTTS: boolean;
}

interface AccessibilityStore extends AccessibilitySettings {
  toggleHighContrast: () => void;
  setTextSize: (size: AccessibilitySettings['textSize']) => void;
  toggleReducedMotion: () => void;
  toggleScreenReaderMode: () => void;
  toggleKeyboardFocusVisible: () => void;
  toggleTextToSpeech: () => void;
  toggleAutoPlayTTS: () => void;
  resetSettings: () => void;
}

const defaultSettings: AccessibilitySettings = {
  highContrast: false,
  textSize: 'normal',
  reducedMotion: false,
  screenReaderMode: false,
  keyboardFocusVisible: true,
  textToSpeechEnabled: false,
  autoPlayTTS: false,
};

export const useAccessibilityStore = create<AccessibilityStore>()(
  persist(
    (set) => ({
      ...defaultSettings,

      toggleHighContrast: () =>
        set((state) => {
          const newSetting = !state.highContrast;
          if (newSetting) {
            document.documentElement.classList.add('high-contrast');
          } else {
            document.documentElement.classList.remove('high-contrast');
          }
          return { highContrast: newSetting };
        }),

      setTextSize: (size) =>
        set(() => {
          const sizeClasses = ['text-sm', 'text-base', 'text-lg', 'text-xl'];
          document.documentElement.classList.remove(...sizeClasses);
          const sizeClass = {
            small: 'text-sm',
            normal: 'text-base',
            large: 'text-lg',
            'extra-large': 'text-xl',
          }[size];
          document.documentElement.classList.add(sizeClass);
          return { textSize: size };
        }),

      toggleReducedMotion: () =>
        set((state) => {
          const newSetting = !state.reducedMotion;
          if (newSetting) {
            document.documentElement.classList.add('reduce-motion');
          } else {
            document.documentElement.classList.remove('reduce-motion');
          }
          return { reducedMotion: newSetting };
        }),

      toggleScreenReaderMode: () =>
        set((state) => ({ screenReaderMode: !state.screenReaderMode })),

      toggleKeyboardFocusVisible: () =>
        set((state) => ({ keyboardFocusVisible: !state.keyboardFocusVisible })),

      toggleTextToSpeech: () =>
        set((state) => ({ textToSpeechEnabled: !state.textToSpeechEnabled })),

      toggleAutoPlayTTS: () =>
        set((state) => ({ autoPlayTTS: !state.autoPlayTTS })),

      resetSettings: () =>
        set(() => {
          document.documentElement.classList.remove(
            'high-contrast',
            'reduce-motion',
            'text-sm',
            'text-base',
            'text-lg',
            'text-xl'
          );
          document.documentElement.classList.add('text-base');
          return defaultSettings;
        }),
    }),
    {
      name: 'accessibility-storage',
    }
  )
);
