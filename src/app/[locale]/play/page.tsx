import { Journey } from '@/components/journey/journey';
import { AppShell } from '@/components/shell/app-shell';
import { StoreGate } from '@/components/shell/store-gate';

// The whole journey (SDD section 4). The current step is in the store and in the address as #S2.5.
export default function PlayPage() {
  return (
    <AppShell>
      <StoreGate fallback={<div className="min-h-[calc(100dvh-var(--bar))]" />}>
        <Journey />
      </StoreGate>
    </AppShell>
  );
}
