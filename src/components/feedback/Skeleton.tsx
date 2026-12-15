import { cn } from '@/lib/utilities/cn';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse rounded-lg bg-border/60', className)}
      aria-hidden="true"
    />
  );
}
