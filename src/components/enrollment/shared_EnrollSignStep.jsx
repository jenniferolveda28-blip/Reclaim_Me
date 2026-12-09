import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PenLine } from 'lucide-react';
import { AFFIRMATIONS, SUPPORT_EMAIL, PRIVACY_EMAIL } from '@/lib/dnaConsentCopy';

export default function SharedEnrollSignStep({ data, setData, checks, setChecks }) {
  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><PenLine className="w-5 h-5 text-cyan-400" /> Confirm your understanding</CardTitle>
        <CardDescription>By signing below, I affirm that:</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-3">
          {AFFIRMATIONS.map((a) => (
            <div key={a.key} className="flex items-start gap-3">
              <Checkbox
                id={`aff-${a.key}`}
                checked={!!checks[a.key]}
                onCheckedChange={(v) => setChecks({ ...checks, [a.key]: !!v })}
                className="mt-0.5 data-[state=checked]:bg-cyan-600 data-[state=checked]:border-cyan-600"
              />
              <label htmlFor={`aff-${a.key}`} className="text-sm text-slate-300 cursor-pointer">{a.text}</label>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-slate-800 space-y-2">
          <div className="grid sm:grid-cols-2 gap-3 text-sm text-slate-400">
            <p>Full legal name: <span className="text-slate-200">{data.enroll_name || '—'}</span></p>
            <p>Date: <span className="text-slate-200">{new Date().toLocaleDateString()}</span></p>
          </div>
          <Label>Signature (type your full legal name)</Label>
          <Input
            value={data.signature}
            onChange={(e) => setData({ ...data, signature: e.target.value })}
            placeholder={data.enroll_name}
            className="bg-slate-950 border-slate-700 font-mono"
          />
          {data.signature && data.signature !== data.enroll_name && (
            <p className="text-xs text-amber-400">Signature must exactly match your full name.</p>
          )}
        </div>
        <p className="text-[11px] text-slate-500">
          Withdraw consent at any time from Settings → Enrollment, or by contacting {SUPPORT_EMAIL}. Questions about your
          privacy rights: {PRIVACY_EMAIL}.
        </p>
      </CardContent>
    </Card>
  );
}