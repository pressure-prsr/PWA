import { Badge, Card } from '@/components/ui';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { CONTENT_SCHEMA_VERSION } from '@/types/contentBlocks';

export function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Settings</h1>
        <p className="mt-1 text-sm text-muted">Status konfigurasi sistem dan arsitektur EduPath.</p>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Koneksi Supabase</span>
          <Badge variant={isSupabaseConfigured ? 'success' : 'warning'}>
            {isSupabaseConfigured ? 'Terkonfigurasi' : 'Belum Dikonfigurasi'}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Versi Skema Content Block</span>
          <Badge variant="primary">v{CONTENT_SCHEMA_VERSION}</Badge>
        </div>
      </Card>
    </div>
  );
}
