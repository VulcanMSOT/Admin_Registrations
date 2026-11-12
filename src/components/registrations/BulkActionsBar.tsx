'use client';

import React from 'react';
import { RegistrationStatus } from '@/lib/types';
import { STATUS_META } from '@/lib/utils';
import { CheckSquare, X, Loader2 } from 'lucide-react';

export interface BulkActionsBarProps {
  selectedIds: string[];
  onClearSelection: () => void;
  onApplyBulkStatus: (status: RegistrationStatus) => Promise<void>;
  isLoading?: boolean;
}

export function BulkActionsBar({
  selectedIds,
  onClearSelection,
  onApplyBulkStatus,
  isLoading = false,
}: BulkActionsBarProps) {
  if (selectedIds.length === 0) return null;

  return (
    <div className="fixed bottom-6 inset-x-0 mx-auto max-w-2xl px-4 z-40 animate-in fade-in slide-in-from-bottom-5 duration-200">
      <div className="bg-[#121218]/95 backdrop-blur-xl border border-amber-500/40 rounded-2xl p-3 sm:p-4 shadow-2xl shadow-black/80 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Left Count */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{selectedIds.length} candidate{selectedIds.length > 1 ? 's' : ''} selected</span>
            </div>
            <div className="text-[10px] text-zinc-400">Bulk status change</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center flex-wrap gap-1.5">
          {(['shortlisted', 'accepted', 'rejected', 'new'] as RegistrationStatus[]).map((st) => {
            const meta = STATUS_META[st];
            return (
              <button
                key={st}
                disabled={isLoading}
                onClick={() => onApplyBulkStatus(st)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 ${meta.badgeClass} hover:brightness-125 disabled:opacity-50`}
              >
                {isLoading ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                )}
                <span>Mark {meta.label}</span>
              </button>
            );
          })}

          <button
            onClick={onClearSelection}
            title="Deselect all"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

