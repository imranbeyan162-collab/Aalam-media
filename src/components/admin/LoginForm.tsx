'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Unlock } from 'lucide-react';

const INPUT_CLASS = 'w-full bg-gray-900 border border-gray-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-base text-white placeholder-gray-500 focus:outline-none transition';

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        // The server layout now sees the session and replaces this form with the admin.
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => null);
      setError(data?.error || "Dogoggorri uumame. Irra deebi'aa yaalaa.");
    } catch {
      setError("Interneetiin hin jiru. Irra deebi'aa yaalaa.");
    }
    setIsSubmitting(false);
  };

  return (
    <div dir="ltr" className="min-h-screen bg-[#070C09] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gray-950 border border-emerald-600/60 p-2 mx-auto">
            <img src="/brand/logo.png" alt="Aalam Media" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Wiirtuu Bulchiinsa Aalam Media</h1>
            <p className="text-sm text-gray-400 mt-1">Maqaa fayyadamaa fi koodii iccitii keessan galchaa.</p>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-gray-950 border border-gray-800 shadow-2xl space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-800 text-sm text-gray-300">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>Seensa Eegumsa Qabu</span>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-username" className="block text-sm font-bold text-gray-300 mb-1.5">
                Maqaa Fayyadamaa (Username)
              </label>
              <input
                id="admin-username"
                type="text"
                required
                autoFocus
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={200}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-bold text-gray-300 mb-1.5">
                Koodii Iccitii (Password)
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  maxLength={200}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${INPUT_CLASS} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-0 h-full w-12 flex items-center justify-center text-gray-400 hover:text-white"
                  aria-label={showPassword ? 'Dhoksi' : "Mul'isi"}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 rounded-xl text-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Unlock className="w-4 h-4" />
              <span>{isSubmitting ? "Mirkanaa'aa jira..." : 'Seeni (Log in)'}</span>
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-emerald-400 transition">
            <ArrowLeft className="w-4 h-4" />
            <span>Gara Fuula Duraatti Deebi'i</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
