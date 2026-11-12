import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { DomainType, Registration, RegistrationStatus } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  } catch {
    return dateString;
  }
}

export function formatRelativeTime(dateString: string): string {
  try {
    const d = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffDay > 30) return formatDate(dateString);
    if (diffDay > 0) return `${diffDay}d ago`;
    if (diffHour > 0) return `${diffHour}h ago`;
    if (diffMin > 0) return `${diffMin}m ago`;
    return 'Just now';
  } catch {
    return dateString;
  }
}

export const DOMAIN_META: Record<DomainType, { label: string; badgeClass: string; bgGlow: string }> = {
  web_dev: {
    label: 'Web Dev',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    bgGlow: 'hover:shadow-[0_0_12px_rgba(245,166,35,0.2)]',
  },
  dsa: {
    label: 'DSA',
    badgeClass: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    bgGlow: 'hover:shadow-[0_0_12px_rgba(255,69,0,0.2)]',
  },
  pr: {
    label: 'PR & Outreach',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    bgGlow: 'hover:shadow-[0_0_12px_rgba(244,63,94,0.2)]',
  },
};

export const STATUS_META: Record<RegistrationStatus, { label: string; badgeClass: string; dotClass: string }> = {
  new: {
    label: 'New',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
    dotClass: 'bg-blue-400',
  },
  shortlisted: {
    label: 'Shortlisted',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    dotClass: 'bg-amber-400 shadow-[0_0_8px_#f5a623]',
  },
  accepted: {
    label: 'Accepted',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    dotClass: 'bg-emerald-400 shadow-[0_0_8px_#10b981]',
  },
  rejected: {
    label: 'Rejected',
    badgeClass: 'bg-zinc-700/30 text-zinc-400 border-zinc-700/50',
    dotClass: 'bg-zinc-500',
  },
};

/**
 * Identify duplicate candidate names across the registration dataset.
 */
export function annotateDuplicates(registrations: Registration[]): Registration[] {
  const nameCount = new Map<string, number>();

  for (const reg of registrations) {
    const cleanName = reg.name.trim().toLowerCase();
    nameCount.set(cleanName, (nameCount.get(cleanName) || 0) + 1);
  }

  return registrations.map((reg) => {
    const cleanName = reg.name.trim().toLowerCase();
    const count = nameCount.get(cleanName) || 1;
    return {
      ...reg,
      is_duplicate: count > 1,
      duplicate_count: count,
    };
  });
}

/**
 * Generate and trigger download of a formatted CSV file from registrations.
 */
export function exportRegistrationsToCSV(registrations: Registration[], filename = 'vulcan_enrollment_2026.csv') {
  const headers = [
    'Reference ID',
    'Name',
    'Class Year',
    'Domains',
    'Status',
    'Why Join (Reason)',
    'Admin Notes',
    'Submitted At',
    'Is Duplicate',
  ];

  const escapeCSV = (value: unknown): string => {
    if (value === null || value === undefined) return '""';
    const str = String(value).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = registrations.map((r) => [
    escapeCSV(r.reference_id),
    escapeCSV(r.name),
    escapeCSV(`Class of ${r.class_year}`),
    escapeCSV(r.domains.map((d) => DOMAIN_META[d]?.label || d).join(', ')),
    escapeCSV(r.status.toUpperCase()),
    escapeCSV(r.reason),
    escapeCSV(r.admin_notes || ''),
    escapeCSV(r.created_at),
    escapeCSV(r.is_duplicate ? `Yes (${r.duplicate_count} entries)` : 'No'),
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
