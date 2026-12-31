# CivicTrack — Civic Issue Reporting & Resolution Platform

CivicTrack is a web platform that connects citizens with municipal departments through a structured, location-aware and realtime workflow.

Citizens report civic issues (potholes, garbage, street lights, drainage, water, sanitation) with a category, description, photos and a map location — **no account or password required**. Department staff work through a department-specific queue, update report status and attach resolution proof. Administrators get a city-wide overview, department management and analytics.

> **Project status:** academic / working project. The Citizen and Executive portals are deployed from this one repository.

---

## 1. Problem Statement

Civic complaints arrive through fragmented channels such as phone calls, messages, social media and in-person visits. That makes it hard to capture complete information, find the exact location, route the issue to the right department, track progress and keep the citizen informed.

CivicTrack replaces that with one digital workflow:

```
Citizen opens the portal (anonymous session)
   ↓
Issue report + photos + location
   ↓
Supabase: PostgreSQL / PostGIS / Storage
   ↓
Routed to a department by category
   ↓
Department queue → status updates + notes + resolution proof
   ↓
Citizen notification + realtime tracking
   ↓
Admin oversight and analytics
```

---

## 2. Main Features

### Citizen Portal (public, no sign-up)

- Anonymous Supabase session created automatically on first visit
- Landing page after entry: hero, service cards, statistics strip, "how it works", recent activity and department overview
- Report form: title, description, category, up to three photos, GPS or map-pin location (Leaflet + OpenStreetMap, Nominatim reverse geocoding)
- Offline queue for submissions made without a connection
- **My Requests / Community Reports** feed with live status updates
- Status timeline per report, including resolution proof
- Community map of reports
- Upvotes
- Notification bell and drawer (a notification is created on every status change)

### Department Portal

- Department-wise report queue (staff are kept on their own department's queue)
- Status workflow: `pending → acknowledged → in_progress → resolved → closed`, plus `reopened`
- Status updates with notes and optional resolution photo; every change is written to `status_history`
- Cross-department lock banner and a live coordination panel
- Realtime refresh of the queue

### Admin / Executive Portal

- Sign-in at `/auth/admin`; the admin layout verifies the role in the database
- Report overview and registry
- Department management
- Analytics charts (Recharts)
- Logout

---

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18 |
| Language | TypeScript |
| UI | Tailwind CSS, Lucide React |
| PWA | @ducanh2912/next-pwa |
| Forms | React Hook Form + Zod |
| Backend / BaaS | Supabase |
| Auth | Supabase Auth (anonymous sessions for citizens, email sign-in for staff) |
| Database | PostgreSQL + PostGIS |
| Storage | Supabase Storage |
| Realtime | Supabase Realtime (Postgres changes) |
| Maps | Leaflet, OpenStreetMap |
| Geocoding | Nominatim |
| Charts | Recharts |
| Deployment | GitHub → Vercel |

Exact versions are in `package.json`.

---

## 4. System Architecture

```
                     CIVICTRACK (one Next.js 14 codebase)
                                   |
          +------------------------+------------------------+
          |                        |                        |
   Citizen Portal          Department Portal         Admin / Executive
   (public, anonymous)     (staff sign-in)           (admin sign-in)
          |                        |                        |
          +------------------------+------------------------+
                                   |
                           Supabase Platform
                                   |
        +-------------+------------+------------+-------------+
        |             |            |            |             |
      Auth     PostgreSQL/PostGIS  RLS       Storage       Realtime
```

The app is split into three route groups:

- `app/(citizen)` — home, report, my-reports, map
- `app/(department)` — queue and report detail
- `app/(admin)` — overview, departments, analytics

`middleware.ts` selects the surface and enforces routing:

- Hostname decides the portal on Vercel (Citizen vs Executive deployments); `NEXT_PUBLIC_APP_SURFACE` and the port (`3000` / `3001`) decide it locally.
- Citizen routes are open to anonymous sessions; staff and admin routes redirect to `/auth/admin` when there is no valid session.

---

## 5. Core Reporting Workflow

1. **Open the portal.** The citizen lands on the home page; an anonymous Supabase session is created silently.
2. **Capture the issue.** Category, description, photos and location (GPS or map pin).
3. **Store and route.** The report is saved with its location and assigned to a department by category.
4. **Department processing.** Staff see the report in their queue and move it through the status workflow.
5. **Resolution.** Notes and proof photo are attached to the status update.
6. **Notify and sync.** Each change writes a `status_history` row and a citizen notification; Supabase Realtime pushes updates to open screens.
7. **Track.** The citizen follows progress in the feed, the timeline and the notification drawer.
8. **Oversight.** Admins monitor all departments and view analytics.

---

## 6. Geospatial Features

- **Leaflet** renders the maps; **OpenStreetMap** provides tiles.
- **Nominatim** reverse-geocodes the chosen point to an address.
- **PostGIS** stores report locations for spatial queries.
- The community map shows reports that are still active.

---

## 7. Realtime

Supabase Realtime (Postgres changes) is used on `reports`, `status_history` and `notifications`. The citizen feed, statistics strip, department queue, coordination panel and notification bell subscribe so changes appear without a manual reload.

---

## 8. Authentication, Roles and Security

| Role | How they sign in | What they can do |
|---|---|---|
| Citizen | Anonymous Supabase session (automatic) | Create reports, view the community feed and map, track status, upvote |
| Department staff | Email sign-in at `/auth/admin` | Work the queue of their own department, update status |
| Admin | Email sign-in at `/auth/admin`, role checked in the database | City-wide oversight, any department |

Security layers:

- PostgreSQL Row Level Security on all core tables
- Role-aware middleware and a database role check in the admin layout
- Status updates go through `app/api/reports/[id]/status`, which checks the caller's role and department
- Secrets only in environment variables

### Important: Row Level Security migration

`supabase/migrations/202612290001_secure_citizen_rls.sql` replaces the old public `SELECT` policy on `reports` (which exposes every report's description and photos to anyone with the public API key) with owner-scoped and staff-scoped read policies.

It is **not applied automatically**. Review it first: after it runs, citizens see only their own reports, so the community feed and map need a deliberate decision (for example a limited public view of location, category and status). Apply it through the Supabase SQL editor or CLI once that is settled.

Deployment rules:

1. Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.
2. Never commit real keys or secrets.
3. Re-check RLS policies whenever tables or workflows change.
4. Validate upload type and size in production.
5. Avoid exposing unnecessary citizen information through public queries.

---

## 9. Database Concepts

Core tables:

- `users` — profiles, roles and department links
- `departments`
- `reports` — issue reports (category, description, location, photos, status, assigned department)
- `report_upvotes`
- `status_history` — timeline of status changes with notes and proof
- `notifications`

---

## 10. Project Structure

```
civic-issue-reporter/
├── app/
│   ├── (citizen)/        home, report, my-reports, map
│   ├── (department)/     queue, reports/[id]
│   ├── (admin)/          overview, departments, analytics
│   ├── api/              reports, status, upvotes, departments
│   └── auth/             admin sign-in, callback
├── components/
│   ├── citizen/          HeroSection, ServiceCards, StatsStrip, RecentReports,
│   │                     ReportForm, LocationPickerModal, MapView, MyReportsList,
│   │                     ReportCard, NotificationBell, NotificationDrawer
│   ├── department/       DepartmentIssueQueue, ReportQueue, StatusUpdateModal,
│   │                     DepartmentLockBanner, LiveCoordinationPanel
│   ├── admin/            OverviewTable, DepartmentManager, AnalyticsCharts
│   └── shared/           Navigation, StatusBadge, ReportTimelineModal
├── lib/                  auth, client-auth, supabase clients, utils, types
├── supabase/migrations/  SQL migrations (review before applying)
├── public/
├── middleware.ts
└── .env.local.example
```

---

## 11. Getting Started

### Prerequisites

- Node.js and npm
- A Supabase project with PostGIS enabled and **Anonymous sign-ins** turned on (Authentication → Providers)

### Install

```bash
git clone https://github.com/Admiralscott/civic-issue-reporter. civic-issue-reporter
cd civic-issue-reporter
npm install
```

(The repository name ends with a period, so the clone command names the target folder explicitly.)

### Environment

Copy `.env.local.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

### Run

```bash
npm run dev            # single dev server
npm run dev:citizen    # Citizen surface on port 3000
npm run dev:admin      # Executive surface on port 3001
npm run build
npm start
```

---

## 12. Deployment

The repository is deployed to Vercel as two projects from the same GitHub repo:

| Vercel project | Surface |
|---|---|
| `civictrack-citizen` | Citizen portal |
| `civictrack-dashboard` | Executive / department portal |

Both use the same Supabase backend. Pushes to `main` build automatically. Middleware chooses the surface from the deployment hostname, so the two projects need their own stable domains.

If a Vercel project has **Vercel Authentication** enabled for `.vercel.app` domains, visitors will see a Vercel login before the portal; disable it under *Deployment Protection* for the public Citizen portal.

---

## 13. Design Goals

- **Accessibility** — reporting without sign-up
- **Transparency** — citizens can follow every report
- **Accountability** — status history and role-restricted updates
- **Location awareness** — reports tied to exact places
- **Realtime communication** — changes propagate without reloads
- **Data-driven administration** — structured data and analytics

---

## 14. Future Enhancements

- Apply and refine the RLS migration with a public, privacy-safe map view
- Duplicate-report detection and hotspot clustering
- Priority scoring wired into the department queue
- Automatic sync of the offline queue on reconnect
- Multilingual reporting and SMS/WhatsApp notifications
- SLA monitoring
- Stronger upload validation
- Automated tests and CI checks

---

## 15. Optional: AI Service (experimental, not part of the core app)

`fastapi-service/` contains a standalone prototype (image classification and a chat-intake endpoint). It is not called by the Next.js app and is not required to run, deploy or use CivicTrack. The `ANTHROPIC_API_KEY` and `FASTAPI_URL` variables in `.env.local.example` are only for this module.

---

## 16. Academic Project Summary

**Project title:** CivicTrack — Civic Issue Reporting & Resolution Platform

**Domain:** Smart city / e-governance / web application / GIS

**Objective:** a single platform where citizens report civic issues with structured details, photos and location, while department staff process and resolve them through a role-based workflow with realtime tracking.

**Key technologies:** Next.js, React, TypeScript, Tailwind CSS, Supabase (Auth, PostgreSQL, PostGIS, Storage, Realtime), Leaflet, OpenStreetMap, Nominatim, Recharts, Vercel.

---

## 17. Repository

GitHub: **Admiralscott/civic-issue-reporter.**

## License

No explicit open-source license is declared. Add a license file if you intend to distribute the project under specific reuse terms.
