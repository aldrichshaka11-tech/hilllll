import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { adminAccounts } from '@/lib/admin-accounts';
import { isAdmin } from '@/lib/auth';
import { AdminLogin } from '@/components/admin-login';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false, follow: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ changed?: string }> }) {
  if (await isAdmin()) redirect('/edit/admin/reports');

  // Rendering the form must never provision credentials. Only the login handler verifies MFA.
  const mfa = Boolean(process.env.ADMIN_TOTP_SECRET) || adminAccounts().some(account => !!account.totpSecret);
  return <AdminLogin mfa={mfa} changed={(await searchParams).changed === '1'} />;
}
