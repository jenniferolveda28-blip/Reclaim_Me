import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Radio } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

export default function WebhookEventHistory() {
  const [hook, setHook] = useState('all');
  const [outcome, setOutcome] = useState('all');

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['webhookEventHistory'],
    queryFn: () => base44.entities.system_WebhookEvent.list('-delivered_at', 200)
  });

  const names = [...new Set(events.map((e) => e.webhook_name).filter(Boolean))];
  const filtered = events.filter((e) => {
    const matchesHook = hook === 'all' || e.webhook_name === hook;
    const matchesOutcome = outcome === 'all' || String(e.success) === outcome;
    return matchesHook && matchesOutcome;
  });

  const successes = events.filter((e) => e.success).length;
  const successRate = events.length ? Math.round((successes / events.length) * 100) : 0;
  const avgLatency = events.length ? Math.round(events.reduce((s, e) => s + (e.latency_ms || 0), 0) / events.length) : 0;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Radio}
        title="Webhook Event History"
        subtitle="Recent delivery attempts to every registered webhook, with the response each external service returned."
      />

      <SharedStatGrid
        items={[
          { label: 'Deliveries', value: events.length },
          { label: 'Success Rate', value: `${successRate}%`, tone: successRate >= 95 ? 'text-green-400' : 'text-amber-400' },
          { label: 'Failures', value: events.length - successes, tone: 'text-red-400' },
          { label: 'Avg Latency', value: `${avgLatency}ms` }
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Select value={hook} onValueChange={setHook}>
          <SelectTrigger className="w-60 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All webhooks</SelectItem>
            {names.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={outcome} onValueChange={setOutcome}>
          <SelectTrigger className="w-40 bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any outcome</SelectItem>
            <SelectItem value="true">Delivered</SelectItem>
            <SelectItem value="false">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-5">
          {isLoading ? (
            <p className="text-slate-500 py-8 text-center">Loading deliveries…</p>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500 py-8 text-center">No deliveries match this view.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-left">
                    <th className="pb-3 pr-4">Delivered</th>
                    <th className="pb-3 pr-4">Webhook</th>
                    <th className="pb-3 pr-4">Event</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Latency</th>
                    <th className="pb-3 pr-4">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e) => (
                    <tr key={e.id} className="border-b border-slate-800 hover:bg-slate-800/30">
                      <td className="py-3 pr-4 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(e.delivered_at || e.created_date).toLocaleString()}
                      </td>
                      <td className="py-3 pr-4 text-white">{e.webhook_name}</td>
                      <td className="py-3 pr-4 text-slate-300">{e.event_type?.replace(/_/g, ' ')}</td>
                      <td className="py-3 pr-4">
                        <Badge variant="outline" className={e.success ? 'border-emerald-600/50 text-emerald-300' : 'border-red-600/50 text-red-300'}>
                          {e.response_status ? `HTTP ${e.response_status}` : e.success ? 'delivered' : 'failed'}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">{e.latency_ms ? `${e.latency_ms}ms` : '—'}</td>
                      <td className="py-3 pr-4 text-slate-400 max-w-xs truncate">{e.error_message || e.description || '—'}</td>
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