'use client';

import { useState } from 'react';
import { ClayIcon } from '@/components/icons/clay-icon';
import { Flag, languageFlag } from '@/components/icons/flag';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import { cleanLink, linkFields, onlyLinkedin, type LinkId } from '@/lib/links';
import { looksLikeInsuranceNumber, looksPlayfulEmail } from '@/lib/text-checks';
import { MARKETS } from '@/components/icons/markets';
import { ChoiceButton, ChoiceList, TextField, Tip } from './parts';
import { questionKey, type StepProps } from './types';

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

const LINK_LABEL = { site: 'journey.link_site', github: 'journey.link_github', linkedin: 'journey.link_linkedin' } as const;
const LINK_EXAMPLE: Record<LinkId, string> = { site: 'aminadiallo.com', github: 'github.com/aminadiallo', linkedin: 'linkedin.com/in/aminadiallo' };

/** S2.3c: links to the person's work, for design and software roles (R-118). For sales: LinkedIn only (R-124). Nothing is opened or checked online. */
export function LinksStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const fields = linkFields(state);
  const sales = onlyLinkedin(state);
  const [values, setValues] = useState<Partial<Record<LinkId, string>>>(state.contact.links ?? {});
  const filled = fields.some((id) => values[id]?.trim());
  const had = fields.some((id) => state.contact.links?.[id]);
  const save = () =>
    nav.finish((d) => {
      d.contact.links = { ...d.contact.links, ...Object.fromEntries(fields.map((id) => [id, cleanLink(id, values[id] ?? '')])) };
    });
  return (
    <StepFrame {...frame} question={sales ? t('journey.links_ask_sales') : t('questions.S2_3c')} hint={sales ? t('journey.links_hint_sales') : t('journey.links_hint')} mood="thinking" onContinue={save} continueDisabled={!filled && !had}>
      {fields.map((id, i) => (
        <TextField
          key={id}
          typeHere={i === 0}
          label={t(LINK_LABEL[id])}
          value={values[id] ?? ''}
          onChange={(v) => setValues((old) => ({ ...old, [id]: v }))}
          placeholder={LINK_EXAMPLE[id]}
          inputMode="url"
          onEnter={filled ? save : undefined}
        />
      ))}
    </StepFrame>
  );
}
