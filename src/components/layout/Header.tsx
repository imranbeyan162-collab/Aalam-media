'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { Locale } from '@/lib/types';
import { Search, Menu, X } from 'lucide-react';

const LANGUAGES: { code: Locale; label: string }[] = [
  { code: 'om', label: 'Oromoo' },
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' }
];

function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  return (
    <div className="flex items-center gap-1 text-sm" role="group" aria-label="Language">
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          onClick={() => setLocale(code)}
          aria-pressed={locale === code}
          className={`px-2 py-1 rounded transition ${locale === code ? 'text-white font-semibold underline decoration-emerald-500 decoration-2 underline-offset-4' : 'text-gray-400 hover:text-white'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Header() {
  const { t } = useLanguage();
  const pathname = usePathname() || '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // The newsroom has its own layout and must not look like part of the public site.
  if (pathname.startsWith('/admin')) return null;

  const sections = [
    { href: '/', label: t('nav.home') },
    { href: '/news', label: t('nav.news') },
    { href: '/education', label: t('nav.islamicEducation') },
    { href: '/ulamaa', label: t('nav.scholars') },
    { href: '/podcast', label: t('nav.podcast') },
    { href: '/video', label: t('nav.video') },
    { href: '/audio', label: t('nav.audio') },
    { href: '/gallery', label: t('nav.gallery') },
    { href: '/hegere', label: t('nav.hegere') }
  ];
  const more = [
    { href: '/about', label: t('nav.aboutUs') },
    { href: '/team', label: t('nav.team') },
    { href: '/contact', label: t('nav.contactUs') },
    { href: '/member', label: t('nav.becomeMember') },
    { href: '/support', label: t('nav.supportUs') }
  ];
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="w-full bg-[#0A0F0D] border-b border-gray-800 lg:sticky lg:top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 min-w-0" aria-label="Aalam Media">
          <img src="/brand/logo.png" alt="" className="w-10 h-10 object-contain shrink-0" />
          <span className="min-w-0">
            <span className="block text-xl font-black tracking-tight text-white leading-none">
              AALAM <span className="text-emerald-500">MEDIA</span>
            </span>
            <span className="hidden md:block text-xs text-gray-400 italic mt-1">{t('brand.slogan')}</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden md:block">
            <LanguageSwitcher />
          </div>
          <Link
            href="/support"
            className="hidden lg:inline-flex items-center px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition"
          >
            {t('nav.supportUs')}
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 rounded-md text-gray-300 hover:text-white hover:bg-gray-900 transition"
            aria-label={t('nav.search')}
            aria-expanded={searchOpen}
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden p-2 rounded-md text-gray-300 hover:text-white hover:bg-gray-900"
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-gray-800 bg-gray-950 px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('nav.search')}
              aria-label={t('nav.search')}
              className="flex-1 min-w-0 bg-gray-900 border border-gray-700 text-white rounded-md px-3 py-2 text-base focus:outline-none focus:border-emerald-500"
              autoFocus
            />
            <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition">
              {t('nav.search')}
            </button>
          </form>
        </div>
      )}

      {/* Section bar: scrolls sideways on small screens instead of hiding behind the menu. */}
      <nav className="border-t border-gray-800/70" aria-label="Sections">
        <ul className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 flex items-center overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {sections.map(item => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`block px-2.5 py-3 text-sm font-semibold border-b-2 transition ${isActive(item.href) ? 'text-white border-emerald-500' : 'text-gray-300 border-transparent hover:text-white'}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {menuOpen && (
        <div className="lg:hidden border-t border-gray-800 bg-gray-950 px-4 py-4 space-y-4">
          <div className="md:hidden">
            <LanguageSwitcher />
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-base">
            {[...sections, ...more].map(item => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setMenuOpen(false)} className="block py-2 text-gray-200 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
