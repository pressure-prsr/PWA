import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 bg-warning px-4 py-2 text-xs font-medium text-white"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>Anda sedang offline. Progres akan disinkronkan saat kembali online.</span>
    </div>
  );
}
