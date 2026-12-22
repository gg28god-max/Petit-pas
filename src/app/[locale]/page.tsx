import { Welcome } from '@/components/pages/welcome';
import { AppHeader } from '@/components/shell/app-header';

// Welcome (first visit) or "Welcome back" with the return recap (R-12). The first-visit screen is in the
// static page, so it shows at once; saved data switches it to "Welcome back" after loading.
export default function WelcomePage() {
  return (
    <>
      <AppHeader language={false} />
      <Welcome />
    </>
  );
}
