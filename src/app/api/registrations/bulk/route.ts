import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getDbPool } from '@/lib/db';

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { ids, status } = body;

    if (!Array.isArray(ids) || ids.length === 0 || !status) {
      return NextResponse.json({ error: 'Valid IDs array and target status are required' }, { status: 400 });
    }

    // 1. Direct DB Pool
    const pool = getDbPool();
    if (pool) {
      try {
        const query = 'UPDATE public.enrollment_registrations SET status = $1 WHERE id = ANY($2::uuid[]) RETURNING id;';
        const res = await pool.query(query, [status, ids]);
        return NextResponse.json({
          success: true,
          updatedCount: res.rowCount || ids.length,
        });
      } catch (poolErr) {
        console.warn('[DB Pool Bulk PATCH warning, falling back]', poolErr);
      }
    }

    // 2. Supabase Fallback
    const adminClient = createAdminClient();
    const supabase = adminClient || (await createClient());

    const { data, error } = await supabase
      .from('enrollment_registrations')
      .update({ status })
      .in('id', ids)
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      updatedCount: data?.length || ids.length,
    });
  } catch (err: unknown) {
    console.error('[Bulk Action Error]', err);
    return NextResponse.json({ error: 'Failed to perform bulk update' }, { status: 500 });
  }
}

