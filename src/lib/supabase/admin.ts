import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/**
 * Server-only privileged Supabase client powered by the service-role key.
 * Used exclusively for administrative allowlist validation, seed operations,
 * and high-privilege server actions.
 * 
 * NEVER import this file in client-side components!
 */
export function createAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('FATAL SECURITY VIOLATION: createAdminClient cannot be called in client code!');
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

