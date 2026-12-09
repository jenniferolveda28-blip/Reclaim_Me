import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import SharedReadGate from '@/components/enrollment/shared_ReadGate';
import SharedEnrollList from '@/components/enrollment/shared_EnrollList';
import { LAB, WE_WILL, WE_WILL_NOT } from '@/lib/dnaConsentCopy';

export default function SharedEnrollUsageStep({ onRead }) {
  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle>Exactly how your genetic hash is used</CardTitle>
        <CardDescription>
          Your enrollment hash has one purpose and one purpose only:{' '}
          <span className="font-semibold text-slate-200">verifying that the person authenticating with your token is you.</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="rounded-lg border border-emerald-900/40 bg-emerald-500/5 p-4">
          <SharedEnrollList title="We WILL" items={WE_WILL} tone="good" />
        </div>
        <div className="rounded-lg border border-rose-900/40 bg-rose-500/5 p-4">
          <SharedEnrollList title="We WILL NOT" items={WE_WILL_NOT} tone="bad" />
        </div>
        <p className="text-sm text-slate-400">
          <span className="font-semibold text-slate-200">The markers tested.</span> The laboratory measures a fixed,
          published panel of five marker regions ([HLA-DRB1], [APOE], [CYP2D6], [MTHFR], [ACE]). These regions are used
          solely as high-variability "fingerprints" to distinguish individuals.{' '}
          <span className="font-semibold text-slate-200">No medical interpretation of any marker is performed, returned, or stored.</span>
        </p>
        <p className="text-sm text-slate-400">
          <span className="font-semibold text-slate-200">Third-party processing:</span> sample transport, [laboratory
          name, address], and destruction occur under written agreements restricting use to enrollment processing for
          HelixVerify. Lab: {LAB}.
        </p>
        <SharedReadGate onReached={onRead} />
      </CardContent>
    </Card>
  );
}