'use client';

import { useEffect } from 'react';
import { useSettings } from '@/store/store';
import type { Cue } from './cues';
import { sound } from './engine';

/** Keeps the engine in step with the settings and returns play(). */
export function useSound(): (cue: Cue) => void {
  const { sound: on, volume, calmMode } = useSettings();
  useEffect(() => {
    sound.configure({ sound: on, volume, calmMode });
  }, [on, volume, calmMode]);
  return sound.play;
}
