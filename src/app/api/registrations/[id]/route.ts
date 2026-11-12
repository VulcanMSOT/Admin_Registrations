import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, admin_notes } = body;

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
