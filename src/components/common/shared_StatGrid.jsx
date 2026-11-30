import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

export default function SharedStatGrid({ items }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item) => (
        <Card key={item.label} className="bg-slate-800/50 border-slate-700">
          <CardContent className="pt-6">
            <p className="text-sm text-slate-400">{item.label}</p>
            <p className={`text-2xl font-bold ${item.tone || 'text-white'}`}>{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}