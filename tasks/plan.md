# Implementation Plan: Vulcan Club Enrollment 2026 Admin Dashboard

## Architectural Overview
The admin dashboard is structured as a standalone Next.js 15 App Router application with TypeScript and Tailwind CSS. It communicates securely with Supabase for data persistence, real-time events, and administrative authentication.

```
┌─────────────────────────────────┐      ┌───────────────────────────────┐
│     Public Enrollment Form      │      │    Admin Dashboard (Next.js)  │
│    (Vulcan Website Client)      │      │    (Admin_Registrations Repo) │
└────────────────┬────────────────┘      └───────────────┬───────────────┘
                 │ INSERT only (anon RLS)                │ SELECT / UPDATE (admin)
                 ▼                                       ▼
       ┌────────────────────────────────────────────────────────┐
       │             Supabase PostgreSQL Database                │
       │  - enrollment_registrations (RLS: public insert only)  │
       │  - admins (allowlist table)                            │
       │  - Realtime publication on enrollment_registrations     │
       └────────────────────────────────────────────────────────┘
```

## Vertical Slices & Task Breakdown
We slice vertically by functionality to ensure every phase builds a working, verifiable capability:

1. **Slice 1: Database Schema & Migration Foundation**
   - Supabase SQL schema with tables (`enrollment_registrations`, `admins`), trigger for `updated_at`, indexes for fast filtering, and strict Row Level Security (RLS) policies.
   - Comprehensive seed data representing Class of 2029/2030 candidates across Web Dev, DSA, and PR.

2. **Slice 2: Security, Auth & Allowlist Middleware**
   - Typed Supabase client (browser, server, admin service-role).
   - Admin email allowlist checker (`admins` table + `ADMIN_EMAILS` env var fallback).
   - Next.js `middleware.ts` for route protection, session cookies, and `X-Robots-Tag: noindex, nofollow`.
   - Login rate-limiter and `/login` page with password / magic link options and 403 Forbidden screen.
   - Disallow-all `robots.txt`.

3. **Slice 3: Core UI Framework & Theme Tokens**
   - Dark volcanic forge palette in Tailwind/CSS with molten ember glows and clean data density.
   - Base reusable components (Button, Input, Badge, Card, Select, Textarea, Dialog/Drawer).
   - Navbar with live connection status pill, user avatar, and logout action.

4. **Slice 4: Registrations Management Table & Filters**
   - Full data table with columns: Name, Class Year, Domains (badges), Submitted Date, Status.
   - Search by candidate name, multi-criteria filters (Class, Domain, Status, Date sort), pagination.
   - Duplicate detection engine (flags candidates with matching names across submissions).
   - Detail Drawer: complete "Why do you want to join?" answer, status switcher, admin notes editing with optimistic updates.
   - Bulk actions bar: multi-select rows to batch-update status.

5. **Slice 5: Overview Analytics & Charts**
   - Stat cards: Total Registrations, Class split (2029 vs 2030), Domain distribution, Registrations today & this week.
   - Interactive charts with Recharts: Registrations velocity over time, Domain distribution, Class ratio.
   - Quick filter shortcuts from cards.

6. **Slice 6: Realtime Updates & CSV Export**
   - Supabase Realtime channel subscription for `INSERT` and `UPDATE` on `enrollment_registrations`.
   - Live toast notification with Sonner when new registration arrives, live counter bump, and animated row highlight.
   - Full client/server CSV exporter for filtered results with safe escaping.

7. **Slice 7: Documentation, Integration & Verification**
   - `.env.example` with documented keys.
   - Comprehensive `README.md` covering setup, adding admins, connecting public form, RLS explanation, and Vercel deployment.
   - Alignment instructions with the main Vulcan enrollment form (`submitEnrollment`).
   - Clean production build verification (`npm run build`).

