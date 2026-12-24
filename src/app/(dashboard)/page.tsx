'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Registration } from '@/lib/types';
import { StatCard } from '@/components/dashboard/StatCard';
import { RegistrationsOverTimeChart } from '@/components/dashboard/RegistrationsOverTimeChart';
import { DomainDistributionChart } from '@/components/dashboard/DomainDistributionChart';
import { ClassSplitCard } from '@/components/dashboard/ClassSplitCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { STATUS_META, formatRelativeTime } from '@/lib/utils';
import { DuplicateBadge } from '@/components/registrations/DuplicateBadge';
import {
  Users,
  Flame,
  CalendarCheck,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Layers,
  Clock,
  Loader2,
} from 'lucide-react';

export default function OverviewPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/registrations');
        const data = await res.json();
        setRegistrations(data.registrations || []);
      } catch (err) {
        console.error('Failed to load overview data', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();

    // Listen for realtime live incoming registrations
    const handleNewReg = (e: CustomEvent<Registration>) => {
      setRegistrations((prev) => [e.detail, ...prev]);
    };
    window.addEventListener('vulcan:new-registration', handleNewReg as EventListener);
    return () => {
      window.removeEventListener('vulcan:new-registration', handleNewReg as EventListener);
    };
  }, []);

  // Compute live analytical statistics
  const stats = useMemo(() => {
    const total = registrations.length;
    let class2029 = 0;
    let class2030 = 0;
    let webDev = 0;
    let dsa = 0;
    let pr = 0;
    let todayCount = 0;
    let thisWeekCount = 0;
    let shortlisted = 0;
    let accepted = 0;
    let newStatus = 0;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const oneWeekAgo = now.getTime() - 7 * 86400000;

    const dateTimelineMap = new Map<string, number>();

    // Generate timeline buckets for the past 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dateTimelineMap.set(key, 0);
    }

    for (const reg of registrations) {
      if (reg.class_year === '2029') class2029++;
      if (reg.class_year === '2030') class2030++;

      if (reg.domains.includes('web_dev')) webDev++;
      if (reg.domains.includes('dsa')) dsa++;
      if (reg.domains.includes('pr')) pr++;

      if (reg.status === 'shortlisted') shortlisted++;
      if (reg.status === 'accepted') accepted++;
      if (reg.status === 'new') newStatus++;

      const regTime = new Date(reg.created_at).getTime();
      if (regTime >= startOfToday) todayCount++;
      if (regTime >= oneWeekAgo) thisWeekCount++;

      const dateKey = new Date(reg.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      if (dateTimelineMap.has(dateKey)) {
        dateTimelineMap.set(dateKey, (dateTimelineMap.get(dateKey) || 0) + 1);
      }
    }

    const timelineData = Array.from(dateTimelineMap.entries()).map(([date, registrations]) => ({
      date,
      registrations,
    }));

    return {
      total,
      class2029,
      class2030,
      domains: {
        webDev,
        dsa,
        pr,
      },
      todayCount,
      thisWeekCount,
      statusCounts: {
        shortlisted,
        accepted,
        new: newStatus,
      },
      timelineData,
    };
  }, [registrations]);

  const domainChartData = useMemo(() => [
    {
      domain: 'web_dev',
      label: 'Web Dev',
      count: stats.domains.webDev,
      color: '#f5a623',
    },
    {
      domain: 'dsa',
      label: 'DSA',
      count: stats.domains.dsa,
      color: '#ff4500',
    },
    {
      domain: 'pr',
      label: 'PR & Outreach',
      count: stats.domains.pr,
      color: '#f43f5e',
    },
  ], [stats]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-amber-400" />
        <p className="text-sm font-medium text-zinc-400">Loading enrollment intelligence...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 mb-2">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Vulcan Club Enrollment 2026</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Executive Intelligence Overview
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
            Real-time analytics, applicant velocity, domain concentrations, and triage status across both batches.
          </p>
        </div>

        <Link
          href="/registrations"
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-zinc-950 font-bold text-xs shadow-[0_0_20px_rgba(245,166,35,0.25)] transition-all"
        >
          <span>Open Candidate Triage</span>
          <ArrowRight className="w-4 h-4 text-zinc-950" />
        </Link>
      </div>

      {/* 4 Primary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Registrations"
          value={stats.total}
          subtitle={`${stats.statusCounts.shortlisted} shortlisted • ${stats.statusCounts.accepted} accepted`}
          icon={Users}
          glowColor="amber"
          badge={`${stats.statusCounts.new} pending`}
        />
        <StatCard
          title="Applicant Velocity"
          value={`+${stats.todayCount}`}
          subtitle={`${stats.thisWeekCount} registered in the past 7 days`}
          icon={TrendingUp}
          glowColor="orange"
          badge="Today"
        />
        <StatCard
          title="Class Year Distribution"
          value={`${stats.class2029} : ${stats.class2030}`}
          subtitle="Class of 2029 vs Class of 2030"
          icon={CalendarCheck}
          glowColor="emerald"
          badge="2029 : 2030"
        />
        <StatCard
          title="Top Domain Focus"
          value={`${stats.domains.webDev} Dev`}
          subtitle={`${stats.domains.dsa} DSA • ${stats.domains.pr} PR`}
          icon={Layers}
          glowColor="rose"
          badge="Lead"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Registrations over time (2 cols on lg) */}
        <Card className="lg:col-span-2 border-zinc-800/80">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-400" />
                <span>Registrations Velocity (7-Day Trend)</span>
              </CardTitle>
              <span className="text-xs font-medium text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                Daily Submissions
              </span>
            </div>
            <CardDescription>
              Volume of candidates completing the 3D enrollment forge over time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RegistrationsOverTimeChart data={stats.timelineData} />
          </CardContent>
        </Card>

        {/* Domain Distribution */}
        <Card className="border-zinc-800/80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Domain Concentration</span>
            </CardTitle>
            <CardDescription>
              Applicant breakdown across Web Dev, DSA, and PR.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DomainDistributionChart data={domainChartData} />
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Class Split & Recent Submissions Triage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ClassSplitCard class2029={stats.class2029} class2030={stats.class2030} />

        {/* Recent Registrations Quick Table */}
        <Card className="border-zinc-800/80">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Recent Submissions</span>
              </CardTitle>
              <Link
                href="/registrations"
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <CardDescription>
              Latest candidates awaiting executive review.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {registrations.length === 0 ? (
              <div className="p-8 text-center text-zinc-500">
                <p className="text-xs font-medium text-zinc-400">No candidate submissions recorded yet.</p>
                <p className="text-[11px] text-zinc-600 mt-1">
                  Incoming registrations from the public enrollment form will appear here in real time.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/60 text-xs">
                {registrations.slice(0, 5).map((reg) => {
                  const statusMeta = STATUS_META[reg.status] || STATUS_META.new;
                  return (
                    <Link
                      key={reg.id}
                      href="/registrations"
                      className="flex items-center justify-between p-4 hover:bg-zinc-900/60 transition-colors group"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-zinc-100 group-hover:text-amber-300 transition-colors">
                            {reg.name}
                          </span>
                          {reg.is_duplicate && (
                            <DuplicateBadge count={reg.duplicate_count} />
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5">
                          <span className="font-mono text-amber-400/80">{reg.reference_id}</span>
                          <span>•</span>
                          <span>Class of {reg.class_year}</span>
                          <span>•</span>
                          <span>{formatRelativeTime(reg.created_at)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-300 transition-colors" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
