import React from 'react';
import { getSession } from '@/lib/auth';
import AdminShell from '@/components/admin/AdminShell';
import LoginForm from '@/components/admin/LoginForm';

// This only decides what to show. The data itself is protected in each API handler (denyUnless).
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) return <LoginForm />;
  return <AdminShell session={session}>{children}</AdminShell>;
}
