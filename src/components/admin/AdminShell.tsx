'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Flame,
  UploadCloud,
  Users,
  Megaphone,
  AlertTriangle,
  Mail,
  Shield,
  ArrowLeft,
  LogOut,
  BookOpen,
  KeyRound,
  Menu,
  X
} from 'lucide-react';
import BrowserPosts from '@/components/admin/BrowserPosts';
import { AdminSession } from '@/lib/types';

const EDUCATION_PATH = '/admin/education';
const ACCOUNT_PATH = '/admin/account';
const MY_LOGIN = { label: 'Seensa Koo (My Login)', href: ACCOUNT_PATH, icon: KeyRound };

const CEO_NAV = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Articles & Workflow', href: '/admin/articles', icon: FileText },
  { label: 'Breaking Ticker', href: '/admin/breaking', icon: Flame },
  { label: 'Media Uploads', href: '/admin/media', icon: UploadCloud },
  { label: 'Barnoota Islaamaa', href: EDUCATION_PATH, icon: BookOpen },
  { label: 'Members', href: '/admin/members', icon: Users },
  { label: 'Advertisements', href: '/admin/ads', icon: Megaphone },
  { label: 'Error Reports', href: '/admin/errors', icon: AlertTriangle },
  { label: 'Newsletter', href: '/admin/newsletter', icon: Mail },
  MY_LOGIN
];

const EDITOR_NAV = [
  { label: 'Barnoota Islaamaa (Islamic Education)', href: EDUCATION_PATH, icon: BookOpen },
  MY_LOGIN
];

interface AdminShellProps {
  session: AdminSession;
  children: React.ReactNode;
}

export default function AdminShell({ session, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  // Phones start with the menu closed, so the page itself is on the first screen.
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [pathname]);
  const isEditor = session.role === 'ISLAMIC_EDUCATION_ADMIN';
  const isOutsideSection = isEditor && !EDITOR_NAV.some(item => item.href === pathname);
  const navItems = isEditor ? EDITOR_NAV : CEO_NAV;

  useEffect(() => {
    if (isOutsideSection) router.replace(EDUCATION_PATH);
  }, [isOutsideSection, router]);

  // When the session runs out, show the login again instead of letting saves fail silently.
  // The visibility check covers laptops and phones that slept past the timer.
  useEffect(() => {
    const refreshIfExpired = () => {
      if (Date.now() >= session.expiresAt) router.refresh();
    };
    const timer = setTimeout(refreshIfExpired, Math.max(0, session.expiresAt - Date.now()) + 1000);
    document.addEventListener('visibilitychange', refreshIfExpired);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refreshIfExpired);
    };
  }, [session.expiresAt, router]);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/session', { method: 'DELETE' });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      alert("Ba'uun hin danda'amne. Interneetii keessan ilaalaatii irra deebi'aa yaalaa.");
    }
  };

  return (
    <div dir="ltr" className="min-h-screen bg-[#070C09] text-gray-100 flex flex-col md:flex-row">
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between gap-3 bg-gray-950 border-b border-gray-800 px-4 py-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src="/brand/logo.png" alt="" className="w-8 h-8 object-contain" />
          <span className="text-sm font-black text-white truncate">{isEditor ? 'BARNOOTA ISLAAMAA' : 'AALAM NEWSROOM'}</span>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(open => !open)}
          aria-expanded={menuOpen}
          aria-controls="newsroom-menu"
          aria-label="Menu"
          className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-gray-200 hover:bg-gray-900"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <aside id="newsroom-menu" className={`${menuOpen ? 'flex' : 'hidden'} md:flex w-full md:w-64 bg-gray-950 border-r border-gray-800 p-4 space-y-6 shrink-0 flex-col justify-between`}>
        <div className="space-y-6">
          <div className="space-y-2">
            {/* A plain link, so the site opens fresh with the newest posts. */}
            <a href="/" className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Gara Fuula Duraatti (View Site)</span>
            </a>
            <div className="hidden md:flex items-center gap-2.5 pt-2">
              <img src="/brand/logo.png" alt="Aalam Media" className="w-8 h-8 object-contain" />
              <h2 className="text-sm font-black text-white font-display">
                {isEditor ? 'BARNOOTA ISLAAMAA' : 'AALAM NEWSROOM'}
              </h2>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 space-y-1">
            <div className="flex items-center gap-1.5 text-sm text-emerald-400 font-bold">
              <Shield className="w-4 h-4 shrink-0" />
              <span className="truncate">{session.username}</span>
            </div>
            <p className="text-xs text-gray-400">
              {isEditor ? "Kutaa Barnoota Islaamaa qofa to'attu." : 'CEO (Full access)'}
            </p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-3 py-3 md:py-2 rounded-xl text-sm md:text-xs font-medium transition ${isActive ? 'bg-emerald-600 text-white font-bold shadow-md' : 'text-gray-400 hover:text-white hover:bg-gray-900'}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-gray-800/80">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-950 hover:bg-red-950/60 text-gray-300 hover:text-red-300 text-sm font-medium border border-gray-800 hover:border-red-800 transition"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>Ba'i (Log out)</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10">
        {isOutsideSection ? null : (
          <>
            <BrowserPosts isEditor={isEditor} />
            {children}
          </>
        )}
      </main>
    </div>
  );
}
