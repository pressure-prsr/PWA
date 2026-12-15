import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utilities/cn';
import { NavItem } from '@/types/common';

interface BottomNavProps {
  items: NavItem[];
}

export function BottomNav({ items }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-surface/95 backdrop-blur lg:hidden"
      aria-label="Navigasi bawah mobile"
    >
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex min-w-[64px] flex-col items-center justify-center rounded-lg px-2 py-1.5 text-xs font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted hover:text-foreground',
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
