import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utilities/cn';

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface p-5 shadow-sm',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
