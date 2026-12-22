import { Journey } from '@/components/journey/journey';
import { AppHeader } from '@/components/shell/app-header';
import { StoreGate } from '@/components/shell/store-gate';

// The whole journey (SDD section 4). The current step is in the store and in the address as #S2.5.
export default function PlayPage() {
  return (
    <>
      <AppHeader />
      <StoreGate fallback={<div className="min-h-[calc(100dvh-66px)]" />}>
        <Journey />
      </StoreGate>
    </>
  );
}
