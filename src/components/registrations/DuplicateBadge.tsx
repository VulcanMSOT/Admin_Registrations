import React from 'react';
import { Copy } from 'lucide-react';

export interface DuplicateBadgeProps {
  count?: number;
}

export function DuplicateBadge({ count = 2 }: DuplicateBadgeProps) {
  return (
    <span
      title={`Duplicate candidate name detected (${count} submissions with this name)`}
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 shrink-0 cursor-help"
    >
      <Copy className="w-3 h-3 text-rose-400" />
      <span>{count}x Duplicate</span>
    </span>
  );
}
