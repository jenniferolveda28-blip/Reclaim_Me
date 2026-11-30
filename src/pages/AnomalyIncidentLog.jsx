import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Brain, Search } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const severityStyle = {
  low: 'border-slate-600 text-slate-300',
  medium: 'border-amber-600/50 text-amber-300',
  high: 'border-orange-600/50 text-orange-300',
  critical: 'border-red-600/50 text-red-300'
};

const statusStyle = {
  detected: 'border-cyan-600/50 text-cyan-300',
  investigating: 'border-amber-600/50 text-amber-300',
  confirmed_threat: 'border-red-600/50 text-red-300',
  false_positive: 'border-slate-600 text-slate-400',
  resolved: 'border-emerald-600/50 text-emerald-300'
};

export default function AnomalyIncidentLog() {
  const [severity, setSeverity] = useState('all');
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [savingId, setSavingId] = useState(null);

  const { data: anomalies = [], isLoading, refetch } = useQuery({
    queryKey: ['anomalyIncidentLog'],
    queryFn: () => base44.entities.BehaviorAnomaly.list('-created_date', 200)
  });

  const setAnomalyStatus = async (id, nextStatus) => {
    setSavingId(id);
    await base44.entities.BehaviorAnomaly.update(id, { status: nextStatus });
    await refetch();
    setSavingId(null);
  };

  const filtered = anomalies.filter((a) => {
    const matchesSeverity = severity === 'all' || a.severity === severity;
    const matchesStatus = status === 'all' || a.status === status;
    const term = q.toLowerCase();
    const matchesText = !term || (a.user_identifier || '').toLowerCase().includes(term) || (a.anomaly_type || '').toLowerCase().includes(term);
    return matchesSeverity && matchesStatus && matchesText;
  });

  const open = anomalies.filter((a) => ['detected', 'investigating'].includes(a.status)).length;
  const critical = anomalies.filter((a) => a.severity === 'critical').length;
  const confirmed = anomalies.filter((a) => a.status === 'confirmed_threat').length;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Brain}
        title="Anomaly Incident Log"
        subtitle="Every behavioural anomaly the detector raised, why it flagged it, and where the review currently stands."
      />

      <SharedStatGrid
        items={[
          { label: 'Anomalies', value: anomalies.length },
          { label: 'Open Reviews', value: open, tone: 'text-amber-400' },
          { label: 'Critical', value: critical, tone: 'text-red-400' },
          { label: 'Confirmed Threats', value: confirmed, tone: 'text-orange-300' }
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search user or anomaly…" className="pl-9 bg-slate-950 border-slate-700 text-white w-64" />
        </div>
        <Select value={severity} onValueChange={setSeverity}>
          <SelectTrigger className="w-40 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any severity</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-48 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any status</SelectItem>
            <SelectItem value="detected">Detected</SelectItem>
            <SelectItem value="investigating">Investigating</SelectItem>
            <SelectItem value="confirmed_threat">Confirmed threat</SelectItem>
            <SelectItem value="false_positive">False positive</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <p className="text-slate-500 py-8 text-center">Loading anomalies…</p>
      ) : filtered.length === 0 ? (
        <Card className="bg-slate-800/50 border-slate-700"><CardContent className="py-10 text-center text-slate-500">No anomalies match this view.</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((a) => (
            <Card key={a.id} className="bg-slate-800/50 border-slate-700">
              <CardContent className="pt-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-white font-semibold capitalize">{a.anomaly_type?.replace(/_/g, ' ')}</p>
                    <p className="text-sm text-slate-400">{a.user_identifier} · detected {new Date(a.detection_timestamp || a.created_date).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={severityStyle[a.severity] || severityStyle.medium}>{a.severity}</Badge>
                    <Badge variant="outline" className={statusStyle[a.status] || statusStyle.detected}>{a.status?.replace(/_/g, ' ')}</Badge>
                    <span className="text-xs text-slate-400">deviation {a.deviation_score ?? '—'}</span>
                  </div>
                </div>
                {a.ai_reasoning && (
                  <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-3">
                    <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">AI reasoning</p>
                    <p className="text-sm text-slate-300">{a.ai_reasoning}</p>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {['investigating', 'confirmed_threat', 'false_positive', 'resolved'].filter((s) => s !== a.status).map((next) => (
                    <Button
                      key={next}
                      size="sm"
                      variant="outline"
                      disabled={savingId === a.id}
                      onClick={() => setAnomalyStatus(a.id, next)}
                      className="border-slate-600 text-slate-200 capitalize"
                    >
                      {next.replace(/_/g, ' ')}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}