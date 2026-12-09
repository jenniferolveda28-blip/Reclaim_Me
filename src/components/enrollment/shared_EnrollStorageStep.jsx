import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import SharedReadGate from '@/components/enrollment/shared_ReadGate';
import SharedEnrollList from '@/components/enrollment/shared_EnrollList';
import { STORED, NOT_STORED, WHO_SEES, HOW_LONG, RIGHTS, GINA } from '@/lib/dnaConsentCopy';

export default function SharedEnrollStorageStep({ onRead }) {
  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle>What we keep, and for how long</CardTitle>
        <CardDescription>Please read carefully. This is the part most companies bury.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <SharedEnrollList title="What is stored" items={STORED} tone="good" />
        <SharedEnrollList title="What is NOT stored, ever" items={NOT_STORED} tone="bad" />
        <SharedEnrollList title="Who else sees your data" items={WHO_SEES} />
        <SharedEnrollList title="How long we keep it" items={HOW_LONG} />
        <SharedEnrollList title="Your rights" items={RIGHTS} />
        <SharedEnrollList title="Legal protections that apply to you" items={GINA} />
        <SharedReadGate onReached={onRead} />
      </CardContent>
    </Card>
  );
}