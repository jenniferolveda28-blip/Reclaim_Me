import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Key, Search } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const statusStyle = {
  active: 'border-emerald-600/50 text-emerald-300',
  expiring_soon: 'border-amber-600/50 text-amber-300',
  expired: 'border-red-600/50 text-red-300',
  revoked: 'border-slate-600 text-slate-400'
};

const formatInterval = (seconds) => {
  if (!seconds) return '—';
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 86400) return `${Math.round(seconds / 60)}m`;
  return `${Math.round(seconds / 86400)}d`;
};

export default function CipherPassMonitor() {
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const { data: keys = [], isLoading } = useQuery({
    queryKey: ['cipherPassMonitor'],
    queryFn: () => base44.entities.CipherPass.list('-created_date', 200)
  });

  const filtered = keys.filter((k) => {
    const matchesStatus = status === 'all' || k.status === status;
    const term = q.toLowerCase();
    const matchesText = !term || (k.key_name || '').toLowerCase().includes(term) || (k.endpoint_group_id || '').toLowerCase().includes(term);
    return matchesStatus && matchesText;
  });

  const active = keys.filter((k) => k.status === 'active').length;
  const totalUsage = keys.reduce((sum, k) => sum + (k.usage_count || 0), 0);
  const averageInterval = keys.length
    ? Math.round(keys.reduce((sum, k) => sum + (k.rotation_interval || 0), 0) / keys.length)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Key}
        title="CipherPass Monitor"
        subtitle="Every CipherPass key, its rotation interval and live usage count, so key health can be verified at a glance."
      />

      <SharedStatGrid
        items={[
          { label: 'Total Keys', value: keys.length },
          { label: 'Active', value: active, tone: 'text-green-400' },
          { label: 'Average Rotation', value: formatInterval(averageInterval) },
          { label: 'Total Usage', value: totalUsage.toLocaleString(), tone: 'text-cyan-300' }
        ]}
      />

      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-white font-semibold">Key Inventory</h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search key or system…"
                  className="pl-9 bg-slate-950 border-slate-700 text-white w-64"
                />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-44 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expiring_soon">Expiring soon</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="revoked">Revoked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <p className="text-slate-500 py-8 text-center">Loading keys…</p>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500 py-8 text-center">No keys match this view.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-left">
                    <th className="pb-3 pr-4">Key</th>
                    <th className="pb-3 pr-4">System</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Rotation Interval</th>
                    <th className="pb-3 pr-4">Last Rotated</th>
                    <th className="pb-3 pr-4">Expires</th>
                    <th className="pb-3 pr-4">Usage</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((k) => (
                    <tr key={k.id} className="border-b border-slate-800 hover:bg-slate-800/30">
                      <td className="py-3 pr-4 text-white">{k.key_name || 'Unnamed'}</td>
                      <td className="py-3 pr-4 text-slate-300">{k.endpoint_group_id || '—'}</td>
                      <td className="py-3 pr-4">
                        <Badge variant="outline" className={statusStyle[k.status] || 'border-slate-600 text-slate-300'}>
                          {k.status?.replace(/_/g, ' ') || 'unknown'}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">{formatInterval(k.rotation_interval)}</td>
                      <td className="py-3 pr-4 text-slate-500 text-xs">
                        {k.last_rotated ? new Date(k.last_rotated).toLocaleString() : '—'}
                      </td>
                      <td className="py-3 pr-4 text-slate-500 text-xs">
                        {k.expires_at ? new Date(k.expires_at).toLocaleDateString() : '—'}
                      </td>
                      <td className="py-3 pr-4 text-cyan-300">{(k.usage_count || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}