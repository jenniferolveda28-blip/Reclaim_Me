import React from 'react';
import { Check, X } from 'lucide-react';

const TONES = {
  neutral: { icon: null, text: 'text-slate-400', label: 'text-slate-200' },
  good: { icon: Check, text: 'text-slate-300', label: 'text-emerald-300', color: 'text-emerald-400' },
  bad: { icon: X, text: 'text-slate-300', label: 'text-rose-300', color: 'text-rose-400' },
};

export default function SharedEnrollList({ title, items, tone = 'neutral' }) {
  const t = TONES[tone];
  const Icon = t.icon;
  return (
    <div className="space-y-2">
      <p className={`text-sm font-semibold ${t.label}`}>{title}</p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className={`flex items-start gap-2 text-sm ${t.text}`}>
            {Icon ? (
              <Icon className={`w-3.5 h-3.5 mt-1 shrink-0 ${t.color}`} />
            ) : (
              <span className="mt-2 w-1 h-1 rounded-full bg-cyan-500 shrink-0" />
            )}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}