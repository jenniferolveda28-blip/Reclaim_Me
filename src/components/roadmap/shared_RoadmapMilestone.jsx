import React from 'react';
import { Target } from 'lucide-react';
import SharedRoadmapStatusBadge from '@/components/roadmap/shared_RoadmapStatusBadge';
import { STATUS_META } from '@/lib/shared_helixRoadmapData';

export default function SharedRoadmapMilestone({ milestone }) {
  const dot = STATUS_META[milestone.status]?.dot || 'bg-slate-500';
  return (
    <li className="relative pl-7 pb-5 last:pb-0">
      <span className={`absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full ${dot} ring-4 ring-slate-950`} />
      <span className="absolute left-[4px] top-5 bottom-0 w-px bg-slate-800" aria-hidden="true" />
      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-100 leading-snug">{milestone.title}</h4>
          <SharedRoadmapStatusBadge status={milestone.status} />
        </div>
        <p className="flex items-start gap-1.5 text-xs text-cyan-300">
          <Target className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span><span className="font-semibold">Proves:</span> {milestone.proves}</span>
        </p>
        <p className="text-xs text-slate-400 leading-relaxed">{milestone.detail}</p>
      </div>
    </li>
  );
}