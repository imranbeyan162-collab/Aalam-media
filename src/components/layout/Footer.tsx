'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { Phone, Mail, MapPin } from 'lucide-react';

const SOCIAL = [
  { label: 'Facebook', href: 'https://www.facebook.com/share/1JPeH4t9nW/?mibextid=wwXIfr' },
  { label: 'YouTube', href: 'https://www.youtube.com/@AalamMedia-cc8lij' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@aalammedia1' }
];

const POLICIES = [
  { href: '/policies/editorial', label: 'Editorial Policy' },
  { href: '/policies/correction', label: 'Correction Policy' },
  { href: '/policies/privacy', label: 'Privacy Policy' },
  { href: '/policies/terms', label: 'Terms & Conditions' },
  { href: '/policies/copyright', label: 'Copyright Policy' },
  { href: '/policies/advertisement', label: 'Advertisement Policy' },
  { href: '/policies/disclaimer', label: 'Disclaimer' }
];

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string; external?: boolean }[] }) {
  return (
    <div>
      <h2 className="text-sm font-bold text-white mb-3">{title}</h2>
      <ul className="space-y-2 text-sm">
        {links.map(link => (
          <li key={link.href}>
            {link.external ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">{link.label}</a>
            ) : (
              <Link href={link.href} className="text-gray-400 hover:text-white">{link.label}</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { t } = useLanguage();
  const pathname = usePathname() || '/';
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="w-full bg-[#050B08] border-t border-gray-800 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-10">
        <div className="col-span-2 space-y-4">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/brand/logo.png" alt="" className="w-10 h-10 object-contain" />
            <span className="text-xl font-black tracking-tight text-white">
              AALAM <span className="text-emerald-500">MEDIA</span>
            </span>
          </Link>
          <p className="text-sm text-gray-400 leading-relaxed max-w-sm">{t('brand.tagline')}</p>
          <ul className="space-y-2 text-sm text-gray-400">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 text-emerald-500 shrink-0" />
              <span>{t('footer.address')}</span>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="w-4 h-4 mt-0.5 text-emerald-500 shrink-0" />
              <span className="flex flex-wrap gap-x-2">
                <a href="tel:+251915636302" dir="ltr" className="hover:text-white">0915 636 302</a>
                <a href="tel:+251712025283" dir="ltr" className="hover:text-white">0712 025 283</a>
              </span>
            </li>
            <li className="flex items-start gap-2 min-w-0">
              <Mail className="w-4 h-4 mt-0.5 text-emerald-500 shrink-0" />
              <a href="mailto:misbahsheikhhusein@gmail.com" className="hover:text-white break-all">misbahsheikhhusein@gmail.com</a>
            </li>
          </ul>
        </div>

        <FooterColumn
          title={t('footer.sections')}
          links={[
            { href: '/news', label: t('nav.news') },
            { href: '/education', label: t('nav.islamicEducation') },
            { href: '/ulamaa', label: t('nav.scholars') },
            { href: '/podcast', label: t('nav.podcast') },
            { href: '/video', label: t('nav.video') },
            { href: '/audio', label: t('nav.audio') },
            { href: '/gallery', label: t('nav.gallery') },
            { href: '/hegere', label: t('nav.hegere') }
          ]}
        />
        <FooterColumn
          title={t('nav.aboutUs')}
          links={[
            { href: '/about', label: t('nav.aboutUs') },
            { href: '/team', label: t('nav.team') },
            { href: '/contact', label: t('nav.contactUs') },
            { href: '/member', label: t('nav.becomeMember') },
            { href: '/support', label: t('nav.supportUs') }
          ]}
        />
        <div className="col-span-2 lg:col-span-1 grid grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-10">
          <FooterColumn title={t('sections.followUs')} links={SOCIAL.map(s => ({ ...s, external: true }))} />
          <FooterColumn title={t('footer.policies')} links={POLICIES} />
        </div>
      </div>

      <div className="border-t border-gray-800/80">
        <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Aalam Media. {t('footer.copyright')}
        </p>
      </div>

      <div className="bg-[#020503] border-t border-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
          <div className="flex items-center gap-3 min-w-0">
            <img src="/brand/imako-logo.png" alt="Imako Solution" className="h-8 w-auto object-contain shrink-0" />
            <div className="min-w-0">
              <p className="text-gray-300">Website &amp; AI solutions by <strong className="text-blue-400">Imako Solution</strong></p>
              <p className="text-xs text-gray-500">Website Development · AI Automation · AI Consultancy</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-gray-400 text-xs">
            <a href="mailto:imakosolution@gmail.com" className="hover:text-blue-400">imakosolution@gmail.com</a>
            <span dir="ltr">+251 91 225 1113 / +251 90 717 3634</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
