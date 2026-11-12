'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Registration, RegistrationFilterState, RegistrationStatus } from '@/lib/types';
import { exportRegistrationsToCSV } from '@/lib/utils';
import { FiltersBar } from '@/components/registrations/FiltersBar';
import { RegistrationsTable } from '@/components/registrations/RegistrationsTable';
import { DetailDrawer } from '@/components/registrations/DetailDrawer';
import { BulkActionsBar } from '@/components/registrations/BulkActionsBar';
import { Users, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function RegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [filters, setFilters] = useState<RegistrationFilterState>({
    search: '',
    classYear: 'all',
    domain: 'all',
    status: 'all',
    dateSort: 'newest',
  });

  // Selection & Drawer States
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [isBulkLoading, setIsBulkLoading] = useState(false);

  // Fetch registrations
  const fetchRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/registrations');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load registrations');
      setRegistrations(data.registrations || []);
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Failed to load candidate registrations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  // Listen for realtime insertion event dispatched by RealtimeSubscriber
  useEffect(() => {
    const handleNewRegistration = (e: CustomEvent<Registration>) => {
      const newReg = e.detail;
      setRegistrations((prev) => {
        // If already exists, update
        const exists = prev.some((r) => r.id === newReg.id);
        if (exists) {
          return prev.map((r) => (r.id === newReg.id ? newReg : r));
        }
        return [newReg, ...prev];
      });
      setHighlightedId(newReg.id);
      setTimeout(() => setHighlightedId(null), 6000);
    };

    window.addEventListener('vulcan:new-registration', handleNewRegistration as EventListener);
    return () => {
      window.removeEventListener('vulcan:new-registration', handleNewRegistration as EventListener);
    };
  }, []);

  // Filter and sort registrations
  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg) => {
      // Search
      if (filters.search) {
        const query = filters.search.toLowerCase().trim();
        const matchesName = reg.name.toLowerCase().includes(query);
        const matchesRef = reg.reference_id.toLowerCase().includes(query);
        if (!matchesName && !matchesRef) return false;
      }

      // Class Year
      if (filters.classYear !== 'all' && reg.class_year !== filters.classYear) {
        return false;
      }

      // Domain
      if (filters.domain !== 'all' && !reg.domains.includes(filters.domain)) {
        return false;
      }

      // Status
      if (filters.status !== 'all' && reg.status !== filters.status) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (filters.dateSort === 'newest') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (filters.dateSort === 'oldest') {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      if (filters.dateSort === 'name-asc') {
        return a.name.localeCompare(b.name);
      }
      if (filters.dateSort === 'name-desc') {
        return b.name.localeCompare(a.name);
      }
      return 0;
    });
  }, [registrations, filters]);

  // Selection handlers
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredRegistrations.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRegistrations.map((r) => r.id));
    }
  };

  const handleOpenDrawer = (reg: Registration) => {
    setSelectedRegistration(reg);
    setIsDrawerOpen(true);
  };

  // Update status for single candidate
  const handleUpdateStatus = async (id: string, newStatus: RegistrationStatus) => {
    // Optimistic UI update
    setRegistrations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );
    if (selectedRegistration?.id === id) {
      setSelectedRegistration((prev) => (prev ? { ...prev, status: newStatus } : null));
    }

    const res = await fetch(`/api/registrations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      throw new Error('Failed to update status on server');
    }
  };

  // Update notes for single candidate
  const handleUpdateNotes = async (id: string, notes: string) => {
    setRegistrations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, admin_notes: notes } : r))
    );
    if (selectedRegistration?.id === id) {
      setSelectedRegistration((prev) => (prev ? { ...prev, admin_notes: notes } : null));
    }

    const res = await fetch(`/api/registrations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ admin_notes: notes }),
    });

    if (!res.ok) {
      throw new Error('Failed to save notes on server');
    }
  };

  // Bulk status update
  const handleApplyBulkStatus = async (status: RegistrationStatus) => {
    if (selectedIds.length === 0) return;
    setIsBulkLoading(true);

    try {
      const res = await fetch('/api/registrations/bulk', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds, status }),
      });

      if (!res.ok) throw new Error('Bulk update failed');

      setRegistrations((prev) =>
        prev.map((r) => (selectedIds.includes(r.id) ? { ...r, status } : r))
      );
      toast.success(`Updated ${selectedIds.length} candidate(s) to ${status.toUpperCase()}`);
      setSelectedIds([]);
    } catch {
      toast.error('Failed to perform bulk update. Please try again.');
    } finally {
      setIsBulkLoading(false);
    }
  };

  // CSV Export handler
  const handleExportCSV = () => {
    if (filteredRegistrations.length === 0) {
      toast.error('No registrations match the selected filters to export');
      return;
    }
    exportRegistrationsToCSV(filteredRegistrations, `vulcan_registrations_${new Date().toISOString().slice(0, 10)}.csv`);
    toast.success(`Exported ${filteredRegistrations.length} registrations to CSV`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-amber-400" />
            <span>Candidate Registrations</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Review, evaluate, and manage all applicants for Vulcan Club Enrollment 2026.
          </p>
        </div>

        <button
          onClick={fetchRegistrations}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {/* Filters Bar */}
      <FiltersBar
        filters={filters}
        onChange={setFilters}
        onExportCSV={handleExportCSV}
        totalFilteredCount={filteredRegistrations.length}
      />

      {/* Table / Loading / Error */}
      {loading && registrations.length === 0 ? (
        <div className="bg-[#0e0e12]/60 border border-zinc-800/80 rounded-xl p-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400 mx-auto mb-3" />
          <p className="text-sm font-medium text-zinc-300">Stoking the forge & loading candidates...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-6 text-center text-rose-300 text-sm">
          <p className="font-semibold mb-2">Error Loading Registrations</p>
          <p className="text-xs text-rose-400 mb-4">{error}</p>
          <button
            onClick={fetchRegistrations}
            className="px-4 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-medium border border-rose-500/40"
          >
            Retry Connection
          </button>
        </div>
      ) : (
        <RegistrationsTable
          registrations={filteredRegistrations}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onSelectRegistration={handleOpenDrawer}
          highlightedId={highlightedId}
        />
      )}

      {/* Detail Slide-over Drawer */}
      <DetailDrawer
        registration={selectedRegistration}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onUpdateStatus={handleUpdateStatus}
        onUpdateNotes={handleUpdateNotes}
      />

      {/* Floating Bulk Actions Dock */}
      <BulkActionsBar
        selectedIds={selectedIds}
        onClearSelection={() => setSelectedIds([])}
        onApplyBulkStatus={handleApplyBulkStatus}
        isLoading={isBulkLoading}
      />
    </div>
  );
}

