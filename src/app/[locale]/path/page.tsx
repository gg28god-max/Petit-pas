import { Path } from '@/components/pages/path';
import { AppShell } from '@/components/shell/app-shell';
import { StoreGate } from '@/components/shell/store-gate';

// The roadmap (PRD 5.1). It waits for the saved CV, so it opens on the right step.
export default function PathPage() {
  return (
    <AppShell>
      <StoreGate fallback={<div className="min-h-[calc(100dvh-var(--bar))]" />}>
        <Path />
      </StoreGate>
    </AppShell>
  );
}
