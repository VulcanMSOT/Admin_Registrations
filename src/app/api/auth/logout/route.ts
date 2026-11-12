import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
    const url = new URL(request.url);
    return NextResponse.redirect(`${url.origin}/login`, { status: 303 });
  } catch (err) {
    console.error('[Logout Error]', err);
    return NextResponse.json({ error: 'Failed to sign out' }, { status: 500 });
  }
}

