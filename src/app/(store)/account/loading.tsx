import { Skeleton } from '@/components/ui/states';

export default function AccountLoading() {
  return (
    <div role="status" aria-label="Loading your account" className="grid gap-6">
      <Skeleton className="h-10 w-64 max-w-full rounded-pill" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
  );
}
