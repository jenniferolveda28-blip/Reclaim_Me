import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Radar, Save } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

export default function ExposureScans() {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: configs = [], isLoading, refetch } = useQuery({
    queryKey: ['exposureScanConfig'],
    queryFn: () => base44.entities.SecurityConfig.list('-created_date', 20)
  });
  const { data: exposures = [] } = useQuery({
    queryKey: ['exposureScanFindings'],
    queryFn: () => base44.entities.ExposureRecord.list('-discovery_date', 200)
  });

  const config = configs.find((c) => c.config_name === 'default') || configs[0];
  const values = draft || {
    dark: config?.dark_web_scan_frequency_hours ?? 24,
    exposure: config?.exposure_scan_frequency_hours ?? 168,
    autoRemoval: config?.auto_removal_enabled ?? true
  };

  const save = async () => {
    if (!config) return;
    setSaving(true);
    await base44.entities.SecurityConfig.update(config.id, {
      dark_web_scan_frequency_hours: Number(values.dark),
      exposure_scan_frequency_hours: Number(values.exposure),
      auto_removal_enabled: values.autoRemoval
    });
    await refetch();
    setDraft(null);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const scrubbed = exposures.filter((e) => e.status === 'scrubbed');
  const pending = exposures.filter((e) => ['discovered', 'opt_out_sent', 'pending_verification', 'escalated'].includes(e.status));
  const highRisk = exposures.filter((e) => (e.risk_score || 0) >= 70);

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Radar}
        title="Exposure Scans"
        subtitle="How often the platform scans the dark web and data brokers, what it has found, and what was removed automatically."
      />

      <SharedStatGrid
        items={[
          { label: 'Findings', value: exposures.length },
          { label: 'Awaiting Removal', value: pending.length, tone: 'text-amber-400' },
          { label: 'Auto-Removed', value: scrubbed.length, tone: 'text-green-400' },
          { label: 'High Risk', value: highRisk.length, tone: 'text-red-400' }
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="pt-5 space-y-4">
            <h2 className="text-white font-semibold">Scan frequency</h2>
            {isLoading ? (
              <p className="text-slate-500">Loading settings…</p>
            ) : (
              <>
                <div className="space-y-2">
                  <Label className="text-slate-300">Dark web scan (hours)</Label>
                  <Input
                    type="number"
                    value={values.dark}
                    onChange={(e) => setDraft({ ...values, dark: e.target.value })}
                    className="bg-slate-950 border-slate-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Broker exposure scan (hours)</Label>
                  <Input
                    type="number"
                    value={values.exposure}
                    onChange={(e) => setDraft({ ...values, exposure: e.target.value })}
                    className="bg-slate-950 border-slate-700 text-white"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-slate-300">Auto-removal for critical findings</Label>
                  <Switch checked={values.autoRemoval} onCheckedChange={(v) => setDraft({ ...values, autoRemoval: v })} />
                </div>
                <Button onClick={save} disabled={saving || !config} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white">
                  <Save className="w-4 h-4" /> {saving ? 'Saving…' : saved ? 'Saved' : 'Save scan settings'}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700 lg:col-span-2">
          <CardContent className="pt-5">
            <h2 className="text-white font-semibold mb-4">Recent findings</h2>
            {exposures.length === 0 ? (
              <p className="text-slate-500 py-6 text-center">No exposures discovered yet.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {exposures.slice(0, 25).map((e) => (
                  <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-700 rounded-lg px-3 py-2 bg-slate-900/40">
                    <div className="min-w-0">
                      <p className="text-white text-sm">{e.broker_name}</p>
                      <p className="text-xs text-slate-500">{e.exposure_type?.replace(/_/g, ' ')} · risk {e.risk_score ?? 0}</p>
                    </div>
                    <Badge variant="outline" className={e.status === 'scrubbed' ? 'border-emerald-600/50 text-emerald-300' : 'border-amber-600/50 text-amber-300'}>
                      {e.status?.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-5">
          <h2 className="text-white font-semibold mb-4">Auto-removal history</h2>
          {scrubbed.length === 0 ? (
            <p className="text-slate-500 py-6 text-center">Nothing has been scrubbed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-left">
                    <th className="pb-3 pr-4">Broker</th>
                    <th className="pb-3 pr-4">Exposure</th>
                    <th className="pb-3 pr-4">Method</th>
                    <th className="pb-3 pr-4">Removed</th>
                  </tr>
                </thead>
                <tbody>
                  {scrubbed.map((e) => (
                    <tr key={e.id} className="border-b border-slate-800">
                      <td className="py-3 pr-4 text-white">{e.broker_name}</td>
                      <td className="py-3 pr-4 text-slate-300">{e.exposure_type?.replace(/_/g, ' ')}</td>
                      <td className="py-3 pr-4 text-slate-300">{e.removal_method?.replace(/_/g, ' ') || '—'}</td>
                      <td className="py-3 pr-4 text-slate-500 text-xs">{e.scrubbed_date ? new Date(e.scrubbed_date).toLocaleString() : '—'}</td>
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