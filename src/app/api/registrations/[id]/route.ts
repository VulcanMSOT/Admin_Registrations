import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getDbPool } from '@/lib/db';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, admin_notes } = body;

    // 1. Direct DB Pool
    const pool = getDbPool();
    if (pool) {
      try {
        const fields: string[] = [];
        const values: unknown[] = [];
        let idx = 1;

        if (status !== undefined) {
          fields.push(`status = $${idx++}`);
          values.push(status);
        }
        if (admin_notes !== undefined) {
          fields.push(`admin_notes = $${idx++}`);
          values.push(admin_notes);
        }

        if (fields.length > 0) {
          values.push(id);
          const updateQuery = `UPDATE public.enrollment_registrations SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *;`;
          const res = await pool.query(updateQuery, values);
          if (res.rows && res.rows.length > 0) {
            return NextResponse.json({ success: true, registration: res.rows[0] });
          }
        }
      } catch (poolErr) {
        console.warn('[DB Pool PATCH warning, falling back]', poolErr);
      }
    }

    // 2. Supabase Fallback
    const updates: Record<string, unknown> = {};
    if (status !== undefined) updates.status = status;
    if (admin_notes !== undefined) updates.admin_notes = admin_notes;

    const adminClient = createAdminClient();
    const supabase = adminClient || (await createClient());

    const { data, error } = await supabase
      .from('enrollment_registrations')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, registration: data });
  } catch (err: unknown) {
    console.error('[Registration PATCH Error]', err);
    return NextResponse.json({ error: 'Failed to update registration' }, { status: 500 });
  }
}

