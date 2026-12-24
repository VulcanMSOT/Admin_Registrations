'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export interface DomainDataPoint {
  domain: string;
  label: string;
  count: number;
  color: string;
}

export interface DomainDistributionChartProps {
  data: DomainDataPoint[];
}

export function DomainDistributionChart({ data }: DomainDistributionChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sum = data.reduce((acc, curr) => acc + curr.count, 0);

  if (!mounted) {
    return (
      <div className="h-[280px] w-full flex items-center justify-center bg-zinc-950/40 rounded-xl border border-zinc-800/60">
        <div className="text-xs text-zinc-500 animate-pulse">Rendering domain metrics...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-2">
      <div className="h-[210px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="label"
              stroke="#71717a"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#71717a"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              domain={[0, 'auto']}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload as DomainDataPoint;
                  const pct = sum > 0 ? Math.round((item.count / sum) * 100) : 0;
                  return (
                    <div className="bg-[#121218] border border-zinc-700 rounded-lg p-2.5 shadow-xl text-xs">
                      <p className="font-semibold text-zinc-200">{item.label}</p>
                      <p className="text-amber-400 font-bold text-sm mt-0.5">
                        {item.count} applicants ({pct}%)
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Percentage Indicators */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80">
        {data.map((item) => {
          const pct = sum > 0 ? Math.round((item.count / sum) * 100) : 0;
          return (
            <div key={item.domain} className="text-center p-2 rounded-lg bg-zinc-950/50 border border-zinc-800/60">
              <div className="text-[10px] text-zinc-400 truncate">{item.label}</div>
              <div className="text-sm font-bold text-white mt-0.5">{pct}%</div>
              <div className="text-[10px] text-zinc-500 font-mono">{item.count} total</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

