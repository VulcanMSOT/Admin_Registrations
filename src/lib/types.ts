export type ClassYear = '2029' | '2030';

export type DomainType = 'web_dev' | 'dsa' | 'pr';

export type RegistrationStatus = 'new' | 'shortlisted' | 'rejected' | 'accepted';

export interface Registration {
  id: string;
  reference_id: string;
  name: string;
  class_year: ClassYear;
  domains: DomainType[];
  reason: string;
  status: RegistrationStatus;
  admin_notes: string | null;
  client_meta?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  // Computed client-side for UX
  is_duplicate?: boolean;
  duplicate_count?: number;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'superadmin' | 'admin' | 'reviewer';
  created_at: string;
}

export interface OverviewStats {
  total: number;
  class2029: number;
  class2030: number;
  domains: {
    web_dev: number;
    dsa: number;
    pr: number;
  };
  todayCount: number;
  thisWeekCount: number;
  statusCounts: {
    new: number;
    shortlisted: number;
    rejected: number;
    accepted: number;
  };
  recentTimeline: Array<{
    date: string;
    count: number;
  }>;
}

export interface RegistrationFilterState {
  search: string;
  classYear: 'all' | ClassYear;
  domain: 'all' | DomainType;
  status: 'all' | RegistrationStatus;
  dateSort: 'newest' | 'oldest' | 'name-asc' | 'name-desc';
}

