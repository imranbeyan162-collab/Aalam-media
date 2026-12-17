'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { AdminAccountId, AdminAccountSummary } from '@/lib/types';

const INPUT_CLASS = 'w-full bg-gray-900 border border-gray-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-base text-white placeholder-gray-500 focus:outline-none transition';
const LABEL_CLASS = 'block text-sm font-bold text-gray-300 mb-1.5';
const MIN_PASSWORD_LENGTH = 12;

interface AccountInfo {
  myAccountId: AdminAccountId;
  canChange: boolean;
  accounts: AdminAccountSummary[];
}

export default function AdminAccountPage() {
  const [info, setInfo] = useState<AccountInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch('/api/auth/account', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error);
      setInfo(data);
    } catch (err: any) {
      setLoadError(err?.message || "Fe'uun hin danda'amne. Fuula haaromsaa.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loadError) return <Message kind="error" text={loadError} />;
  if (!info) return <p className="text-sm text-gray-400">Fe'aa jira...</p>;

  // Own login first, then (for the CEO) the editor's.
  const accounts = [...info.accounts].sort((a, b) => Number(b.id === info.myAccountId) - Number(a.id === info.myAccountId));

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border-b border-gray-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-black text-white">Seensa Koo (My Login)</h1>
        <p className="text-sm text-gray-400 mt-1">
          Maqaa fayyadamaa fi koodii iccitii jijjiiruuf. Erga jijjiirtanii booda, bilbilaa fi kompiitara biraa irraa ni ba'ama.
        </p>
      </div>

      {!info.canChange && (
        <Message
          kind="info"
          text="Kuusaan odeeffannoo (database) ammaaf hin jiru, kanaaf seensi as irraa hin jijjiiramu. (Logins can be changed here once the database is connected.)"
        />
      )}

      {accounts.map(account => (
        <AccountCard
          key={account.id}
          account={account}
          isMine={account.id === info.myAccountId}
          disabled={!info.canChange}
          onSaved={load}
        />
      ))}
    </div>
  );
}

interface AccountCardProps {
  account: AdminAccountSummary;
  isMine: boolean;
  disabled: boolean;
  onSaved: () => void;
}

function AccountCard({ account, isMine, disabled, onSaved }: AccountCardProps) {
  const router = useRouter();
  const [newUsername, setNewUsername] = useState(account.username);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  const fieldId = (name: string) => `${account.id}-${name}`;
  const title = account.role === 'SUPER_ADMIN' ? 'CEO' : 'Barsiisaa Barnoota Islaamaa (Islamic Editor)';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);

    const usernameChanged = newUsername.trim() !== account.username;
    if (!usernameChanged && !newPassword) {
      setResult({ kind: 'error', text: 'Wanti jijjiirame hin jiru (Nothing to change).' });
      return;
    }
    if (newPassword && newPassword.length < MIN_PASSWORD_LENGTH) {
      setResult({ kind: 'error', text: `Koodiin haaraa yoo xiqqaate qubee/lakkoofsa ${MIN_PASSWORD_LENGTH} ta'uu qaba.` });
      return;
    }
    if (newPassword !== confirmPassword) {
      setResult({ kind: 'error', text: 'Koodiin haaraa fi koodiin mirkaneessaa wal hin fakkaatan!' });
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/auth/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId: account.id,
          currentPassword,
          newUsername: usernameChanged ? newUsername.trim() : undefined,
          newPassword: newPassword || undefined
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setResult({ kind: 'error', text: data?.error || "Hin milkoofne. Irra deebi'aa yaalaa." });
      } else {
        setNewPassword('');
        setConfirmPassword('');
        setCurrentPassword('');
        setNewUsername(data.username);
        setResult({ kind: 'success', text: "Seensi milkaa'inaan jijjiirameera! (Login changed.)" });
        onSaved();
        // Updates the name shown in the side menu.
        if (isMine) router.refresh();
      }
    } catch {
      setResult({ kind: 'error', text: "Interneetiin hin jiru. Irra deebi'aa yaalaa." });
    }
    setIsSaving(false);
  };

  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-gray-950 border border-gray-800 space-y-4">
      <div className="flex items-center gap-2">
        <KeyRound className="w-5 h-5 text-emerald-400 shrink-0" />
        <h2 className="text-lg font-bold text-white">{title}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset disabled={disabled || isSaving} className="space-y-4 disabled:opacity-60">
          <div>
            <label htmlFor={fieldId('username')} className={LABEL_CLASS}>Maqaa Fayyadamaa (Username)</label>
            <input
              id={fieldId('username')}
              type="text"
              required
              autoComplete={isMine ? 'username' : 'off'}
              autoCapitalize="none"
              spellCheck={false}
              maxLength={40}
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor={fieldId('new-password')} className={LABEL_CLASS}>Koodii Haaraa (New Password)</label>
            <input
              id={fieldId('new-password')}
              type="password"
              autoComplete="new-password"
              maxLength={200}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={INPUT_CLASS}
            />
            <p className="text-xs text-gray-400 mt-1.5">
              Yoo koodii hin jijjiirre duwwaa dhiisaa. Yoo xiqqaate qubee {MIN_PASSWORD_LENGTH}. (Leave empty to keep the password.)
            </p>
          </div>

          {newPassword && (
            <div>
              <label htmlFor={fieldId('confirm-password')} className={LABEL_CLASS}>
                Koodii Haaraa Mirkaneessi (Confirm New Password)
              </label>
              <input
                id={fieldId('confirm-password')}
                type="password"
                required
                autoComplete="new-password"
                maxLength={200}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          )}

          <div className="pt-4 border-t border-gray-800">
            <label htmlFor={fieldId('current-password')} className={LABEL_CLASS}>
              {isMine ? 'Koodii Keessan Ammaa (Your Current Password)' : 'Koodii Keessan (CEO) Ammaa (Your Current Password)'}
            </label>
            <input
              id={fieldId('current-password')}
              type="password"
              required
              autoComplete="current-password"
              maxLength={200}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          {result && <Message kind={result.kind} text={result.text} />}

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition"
          >
            {isSaving ? 'Olkaa\'aa jira...' : 'Ol Kaa\'i (Save)'}
          </button>
        </fieldset>
      </form>
    </section>
  );
}

function Message({ kind, text }: { kind: 'error' | 'success' | 'info'; text: string }) {
  const styles = {
    error: 'bg-red-950/80 border-red-800 text-red-300',
    success: 'bg-emerald-950/80 border-emerald-700 text-emerald-300',
    info: 'bg-gray-900 border-gray-700 text-gray-300'
  }[kind];
  const Icon = kind === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`p-3 rounded-xl border text-sm font-medium flex items-start gap-2 ${styles}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <span>{text}</span>
    </div>
  );
}
