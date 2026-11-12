import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { isEmailAllowlisted } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'local-client';
    const body = await request.json();
    const { email, password, mode } = body; // mode: 'password' | 'magic_link'

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Valid email address is required' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 1. Sliding window rate limit check (5 attempts per 5 minutes per IP + email)
    const rateCheckKey = `${ip}:${normalizedEmail}`;
    const rateLimit = checkRateLimit(rateCheckKey, { limit: 5, windowMs: 5 * 60 * 1000 });

    if (!rateLimit.success) {
      const waitMinutes = Math.ceil(rateLimit.resetInMs / 60000);
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${waitMinutes} minute(s) before trying again.`,
          rateLimited: true,
        },
        { status: 429 }
      );
    }

    // 2. Allowlist Check: Check if email has admin access clearance
    const isAllowlisted = await isEmailAllowlisted(normalizedEmail);
    if (!isAllowlisted) {
      return NextResponse.json(
        {
          error: 'Access Denied: This email address is not on the Vulcan Club admin allowlist.',
          forbidden: true,
        },
        { status: 403 }
      );
    }

    // 3. Authenticate with Supabase
    const supabase = await createClient();

    if (mode === 'magic_link') {
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          emailRedirectTo: `${new URL(request.url).origin}/auth/callback`,
        },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        message: 'A secure magic link has been dispatched to your email.',
      });
    }

    // Default: Email and Password login
    if (!password) {
      return NextResponse.json({ error: 'Password is required' }, { status: 400 });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message, remainingAttempts: rateLimit.remaining },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  } catch (err: unknown) {
    console.error('[Login API Error]', err);
    return NextResponse.json({ error: 'An unexpected internal error occurred' }, { status: 500 });
  }
}

