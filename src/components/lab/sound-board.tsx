'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { CELEBRATION_CUES, CUES } from '@/lib/sound/cues';
import { useSound } from '@/lib/sound/use-sound';
import { useSettings } from '@/store/store';

/** Plays every cue, for tuning at CP3 (SDD section 15). Uses the real settings: turn sound on in the menu. */
export function SoundBoard() {
  const t = useTranslations('common');
  const play = useSound();
  const settings = useSettings();
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {settings.sound ? t('sound_on') : t('sound_off')} · volume {Math.round(settings.volume * 100)}%
        {settings.calmMode ? ` · ${t('calm_mode')}` : ''}
      </p>
      <div className="flex flex-wrap gap-2">
        {CUES.map((cue) => (
          <Button key={cue} variant="outline" size="sm" onClick={() => play(cue)}>
            {cue}
            {CELEBRATION_CUES.has(cue) ? ' ✦' : ''}
          </Button>
        ))}
      </div>
    </div>
  );
}
