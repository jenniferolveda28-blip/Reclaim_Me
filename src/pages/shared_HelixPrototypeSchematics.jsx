import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import PrintReportButton from '@/components/PrintReportButton';

const NOTICE =
  'Concept design. No wristband hardware has been built and no biological sample has been processed. Everything about the device below is a research goal still to be tested.';

const UNLOCK_FLOW = [
  ['1. Enroll', 'A lab turns the owner\'s DNA sample into data, which is encoded on the wristband. (Needs a bioengineer and lab partner.)'],
  ['2. Learn the baseline', 'The band learns the owner\'s normal routine, including exercise: heart rate, blood pressure and sweat.'],
  ['3. Give a sample', 'To unlock, the owner provides saliva or a finger-prick drop of blood.'],
  ['4. Match', 'The band checks the sample against the encoded DNA data.'],
  ['5. Stress check', 'The band compares current readings with the personal baseline.'],
  ['6. Decide', 'Match and normal readings: unlock. No match or abnormal readings: stay locked for everyone, including the owner.']
];

const BAND_LAYERS = [
  ['Top: display and sample port', 'Shows status and accepts saliva or a blood drop.'],
  ['Sample reader', 'Reads the sample. The test method is not yet chosen.'],
  ['Secure chip', 'Holds the encoded DNA data and makes the lock or unlock decision.'],
  ['Base: body sensors and battery', 'Heart rate, blood pressure and sweat sensing, plus wrist-removal lock.']
];

const STATUS = [
  ['Built (software demo)', 'App pages, data records, consent flow and hardware roadmap page.'],
  ['Simulated', 'DNA hash (a random number in the registration form). Dynamic Scrambler demo (updates counters and writes a log).'],
  ['Needs research', 'Turning DNA into data, reading a sample on a wrist device, matching, stress baseline, all hardware.']
];

const OPEN_QUESTIONS = [
  'Which DNA test can tell one person from everyone else, including close relatives?',
  'How long does reading a saliva or blood sample take, and can it fit in a wristband?',
  'Can a personal baseline separate real distress from exercise or everyday nerves?',
  'How does the owner regain access if the band locks while they are safe?',
  'How is the encoded DNA data protected if the band is lost or opened?',
  'Does any part of the design make this a medical device under FDA rules?'
];

const PHASES = [
  ['Phase 1: months 1–4 ($120k–$250k)', 'Benchtop test of whether the chosen DNA method can identify a person.'],
  ['Phase 2: months 5–9 ($350k–$750k)', 'Wearable prototype with body sensors and baseline testing.'],
  ['Phase 3: months 10–14 ($500k–$1.0M)', 'Security testing, accuracy measurement and regulatory review.']
];

const PHASE_NOTE =
  'Early planning figures, not validated by a lab, engineer or vendor. Timelines depend on whether Phase 1 succeeds.';

const SECTIONS = [
  { heading: 'STATUS', body: NOTICE },
  { heading: 'HOW UNLOCKING IS INTENDED TO WORK', rows: UNLOCK_FLOW },
  { heading: 'PROPOSED WRISTBAND LAYERS', rows: BAND_LAYERS },
  { heading: 'WHAT IS BUILT, SIMULATED AND UNPROVEN', rows: STATUS },
  { heading: 'OPEN QUESTIONS FOR PARTNERS', body: OPEN_QUESTIONS.join('\n') },
  { heading: 'PROPOSED PHASES', body: PHASE_NOTE, rows: PHASES }
];

function Section({ title, children }) {
  return (
    <Card className="bg-slate-900/80 border-slate-700">
      <CardHeader>
        <CardTitle className="text-lg text-white">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">{children}</CardContent>
    </Card>
  );
}

function Box({ title, text }) {
  return (
    <div className="rounded-lg border border-cyan-500/40 bg-slate-950/70 p-3">
      <div className="text-sm font-bold text-cyan-300">{title}</div>
      <div className="text-sm text-slate-300">{text}</div>
    </div>
  );
}

export default function SharedHelixPrototypeSchematics() {
  return (
    <div className="min-h-screen text-slate-100 p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm" className="border-slate-700 text-slate-300">
          <Link to="/SeekingPartners">
            <ArrowLeft className="w-4 h-4 mr-1" /> Seeking Partners
          </Link>
        </Button>
        <PrintReportButton
          reportTitle="HelixVerify Prototype Concept"
          subtitle="Concept design for scientific, engineering and investment partners"
          filename="helixverify-prototype-concept-{date}.pdf"
          sections={SECTIONS}
        />
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-black text-white">HelixVerify™ Prototype Concept</h1>
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">{NOTICE}</p>
      </div>

      <Section title="Diagram 1: How unlocking is intended to work">
        {UNLOCK_FLOW.map(([title, text], i) => (
          <React.Fragment key={title}>
            {i > 0 && <ArrowDown className="w-4 h-4 mx-auto text-cyan-400" />}
            <Box title={title} text={text} />
          </React.Fragment>
        ))}
      </Section>

      <Section title="Diagram 2: Proposed wristband layers">
        {BAND_LAYERS.map(([title, text]) => <Box key={title} title={title} text={text} />)}
      </Section>

      <Section title="What is built, simulated and unproven">
        {STATUS.map(([title, text]) => <Box key={title} title={title} text={text} />)}
      </Section>

      <Section title="Open questions for partners">
        <ul className="list-disc pl-5 space-y-1 text-sm text-slate-300">
          {OPEN_QUESTIONS.map((q) => <li key={q}>{q}</li>)}
        </ul>
      </Section>

      <Section title="Proposed phases">
        <p className="text-sm text-amber-200">{PHASE_NOTE}</p>
        {PHASES.map(([title, text]) => <Box key={title} title={title} text={text} />)}
      </Section>
    </div>
  );
}
