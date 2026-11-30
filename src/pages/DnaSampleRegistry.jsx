import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dna, Search } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const statusStyle = {
  received: 'border-cyan-600/50 text-cyan-300',
  in_transit: 'border-blue-600/50 text-blue-300',
  lab_processing: 'border-amber-600/50 text-amber-300',
  hash_generated: 'border-purple-600/50 text-purple-300',
  activated: 'border-emerald-600/50 text-emerald-300',
  rejected: 'border-red-600/50 text-red-300',
  destroyed: 'border-slate-600 text-slate-400'
};

export default function DnaSampleRegistry() {
  const [status, setStatus] = useState('all');
  const [sampleType, setSampleType] = useState('all');
  const [q, setQ] = useState('');

  const { data: samples = [], isLoading } = useQuery({
    queryKey: ['dnaSampleRegistry'],
    queryFn: () => base44.entities.system_DnaSample.list('-received_date', 200)
  });
  const { data: logs = [] } = useQuery({
    queryKey: ['dnaRegistryLogs'],
    queryFn: () => base44.entities.SecurityLog.filter({ event_type: 'dna_verified' }, { sort: '-created_date', limit: 50 })
  });

  const filtered = samples.filter((s) => {
    const matchesStatus = status === 'all' || s.status === status;
    const matchesType = sampleType === 'all' || s.sample_type === sampleType;
    const term = q.toLowerCase();
    const matchesText = !term || (s.sample_id || '').toLowerCase().includes(term) || (s.submitter_name || '').toLowerCase().includes(term) || (s.submitter_email || '').toLowerCase().includes(term);
    return matchesStatus && matchesType && matchesText;
  });

  const processing = samples.filter((s) => ['received', 'in_transit', 'lab_processing'].includes(s.status)).length;
  const activated = samples.filter((s) => s.status === 'activated').length;
  const expiring = samples.filter((s) => {
    if (!s.retention_expires_date) return false;
    const days = (new Date(s.retention_expires_date).getTime() - Date.now()) / 86400000;
    return days >= 0 && days <= 30;
  }).length;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Dna}
        title="DNA Sample Registry"
        subtitle="Every biological sample in the pipeline, its lab status, retention expiry and the verification events written against it."
      />

      <SharedStatGrid
        items={[
          { label: 'Samples', value: samples.length },
          { label: 'In Processing', value: processing, tone: 'text-amber-400' },
          { label: 'Activated', value: activated, tone: 'text-green-400' },
          { label: 'Expiring ≤30d', value: expiring, tone: 'text-red-400' }
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sample or submitter…" className="pl-9 bg-slate-950 border-slate-700 text-white w-64" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-48 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any status</SelectItem>
            {Object.keys(statusStyle).map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sampleType} onValueChange={setSampleType}>
          <SelectTrigger className="w-40 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any sample type</SelectItem>
            <SelectItem value="saliva">Saliva</SelectItem>
            <SelectItem value="blood">Blood</SelectItem>
            <SelectItem value="hair">Hair</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-5">
          <h2 className="text-white font-semibold mb-4">Registered samples</h2>
          {isLoading ? (
            <p className="text-slate-500 py-8 text-center">Loading registry…</p>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500 py-8 text-center">No samples match this view.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-left">
                    <th className="pb-3 pr-4">Sample ID</th>
                    <th className="pb-3 pr-4">Type</th>
                    <th className="pb-3 pr-4">Submitter</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Lab</th>
                    <th className="pb-3 pr-4">Received</th>
                    <th className="pb-3 pr-4">Retention Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id} className="border-b border-slate-800 hover:bg-slate-800/30">
                      <td className="py-3 pr-4 text-white font-mono text-xs">{s.sample_id}</td>
                      <td className="py-3 pr-4 text-slate-300 capitalize">{s.sample_type}</td>
                      <td className="py-3 pr-4 text-slate-300">
                        {s.submitter_name}
                        {s.submitter_email && <span className="block text-xs text-slate-500">{s.submitter_email}</span>}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant="outline" className={statusStyle[s.status] || 'border-slate-600 text-slate-300'}>
                          {s.status?.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">{s.lab_name || '—'}</td>
                      <td className="py-3 pr-4 text-slate-500 text-xs">{s.received_date ? new Date(s.received_date).toLocaleDateString() : '—'}</td>
                      <td className="py-3 pr-4 text-slate-500 text-xs">{s.retention_expires_date ? new Date(s.retention_expires_date).toLocaleDateString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-5">
          <h2 className="text-white font-semibold mb-4">Associated verification logs</h2>
          {logs.length === 0 ? (
            <p className="text-slate-500 py-6 text-center">No DNA verification events logged.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-700 rounded-lg px-3 py-2 bg-slate-900/40">
                  <p className="text-sm text-slate-300">DNA verified · threat {log.threat_level || 'none'}</p>
                  <p className="text-xs text-slate-500">{new Date(log.created_date).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}