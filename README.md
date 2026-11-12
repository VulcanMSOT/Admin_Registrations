# 🔥 Vulcan Club Enrollment 2026 — Executive Admin Dashboard

A standalone, secure, real-time administrative command center to triage, evaluate, analyze, batch-update, and export candidate applications for **Vulcan Club Enrollment 2026**.

This repository is **completely decoupled** from the public club website and is protected by Supabase Auth, Row Level Security (RLS), email allowlists, anti-bot crawler disallow headers, and rate limiting.

Repository: `https://github.com/VulcanMSOT/Admin_Registrations.git`

---

## ⚡ Tech Stack & Architecture

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router, Server Components + Client Islands)
- **Language:** TypeScript 5 (Strict Mode)
- **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL 15+, Row Level Security, Supabase Auth, Realtime Postgres changes)
- **Styling:** Tailwind CSS v4 with custom dark forge theme tokens (`#050506` obsidian, `#F5A623` molten gold, `#FF4500` flame orange)
- **UI Components:** Custom accessible components inspired by shadcn/ui
- **Charts:** [Recharts](https://recharts.org/) (Custom dark/molten gradient charts)
- **Notifications:** [Sonner](https://sonner.emilkowal.ski/)
- **Icons:** [Lucide React](https://lucide.dev/)

---

## 🛡️ Security & Authentication Model

1. **Mandatory Admin Authentication**:
   - Access to any dashboard route requires authentication via Supabase Auth (Email + Password or OTP Magic Link).
   - Rate limiting on `/api/auth/login` (maximum 5 attempts per 5 minutes per IP/email).
2. **Two-Tier Admin Allowlist**:
   - Authorized emails are validated against both the `public.admins` Supabase table and the `ADMIN_EMAILS` environment variable.
   - Non-allowlisted users who authenticate successfully are rejected with an explicit **403 Forbidden** security screen and signed out.
3. **Database Row Level Security (RLS)**:
   - **Public Enrollment Form:** Has `INSERT` permission only. It cannot read, update, or delete any record.
   - **Admins:** Can `SELECT` and `UPDATE` records only when authenticated with an allowlisted email.
   - **Service-Role Key:** Strictly isolated to server routes (`createAdminClient`); never bundled into client JS.
4. **Search Engine & Crawler Block**:
   - Disallow-all `robots.txt` (`User-agent: * Disallow: /`).
   - `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` injected via `middleware.ts`.

---

## 🚀 Quick Start & Local Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/VulcanMSOT/Admin_Registrations.git
cd Admin_Registrations
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
ADMIN_EMAILS=admin@vulcanmsot.com,lead@vulcanmsot.com
```

### 3. Run Database Migrations

In your Supabase project SQL Editor, execute:
1. `supabase/migrations/20261112_init_enrollment_schema.sql` (Creates tables, triggers, indexes, and RLS policies).
2. *(Optional for testing)* `supabase/seed.sql` (Inserts realistic sample applicants and initial admins).

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to access the console.

---

## 👥 Managing Admin Access

### Adding an Admin

#### Method A: Via Environment Variable (Instant)
Append the admin's email to `ADMIN_EMAILS` in `.env.local` or Vercel Environment Variables:
```env
ADMIN_EMAILS=admin@vulcanmsot.com,lead@vulcanmsot.com,newlead@vulcanmsot.com
```

#### Method B: Via SQL in Supabase
Run the following query in the Supabase SQL Editor:
```sql
INSERT INTO public.admins (email, role, added_by)
VALUES ('newlead@vulcanmsot.com', 'admin', 'lead@vulcanmsot.com')
ON CONFLICT (email) DO NOTHING;
```

### Revoking an Admin
Delete the user from `public.admins`:
```sql
DELETE FROM public.admins WHERE email = 'formerlead@vulcanmsot.com';
```
And remove them from the `ADMIN_EMAILS` environment variable.

---

## 🔗 Connecting the Public Enrollment Form to the Same Database

The public enrollment form (in `Vulcan`) submits the applicant data directly to this Supabase database. Because RLS permits `INSERT` for the `anon` key, the form can write directly without exposing any sensitive read data!

### Schema Mapping:

| Form Field | Database Column | Type | Allowed Values |
|---|---|---|---|
| Full Name | `name` | `TEXT` | $\ge 2$ characters |
| Class Year | `class_year` | `TEXT` | `'2029'` or `'2030'` |
| Domains | `domains` | `TEXT[]` | Subset of `['web_dev', 'dsa', 'pr']` |
| Reason (Why Join) | `reason` | `TEXT` | $20 - 500$ characters |
| Reference ID | `reference_id` | `TEXT` | `VLC-2026-XXXX` |
| Status | `status` | `TEXT` | Defaults to `'new'` |

### Example Client Submission Code for the Public Form:

```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

export async function submitEnrollment({ name, classYear, domains, whyJoin, referenceId }) {
  // Normalize domain names and class format
  const formattedClass = classYear.includes('2030') ? '2030' : '2029';
  const domainKeyMap = {
    'Web Dev': 'web_dev',
    'DSA': 'dsa',
    'PR': 'pr',
  };
  const normalizedDomains = domains.map((d) => domainKeyMap[d] || d.toLowerCase().replace(/\s+/g, '_'));

  const { data, error } = await supabase
    .from('enrollment_registrations')
    .insert([
      {
        name,
        class_year: formattedClass,
        domains: normalizedDomains,
        reason: whyJoin,
        reference_id: referenceId,
        status: 'new',
      },
    ]);

  if (error) throw error;
  return data;
}
```

---

## 📊 Features Walkthrough

1. **Executive Overview Page (`/`)**:
   - Live KPI cards: Total registrations, 2029 vs 2030 breakdown, Today & 7-day velocity.
   - Interactive 7-Day Velocity Area Chart (`Recharts`).
   - Domain Concentration Breakdown (Web Dev, DSA, PR & Outreach).
   - Sophomore vs. Freshman ratio bar.
   - Recent registrations quick-access table.

2. **Candidate Management Table (`/registrations`)**:
   - Live search by candidate name or reference ID (`VLC-2026-XXXX`).
   - Multi-criteria filter bar: Class year, Domain, Status, and Date sorting.
   - **Duplicate Detection**: Flags applicants with identical names (`2x Duplicate` badge) to prevent spam or duplicate evaluations.
   - **Detail Slide-over Drawer**: Review full motivation statement, change candidate status with color feedback, and record persistent executive notes.
   - **Bulk Actions**: Select multiple applicants and apply status changes in one click.
   - **Export to CSV**: Export filtered or full datasets to formatted `.csv`.

3. **Real-time Live Updates**:
   - Subscribes to Supabase Realtime `INSERT` and `UPDATE` events on `enrollment_registrations`.
   - Incoming submissions trigger a Sonner toast notification and highlight newly created rows automatically.

---

## 🚢 Production Deployment (Vercel)

1. Import this repository into [Vercel](https://vercel.com).
2. Set Framework Preset to **Next.js**.
3. Under **Environment Variables**, provide:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAILS`
   - `NEXT_PUBLIC_APP_URL`
4. Deploy! All routes will be secured automatically behind authentication and strict anti-crawl headers.
