import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dna, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import SharedEnrollOverviewStep from '@/components/enrollment/shared_EnrollOverviewStep';
import SharedEnrollCollectionStep from '@/components/enrollment/shared_EnrollCollectionStep';
import SharedEnrollStorageStep from '@/components/enrollment/shared_EnrollStorageStep';
import SharedEnrollUsageStep from '@/components/enrollment/shared_EnrollUsageStep';
import SharedEnrollSignStep from '@/components/enrollment/shared_EnrollSignStep';
import { AFFIRMATIONS } from '@/lib/dnaConsentCopy';

const STEPS = [
  { key: 'overview', label: 'Overview' },
  { key: 'collection', label: 'Collection' },
  { key: 'storage', label: 'Long-Term Storage' },
  { key: 'usage', label: 'Specific Usage' },
  { key: 'sign', label: 'Review & Sign' },
];

export default function SharedDnaEnrollment() {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [readSteps, setReadSteps] = useState({});
  const [checks, setChecks] = useState({});
  const [data, setData] = useState({
    enroll_name: '',
    enroll_email: '',
    sample_type: 'saliva',
    signature: '',
  });

  const markRead = useCallback(() => {
    setReadSteps((r) => (r[step] ? r : { ...r, [step]: true }));
  }, [step]);

  const createMutation = useMutation({
    mutationFn: (payload) => base44.entities.system_DnaEnrollment.create({
      ...payload,
      retention_period: 'indefinite_renewal',
      consent_collection: true,
      consent_storage: true,
      consent_usage: true,
      consent_gina_acknowledged: true,
      enrollment_date: new Date().toISOString(),
      status: 'pending',
    }),
    onSuccess: () => {
      setDone(true);
      toast({ title: 'Enrollment submitted', description: 'Your consent record has been saved.' });
    },
    onError: (e) => toast({
      variant: 'destructive',
      title: 'Enrollment failed',
      description: e?.message || 'Could not save your enrollment.',
    }),
  });

  const allChecked = AFFIRMATIONS.every((a) => checks[a.key]);
  const canAdvance = () => {
    if (step === 1 && (!data.enroll_name.trim() || !data.enroll_email.trim())) return false;
    if (step === 4) return allChecked && !!data.enroll_name && data.signature === data.enroll_name;
    return !!readSteps[step];
  };

  const submit = () => {
    if (data.signature !== data.enroll_name) {
      toast({ variant: 'destructive', title: 'Signature mismatch', description: 'Your typed signature must match your full name.' });
      return;
    }
    createMutation.mutate(data);
  };

  if (done) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-6">
        <Card className="max-w-lg w-full bg-slate-900/50 border-emerald-900/40">
          <CardContent className="pt-10 pb-10 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold">Enrollment Confirmed</h2>
            <p className="text-slate-400 text-sm mt-2">
              Thank you, {data.enroll_name.split(' ')[0]}. Your consent record is saved and a collection
              kit will be shipped to your address on file. A confirmation email will be sent to{' '}
              <span className="text-slate-300">{data.enroll_email}</span>.
            </p>
            <div className="mt-6 flex gap-2 justify-center">
              <Button asChild variant="outline" className="border-slate-700 text-slate-300"><Link to="/destruction-policy">View Destruction Policy</Link></Button>
              <Button asChild className="bg-cyan-600 hover:bg-cyan-500"><Link to="/">Back to Dashboard</Link></Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="border-b border-slate-800 bg-slate-900/60 backdrop-blur sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <Link to="/" className="text-slate-400 hover:text-cyan-400 shrink-0"><ArrowLeft className="w-5 h-5" /></Link>
          <div>
            <h1 className="text-lg font-bold flex items-center gap-2"><Dna className="w-5 h-5 text-cyan-400" /> DNA Identity Enrollment</h1>
            <p className="text-xs text-slate-500">Step {step + 1} of {STEPS.length} · {STEPS[step].label}</p>
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-4">
          <ol className="flex items-center justify-between gap-1">
            {STEPS.map((s, i) => {
              const state = i < step ? 'done' : i === step ? 'current' : 'todo';
              return (
                <li key={s.key} className="flex items-center gap-1 flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold border ${
                      state === 'done' ? 'bg-cyan-600 border-cyan-600 text-white' :
                      state === 'current' ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300' :
                      'bg-slate-900 border-slate-700 text-slate-500'
                    }`}>
                      {state === 'done' ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                    </div>
                    <span className={`text-[9px] sm:text-[10px] hidden sm:block ${state === 'todo' ? 'text-slate-600' : 'text-slate-400'}`}>{s.label}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`h-0.5 flex-1 mx-1 rounded ${i < step ? 'bg-cyan-600' : 'bg-slate-800'}`} />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {step === 0 && <SharedEnrollOverviewStep onRead={markRead} />}
        {step === 1 && <SharedEnrollCollectionStep data={data} setData={setData} onRead={markRead} />}
        {step === 2 && <SharedEnrollStorageStep onRead={markRead} />}
        {step === 3 && <SharedEnrollUsageStep onRead={markRead} />}
        {step === 4 && <SharedEnrollSignStep data={data} setData={setData} checks={checks} setChecks={setChecks} />}

        <div className="mt-6 space-y-2">
          {step < 4 && !readSteps[step] && (
            <p className="text-xs text-amber-400 text-right">Scroll to the end of this step to continue.</p>
          )}
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="border-slate-700 text-slate-300">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => canAdvance() && setStep((s) => s + 1)} disabled={!canAdvance()} className="bg-cyan-600 hover:bg-cyan-500">
                Continue <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={submit} disabled={!canAdvance() || createMutation.isPending} className="bg-emerald-600 hover:bg-emerald-500">
                {createMutation.isPending ? 'Submitting…' : 'Sign & Submit Enrollment'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}