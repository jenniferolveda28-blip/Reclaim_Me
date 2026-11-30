import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileSearch, Search } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const EVENT_TYPES = [
  'key_rotation',
  'access_granted',
  'access_denied',
  'dna_verified',
  'suspicious_activity',
  'endpoint_group_accessed',
  'token_activation_failure'
];

export default function SystemIntegrityLog() {
  const [eventType, setEventType] = useState('all');
  const [outcome, setOutcome] = useState('all');
  const [q, setQ] = useState('');

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['systemIntegrityLog'],
    queryFn: () => base44.entities.SecurityLog.list('-created_date', 200)
  });

  const filtered = logs.filter((log) => {
    const matchesType = eventType === 'all' || log.event_type === eventType;
    const matchesOutcome = outcome === 'all' || String(log.success) === outcome;
    const term = q.toLowerCase();
    const matchesText = !term || (log.ip_address || '').toLowerCase().includes(term) || (log.details || '').toLowerCase().includes(term);
    return matchesType && matchesOutcome && matchesText;
  });

  const successes = logs.filter((l) => l.success).length;
  const successRate = logs.length ? Math.round((successes / logs.length) * 100) : 0;
  const distinctIps = new Set(logs.map((l) => l.ip_address).filter(Boolean)).size;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={FileSearch}
        title="System Integrity Log"
        subtitle="A filtered read of every security event, with origins and outcomes, for auditors verifying the platform behaved as designed."
      />

      <SharedStatGrid
        items={[
          { label: 'Events', value: logs.length },
          { label: 'Success Rate', value: `${successRate}%`, tone: successRate >= 90 ? 'text-green-400' : 'text-amber-400' },
          { label: 'Distinct IPs', value: distinctIps },
          { label: 'Failed Events', value: logs.length - successes, tone: 'text-red-400' }
        ]}
      />

      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-white font-semibold">Security events</h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search IP or details…" className="pl-9 bg-slate-950 border-slate-700 text-white w-56" />
              </div>
              <Select value={eventType} onValueChange={setEventType}>
                <SelectTrigger className="w-52 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All event types</SelectItem>
                  {EVENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t.replace(/_/g, ' ')}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={outcome} onValueChange={setOutcome}>
                <SelectTrigger className="w-40 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any outcome</SelectItem>
                  <SelectItem value="true">Success</SelectItem>
                  <SelectItem value="false">Failure</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <p className="text-slate-500 py-8 text-center">Loading log…</p>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500 py-8 text-center">No events match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-left">
                    <th className="pb-3 pr-4">Time</th>
                    <th className="pb-3 pr-4">Event</th>
                    <th className="pb-3 pr-4">IP Origin</th>
                    <th className="pb-3 pr-4">Threat</th>
                    <th className="pb-3 pr-4">Outcome</th>
                    <th className="pb-3 pr-4">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((log) => (
                    <tr key={log.id} className="border-b border-slate-800 hover:bg-slate-800/30">
                      <td className="py-3 pr-4 text-slate-500 text-xs whitespace-nowrap">{new Date(log.created_date).toLocaleString()}</td>
                      <td className="py-3 pr-4 text-white">{log.event_type?.replace(/_/g, ' ')}</td>
                      <td className="py-3 pr-4 text-slate-300 font-mono text-xs">{log.ip_address || '—'}</td>
                      <td className="py-3 pr-4 text-slate-400 capitalize">{log.threat_level || 'none'}</td>
                      <td className="py-3 pr-4">
                        <Badge variant="outline" className={log.success ? 'border-emerald-600/50 text-emerald-300' : 'border-red-600/50 text-red-300'}>
                          {log.success ? 'success' : 'failed'}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-slate-400 max-w-xs truncate">{log.details || '—'}</td>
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