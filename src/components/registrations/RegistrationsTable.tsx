'use client';

import React from 'react';
import { Registration } from '@/lib/types';
import { DOMAIN_META, STATUS_META, formatDate, formatRelativeTime } from '@/lib/utils';
import { DuplicateBadge } from './DuplicateBadge';
import { ChevronRight, FileText, Inbox } from 'lucide-react';

export interface RegistrationsTableProps {
  registrations: Registration[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onSelectRegistration: (reg: Registration) => void;
  highlightedId?: string | null;
}

export function RegistrationsTable({
  registrations,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onSelectRegistration,
  highlightedId,
}: RegistrationsTableProps) {
  const allSelected = registrations.length > 0 && selectedIds.length === registrations.length;

  if (registrations.length === 0) {
    return (
      <div className="bg-[#0e0e12]/60 border border-zinc-800/80 rounded-xl p-12 text-center shadow-lg">
        <div className="w-12 h-12 mx-auto rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-3">
          <Inbox className="w-6 h-6" />
        </div>
        <h4 className="text-base font-semibold text-zinc-200">No registrations found</h4>
        <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
          No candidates match the current search query and filter criteria. Try adjusting your filters or clearing search.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#0e0e12]/90 border border-zinc-800/80 rounded-xl shadow-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800/80 bg-zinc-950/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <th className="py-3.5 pl-4 pr-2 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  aria-label="Select all candidates"
                  className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-amber-500 focus:ring-amber-500/40 cursor-pointer"
                />
              </th>
              <th className="py-3.5 px-3">Candidate</th>
              <th className="py-3.5 px-3">Class</th>
              <th className="py-3.5 px-3">Domains</th>
              <th className="py-3.5 px-3">Submitted</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 pr-4 pl-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50 text-xs">
            {registrations.map((reg) => {
              const isSelected = selectedIds.includes(reg.id);
              const isHighlighted = highlightedId === reg.id;
              const statusMeta = STATUS_META[reg.status] || STATUS_META.new;

              return (
                <tr
                  key={reg.id}
                  onClick={() => onSelectRegistration(reg)}
                  className={`group transition-all duration-150 cursor-pointer ${
                    isHighlighted
                      ? 'bg-amber-500/15 border-l-2 border-l-amber-400'
                      : isSelected
                      ? 'bg-amber-500/5'
                      : 'hover:bg-zinc-900/60'
                  }`}
                >
                  {/* Select Checkbox */}
                  <td
                    className="py-3 pl-4 pr-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSelect(reg.id);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(reg.id)}
                      aria-label={`Select ${reg.name}`}
                      className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-amber-500 focus:ring-amber-500/40 cursor-pointer"
                    />
                  </td>

                  {/* Name & Reference ID */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-zinc-100 group-hover:text-amber-300 transition-colors">
                        {reg.name}
                      </span>
                      {reg.is_duplicate && (
                        <DuplicateBadge count={reg.duplicate_count} />
                      )}
                    </div>
                    <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
                      {reg.reference_id}
                    </div>
                  </td>

                  {/* Class Year */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-800/80 text-zinc-300 border border-zinc-700/60">
                      Class of {reg.class_year}
                    </span>
                  </td>

                  {/* Domains Badges */}
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {reg.domains.map((dom) => {
                        const meta = DOMAIN_META[dom];
                        return (
                          <span
                            key={dom}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                              meta ? meta.badgeClass : 'bg-zinc-800 text-zinc-300'
                            }`}
                          >
                            {meta ? meta.label : dom}
                          </span>
                        );
                      })}
                    </div>
                  </td>

                  {/* Submitted Date */}
                  <td className="py-3 px-3 whitespace-nowrap text-zinc-400" title={formatDate(reg.created_at)}>
                    <div>{formatRelativeTime(reg.created_at)}</div>
                    <div className="text-[10px] text-zinc-600 font-mono">
                      {new Date(reg.created_at).toLocaleDateString()}
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusMeta.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                      <span>{statusMeta.label}</span>
                    </span>
                  </td>

                  {/* Action / Detail Trigger */}
                  <td className="py-3 pr-4 pl-2 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectRegistration(reg);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 border border-transparent hover:border-zinc-700 transition-all"
                    >
                      <FileText className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="hidden sm:inline">Review</span>
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="p-3 bg-zinc-950/40 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
        <div>
          Showing <span className="font-semibold text-zinc-200">{registrations.length}</span> registration{registrations.length === 1 ? '' : 's'}
        </div>
        <div className="text-[11px] text-zinc-500 hidden sm:block">
          Click any row to open the complete triage detail drawer
        </div>
      </div>
    </div>
  );
}

