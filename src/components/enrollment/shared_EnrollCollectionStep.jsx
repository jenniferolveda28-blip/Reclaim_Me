import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SharedReadGate from '@/components/enrollment/shared_ReadGate';
import { SAMPLE_TYPES } from '@/lib/dnaConsentCopy';

export default function SharedEnrollCollectionStep({ data, setData, onRead }) {
  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle>Choosing your sample type</CardTitle>
        <CardDescription>
          <span className="font-semibold text-slate-300">Important:</span> your choice only affects enrollment. After
          enrollment, everyday authentication always uses a small saliva sample applied to your wearable token. No kits,
          no mailings, no needles.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-3">
          {SAMPLE_TYPES.map((st) => {
            const selected = data.sample_type === st.value;
            return (
              <button
                key={st.value}
                type="button"
                onClick={() => setData({ ...data, sample_type: st.value })}
                className={`text-left p-3 rounded-lg border transition-colors ${selected ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-700 bg-slate-950 hover:border-slate-600'}`}
              >
                <p className="text-sm font-medium">{st.label}</p>
                <p className="text-xs text-slate-500 mt-1">{st.detail}</p>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-slate-400">
          Whichever you choose, the lab tests only the specific authentication markers listed in Step 4 and destroys the
          raw sample after testing.
        </p>
        <div className="pt-2 border-t border-slate-800">
          <Label className="mb-2 block">Your details</Label>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input placeholder="Full legal name" value={data.enroll_name} onChange={(e) => setData({ ...data, enroll_name: e.target.value })} className="bg-slate-950 border-slate-700" />
            <Input type="email" placeholder="Email address" value={data.enroll_email} onChange={(e) => setData({ ...data, enroll_email: e.target.value })} className="bg-slate-950 border-slate-700" />
          </div>
        </div>
        <SharedReadGate onReached={onRead} />
      </CardContent>
    </Card>
  );
}