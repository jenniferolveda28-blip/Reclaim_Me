import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Lock, RefreshCw } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const statusStyle = {
  active: 'border-emerald-600/50 text-emerald-300',
  expiring_soon: 'border-amber-600/50 text-amber-300',
  expired: 'border-red-600/50 text-red-300',
  revoked: 'border-slate-600 text-slate-400'
};

const lifecyclePercent = (key) => {
  if (!key.rotation_interval || !key.last_rotated) return 0;
  const elapsed = (Date.now() - new Date(key.last_rotated).getTime()) / 1000;
  return Math.min(100, Math.max(0, Math.round((elapsed / key.rotation_interval) * 100)));
};

export default function QuantumKeyVault() {
  const [rotatingId, setRotatingId] = useState(null);

  const { data: universal = [], isLoading, refetch } = useQuery({
    queryKey: ['quantumVaultUniversal'],
    queryFn: () => base44.entities.UniversalKey.list('-created_date', 200)
  });
  const { data: cipher = [] } = useQuery({
    queryKey: ['quantumVaultCipher'],
    queryFn: () => base44.entities.CipherPass.list('-created_date', 200)
  });

  const keys = [
    ...universal.map((k) => ({ ...k, vault: 'Universal' })),
    ...cipher.map((k) => ({ ...k, vault: 'CipherPass' }))
  ];

  const rotateNow = async (key) => {
    setRotatingId(key.id);
    const now = new Date();
    const expires = new Date(now.getTime() + (key.rotation_interval || 86400) * 1000);
    const entity = key.vault === 'Universal' ? base44.entities.UniversalKey : base44.entities.CipherPass;
    await entity.update(key.id, {
      last_rotated: now.toISOString(),
      expires_at: expires.toISOString(),
      status: 'active'
    });
    await refetch();
    setRotatingId(null);
  };

  const dueSoon = keys.filter((k) => lifecyclePercent(k) >= 80 && k.status !== 'revoked').length;
  const revoked = keys.filter((k) => k.status === 'revoked').length;
  const avgInterval = keys.length
    ? Math.round(keys.reduce((s, k) => s + (k.rotation_interval || 0), 0) / keys.length / 3600)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Lock}
        title="Quantum Key Vault"
        subtitle="Both key rings in one vault view: where each key sits in its rotation cycle and which ones are close to expiry."
      />

      <SharedStatGrid
        items={[
          { label: 'Keys in Vault', value: keys.length },
          { label: 'Due for Rotation', value: dueSoon, tone: 'text-amber-400' },
          { label: 'Revoked', value: revoked, tone: 'text-red-400' },
          { label: 'Avg Interval', value: `${avgInterval}h` }
        ]}
      />

      {isLoading ? (
        <p className="text-slate-500 py-8 text-center">Loading vault…</p>
      ) : keys.length === 0 ? (
        <Card className="bg-slate-800/50 border-slate-700"><CardContent className="py-10 text-center text-slate-500">No keys in the vault yet.</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {keys.map((key) => {
            const percent = lifecyclePercent(key);
            return (
              <Card key={`${key.vault}-${key.id}`} className="bg-slate-800/50 border-slate-700">
                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-white font-semibold">{key.key_name || 'Unnamed key'}</p>
                      <p className="text-xs text-slate-500">
                        {key.vault} · {key.endpoint_group_id || key.universe_id || 'unassigned'}
                      </p>
                    </div>
                    <Badge variant="outline" className={statusStyle[key.status] || statusStyle.active}>
                      {key.status?.replace(/_/g, ' ')}
                    </Badge>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>Lifecycle</span>
                      <span>{percent}% of interval elapsed</span>
                    </div>
                    <Progress value={percent} className="h-2 bg-slate-900" />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>Interval {Math.round((key.rotation_interval || 0) / 3600)}h · usage {(key.usage_count || 0).toLocaleString()}</span>
                    <span>Expires {key.expires_at ? new Date(key.expires_at).toLocaleDateString() : '—'}</span>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={rotatingId === key.id}
                    onClick={() => rotateNow(key)}
                    className="border-slate-600 text-slate-200"
                  >
                    <RefreshCw className={`w-3 h-3 ${rotatingId === key.id ? 'animate-spin' : ''}`} /> Rotate now
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}