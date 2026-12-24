'use client';

import React, { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export interface TimelineDataPoint {
  date: string;
  registrations: number;
}

export interface RegistrationsOverTimeChartProps {
  data: TimelineDataPoint[];
}

export function RegistrationsOverTimeChart({ data }: RegistrationsOverTimeChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-[280px] w-full flex items-center justify-center bg-zinc-950/40 rounded-xl border border-zinc-800/60">
        <div className="text-xs text-zinc-500 animate-pulse">Rendering activity chart...</div>
      </div>
    );
  }

  return (
    <div className="h-[280px] w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="vulcanForgeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f5a623" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#ff4500" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#22222a" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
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
                return (
                  <div className="bg-[#121218] border border-amber-500/40 rounded-lg p-2.5 shadow-xl text-xs">
                    <p className="text-zinc-400 font-medium">{payload[0].payload.date}</p>
                    <p className="text-amber-400 font-bold text-sm mt-0.5">
                      {payload[0].value} Registration{payload[0].value === 1 ? '' : 's'}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area
            type="monotone"
            dataKey="registrations"
            stroke="#f5a623"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#vulcanForgeGradient)"
            dot={{ r: 3, fill: '#f5a623', strokeWidth: 1, stroke: '#050506' }}
            activeDot={{ r: 5, fill: '#ff4500', stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

