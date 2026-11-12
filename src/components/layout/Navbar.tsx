'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, LogOut, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavbarProps {
  adminEmail?: string;
  isRealtimeActive?: boolean;
}

export function Navbar({ adminEmail = 'admin@vulcanmsot.com', isRealtimeActive = true }: NavbarProps) {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/login';
    } catch {
      window.location.href = '/login';
    }
  };

  const navItems = [
    { label: 'Overview', href: '/', icon: LayoutDashboard },
    { label: 'Registrations', href: '/registrations', icon: Users },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-[#07070a]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Vulcan Brand & Navigation */}
        <div className="flex items-center gap-6 sm:gap-8">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-900 border border-amber-500/30 shadow-[0_0_12px_rgba(245,166,35,0.25)] group-hover:border-amber-400/60 transition-colors">
              <span className="font-mono text-base font-black text-amber-400">
                {'{V}'}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-white group-hover:text-amber-300 transition-colors">
                  Vulcan Admin
                </span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  2026
                </span>
              </div>
              <span className="text-[10px] text-zinc-400 block -mt-0.5">
                Executive Portal
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                    isActive
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                  )}
                >
                  <Icon className={cn('w-4 h-4', isActive ? 'text-amber-400' : 'text-zinc-400')} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Live Connection Pill, Admin Info & Logout */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Live indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <Radio className={cn('w-3.5 h-3.5', isRealtimeActive && 'animate-pulse text-emerald-400')} />
            <span>Realtime Live</span>
          </div>

          {/* Admin Email Pill */}
          <div className="hidden md:flex flex-col text-right">
            <span className="text-xs font-medium text-zinc-300 truncate max-w-[180px]">
              {adminEmail}
            </span>
            <span className="text-[10px] text-amber-400/80">Authorized Executive</span>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            title="Sign out of Admin Console"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/30 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}

