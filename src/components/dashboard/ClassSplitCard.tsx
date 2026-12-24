import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { GraduationCap } from 'lucide-react';

export interface ClassSplitCardProps {
  class2029: number;
  class2030: number;
}

export function ClassSplitCard({ class2029, class2030 }: ClassSplitCardProps) {
  const totalCandidates = class2029 + class2030;
  const pct2029 = totalCandidates > 0 ? Math.round((class2029 / totalCandidates) * 100) : 0;
  const pct2030 = totalCandidates > 0 ? 100 - pct2029 : 0;

  return (
    <Card className="border-zinc-800/80">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-amber-400" />
            <span>Class Distribution Split</span>
          </CardTitle>
          <span className="text-xs font-mono text-zinc-400">{totalCandidates} Total Candidates</span>
        </div>
        <CardDescription>
          Ratio between sophomore (2029) and freshman (2030) applicants.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Dual Bar */}
        <div className="h-4 w-full rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden flex shadow-inner">
          <div
            style={{ width: `${pct2029}%` }}
            className="h-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-500"
            title={`Class of 2029: ${pct2029}%`}
          />
          <div
            style={{ width: `${pct2030}%` }}
            className="h-full bg-gradient-to-r from-orange-500 to-rose-600 transition-all duration-500"
            title={`Class of 2030: ${pct2030}%`}
          />
        </div>

        {/* Legend & Breakdown */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-amber-500/20">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,166,35,0.6)]" />
              <span className="text-xs font-semibold text-zinc-200">Class of 2029</span>
            </div>
            <div className="text-2xl font-bold text-white font-sans">{class2029}</div>
            <div className="text-[11px] text-zinc-500 mt-0.5">{pct2029}% of total applicant pool</div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-orange-500/20">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(255,69,0,0.6)]" />
              <span className="text-xs font-semibold text-zinc-200">Class of 2030</span>
            </div>
            <div className="text-2xl font-bold text-white font-sans">{class2030}</div>
            <div className="text-[11px] text-zinc-500 mt-0.5">{pct2030}% of total applicant pool</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

