import React from 'react';

export default function SharedPageHeader({ icon: Icon, title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          {Icon && <Icon className="w-8 h-8 text-cyan-400" />}
          {title}
        </h1>
        {subtitle && <p className="text-slate-400 mt-1 max-w-3xl">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}