'use client';

import { useState } from 'react';
import { ClayIcon } from '@/components/icons/clay-icon';
import { Flag, type FlagName, languageFlag } from '@/components/icons/flag';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import { looksLikeInsuranceNumber, looksPlayfulEmail } from '@/lib/text-checks';
import type { Market } from '@/store/schema';
import { ChoiceButton, ChoiceList, TextField, Tip } from './parts';
import { questionKey, type StepProps } from './types';

const MARKETS: Array<{ id: Market; key: 'journey.market_ca' | 'journey.market_us' | 'journey.market_fr' | 'journey.market_other'; flag?: FlagName }> = [
  { id: 'CA', key: 'journey.market_ca', flag: 'ca' },
  { id: 'US', key: 'journey.market_us', flag: 'us' },
  { id: 'FR', key: 'journey.market_fr', flag: 'fr' },
  { id: 'OTHER', key: 'journey.market_other' },
];

/** S0.2: where the person is applying. Sets paper size, wording and lists (R-32, R-54, R-105). */
export function MarketStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const answered = state.progress.completed.includes(entry.key);
  return (
    <StepFrame
      {...frame}
      question={t(questionKey(entry.def.id) as 'questions.S0_2')}
      mood="hello"
      ways={
        <Button variant="ghost" size="sm" onClick={nav.skip}>
          {t('common.not_sure')}
        </Button>
      }
      onSkip={undefined}
    >
      <ChoiceList>
        {MARKETS.map((m) => (
          <ChoiceButton
            key={m.id}
            icon={m.flag ? <Flag name={m.flag} className="h-9" /> : <ClayIcon name="globe" className="size-11" />}
            selected={answered && state.settings.market === m.id}
            onClick={() =>
              nav.finish((d) => {
                d.settings.market = m.id;
              })
            }
          >
            {t(m.key)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

/** S0.3: the CV language. The default matches the app language; it is its own setting after that (R-32). */
export function CvLangStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  return (
    <StepFrame {...frame} question={t(questionKey(entry.def.id) as 'questions.S0_3')} mood="thinking">
      <ChoiceList>
        {(['en', 'fr'] as const).map((lang) => (
          <ChoiceButton
            key={lang}
            lang={lang}
            icon={<Flag name={languageFlag(lang)} className="h-9" />}
            selected={state.settings.cvLocale === lang}
            onClick={() =>
              nav.finish((d) => {
                d.settings.cvLocale = lang;
              })
            }
          >
            {lang === 'en' ? 'English' : 'Français'}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

type Field = 'name' | 'city' | 'phone' | 'email';
const FIELD: Record<string, Field> = { 'S1.1': 'name', 'S1.2': 'city', 'S1.3': 'phone', 'S1.4': 'email' };

/** S1.1 to S1.4: one typed field each (R-06). Gentle checks only; nothing ever blocks (SDD 8.8). */
export function ContactStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const field = FIELD[entry.def.id] ?? 'name';
  const [value, setValue] = useState(state.contact[field]);
  const sin = looksLikeInsuranceNumber(value, state.settings.market);
  const playful = field === 'email' && looksPlayfulEmail(value) && !state.progress.noticesSeen.includes('email_tip');

  const save = () =>
    nav.finish((d) => {
      d.contact[field] = value.trim();
      if (playful) d.progress.noticesSeen.push('email_tip');
    });

  const example = {
    name: t('journey.example_name'),
    city: t('journey.example_city'),
    phone: t('journey.example_phone'),
    email: t('journey.example_email'),
  }[field];

  return (
    <StepFrame
      {...frame}
      question={t(questionKey(entry.def.id) as 'questions.S1_1')}
      mood={field === 'name' ? 'hello' : 'thinking'}
      onContinue={save}
      continueDisabled={!value.trim()}
    >
      <TextField
        hideLabel
        typeHere
        label={t(questionKey(entry.def.id) as 'questions.S1_1')}
        value={value}
        onChange={setValue}
        placeholder={example}
        help={field === 'city' ? t('journey.city_help') : undefined}
        type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
        inputMode={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
        autoComplete={{ name: 'name', city: 'address-level2', phone: 'tel', email: 'email' }[field]}
        onEnter={value.trim() ? save : undefined}
      />
      {sin ? <Tip>{t('notices.sin_warning')}</Tip> : null}
      {playful ? <Tip>{t('journey.email_tip')}</Tip> : null}
    </StepFrame>
  );
}
