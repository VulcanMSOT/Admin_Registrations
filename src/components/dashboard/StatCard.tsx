import React from 'react';
import { Card } from '@/components/ui/Card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  badge?: string;
  glowColor?: 'amber' | 'orange' | 'rose' | 'emerald';
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  badge,
  glowColor = 'amber',
}: StatCardProps) {
  const glowStyles = {
    amber: 'border-amber-500/20 hover:border-amber-500/50 hover:shadow-[0_0_20px_rgba(245,166,35,0.15)]',
    orange: 'border-orange-500/20 hover:border-orange-500/50 hover:shadow-[0_0_20px_rgba(255,69,0,0.15)]',
    rose: 'border-rose-500/20 hover:border-rose-500/50 hover:shadow-[0_0_20px_rgba(244,63,94,0.15)]',
    emerald: 'border-emerald-500/20 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]',
  };

  const iconBgStyles = {
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    orange: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  };

  return (
    <Card className={cn('p-5 transition-all duration-200 group', glowStyles[glowColor])}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">{title}</p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans">
              {value}
            </h3>
            {badge && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1.5">
              {trend && <span className="text-amber-400 font-medium">{trend}</span>}
              <span>{subtitle}</span>
            </p>
          )}
        </div>

        <div className={cn('p-2.5 rounded-xl border shrink-0', iconBgStyles[glowColor])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
}

