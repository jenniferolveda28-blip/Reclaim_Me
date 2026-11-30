import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Link2, Plus, Pencil } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const emptyForm = { webhook_name: '', target_url: '', event_types: '', description: '', is_active: true };

export default function WebhookManager() {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const { data: hooks = [], isLoading, refetch } = useQuery({
    queryKey: ['webhookManager'],
    queryFn: () => base44.entities.WebhookEndpoint.list('-created_date', 100)
  });

  const openEdit = (hook) => {
    setEditingId(hook.id);
    setError('');
    setForm({
      webhook_name: hook.webhook_name || '',
      target_url: hook.target_url || '',
      event_types: (hook.event_types || []).join(', '),
      description: hook.description || '',
      is_active: hook.is_active !== false
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  };

  const save = async () => {
    if (!form.webhook_name.trim() || !form.target_url.trim()) {
      setError('A webhook needs a name and a target URL.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      webhook_name: form.webhook_name.trim(),
      target_url: form.target_url.trim(),
      event_types: form.event_types.split(',').map((e) => e.trim()).filter(Boolean),
      description: form.description,
      is_active: form.is_active
    };
    try {
      if (editingId) await base44.entities.WebhookEndpoint.update(editingId, payload);
      else await base44.entities.WebhookEndpoint.create(payload);
      reset();
      await refetch();
    } catch (err) {
      setError(err.message || 'Could not save this webhook.');
    } finally {
      setSaving(false);
    }
  };

  const failing = hooks.filter((h) => h.last_response_status >= 400).length;
  const active = hooks.filter((h) => h.is_active).length;

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Link2}
        title="Webhook Manager"
        subtitle="Register and maintain the endpoints that receive security alerts, and see which ones are currently healthy."
      >
        <Button onClick={reset} variant="outline" className="border-slate-600 text-slate-200">
          <Plus className="w-4 h-4" /> New webhook
        </Button>
      </SharedPageHeader>

      <SharedStatGrid
        items={[
          { label: 'Endpoints', value: hooks.length },
          { label: 'Active', value: active, tone: 'text-green-400' },
          { label: 'Failing', value: failing, tone: 'text-red-400' },
          { label: 'Total Triggers', value: hooks.reduce((s, h) => s + (h.trigger_count || 0), 0).toLocaleString() }
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-slate-800/50 border-slate-700 lg:col-span-2">
          <CardContent className="pt-5">
            <h2 className="text-white font-semibold mb-4">Registered Endpoints</h2>
            {isLoading ? (
              <p className="text-slate-500 py-8 text-center">Loading endpoints…</p>
            ) : hooks.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">No webhook endpoints registered yet.</p>
            ) : (
              <div className="space-y-3">
                {hooks.map((hook) => (
                  <div key={hook.id} className="border border-slate-700 rounded-lg p-4 bg-slate-900/40">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-white font-medium flex items-center gap-2">
                          {hook.webhook_name}
                          <Badge variant="outline" className={hook.is_active ? 'border-emerald-600/50 text-emerald-300' : 'border-slate-600 text-slate-400'}>
                            {hook.is_active ? 'active' : 'paused'}
                          </Badge>
                        </p>
                        <p className="text-xs text-slate-500 break-all mt-1">{hook.target_url}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(hook.event_types || []).map((evt) => (
                            <span key={evt} className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">{evt}</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-slate-400">
                          {hook.last_response_status ? `HTTP ${hook.last_response_status}` : 'No delivery yet'}
                        </p>
                        <p className="text-xs text-slate-500">{(hook.trigger_count || 0).toLocaleString()} triggers</p>
                        <Button size="sm" variant="ghost" className="text-cyan-300 mt-1" onClick={() => openEdit(hook)}>
                          <Pencil className="w-3 h-3" /> Edit
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="pt-5 space-y-4">
            <h2 className="text-white font-semibold">{editingId ? 'Edit endpoint' : 'Add endpoint'}</h2>
            <div className="space-y-2">
              <Label className="text-slate-300">Name</Label>
              <Input value={form.webhook_name} onChange={(e) => setForm({ ...form, webhook_name: e.target.value })} className="bg-slate-950 border-slate-700 text-white" placeholder="PagerDuty – universe down" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Target URL</Label>
              <Input value={form.target_url} onChange={(e) => setForm({ ...form, target_url: e.target.value })} className="bg-slate-950 border-slate-700 text-white" placeholder="https://…" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Event types</Label>
              <Input value={form.event_types} onChange={(e) => setForm({ ...form, event_types: e.target.value })} className="bg-slate-950 border-slate-700 text-white" placeholder="threat_detected, key_rotation" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Notes</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-slate-950 border-slate-700 text-white" rows={3} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-slate-300">Active</Label>
              <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <div className="flex gap-2">
              <Button onClick={save} disabled={saving} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white">
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add webhook'}
              </Button>
              {editingId && <Button variant="ghost" onClick={reset} className="text-slate-300">Cancel</Button>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}