// Status vocabulary for the biological hardware roadmap.
export const STATUS_META = {
  verified: {
    label: 'Verified',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    dot: 'bg-emerald-400',
    meaning: 'Built and running. We can show it working today.',
  },
  prototyping: {
    label: 'Prototyping',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    dot: 'bg-cyan-400',
    meaning: 'Design is frozen and components are being assembled or bench-tested.',
  },
  in_research: {
    label: 'In Research',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    dot: 'bg-amber-400',
    meaning: 'Feasibility work underway. Not yet demonstrated.',
  },
};

export const PHASES = [
  {
    id: 'phase-0',
    label: 'PHASE 0',
    title: 'Software foundation',
    timeframe: 'Complete · 2024–2026',
    summary: 'Everything the hardware will talk to. This half is built and running today.',
    milestones: [
      {
        title: 'Irreversible DNA hash registry',
        status: 'verified',
        proves: 'A genetic sample can be reduced to a one-way code that is useless if stolen.',
        detail: 'Enrollment records store only a SHA-256 hash of the marker profile. The raw profile never persists. Each record is bound to one person and one token serial.',
      },
      {
        title: 'CipherPass rotating credential gateway',
        status: 'verified',
        proves: 'Short-lived credentials can replace long-lived passwords, so a leaked code is worthless seconds later.',
        detail: 'Every protected endpoint sits behind keys that rotate on a fixed interval. Old keys stop working, so stolen material decays instead of living forever.',
      },
      {
        title: 'Dynamic Scrambler (moving target defense)',
        status: 'verified',
        proves: 'The attack surface itself can move, which defeats an intruder who has already mapped the system.',
        detail: 'API paths and endpoint groupings are re-randomised on a schedule. An attacker who learns the layout has to start over, while the legitimate client follows the rotation automatically.',
      },
      {
        title: 'Token enrollment and binding',
        status: 'verified',
        proves: 'A physical device can be tied to one person and cannot simply be handed to someone else.',
        detail: 'Enrollment records, activation states, RF read locks, and manual identity verification are all enforced server-side. A token that has not completed verification stays locked.',
      },
      {
        title: 'Auditor-visible evidence trail',
        status: 'verified',
        proves: 'A third party can independently check that the claims are true, without trusting us.',
        detail: 'Every security event, key rotation, and access decision is written to an immutable log that external auditors can read through a separate access path.',
      },
    ],
  },
  {
    id: 'phase-1',
    label: 'PHASE 1',
    title: 'Benchtop proof of the biology',
    timeframe: 'Months 1–4 after funding',
    summary: 'The first real question: can a saliva sample be read reliably enough to produce a stable code?',
    milestones: [
      {
        title: 'Five-loci marker panel selection',
        status: 'in_research',
        proves: 'Enough variation exists between people to tell them apart without reading anything medically meaningful.',
        detail: 'The panel is chosen on paper for discrimination power, not diagnostic value. Confirming it in a wet lab is the next step, and it is the gate for everything downstream.',
      },
      {
        title: 'Saliva to hash reproducibility',
        status: 'in_research',
        proves: 'The same person produces the same hash on a different day from a different sample.',
        detail: 'Target test: two samples from one donor, taken thirty days apart, must produce a matching hash. Without this, DNA cannot serve as an authentication factor at all.',
      },
      {
        title: 'CLIA-certified lab intake agreement',
        status: 'in_research',
        proves: 'Samples can be processed under clinical-grade custody, with destruction of raw material written into the contract.',
        detail: 'No lab partner is signed. This is the single largest external dependency in Phase 1 and the reason the timeline is not yet fixed.',
      },
      {
        title: 'Breadboard secure element with 3-second code cadence',
        status: 'prototyping',
        proves: 'A hardware device, not a phone app, can generate the rotating code that the platform already accepts.',
        detail: 'An EAL6+ development board running SHA3-256 and a time counter is specified. The cloud side is ready; the board is awaiting an embedded partner to assemble and test.',
      },
      {
        title: 'Live hardware-to-cloud handshake',
        status: 'prototyping',
        proves: 'A code generated on a physical token can authenticate against the running production API.',
        detail: 'The integration target is the existing verification service. This milestone is the moment the software half and the hardware half meet for the first time.',
      },
    ],
  },
  {
    id: 'phase-2',
    label: 'PHASE 2',
    title: 'Wearable prototype',
    timeframe: 'Months 5–9 after funding',
    summary: 'Turning a bench rig into something one person can wear on their wrist for a week.',
    milestones: [
      {
        title: 'EVT wrist enclosure (38 × 24 × 8.2 mm)',
        status: 'in_research',
        proves: 'The full sensor stack fits on a wrist without a backpack of supporting hardware.',
        detail: 'A four-layer rigid-flex board inside a titanium and sapphire housing. Dimensions and stack-up are designed; tooling has not been cut.',
      },
      {
        title: 'On-body liveness detection',
        status: 'in_research',
        proves: 'A severed finger or a stolen token alone is not enough to authenticate.',
        detail: 'Two independent signals: breath volatile compounds and skin-contact capacitance. Removing the band from the wrist auto-locks the token.',
      },
      {
        title: '25-unit pilot build',
        status: 'in_research',
        proves: 'The device can be manufactured more than once, which is what separates a demo from a product.',
        detail: 'Twenty-five units for internal and partner testing. Requires an EMS assembly partner and a microfluidic cartridge supplier.',
      },
      {
        title: 'Independent physical tamper audit',
        status: 'in_research',
        proves: 'Opening the device destroys the key, so extraction is not a realistic attack.',
        detail: 'Active mesh with sub-2-microsecond zeroisation is the design target. Independent red-team verification is the milestone, not our own claim.',
      },
    ],
  },
  {
    id: 'phase-3',
    label: 'PHASE 3',
    title: 'Proof with real individuals',
    timeframe: 'Months 10–14 after funding',
    summary: 'The milestones that matter most: one person recovering their own account, then a cohort proving it holds up.',
    milestones: [
      {
        title: 'Single-subject end-to-end recovery',
        status: 'in_research',
        proves: 'One real person, not a demo script, can recover access to their own locked account using their own biology.',
        detail: 'Kit arrives, sample goes to the lab, hash is generated, token is activated, and the subject regains access to a test account. This is the proof milestone for the entire product.',
      },
      {
        title: 'False accept and false reject rates across 500 subjects',
        status: 'in_research',
        proves: 'The system is reliable enough that ordinary people are not locked out of their own lives.',
        detail: 'Measured empirically, not estimated. False rejects are the metric users feel most: if a legitimate person is refused, the product has failed them.',
      },
      {
        title: 'Replay and spoof resistance testing',
        status: 'in_research',
        proves: 'A captured code cannot be reused, and a copy of a sample cannot impersonate the owner.',
        detail: 'Attempts to reuse an expired code, replay a session, or present a duplicated sample are run against the live stack.',
      },
      {
        title: 'FCC / CE and privacy compliance sign-off',
        status: 'in_research',
        proves: 'The device can legally be sold and worn, and the data handling survives outside review.',
        detail: 'Radio certification plus GINA, HIPAA, and GDPR review. No certification is claimed until the certificates exist.',
      },
    ],
  },
];