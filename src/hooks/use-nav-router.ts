import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { startProgress } from '@/lib/nav-progress';

/** The router for moving to another page from a script: shows the progress bar as a link does. */
export function useNavRouter() {
  const router = useRouter();
  return useMemo(
    () => ({
      push: (href: string) => {
        startProgress();
        router.push(href);
      },
      replace: (href: string) => {
        startProgress();
        router.replace(href);
      },
    }),
    [router],
  );
}
