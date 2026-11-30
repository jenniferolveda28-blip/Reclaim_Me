import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shuffle, Save, Play, Pause } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

export default function ScramblingOperations() {
  const [selectedId, setSelectedId] = useState('');
  const [draft, setDraft] = useState({ complexity: 100, interval: 5, status: 'active' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: sessions = [], isLoading, refetch } = useQuery({
    queryKey: ['scramblingOperations'],
    queryFn: () => base44.entities.ScramblingSession.list('-created_date', 100)
  });

  useEffect(() => {
    if (!selectedId && sessions.length > 0) setSelectedId(sessions[0].id);
  }, [sessions, selectedId]);

  const selected = sessions.find((s) => s.id === selectedId);

  useEffect(() => {
    if (selected) {
      setDraft({
        complexity: selected.complexity_level ?? 100,
        interval: selected.scramble_interval_seconds ?? 5,
        status: selected.status || 'active'
      });
    }
  }, [selectedId, selected?.updated_date]);

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    await base44.entities.ScramblingSession.update(selected.id, {
      complexity_level: Number(draft.complexity),
      scramble_interval_seconds: Number(draft.interval),
      status: draft.status
    });
    await refetch();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const quickStatus = async (session, status) => {
    await base44.entities.ScramblingSession.update(session.id, { status });
    await refetch();
  };

  const active = sessions.filter((s) => s.status === 'active').length;
  const avgComplexity = sessions.length ? Math.round(sessions.reduce((sum, s) => sum + (s.complexity_level || 0), 0) / sessions.length) : 0;
  const totalIterations = sessions.reduce((sum, s) => sum + (s.iterations || 0), 0);

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Shuffle}
        title="Scrambling Operations"
        subtitle="Tune the moving-target engine: how complex each scramble is, how often it runs, and whether it is live."
      />

      <SharedStatGrid
        items={[
          { label: 'Engine Sessions', value: sessions.length },
          { label: 'Active', value: active, tone: 'text-green-400' },
          { label: 'Avg Complexity', value: `${avgComplexity}/100` },
          { label: 'Iterations', value: totalIterations.toLocaleString(), tone: 'text-cyan-300' }
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="pt-5 space-y-5">
            <h2 className="text-white font-semibold">Configure engine</h2>
            <div className="space-y-2">
              <Label className="text-slate-300">Scramble session</Label>
              <Select value={selectedId} onValueChange={setSelectedId}>
                <SelectTrigger className="bg-slate-950 border-slate-700 text-white"><SelectValue placeholder="Select a session" /></SelectTrigger>
                <SelectContent>
                  {sessions.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.scramble_type?.replace(/_/g, ' ')} · {s.status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label className="text-slate-300">Complexity level</Label>
                <span className="text-sm text-cyan-300">{draft.complexity}/100</span>
              </div>
              <Slider
                value={[draft.complexity]}
                onValueChange={([v]) => setDraft({ ...draft, complexity: v })}
                min={0}
                max={100}
                step={1}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Interval (seconds)</Label>
              <Input
                type="number"
                min={0}
                value={draft.interval}
                onChange={(e) => setDraft({ ...draft, interval: e.target.value })}
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Engine status</Label>
              <Select value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v })}>
                <SelectTrigger className="bg-slate-950 border-slate-700 text-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={save} disabled={!selected || saving} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white">
              <Save className="w-4 h-4" /> {saving ? 'Saving…' : saved ? 'Saved' : 'Apply configuration'}
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="pt-5">
            <h2 className="text-white font-semibold mb-4">All sessions</h2>
            {isLoading ? (
              <p className="text-slate-500 py-8 text-center">Loading sessions…</p>
            ) : sessions.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">No scrambling sessions configured.</p>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {sessions.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-700 rounded-lg px-3 py-2 bg-slate-900/40">
                    <div>
                      <p className="text-white text-sm capitalize">{s.scramble_type?.replace(/_/g, ' ')}</p>
                      <p className="text-xs text-slate-500">
                        complexity {s.complexity_level ?? 0} · {s.scramble_interval_seconds ?? 0}s · {s.iterations || 0} iterations
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={s.status === 'active' ? 'border-emerald-600/50 text-emerald-300' : s.status === 'paused' ? 'border-amber-600/50 text-amber-300' : 'border-slate-600 text-slate-400'}
                      >
                        {s.status}
                      </Badge>
                      {s.status === 'active' ? (
                        <Button size="sm" variant="ghost" className="text-amber-300" onClick={() => quickStatus(s, 'paused')}>
                          <Pause className="w-3 h-3" />
                        </Button>
                      ) : (
                        <Button size="sm" variant="ghost" className="text-emerald-300" onClick={() => quickStatus(s, 'active')}>
                          <Play className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}