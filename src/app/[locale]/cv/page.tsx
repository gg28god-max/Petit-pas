import { CvPage } from '@/components/pages/cv-page';
import { AppHeader } from '@/components/shell/app-header';
import { StoreGate } from '@/components/shell/store-gate';

export default function CvRoute() {
  return (
    <>
      <AppHeader />
      <StoreGate fallback={<div className="min-h-[calc(100dvh-66px)]" />}>
        <CvPage />
      </StoreGate>
    </>
  );
}
