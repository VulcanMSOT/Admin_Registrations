import { createClient } from './supabase/server';
import { createAdminClient } from './supabase/admin';
import { getDbPool } from './db';

/**
 * Checks whether a given email is explicitly permitted to access the admin portal.
 * Checks both the `ADMIN_EMAILS` environment variable and the `public.admins` Supabase table.
 */
export async function isEmailAllowlisted(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Check environment variable allowlist (e.g. "admin@vulcanmsot.com,lead@msot.edu")
  const envAdmins = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (envAdmins.includes(normalizedEmail)) {
    return true;
  }

  // 2. Direct DB Pool check on public.admins
  const pool = getDbPool();
  if (pool) {
    try {
      const res = await pool.query(
        'SELECT 1 FROM public.admins WHERE lower(email) = lower($1) LIMIT 1;',
        [normalizedEmail]
      );
      if (res.rows && res.rows.length > 0) {
        return true;
      }
    } catch (poolErr) {
      console.warn('[DB Pool Auth check warning]', poolErr);
    }
  }

  // 3. Check the `public.admins` database table via Supabase client
  try {
    const adminClient = createAdminClient();
    if (adminClient) {
      const { data, error } = await adminClient
        .from('admins')
        .select('id, email, role')
        .ilike('email', normalizedEmail)
        .maybeSingle();

      if (!error && data) {
        return true;
      }
    } else {
      // If service role client isn't configured, fallback to standard authenticated server client
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('admins')
        .select('id, email, role')
        .ilike('email', normalizedEmail)
        .maybeSingle();

      if (!error && data) {
        return true;
      }
    }
  } catch (err) {
    console.error('[Auth] Error querying admins allowlist:', err);
  }

  return false;
}

/**
 * Retrieves the currently authenticated admin session, or null if unauthenticated or not allowlisted.
 */
export async function getCurrentAdmin() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return null;
    }

    const allowlisted = await isEmailAllowlisted(user.email);
    if (!allowlisted) {
      return {
        user,
        isAllowlisted: false,
      };
    }

    return {
      user,
      isAllowlisted: true,
    };
  } catch (err) {
    console.error('[Auth] Error getting current admin:', err);
    return null;
  }
}

