'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { BRAND_ICONS, CHANNELS } from './brandIcons';

/** Rows linking to Aalam Media's YouTube, TikTok and Facebook. */
export default function ChannelLinks({ only }: { only?: (typeof CHANNELS)[number]['id'][] }) {
  const { t } = useLanguage();
  const list = only ? CHANNELS.filter(c => only.includes(c.id)) : CHANNELS;
  return (
    <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {list.map(channel => (
        <li key={channel.id}>
          <a
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-4 p-5 h-full rounded-md bg-gray-900/60 border border-gray-800 hover:border-emerald-700 transition"
          >
            <svg className="w-8 h-8 shrink-0 fill-current text-white" viewBox="0 0 24 24" aria-hidden="true"><path d={BRAND_ICONS[channel.id]} /></svg>
            <span className="min-w-0 space-y-1">
              <span className="block text-lg font-bold text-white group-hover:underline decoration-emerald-500 underline-offset-4">{channel.name}</span>
              <span className="block text-sm text-gray-400 break-all">{channel.handle}</span>
              <span className="block text-base text-gray-300 leading-relaxed">{t(channel.descKey)}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
