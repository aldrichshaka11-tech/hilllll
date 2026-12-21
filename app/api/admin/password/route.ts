import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminSession, COOKIE, sessionCookieOptions } from '@/lib/auth';
import { accountEpoch } from '@/lib/admin-accounts';
import { db, limited } from '@/lib/db';
import { readJson, RequestError } from '@/lib/request';
import { hashPasswordAsync, hashToken, sameOrigin, verifyPasswordAsync } from '@/lib/security';

const password = z.string().min(1).max(256).refine(value => !value.includes('\0'));
const input = z.strictObject({ currentPassword: password, newPassword: password, confirmPassword: password });
const headers = { 'Cache-Control': 'private, no-store' };
const failure = (error: string, status: number) => NextResponse.json({ error }, { status, headers });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return failure('Request not allowed.', 403);
  try {
    const session = await adminSession();
    if (!session) return failure('Your session expired. Sign in again.', 401);
    const { account, tokenHash } = session;
    if (!account.databaseManaged) return failure('This account is managed externally.', 403);

    const parsed = input.safeParse(await readJson(request, 8192));
    if (!parsed.success) return failure('Check the password fields.', 400);
    const { currentPassword, newPassword, confirmPassword } = parsed.data;
    if (newPassword !== confirmPassword) return failure('The new passwords do not match.', 400);
    if (Array.from(newPassword).length < 15 || !newPassword.trim())
      return failure('Use at least 15 characters.', 400);
    if (currentPassword === newPassword) return failure('Choose a different password.', 400);
    if (await limited('admin-password:' + hashToken(account.username), 5, 900))
      return failure('Too many attempts. Try again in 15 minutes.', 429);
    if (!await verifyPasswordAsync(currentPassword, account.passwordHash))
      return failure('The current password is incorrect.', 400);

    // Hash before taking locks. A concurrent change must never overwrite a newer hash.
    const hash = await hashPasswordAsync(newPassword, 'scrypt-v2');
    const epoch = accountEpoch(account);
    const client = await (await db()).connect();
    try {
      await client.query('BEGIN');
      const updated = await client.query(
        `UPDATE admin_credentials SET password_hash=$1, updated_at=now()
         WHERE username=$2 AND password_hash=$3 AND source_fingerprint='db-admin-v1'`,
        [hash, account.username, account.passwordHash]
      );
      if (!updated.rowCount) throw new RequestError('Account changed. Sign in again.', 401);

      // Roll back if this session expired or signed out during verification.
      const revoked = await client.query(
        `DELETE FROM admin_sessions WHERE auth_epoch=$1
         RETURNING token_hash=$2 AND expires_at>clock_timestamp() AS current_session`,
        [epoch, tokenHash]
      );
      if (!revoked.rows.some(row => row.current_session))
        throw new RequestError('Your session expired. Sign in again.', 401);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    const response = NextResponse.json({ ok: true }, { headers });
    response.cookies.set(COOKIE, '', sessionCookieOptions(0));
    return response;
  } catch (error) {
    if (error instanceof RequestError) return failure(error.message, error.status);
    const code = error instanceof Error && 'code' in error ? String(error.code) : '';
    console.error('Password change failed', /^[A-Z0-9]{5}$/.test(code) ? code : 'unavailable');
    return failure('Could not change your password. Try again later.', 503);
  }
}
