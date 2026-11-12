# Spec: Vulcan Club Enrollment 2026 Admin Dashboard

## Objective
Build a standalone, admin-only dashboard app for **Vulcan Club Enrollment 2026** hosted at `https://github.com/VulcanMSOT/Admin_Registrations.git`.
It enables authorized club executives and administrators to view, search, filter, analyze, batch update, and export applicant registrations in real time, securely connected to the same Supabase database that the public enrollment form writes to.

## Tech Stack
- **Framework:** Next.js 15 (App Router, Server Components + Client Islands)
- **Language:** TypeScript 5 (Strict mode)
- **Styling:** Tailwind CSS v4 + custom dark forge theme tokens
- **UI Components:** Custom accessible components styled with Tailwind (following shadcn/ui patterns)
- **Icons:** Lucide React
- **Charts:** Recharts (responsive dark-themed charts)
- **Notifications:** Sonner
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Supabase Auth, Supabase Realtime)
- **Deployment:** Vercel

## Commands
- Build: `npm run build`
- Dev Server: `npm run dev`
- Lint: `npm run lint`

## Project Structure
```
Admin_Registrations/
├── supabase/
│   ├── migrations/
│   │   └── 20261112_init_enrollment_schema.sql  # Tables, indexes, functions, triggers, RLS
│   └── seed.sql                                 # Sample data for dev & test
├── src/
│   ├── app/
│   │   ├── layout.tsx                           # Root layout with dark forge theme, Sonner Toaster
│   │   ├── globals.css                          # Dark forge tokens, ember glows, scrollbar styling
│   │   ├── robots.ts                            # Disallow all bots & search engines
│   │   ├── login/
│   │   │   └── page.tsx                         # Secure admin login (password & magic link)
│   │   ├── auth/
│   │   │   └── callback/route.ts                # Supabase auth code exchange callback
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                       # Authenticated layout with Navbar, realtime listener
│   │   │   ├── page.tsx                         # Overview / analytics dashboard
│   │   │   └── registrations/
│   │   │       └── page.tsx                     # Full registrations management table
│   │   └── api/
│   │       ├── auth/
│   │       │   └── logout/route.ts              # Session invalidation & cookie clear
│   │       ├── registrations/
│   │       │   ├── route.ts                     # GET (filtered list) & POST (admin-level insert)
│   │       │   ├── [id]/route.ts                # PATCH (status, admin notes)
│   │       │   └── bulk/route.ts                # PATCH (bulk status update)
│   │       └── export/
│   │           └── route.ts                     # CSV export stream
│   ├── components/
│   │   ├── ui/                                  # Button, Input, Badge, Dialog, Drawer, Select, etc.
│   │   ├── dashboard/
│   │   │   ├── StatCard.tsx                     # Metric card with trends and glowing accents
│   │   │   ├── RegistrationsOverTimeChart.tsx   # Timeline chart (area/line)
│   │   │   ├── DomainDistributionChart.tsx      # Bar/Donut distribution of domains
│   │   │   ├── ClassSplitCard.tsx               # Class 2029 vs 2030 breakdown
│   │   │   └── QuickActions.tsx                 # Fast triage buttons
│   │   ├── registrations/
│   │   │   ├── RegistrationsTable.tsx           # Sortable, paginated table with duplicate flags
│   │   │   ├── FiltersBar.tsx                   # Search, class, domain, status, date filters
│   │   │   ├── DetailDrawer.tsx                 # Full detail view with status changer & admin notes
│   │   │   ├── BulkActionsBar.tsx               # Floating multi-select action bar
│   │   │   └── DuplicateBadge.tsx               # Visual tag for duplicate applicant names
│   │   ├── layout/
│   │   │   ├── Navbar.tsx                       # Header with status indicator, user menu, live indicator
│   │   │   └── RealtimeSubscriber.tsx           # Supabase Realtime toast and event hub
│   │   └── shared/
│   │       ├── Skeletons.tsx                    # Loading states
│   │       └── EmptyState.tsx                   # Zero state with reset filters action
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                        # Browser Supabase client (typed)
│   │   │   ├── server.ts                        # Server component Supabase client (cookies)
│   │   │   └── admin.ts                         # Service-role client for server-only operations
│   │   ├── auth.ts                              # Admin email allowlist validation & session checks
│   │   ├── rate-limit.ts                        # In-memory sliding-window login rate limiter
│   │   ├── utils.ts                             # Date formatting, cn helper, CSV generator
│   │   └── types.ts                             # Database & UI TypeScript contracts
│   └── middleware.ts                            # Route guardian, auth verification, noindex headers
├── .env.example                                 # Environment variables blueprint
└── README.md                                    # Comprehensive setup, deployment, & migration guide
```

## Data Model & RLS Policies
### Tables
1. `enrollment_registrations`
   - `id`: UUID PRIMARY KEY DEFAULT gen_random_uuid()
   - `name`: TEXT NOT NULL
   - `class_year`: TEXT NOT NULL CHECK (class_year IN ('2029', '2030'))
   - `domains`: TEXT[] NOT NULL
   - `reason`: TEXT NOT NULL (minimum 30 chars)
   - `reference_id`: TEXT UNIQUE (e.g. VLC-2026-XXXX)
   - `status`: TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'shortlisted', 'rejected', 'accepted'))
   - `admin_notes`: TEXT NULL
   - `client_meta`: JSONB NULL
   - `created_at`: TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
   - `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())

2. `admins`
   - `id`: UUID PRIMARY KEY DEFAULT gen_random_uuid()
   - `email`: TEXT UNIQUE NOT NULL
   - `role`: TEXT NOT NULL DEFAULT 'admin'
   - `created_at`: TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())

### Row Level Security (RLS)
- Public Enrollment Form:
  - Allowed: `INSERT` ONLY for `anon` and `authenticated`.
  - Prohibited: `SELECT`, `UPDATE`, `DELETE` are disallowed for anonymous users.
- Admin Users:
  - `SELECT` allowed ONLY if `auth.jwt() ->> 'email' IN (SELECT email FROM admins)` (or via server-side session verify).
  - `UPDATE` allowed ONLY for authenticated admin emails to modify `status` and `admin_notes`.
  - Service-role key is kept strictly in server-side environment variables and NEVER exposed to browser bundles.

## Security & Anti-Spam
- **Route Guard:** `middleware.ts` intercepts all requests to `/(dashboard)` and `/api/registrations`. Redirects unauthenticated users to `/login`.
- **403 Forbidden:** Even if a user logs into Supabase Auth, if their email is not present in `admins` allowlist or `ADMIN_EMAILS` env var, they receive a 403 Forbidden screen with an option to sign out.
- **Rate Limiting:** Sliding-window rate limiter on `/api/auth/login` to thwart credential stuffing.
- **Anti-Bot / Crawler:** `robots.txt` disallows all routes (`User-agent: * Disallow: /`); `middleware.ts` appends `X-Robots-Tag: noindex, nofollow, noarchive`.

## Theme & Aesthetic
- Vulcan Forge palette: Deep volcanic obsidian `#050506`, slate `#0e0e11`, elevated `#16161c`, molten gold `#F5A623`, flame orange `#FF4500`, ember red `#E8590C`.
- High contrast, crisp typographic hierarchy, clean data density suitable for triage, responsive mobile drawer.

## Boundaries
- **Always:** Use TypeScript strict types for all database models; protect all administrative endpoints behind authentication & email allowlists; verify build before commits.
- **Ask First:** Deleting existing database columns; modifying core applicant data other than status and notes.
- **Never:** Expose `SUPABASE_SERVICE_ROLE_KEY` to client components (must only use `process.env.SUPABASE_SERVICE_ROLE_KEY` in server routes).

