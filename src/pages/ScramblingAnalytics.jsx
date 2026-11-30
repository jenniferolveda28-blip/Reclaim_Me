import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Activity } from 'lucide-react';
import SharedPageHeader from '@/components/common/shared_PageHeader';
import SharedStatGrid from '@/components/common/shared_StatGrid';

const typeLabel = (value) => (value || 'unknown').replace(/_/g, ' ');

export default function ScramblingAnalytics() {
  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['scramblingAnalyticsSessions'],
    queryFn: () => base44.entities.ScramblingSession.list('-created_date', 200)
  });

  const { data: rotations = [] } = useQuery({
    queryKey: ['scramblingAnalyticsRotations'],
    queryFn: () => base44.entities.SecurityLog.filter({ event_type: 'key_rotation' }, { sort: '-created_date', limit: 300 })
  });

  const byType = Object.values(
    sessions.reduce((acc, s) => {
      const key = s.scramble_type || 'unknown';
      acc[key] = acc[key] || { type: typeLabel(key), iterations: 0, sessions: 0, protection: 0 };
      acc[key].iterations += s.iterations || 0;
      acc[key].sessions += 1;
      acc[key].protection += s.protection_score || 0;
      return acc;
    }, {})
  ).map((row) => ({ ...row, protection: Math.round(row.protection / row.sessions) }));

  const daily = Object.values(
    rotations.reduce((acc, log) => {
      const day = new Date(log.created_date).toISOString().slice(0, 10);
      acc[day] = acc[day] || { day: day.slice(5), rotations: 0 };
      acc[day].rotations += 1;
      return acc;
    }, {})
  ).sort((a, b) => a.day.localeCompare(b.day));

  const totalIterations = sessions.reduce((sum, s) => sum + (s.iterations || 0), 0);
  const activeSessions = sessions.filter((s) => s.status === 'active').length;
  const avgProtection = sessions.length
    ? Math.round(sessions.reduce((sum, s) => sum + (s.protection_score || 0), 0) / sessions.length)
    : 0;
  const avgInterval = sessions.length
    ? (sessions.reduce((sum, s) => sum + (s.scramble_interval_seconds || 0), 0) / sessions.length).toFixed(2)
    : '0';

  return (
    <div className="p-6 space-y-6">
      <SharedPageHeader
        icon={Activity}
        title="Scrambling Analytics"
        subtitle="How often the platform reshuffles its attack surface, and how much protection each scrambling strategy is buying."
      />

      <SharedStatGrid
        items={[
          { label: 'Active Sessions', value: activeSessions, tone: 'text-green-400' },
          { label: 'Total Iterations', value: totalIterations.toLocaleString(), tone: 'text-cyan-300' },
          { label: 'Avg Protection Score', value: `${avgProtection}%` },
          { label: 'Avg Interval', value: `${avgInterval}s` }
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="pt-5">
            <h2 className="text-white font-semibold mb-4">Iterations by scramble type</h2>
            {byType.length === 0 ? (
              <p className="text-slate-500 py-10 text-center">No scrambling sessions recorded.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={byType}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="type" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', color: '#e2e8f0' }} />
                  <Bar dataKey="iterations" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="pt-5">
            <h2 className="text-white font-semibold mb-4">Key rotations over time</h2>
            {daily.length === 0 ? (
              <p className="text-slate-500 py-10 text-center">No rotation events logged yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={daily}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', color: '#e2e8f0' }} />
                  <Line type="monotone" dataKey="rotations" stroke="#22d3ee" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-5">
          <h2 className="text-white font-semibold mb-4">Session performance</h2>
          {isLoading ? (
            <p className="text-slate-500 py-8 text-center">Loading sessions…</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-left">
                    <th className="pb-3 pr-4">Scramble type</th>
                    <th className="pb-3 pr-4">Sessions</th>
                    <th className="pb-3 pr-4">Iterations</th>
                    <th className="pb-3 pr-4">Avg protection</th>
                  </tr>
                </thead>
                <tbody>
                  {byType.map((row) => (
                    <tr key={row.type} className="border-b border-slate-800">
                      <td className="py-3 pr-4 text-white capitalize">{row.type}</td>
                      <td className="py-3 pr-4 text-slate-300">{row.sessions}</td>
                      <td className="py-3 pr-4 text-slate-300">{row.iterations.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-cyan-300">{row.protection}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}