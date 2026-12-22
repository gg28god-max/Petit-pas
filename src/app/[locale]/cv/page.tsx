import { CvPage } from '@/components/pages/cv-page';
import { AppShell } from '@/components/shell/app-shell';
import { StoreGate } from '@/components/shell/store-gate';

export default function CvRoute() {
  return (
    <AppShell>
      <StoreGate fallback={<div className="min-h-[calc(100dvh-var(--bar))]" />}>
        <CvPage />
      </StoreGate>
    </AppShell>
  );
}
