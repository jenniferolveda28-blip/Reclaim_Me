import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollText } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const THREAT_LEVELS = ['none', 'low', 'medium', 'high', 'critical'];

export default function SystemAuditTrail() {
  const [group, setGroup] = useState('all');
  const [threat, setThreat] = useState('all');
  const [success, setSuccess] = useState('all');

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['systemAuditTrail'],
    queryFn: () => base44.entities.SecurityLog.list('-created_date', 300)
  });

  const groups = [...new Set(logs.map((l) => l.endpoint_group_id).filter(Boolean))];
  const filtered = logs.filter((log) => {
    const matchesGroup = group === 'all' || log.endpoint_group_id === group;
    const matchesThreat = threat === 'all' || (log.threat_level || 'none') === threat;
    const matchesSuccess = success === 'all' || String(log.success) === success;
    return matchesGroup && matchesThreat && matchesSuccess;
  });

  const failures = logs.filter((l) => !l.success).length;
  const elevated = logs.filter((l) => ['high', 'critical'].includes(l.threat_level)).length;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={ScrollText}
        title="System Audit Trail"
        subtitle="The complete security event record, filterable by endpoint group, threat level and outcome for formal review."
      />

      <SharedStatGrid
        items={[
          { label: 'Logged Events', value: logs.length },
          { label: 'Endpoint Groups', value: groups.length },
          { label: 'High / Critical', value: elevated, tone: 'text-red-400' },
          { label: 'Failures', value: failures, tone: 'text-amber-400' }
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Select value={group} onValueChange={setGroup}>
          <SelectTrigger className="w-56 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All endpoint groups</SelectItem>
            {groups.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={threat} onValueChange={setThreat}>
          <SelectTrigger className="w-44 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any threat level</SelectItem>
            {THREAT_LEVELS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={success} onValueChange={setSuccess}>
          <SelectTrigger className="w-40 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any outcome</SelectItem>
            <SelectItem value="true">Success</SelectItem>
            <SelectItem value="false">Failure</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-slate-400">{filtered.length} events</span>
      </div>

      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-5">
          {isLoading ? (
            <p className="text-slate-500 py-8 text-center">Loading audit trail…</p>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500 py-8 text-center">No events match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-left">
                    <th className="pb-3 pr-4">Timestamp</th>
                    <th className="pb-3 pr-4">Event</th>
                    <th className="pb-3 pr-4">Endpoint Group</th>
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
                      <td className="py-3 pr-4 text-slate-300">{log.endpoint_group_id || '—'}</td>
                      <td className="py-3 pr-4 text-slate-300 capitalize">{log.threat_level || 'none'}</td>
                      <td className="py-3 pr-4">
                        <Badge variant="outline" className={log.success ? 'border-emerald-600/50 text-emerald-300' : 'border-red-600/50 text-red-300'}>
                          {log.success ? 'success' : 'failed'}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-slate-400 max-w-sm truncate">{log.details || '—'}</td>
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