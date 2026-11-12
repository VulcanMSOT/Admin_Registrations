import React from 'react';
import { Search, Download, RotateCcw } from 'lucide-react';
import { RegistrationFilterState } from '@/lib/types';

export interface FiltersBarProps {
  filters: RegistrationFilterState;
  onChange: (filters: RegistrationFilterState) => void;
  onExportCSV: () => void;
  totalFilteredCount: number;
}

export function FiltersBar({
  filters,
  onChange,
  onExportCSV,
  totalFilteredCount,
}: FiltersBarProps) {
  const isFiltered =
    filters.search !== '' ||
    filters.classYear !== 'all' ||
    filters.domain !== 'all' ||
    filters.status !== 'all' ||
    filters.dateSort !== 'newest';

  const handleReset = () => {
    onChange({
      search: '',
      classYear: 'all',
      domain: 'all',
      status: 'all',
      dateSort: 'newest',
    });
  };

  return (
    <div className="bg-[#0e0e12]/80 border border-zinc-800/80 rounded-xl p-4 shadow-lg flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
      {/* Search Input */}
      <div className="relative flex-1 min-w-[240px]">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search by candidate name or ref ID..."
          className="w-full bg-zinc-950/70 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/30 transition-all"
        />
      </div>

      {/* Select Filters Group */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Class Filter */}
        <select
          value={filters.classYear}
          onChange={(e) => onChange({ ...filters, classYear: e.target.value as RegistrationFilterState['classYear'] })}
          className="bg-zinc-950/80 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500/70 cursor-pointer"
        >
          <option value="all">All Classes</option>
          <option value="2029">Class of 2029</option>
          <option value="2030">Class of 2030</option>
        </select>

        {/* Domain Filter */}
        <select
          value={filters.domain}
          onChange={(e) => onChange({ ...filters, domain: e.target.value as RegistrationFilterState['domain'] })}
          className="bg-zinc-950/80 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500/70 cursor-pointer"
        >
          <option value="all">All Domains</option>
          <option value="web_dev">Web Dev</option>
          <option value="dsa">DSA</option>
          <option value="pr">PR & Outreach</option>
        </select>

        {/* Status Filter */}
        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value as RegistrationFilterState['status'] })}
          className="bg-zinc-950/80 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500/70 cursor-pointer"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>

        {/* Sort Filter */}
        <select
          value={filters.dateSort}
          onChange={(e) => onChange({ ...filters, dateSort: e.target.value as RegistrationFilterState['dateSort'] })}
          className="bg-zinc-950/80 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500/70 cursor-pointer"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
        </select>

        {/* Reset Filters */}
        {isFiltered && (
          <button
            onClick={handleReset}
            title="Reset active filters"
            className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs text-zinc-400 hover:text-white bg-zinc-800/60 hover:bg-zinc-800 border border-zinc-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}

        {/* Export CSV Button */}
        <button
          onClick={onExportCSV}
          title={`Export ${totalFilteredCount} matching registrations to CSV`}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-300 border border-amber-500/40 shadow-sm transition-all"
        >
          <Download className="w-3.5 h-3.5 text-amber-400" />
          <span>Export CSV</span>
          <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-500/20 text-[10px] text-amber-300">
            {totalFilteredCount}
          </span>
        </button>
      </div>
    </div>
  );
}

