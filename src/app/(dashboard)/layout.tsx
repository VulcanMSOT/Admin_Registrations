import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentAdmin } from '@/lib/auth';
import { Navbar } from '@/components/layout/Navbar';
import { RealtimeSubscriber } from '@/components/layout/RealtimeSubscriber';
import { ShieldAlert, LogOut } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminState = await getCurrentAdmin();

  // If user is authenticated but NOT on the allowlist, render 403 screen
  if (adminState && !adminState.isAllowlisted) {
    return (
      <div className="min-h-screen bg-[#050506] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#0e0e12] border border-rose-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-4">
            <ShieldAlert className="w-7 h-7 text-rose-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">403 — Unauthorized Access</h2>
          <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
            Your account (<span className="text-zinc-200 font-mono text-xs">{adminState.user.email}</span>) is authenticated with Supabase, but is not present on the Vulcan Club executive allowlist.
          </p>
          <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800 text-xs text-zinc-400 mb-6 text-left">
            <div className="font-semibold text-zinc-300 mb-1">To request clearance:</div>
            <div>Ask a Vulcan Lead to append your email to the <code className="text-amber-400">admins</code> table or the <code className="text-amber-400">ADMIN_EMAILS</code> environment variable.</div>
          </div>
          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-zinc-800 text-zinc-200 font-medium text-sm hover:bg-zinc-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out & Switch Account
            </button>
          </form>
        </div>
      </div>
    );
  }

  // If env vars are set but no admin session, redirect to login
  const hasSupabaseEnv = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (hasSupabaseEnv && !adminState) {
    redirect('/login');
  }

  const email = adminState?.user?.email || 'admin@vulcanmsot.com';

  return (
    <div className="min-h-screen bg-[#050506] text-zinc-100 flex flex-col">
      <Navbar adminEmail={email} isRealtimeActive={true} />
      <RealtimeSubscriber />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
