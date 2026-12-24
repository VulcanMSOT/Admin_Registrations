import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getDbPool } from '@/lib/db';
import { Registration } from '@/lib/types';
import { annotateDuplicates } from '@/lib/utils';

export async function GET() {
  try {
    // 1. Direct PostgreSQL Pool Query (fastest, direct database connectivity)
    const pool = getDbPool();
    if (pool) {
      try {
        const result = await pool.query(
          'SELECT * FROM public.enrollment_registrations ORDER BY created_at DESC;'
        );
        if (result.rows) {
          return NextResponse.json({
            registrations: annotateDuplicates(result.rows as Registration[]),
            source: 'database_direct',
          });
        }
      } catch (poolErr) {
        console.warn('[Direct DB Pool Warning, falling back to Supabase client]', poolErr);
      }
    }

    // 2. Supabase Client Query
    const adminClient = createAdminClient();
    const supabase = adminClient || (await createClient());

    const { data, error } = await supabase
      .from('enrollment_registrations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[Supabase GET registrations error]', error);
      return NextResponse.json({ error: error.message, registrations: [] }, { status: 500 });
    }

    return NextResponse.json({
      registrations: annotateDuplicates((data || []) as Registration[]),
      source: 'database',
    });
  } catch (err: unknown) {
    console.error('[Registrations GET Error]', err);
    return NextResponse.json({ error: 'Failed to fetch registrations', registrations: [] }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, class_year, domains, reason, admin_notes, status } = body;

    if (!name || !class_year || !domains || !reason) {
      return NextResponse.json({ error: 'Missing required registration fields' }, { status: 400 });
    }

    const adminClient = createAdminClient();
    const supabase = adminClient || (await createClient());

    const reference_id = `VLC-2026-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const { data, error } = await supabase
      .from('enrollment_registrations')
      .insert([
        {
          name: name.trim(),
          class_year,
          domains,
          reason: reason.trim(),
          reference_id,
          status: status || 'new',
          admin_notes: admin_notes || null,
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, registration: data });
  } catch (err: unknown) {
    console.error('[Registrations POST Error]', err);
    return NextResponse.json({ error: 'Failed to record registration' }, { status: 500 });
  }
}

