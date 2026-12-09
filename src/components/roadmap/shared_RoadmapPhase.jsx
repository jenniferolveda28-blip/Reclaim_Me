import React from 'react';
import { Badge } from '@/components/ui/badge';
import SharedRoadmapMilestone from '@/components/roadmap/shared_RoadmapMilestone';
import { STATUS_META } from '@/lib/shared_helixRoadmapData';

export default function SharedRoadmapPhase({ phase }) {
  const counts = phase.milestones.reduce((acc, m) => ({ ...acc, [m.status]: (acc[m.status] || 0) + 1 }), {});
  return (
    <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
      <div className="md:col-span-4 md:sticky md:top-4 md:self-start">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-[10px] font-mono font-bold text-cyan-400 tracking-widest">{phase.label}</span>
          <Badge variant="outline" className="border-slate-700 text-slate-400 text-[10px] font-normal">
            {phase.timeframe}
          </Badge>
        </div>
        <h2 className="text-lg font-bold text-white leading-tight">{phase.title}</h2>
        <p className="text-xs text-slate-400 mt-1">{phase.summary}</p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {Object.entries(counts).map(([status, n]) => (
            <span key={status} className={`text-[10px] px-2 py-0.5 rounded-full border ${STATUS_META[status]?.badge}`}>
              {n} {STATUS_META[status]?.label}
            </span>
          ))}
        </div>
      </div>
      <ol className="md:col-span-8 relative">
        {phase.milestones.map((m) => (
          <SharedRoadmapMilestone key={m.title} milestone={m} />
        ))}
      </ol>
    </section>
  );
}