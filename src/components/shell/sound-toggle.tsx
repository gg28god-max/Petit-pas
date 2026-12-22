'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { sound } from '@/lib/sound/engine';
import { useStore } from '@/store/store';

/** Sound on/off (R-50): off at first visit, remembered, in every header and in the menu. */
function useSoundSwitch() {
  const settings = useStore((state) => state.settings);
  const setSetting = useStore((state) => state.setSetting);
  const hydrated = useStore((state) => state.hydrated);
  const toggle = (on: boolean) => {
    setSetting('sound', on);
    // This click is what lets the browser start audio. A soft cue confirms it works.
    if (on) {
      sound.configure({ ...settings, sound: true });
      sound.play('select');
    }
  };
  return { on: settings.sound, toggle, hydrated };
}

/** Header version: one 48 px icon button. The icon changes too, so the state is never colour alone. */
export function SoundButton() {
  const t = useTranslations();
  const { on, toggle, hydrated } = useSoundSwitch();
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={t('app.sound')}
      aria-pressed={on}
      title={on ? t('common.sound_on') : t('common.sound_off')}
      disabled={!hydrated}
      onClick={() => toggle(!on)}
    >
      {on ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
    </Button>
  );
}
