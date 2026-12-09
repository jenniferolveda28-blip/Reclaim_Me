import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import SharedReadGate from '@/components/enrollment/shared_ReadGate';
import { OVERVIEW_STEPS } from '@/lib/dnaConsentCopy';

export default function SharedEnrollOverviewStep({ onRead }) {
  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle>What DNA enrollment involves</CardTitle>
        <CardDescription>
          HelixVerify uses a short genetic profile, not your full genome, as the "something you are" factor for logging
          into your own accounts. Before you decide, here is the whole process in four steps.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ol className="space-y-4">
          {OVERVIEW_STEPS.map((s, i) => (
            <li key={s.t} className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <div>
                <p className="text-sm font-medium text-slate-200">{s.t}</p>
                <p className={`text-sm mt-0.5 ${s.strong ? 'text-slate-200 font-medium' : 'text-slate-400'}`}>{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-3 text-sm text-slate-200">
          <span className="font-semibold">The short version:</span> we learn only whether a fresh sample matches you,
          nothing else about your biology.
        </div>
        <SharedReadGate onReached={onRead} />
      </CardContent>
    </Card>
  );
}