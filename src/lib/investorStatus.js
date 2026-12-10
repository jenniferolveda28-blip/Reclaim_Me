// Investor records may store a stage in any letter case (e.g. "interested").
// Match them to the official pipeline stages so every count agrees.
export const INVESTOR_STAGES = [
  'Contacted', 'NDA Sent', 'Meeting Scheduled', 'Follow-up Needed',
  'Negotiating', 'Interested', 'Passed',
];

export function normalizeStages(meetings) {
  return meetings.map((m) => {
    const stage = INVESTOR_STAGES.find(
      (s) => s.toLowerCase() === String(m.status || '').trim().toLowerCase()
    );
    return stage ? { ...m, status: stage } : m;
  });
}
