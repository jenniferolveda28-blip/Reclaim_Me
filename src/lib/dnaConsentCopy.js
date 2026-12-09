// HelixVerify DNA enrollment consent copy. Bracketed values are placeholders to fill before launch.
export const LAB = '[CLIA-certified] partner laboratory';
export const PRIVACY_EMAIL = '[privacy@reclaimme.example]';
export const SUPPORT_EMAIL = '[support@reclaimme.example]';
export const DELETION_DAYS = '[30]';

export const OVERVIEW_STEPS = [
  { t: 'Request a kit.', d: 'After you sign this consent, we ship a collection kit to your address.' },
  { t: 'Collect and return a sample.', d: `You collect the sample yourself at home, then mail it to our ${LAB} using the prepaid return packaging.` },
  { t: 'The lab creates a one-way code.', d: 'The laboratory measures a small set of genetic markers and converts the result into an irreversible cryptographic fingerprint called a hash. Your raw sample is destroyed immediately after testing. We never receive or store your DNA.', strong: true },
  { t: 'Your token is bound to the hash.', d: 'The hash, not your DNA, is linked to your HelixVerify wearable. From that point on, authentication compares a fresh, on-device hash to the enrolled one. Nothing about your health, ancestry, or traits is measured, interpreted, or stored.' },
];

export const SAMPLE_TYPES = [
  { value: 'saliva', label: 'Saliva (recommended)', detail: 'Non-invasive cheek swab or saliva tube. Most common, most reliable results, easiest to collect. Choose this unless you have a specific reason not to.' },
  { value: 'hair', label: 'Hair (limited availability)', detail: 'Hair follicle sample with root intact. Offered for users who cannot provide saliva. Marker recovery is less consistent and may require a second collection.' },
];

export const STORED = [
  'An irreversible 256-bit cryptographic hash of your marker profile. A hash cannot be reversed to reveal your DNA, and it cannot be used for any medical, ancestral, or research purpose.',
  'Your account records (name, email, token serial number, enrollment date).',
];
export const NOT_STORED = [
  'Your raw DNA, saliva, or hair sample. The [partner laboratory] destroys all raw material immediately after testing.',
  'Your full genome or full genetic sequence.',
  'Any health, trait, or ancestry interpretation of your markers.',
];
export const WHO_SEES = [
  `The ${LAB} that processes your sample, during testing only, under a data-processing agreement that prohibits any secondary use.`,
  'No advertisers. No data brokers. No insurers or employers. We do not sell, rent, or share your genetic data, in any form, with anyone, for any purpose, without a court order we will contest wherever lawful.',
];
export const HOW_LONG = [
  'Your hash is retained only while your HelixVerify enrollment is active.',
  `Deleting your enrollment erases your hash and all authentication bindings. Deletion is effective within ${DELETION_DAYS} days and is irreversible.`,
];
export const RIGHTS = [
  'Withdraw consent at any time, for any reason, with no penalty. This stops enrollment and triggers deletion.',
  'Request a copy of what we hold about you.',
  `File a complaint with us at ${PRIVACY_EMAIL} or with the [Texas Attorney General / applicable regulator].`,
];
export const GINA = [
  'GINA (U.S. federal law) generally prohibits employers and health insurers from discriminating based on genetic information.',
  'Note honestly: GINA does not cover life, disability, or long-term care insurance. Because we store only an irreversible hash and destroy raw samples, we minimize this exposure, but we want you to know the boundary of the law.',
];

export const WE_WILL = [
  'Compare a fresh on-device hash to your enrolled hash each time you authenticate.',
  'Log that authentication occurred (date, time, result), never the hash itself, in the clear.',
  'Use the liveness sensors on your wearable (breath and skin-contact checks) to confirm a living person is present.',
];
export const WE_WILL_NOT = [
  'Read, interpret, or disclose any health, disease-risk, ancestry, or physical-trait information. The marker panel was chosen for technical discrimination, not diagnostic value, and our pipeline cannot interpret it medically even if asked.',
  'Use your data for research, product improvement, or AI training.',
  'Share your data with third parties for marketing, underwriting, employment screening, or any purpose other than operating the service you signed up for.',
  'Disclose to law enforcement except when compelled by valid legal process, in which case only what we actually hold (an irreversible hash) is available.',
];

export const AFFIRMATIONS = [
  { key: 'read', text: 'I have read all five steps of this enrollment guide.' },
  { key: 'raw', text: 'I understand my raw sample is destroyed by the laboratory after testing and that Reclaim Me never receives or stores my DNA.' },
  { key: 'hash', text: 'I understand that what is retained is an irreversible cryptographic hash that cannot be read as health or ancestry information.' },
  { key: 'use', text: 'I understand authentication data is used solely to verify my identity with my token, and is never sold, shared for research, or used for any other purpose.' },
  { key: 'withdraw', text: `I understand I can withdraw consent and delete my enrollment at any time, effective within ${DELETION_DAYS} days.` },
  { key: 'gina', text: 'I understand GINA protects against employer and health-insurance discrimination but does not cover life, disability, or long-term care insurance.' },
  { key: 'age', text: 'I am 18 years or older, and I am providing this consent voluntarily, for myself.' },
];