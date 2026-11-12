# Task List: Vulcan Admin Dashboard

- [x] Task 1: Database Migration & RLS Policies (`supabase/migrations/`)
  - Acceptance: SQL migration creates `enrollment_registrations` and `admins` tables, enum checks, indexes, and bulletproof RLS policies where anon can only INSERT, authenticated admins can SELECT/UPDATE, and service-role is strictly backend. Seed data provided in `supabase/seed.sql`.
  - Verify: Syntax check and SQL integrity review.
  - Files: `supabase/migrations/20261112_init_enrollment_schema.sql`, `supabase/seed.sql`

- [x] Task 2: Supabase Client Library & Security Allowlist Layer
  - Acceptance: Type-safe Supabase clients (`client.ts`, `server.ts`, `admin.ts`), admin email verification utility matching `admins` table + `ADMIN_EMAILS` env var, rate limiting helper.
  - Verify: TypeScript compilation of `@/lib/supabase/*` and `@/lib/auth.ts`.
  - Files: `src/lib/types.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/admin.ts`, `src/lib/auth.ts`, `src/lib/rate-limit.ts`

- [x] Task 3: Middleware, Robots & Authentication Screens
  - Acceptance: `middleware.ts` guarding all protected routes, setting `X-Robots-Tag`, handling unauthenticated redirects and 403 checks. Robots.txt disallows all. Dark forge styled `/login` page with password / magic link, error feedback, and rate-limiting.
  - Verify: Route protection flow and `/robots.txt` generation.
  - Files: `src/middleware.ts`, `src/app/robots.ts`, `src/app/login/page.tsx`, `src/app/auth/callback/route.ts`, `src/app/api/auth/logout/route.ts`

- [x] Task 4: Dark Forge Design System & Layout Foundation
  - Acceptance: Global CSS with Vulcan theme variables (molten gold `#F5A623`, flame orange `#FF4500`, dark background `#050506`), reusable UI components (Button, Input, Badge, Card, Select, Textarea, Sheet/Drawer), Navbar with live status indicator and logout button.
  - Verify: Layout renders with consistent typography and colors.
  - Files: `src/app/globals.css`, `src/components/ui/*`, `src/components/layout/Navbar.tsx`, `src/app/(dashboard)/layout.tsx`

- [x] Task 5: Registrations Management Table, Filters, Duplicate Detection & Detail Drawer
  - Acceptance: Interactive registrations table with columns (Name, Class, Domains badges, Submitted Date, Status), search, multi-filter bar, sorting, pagination, duplicate detection badge. Clicking row opens slide-out detail drawer with full "Why Join" response, status selector, and editable admin notes. Bulk select bar for batch status updating.
  - Verify: Table filtering, sorting, duplicate tagging, and drawer updates work cleanly.
  - Files: `src/components/registrations/RegistrationsTable.tsx`, `src/components/registrations/FiltersBar.tsx`, `src/components/registrations/DetailDrawer.tsx`, `src/components/registrations/BulkActionsBar.tsx`, `src/components/registrations/DuplicateBadge.tsx`, `src/app/(dashboard)/registrations/page.tsx`, `src/app/api/registrations/route.ts`, `src/app/api/registrations/[id]/route.ts`, `src/app/api/registrations/bulk/route.ts`

- [x] Task 6: Overview Analytics Dashboard & Visual Charts
  - Acceptance: Overview page with 4 primary stat cards (Total Registrations, Class 2029 vs 2030, Domain counts, Today/This week pace). Charts displaying registration timeline (Recharts Area/Line), domain distribution (Bar chart), and class breakdown.
  - Verify: Stats calculations and charts render without hydration mismatches.
  - Files: `src/app/(dashboard)/page.tsx`, `src/components/dashboard/StatCard.tsx`, `src/components/dashboard/RegistrationsOverTimeChart.tsx`, `src/components/dashboard/DomainDistributionChart.tsx`, `src/components/dashboard/ClassSplitCard.tsx`

- [x] Task 7: Supabase Realtime Subscription & CSV Export
  - Acceptance: Realtime subscriber component listening to postgres_changes on `enrollment_registrations`. Displays Sonner toast on new registration with applicant name, updates table and counters live. CSV export button generating downloadable CSV of filtered results with proper escaping.
  - Verify: Realtime event handler updates state, CSV download triggers.
  - Files: `src/components/layout/RealtimeSubscriber.tsx`, `src/app/api/export/route.ts`, `src/lib/export-csv.ts`

- [x] Task 8: Documentation, Environment Blueprint & Integration with Form
  - Acceptance: Complete `.env.example` with detailed instructions. Production-grade `README.md` explaining setup, deployment to Vercel, adding/removing admins, and exact snippet to connect the public enrollment form (`Vulcan`) to the same Supabase database.
  - Verify: `npm run build` succeeds with zero errors, git repository has clean commits.
  - Files: `.env.example`, `README.md`
