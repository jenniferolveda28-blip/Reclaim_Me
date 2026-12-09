import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, ArrowRight, GitBranch, Microscope, FileText } from 'lucide-react';
import PrintReportButton from '@/components/PrintReportButton';
import SharedRoadmapPhase from '@/components/roadmap/shared_RoadmapPhase';
import { PHASES, STATUS_META } from '@/lib/shared_helixRoadmapData';

const PDF_SECTIONS = PHASES.map((p) => ({
  heading: `${p.label} — ${p.title} (${p.timeframe})`,
  body: p.milestones
    .map((m) => `[${STATUS_META[m.status]?.label}] ${m.title}\nProves: ${m.proves}\n${m.detail}`)
    .join('\n\n'),
}));

export default function SharedHelixHardwareRoadmap() {
  const all = PHASES.flatMap((p) => p.milestones);
  const counts = all.reduce((acc, m) => ({ ...acc, [m.status]: (acc[m.status] || 0) + 1 }), {});

  return (
    <div className="min-h-screen text-slate-100 p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm" className="border-slate-700 text-slate-300">
          <Link to="/helix-prototype-schematics">
            <ArrowRight className="w-4 h-4 mr-1 rotate-180" /> Prototype Schematics
          </Link>
        </Button>
        <PrintReportButton
          reportTitle="HelixVerify Biological Hardware Roadmap"
          subtitle="Reclaim Me · Milestone status for individual-user proof"
          filename="helixverify-hardware-roadmap-{date}.pdf"
          sections={PDF_SECTIONS}
        />
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge variant="outline" className="border-cyan-500/40 text-cyan-300 font-mono text-[10px] tracking-wider">
            ROADMAP · HLXV-RDM-001
          </Badge>
          <Badge variant="outline" className="border-slate-600 text-slate-400 text-[10px]">
            {all.length} milestones · {Object.keys(counts).length} states
          </Badge>
        </div>
        <h1 className="text-2xl md:text-4xl font-bold gradient-text leading-tight flex items-center gap-3">
          <Microscope className="w-7 h-7 md:w-9 md:h-9 text-cyan-400" />
          Biological Hardware Roadmap
        </h1>
        <p className="text-slate-400 text-sm md:text-base mt-2 max-w-3xl">
          The path from a running software platform to a wearable that proves a person's biology can unlock their own
          digital life. Each milestone states what it proves for one individual user, not for a market.
        </p>
      </div>

      <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs md:text-sm text-amber-200/90">
          <strong>Where we actually are:</strong> the software half is built and running. No hardware has been built, no
          biological sample has been processed, and no certification is claimed. Anything marked In Research or
          Prototyping is planned work, not a finished result.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-3">Status key</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Object.entries(STATUS_META).map(([key, meta]) => (
            <div key={key} className="flex items-start gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${meta.dot} mt-1.5 shrink-0`} />
              <div>
                <p className="text-sm font-semibold text-slate-200">
                  {meta.label}
                  <span className="ml-1.5 text-xs font-normal text-slate-500">{counts[key] || 0}</span>
                </p>
                <p className="text-xs text-slate-500">{meta.meaning}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        {PHASES.map((phase) => (
          <SharedRoadmapPhase key={phase.id} phase={phase} />
        ))}
      </div>

      <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/40 via-slate-900 to-purple-950/40 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-cyan-400" /> The gate that matters most
          </h3>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            One person, their own sample, their own token, their own account back. Everything before that milestone exists
            to make it possible. Everything after it exists to prove it was not luck.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button asChild variant="outline" className="border-slate-600 text-slate-200 hover:bg-slate-800">
            <Link to="/helix-token-requirements">
              <FileText className="w-4 h-4 mr-1.5" /> Requirements
            </Link>
          </Button>
          <Button asChild className="bg-cyan-600 hover:bg-cyan-500 text-white">
            <Link to="/build-with-us">Build With Us</Link>
          </Button>
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Reclaim Me · Texas, USA · HLXV-RDM-001 · Status reviewed December 2026
      </p>
    </div>
  );
}