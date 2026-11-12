'use client';

import React, { useState, useEffect } from 'react';
import { Drawer } from '@/components/ui/Drawer';
import { Registration, RegistrationStatus } from '@/lib/types';
import { DOMAIN_META, STATUS_META, formatDate, formatRelativeTime } from '@/lib/utils';
import { DuplicateBadge } from './DuplicateBadge';
import { Clock, Sparkles, MessageSquare, Save, User, Calendar, Tag, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export interface DetailDrawerProps {
  registration: Registration | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: RegistrationStatus) => Promise<void>;
  onUpdateNotes: (id: string, notes: string) => Promise<void>;
}

export function DetailDrawer({
  registration,
  isOpen,
  onClose,
  onUpdateStatus,
  onUpdateNotes,
}: DetailDrawerProps) {
  const [currentStatus, setCurrentStatus] = useState<RegistrationStatus>('new');
  const [notes, setNotes] = useState('');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    if (registration) {
      setCurrentStatus(registration.status);
      setNotes(registration.admin_notes || '');
    }
  }, [registration]);

  if (!registration) return null;

  const handleStatusChange = async (newStatus: RegistrationStatus) => {
    if (newStatus === currentStatus) return;
    setIsUpdatingStatus(true);
    try {
      setCurrentStatus(newStatus);
      await onUpdateStatus(registration.id, newStatus);
      toast.success(`Status updated to ${STATUS_META[newStatus].label}`);
    } catch {
      toast.error('Failed to update status');
      setCurrentStatus(registration.status);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    try {
      await onUpdateNotes(registration.id, notes);
      toast.success('Admin notes saved successfully');
    } catch {
      toast.error('Failed to save notes');
    } finally {
      setIsSavingNotes(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xl font-bold text-white">{registration.name}</span>
          <span className="font-mono text-xs text-amber-400/90 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
            {registration.reference_id}
          </span>
          {registration.is_duplicate && (
            <DuplicateBadge count={registration.duplicate_count} />
          )}
        </div>
      }
      description={
        <span className="flex items-center gap-1.5 text-zinc-400 text-xs">
          <Calendar className="w-3.5 h-3.5 text-zinc-500" />
          Submitted {formatDate(registration.created_at)} ({formatRelativeTime(registration.created_at)})
        </span>
      }
    >
      <div className="space-y-6">
        {/* Core Metadata Grid */}
        <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
          <div>
            <div className="text-[11px] font-medium text-zinc-500 flex items-center gap-1 mb-1">
              <User className="w-3.5 h-3.5 text-zinc-400" /> Class Year
            </div>
            <div className="text-sm font-semibold text-zinc-200">
              Class of {registration.class_year}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-zinc-500 flex items-center gap-1 mb-1">
              <Tag className="w-3.5 h-3.5 text-zinc-400" /> Domains Applied
            </div>
            <div className="flex flex-wrap gap-1.5 mt-0.5">
              {registration.domains.map((dom) => (
                <span
                  key={dom}
                  className={`text-xs px-2 py-0.5 rounded-md font-medium border ${DOMAIN_META[dom]?.badgeClass || 'bg-zinc-800 text-zinc-300'}`}
                >
                  {DOMAIN_META[dom]?.label || dom}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Status Selector Section */}
        <div className="p-4 rounded-xl bg-[#121218] border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" /> Candidate Status
            </span>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${STATUS_META[currentStatus].dotClass}`} />
              <span className="text-xs font-bold text-zinc-200 uppercase tracking-wide">
                {STATUS_META[currentStatus].label}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['new', 'shortlisted', 'accepted', 'rejected'] as RegistrationStatus[]).map((st) => {
              const meta = STATUS_META[st];
              const isSelected = currentStatus === st;
              return (
                <button
                  key={st}
                  disabled={isUpdatingStatus}
                  onClick={() => handleStatusChange(st)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all text-center flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? `${meta.badgeClass} ring-1 ring-amber-500/40 shadow-sm font-bold scale-[1.02]`
                      : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Motivation Statement: "Why do you want to join Vulcan?" */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Motivation Statement
            </span>
            <span className="text-[11px] text-zinc-500">
              {registration.reason.length} characters
            </span>
          </div>
          <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800/90 text-zinc-200 text-sm leading-relaxed whitespace-pre-wrap font-sans selection:bg-amber-500/30">
            {registration.reason}
          </div>
        </div>

        {/* Executive Admin Notes */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-amber-400" /> Executive Evaluation Notes
            </span>
            <span className="text-[11px] text-zinc-500">Private to Admins</span>
          </div>

          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add internal candidate review remarks, interview outcomes, or follow-up notes..."
            className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl p-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/30 transition-all resize-y"
          />

          <div className="flex justify-end">
            <button
              onClick={handleSaveNotes}
              disabled={isSavingNotes || notes === (registration.admin_notes || '')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs border border-zinc-700 hover:border-zinc-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {isSavingNotes ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Admin Notes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* System Technical Metadata */}
        <div className="p-3 rounded-lg bg-zinc-950/40 border border-zinc-900 text-[11px] text-zinc-500 space-y-1">
          <div className="flex justify-between">
            <span>Database UUID:</span>
            <span className="font-mono text-zinc-400">{registration.id}</span>
          </div>
          <div className="flex justify-between">
            <span>Last Updated:</span>
            <span className="font-mono text-zinc-400">{formatDate(registration.updated_at)}</span>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
