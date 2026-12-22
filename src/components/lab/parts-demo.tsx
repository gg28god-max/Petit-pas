'use client';

import { ArrowDown, ArrowUp, EyeOff, MoreHorizontal, Shuffle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export function PartsDemo() {
  const t = useTranslations();
  const [chips, setChips] = useState<Record<string, boolean>>({ a: true });
  const [on, setOn] = useState(true);
  const [level, setLevel] = useState([0.6]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="flex flex-col gap-4">
        <p className="text-sm font-bold text-muted-foreground">Buttons (48 px, 56 px for main ones)</p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg">{t('common.continue')}</Button>
          <Button variant="secondary">{t('common.sort_lots')}</Button>
          <Button variant="outline">{t('common.back')}</Button>
          <Button variant="ghost">{t('common.skip_for_now')}</Button>
          <Button variant="link">{t('common.why')}</Button>
          <Button disabled>{t('common.add_to_cv')}</Button>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <p className="text-sm font-bold text-muted-foreground">Chips (✓ and aria-pressed, never colour alone)</p>
        <div className="flex flex-wrap gap-2">
          {(['a', 'b', 'c'] as const).map((id, i) => (
            <Chip key={id} selected={!!chips[id]} onSelectedChange={(v) => setChips((c) => ({ ...c, [id]: v }))}>
              {[t('common.not_sure'), t('common.dont_know'), t('common.none_of_these')][i]}
            </Chip>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <p className="text-sm font-bold text-muted-foreground">Switch and slider</p>
        <div className="flex items-center gap-4">
          <Switch id="lab-switch" checked={on} onCheckedChange={setOn} />
          <label htmlFor="lab-switch" className="font-semibold">
            {t('common.calm_mode')}
          </label>
        </div>
        <Slider className="max-w-xs" min={0} max={1} step={0.1} value={level} onValueChange={setLevel} thumbLabel={t('app.volume')} />
      </Card>

      <Card className="flex flex-col gap-4">
        <p className="text-sm font-bold text-muted-foreground">Dialog (ink, never red) and menu</p>
        <div className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">{t('common.erase')}</Button>
            </DialogTrigger>
            <DialogContent closeLabel={t('app.close')}>
              <DialogTitle className="font-heading text-xl font-semibold">{t('common.erase')}</DialogTitle>
              <DialogDescription className="text-base text-foreground">{t('notices.erase_confirm')}</DialogDescription>
              <DialogFooter className="mx-0 mb-0 flex-col gap-3 rounded-none border-0 bg-transparent p-0 sm:flex-row">
                <DialogClose asChild>
                  <Button variant="outline">{t('common.back')}</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="destructive">{t('notices.erase_yes')}</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label={t('app.menu')}>
                <MoreHorizontal aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-60">
              <DropdownMenuItem>
                <ArrowUp aria-hidden="true" /> {t('common.move_up')}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ArrowDown aria-hidden="true" /> {t('common.move_down')}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Shuffle aria-hidden="true" /> {t('common.another_wording')}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <EyeOff aria-hidden="true" /> {t('common.hide_line')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </Card>

      <div className="rounded-card border-2 border-ink bg-amber p-5 lg:col-span-2">
        <p className="font-bold">{t('common.try_again')}</p>
        <p>{t('folio.not_quite_lessons')}</p>
      </div>
    </div>
  );
}
