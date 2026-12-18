'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';

const TYPES = [
  { value: 'Regular Member', key: 'regular' },
  { value: 'Volunteer', key: 'volunteer' },
  { value: 'Media Contributor', key: 'contributor' },
  { value: 'Supporting Member', key: 'supporting' },
  { value: 'Professional Member', key: 'professional' }
];

const LANGUAGES = [
  { value: 'Afaan Oromoo', label: 'Afaan Oromoo' },
  { value: 'English', label: 'English' },
  { value: 'Arabic', label: 'العربية' }
];

const field = 'w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2.5 text-base text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500';
const labelClass = 'block text-sm font-semibold text-gray-200 mb-1.5';

export default function MemberPage() {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', city: '', country: 'Itoophiyaa',
    preferredLanguage: 'Afaan Oromoo', membershipType: 'Regular Member', areaOfInterest: '', message: '', consent: false
  });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      // Only say thank you once the server has actually saved the application.
      setState(res.ok ? 'sent' : 'error');
    } catch {
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <PageShell narrow>
        <div className="py-16 text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug">{t('member.successMessage')}</h1>
          <Link href="/" className="inline-block text-emerald-400 font-semibold hover:underline">{t('pages.backHome')}</Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell narrow>
      <PageHeader title={t('nav.becomeMember')} intro={t('member.subtitle')} />

      <form onSubmit={submit} className="space-y-5">
        <p className="text-sm text-gray-400">{t('pages.required')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="fullName" className={labelClass}>{t('member.fullName')} *</label>
            <input id="fullName" required autoComplete="name" value={form.fullName} onChange={set('fullName')} className={field} />
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>{t('member.email')} *</label>
            <input id="email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} className={field} />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>{t('member.phone')} *</label>
            <input id="phone" type="tel" required autoComplete="tel" value={form.phone} onChange={set('phone')} className={field} />
          </div>
          <div>
            <label htmlFor="city" className={labelClass}>{t('member.city')} *</label>
            <input id="city" required autoComplete="address-level2" value={form.city} onChange={set('city')} className={field} />
          </div>
          <div>
            <label htmlFor="country" className={labelClass}>{t('member.country')}</label>
            <input id="country" autoComplete="country-name" value={form.country} onChange={set('country')} className={field} />
          </div>
          <div>
            <label htmlFor="language" className={labelClass}>{t('member.preferredLang')}</label>
            <select id="language" value={form.preferredLanguage} onChange={set('preferredLanguage')} className={field}>
              {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="type" className={labelClass}>{t('member.membershipType')}</label>
          <select id="type" value={form.membershipType} onChange={set('membershipType')} className={field}>
            {TYPES.map(type => <option key={type.value} value={type.value}>{t(`member.types.${type.key}`)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="interest" className={labelClass}>{t('member.areaOfInterest')}</label>
          <input id="interest" value={form.areaOfInterest} onChange={set('areaOfInterest')} className={field} />
        </div>
        <div>
          <label htmlFor="message" className={labelClass}>{t('member.message')}</label>
          <textarea id="message" rows={4} value={form.message} onChange={set('message')} className={field} />
        </div>
        <label className="flex items-start gap-3 text-base text-gray-300">
          <input type="checkbox" required checked={form.consent} onChange={set('consent')} className="mt-1 w-5 h-5 accent-emerald-600 shrink-0" />
          <span>{t('member.consent')}</span>
        </label>

        {state === 'error' && (
          <p role="alert" className="p-3 rounded-md border border-red-800 bg-red-950/50 text-base text-red-200">{t('pages.memberError')}</p>
        )}

        <button
          type="submit"
          disabled={state === 'sending'}
          className="w-full sm:w-auto px-6 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-base font-semibold"
        >
          {state === 'sending' ? t('pages.sending') : t('member.submit')}
        </button>
      </form>
    </PageShell>
  );
}
