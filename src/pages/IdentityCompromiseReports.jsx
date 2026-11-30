import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const statusStyle = {
  submitted: 'border-cyan-600/50 text-cyan-300',
  under_review: 'border-amber-600/50 text-amber-300',
  mitigation_in_progress: 'border-orange-600/50 text-orange-300',
  resolved: 'border-emerald-600/50 text-emerald-300'
};

const NEXT_STEPS = ['under_review', 'mitigation_in_progress', 'resolved'];

export default function IdentityCompromiseReports() {
  const [status, setStatus] = useState('all');
  const [savingId, setSavingId] = useState(null);

  const { data: reports = [], isLoading, refetch } = useQuery({
    queryKey: ['identityCompromiseReports'],
    queryFn: () => base44.entities.user_IdentityCompromiseReport.list('-created_date', 200)
  });

  const advance = async (report, nextStatus) => {
    setSavingId(report.id);
    await base44.entities.user_IdentityCompromiseReport.update(report.id, { status: nextStatus });
    await refetch();
    setSavingId(null);
  };

  const filtered = status === 'all' ? reports : reports.filter((r) => r.status === status);
  const open = reports.filter((r) => r.status !== 'resolved').length;
  const critical = reports.filter((r) => ['high', 'critical'].includes(r.severity)).length;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={ShieldAlert}
        title="Identity Compromise Reports"
        subtitle="Cases submitted by people who suspect their identity was taken over, with the accounts at risk and the checklist steps already completed."
      />

      <SharedStatGrid
        items={[
          { label: 'Total Reports', value: reports.length },
          { label: 'Open Cases', value: open, tone: 'text-amber-400' },
          { label: 'High / Critical', value: critical, tone: 'text-red-400' },
          { label: 'Resolved', value: reports.filter((r) => r.status === 'resolved').length, tone: 'text-green-400' }
        ]}
      />

      <div className="flex items-center gap-3">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-56 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="submitted">Submitted</SelectItem>
            <SelectItem value="under_review">Under review</SelectItem>
            <SelectItem value="mitigation_in_progress">Mitigation in progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <p className="text-slate-500 py-8 text-center">Loading reports…</p>
      ) : filtered.length === 0 ? (
        <Card className="bg-slate-800/50 border-slate-700"><CardContent className="py-10 text-center text-slate-500">No reports in this view.</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((report) => (
            <Card key={report.id} className="bg-slate-800/50 border-slate-700">
              <CardContent className="pt-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-white font-semibold">{report.reporter_name || report.reporter_email}</p>
                    <p className="text-sm text-slate-400">
                      {report.compromise_type?.replace(/_/g, ' ')} · reported {report.incident_date || new Date(report.created_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={report.severity === 'critical' || report.severity === 'high' ? 'border-red-600/50 text-red-300' : 'border-slate-600 text-slate-300'}>
                      {report.severity}
                    </Badge>
                    <Badge variant="outline" className={statusStyle[report.status] || statusStyle.submitted}>
                      {report.status?.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </div>

                <p className="text-sm text-slate-300">{report.summary}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-3">
                    <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Affected accounts</p>
                    <p className="text-slate-300">{report.affected_accounts || 'Not specified'}</p>
                  </div>
                  <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-3">
                    <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Checklist progress</p>
                    <p className="text-slate-300">
                      {(report.checklist_completed_steps || []).length} steps completed
                      {report.auto_scrub_triggered ? ' · auto-scrub escalated' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {NEXT_STEPS.filter((s) => s !== report.status).map((next) => (
                    <Button
                      key={next}
                      size="sm"
                      variant="outline"
                      disabled={savingId === report.id}
                      onClick={() => advance(report, next)}
                      className="border-slate-600 text-slate-200"
                    >
                      {next === 'resolved' && <CheckCircle2 className="w-3 h-3" />}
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