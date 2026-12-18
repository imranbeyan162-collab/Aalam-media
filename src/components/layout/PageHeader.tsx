'use client';

import React from 'react';

/** Standard width and top spacing for every public page below the header. */
export function PageShell({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return (
    <div className={`${narrow ? 'max-w-3xl' : 'max-w-7xl'} mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-10`}>
      {children}
    </div>
  );
}

/** Page title with an optional short introduction and an optional action on the right. */
export default function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="border-b border-gray-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">{title}</h1>
        {intro && <p className="text-base sm:text-lg text-gray-400 leading-relaxed">{intro}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </header>
  );
}

/** Underlined tabs that scroll sideways on small screens, like the section bar in the header. */
export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  label
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex overflow-x-auto whitespace-nowrap border-b border-gray-800 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map(option => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.id)}
            className={`px-3 py-2.5 text-sm font-semibold border-b-2 -mb-px transition ${active ? 'text-white border-emerald-500' : 'text-gray-400 border-transparent hover:text-white'}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Search box used on list pages. */
export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <input
      type="search"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="w-full md:w-80 bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-base text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
    />
  );
}

/** Calm message for an empty list. */
export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="py-16 text-center text-base text-gray-400">{children}</p>;
}
