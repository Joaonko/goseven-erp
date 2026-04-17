# AGENTS.md

## 1. Project Overview

- **Project name:** `goseven-erp` (`package.json`)
- **What this web app does:** Internal ERP-style web app for GoSeven Desenvolvimento Humano. The implemented frontend manages authentication, dashboard metrics, clients, jobs, candidates, tasks, and team invitations.
- **Main business goal:** Support internal operational management for client delivery and recruiting workflows, especially client records, hiring pipelines, and task tracking.
- **Primary user types:**
  - `master`: elevated internal admin role
  - `colaborador`: regular internal collaborator
- **Current product scope:**
  - Email/password login with Supabase auth
  - Protected dashboard and navigation
  - Client CRUD with active/inactive status
  - Task CRUD and status management
  - Job CRUD and status management
  - Candidate CRUD and linking to jobs
  - Candidate pipeline progression by hiring stage
  - Master-only team listing and invite flow
  - Placeholder “Processos” section on client detail pages; not implemented yet

## 2. Frontend Stack

| Area | Current implementation |
| --- | --- |
| Framework | Next.js `16.2.3` with App Router (`src/app`) |
| Language | TypeScript, React `19.2.4` |
| Build tool | Next.js build pipeline (`next build`) |
| Package manager | npm (`package-lock.json` present) |
| Styling approach | Tailwind CSS v4 via `src/app/globals.css`, CSS variables, shadcn/base-nova setup |
| State management | Mostly local component state; no Redux/Zustand/global store found |
| Form handling | `react-hook-form` + `zod` + `@hookform/resolvers` |
| Data fetching approach | Server Components + Next Server Actions + Supabase queries; minimal client-side fetching |
| Routing solution | Next.js App Router route segments under `src/app` |
| UI library / component system | Custom app components + shadcn/ui-style primitives in `src/components/ui` using Radix/Base UI dependencies |
| Testing setup | `TODO: not identified in repository` |
| Linting / formatting | ESLint via `eslint.config.mjs`; no Prettier config found |

Notes:
- `next-themes` is installed and used by `src/components/ui/sonner.tsx`, but no `ThemeProvider` was found in app layout.
- No React Query, SWR, Redux, Zustand, Context provider, or custom API route layer was found.

## 3. Repository Structure

### Main folders and files

- `src/app/`: App Router entrypoint, layouts, route groups, pages, and route-local client components.
- `src/components/shared/`: feature-level reusable UI such as dialogs, nav, task badges, and status controls.
- `src/components/ui/`: low-level UI primitives (`button`, `dialog`, `select`, `sheet`, `table`, etc.).
- `src/lib/actions/`: Next Server Actions; this is the main mutation/query layer used by the frontend.
- `src/lib/supabase/`: Supabase client factories for server, browser, and admin usage.
- `src/lib/hooks/`: custom hooks; only `useProfile` was found.
- `src/types/`: shared domain types and unions.
- `public/`: static SVG assets from starter template.
- `supabase/migrations/`: database schema and RLS policies; strongest evidence for domain data model.
- `components.json`: shadcn/base-nova configuration.
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`: core frontend tooling config.
- `README.md`: default create-next-app README; not project-specific.
- `AGENTS.md`: existing minimal note about Next.js version; separate from this new `agents.md`.

### Compact tree

```text
.
├── agents.md
├── AGENTS.md
├── components.json
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── src
│   ├── app
│   │   ├── (auth)
│   │   │   └── login
│   │   ├── (dashboard)
│   │   │   ├── dashboard
│   │   │   ├── clientes
│   │   │   ├── vagas
│   │   │   ├── candidatos
│   │   │   ├── tarefas
│   │   │   └── equipe
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components
│   │   ├── shared
│   │   └── ui
│   ├── lib
│   │   ├── actions
│   │   ├── hooks
│   │   ├── supabase
│   │   └── utils.ts
│   ├── middleware.ts
│   └── types
├── public
└── supabase
    └── migrations
```

## 4. How the App Works

### App bootstrap

- Root layout in `src/app/layout.tsx` sets fonts, global CSS, and renders the toast `<Toaster />`.
- Root route `src/app/page.tsx` checks Supabase auth server-side and redirects:
  - authenticated user -> `/dashboard`
  - unauthenticated user -> `/login`

### Routing

- App Router route groups:
  - `src/app/(auth)`: auth-only pages, currently only login
  - `src/app/(dashboard)`: all authenticated app routes
- Route group names do not appear in the URL.

### Layouts

- `src/app/(auth)/layout.tsx`: pass-through layout.
- `src/app/(dashboard)/layout.tsx`:
  - requires authenticated user
  - fetches current profile role/name
  - computes overdue task count
  - renders persistent sidebar/mobile nav (`AppNav`)

### Page composition

- Pages are usually Server Components that load data through Server Actions and/or direct Supabase queries.
- Most mutations happen in client components through dialogs/dropdowns/sheets that call Server Actions.
- Detail pages compose route-local sections, for example:
  - client detail: info + tasks + jobs + placeholder processes
  - job detail: general info + briefing + pipeline
  - candidate detail: profile info + notes + job history

### Shared components

- Navigation: `src/components/shared/AppNav.tsx`
- CRUD dialogs:
  - `ClientDialog`
  - `TaskDialog`
  - `JobDialog`
  - `CandidateDialog`
  - `InviteUserDialog`
- Status/presentation helpers:
  - `TaskStatusDropdown`
  - `TaskBadges`
  - `JobStatusDropdown`
  - `CandidateStageSheet`

### API communication

- No REST client or GraphQL client found.
- Frontend talks directly to Supabase using:
  - server-side client in `src/lib/supabase/server.ts`
  - browser client in `src/lib/supabase/client.ts`
  - admin client in `src/lib/supabase/admin.ts`
- Most app-facing data operations are encapsulated in `src/lib/actions/*.ts`.

### Authentication flow

- Login form calls `loginAction(email, password)` in `src/lib/actions/auth.ts`.
- `loginAction` uses `supabase.auth.signInWithPassword`.
- Logout is a server action form submission via `logoutAction()`.
- Middleware in `src/middleware.ts` refreshes auth state through Supabase SSR and redirects:
  - unauthenticated access to `/dashboard*` -> `/login`
  - authenticated access to `/login` -> `/dashboard`

### Permissions / protected routes

- Route-level protection is authentication-based.
- Role-based access is enforced in page logic and server actions:
  - `/equipe` is master-only
  - inviting users is master-only
  - client update/toggle status is master-only
  - task deletion is master-only
- Some UI actions are hidden for non-master users, but action-level checks also exist for critical operations.
- Supabase RLS policies in migrations are also part of enforcement.

### Caching or persistence

- No client-side cache library found.
- Server Actions call `revalidatePath(...)` after mutations.
- Session persistence relies on Supabase auth cookies.
- Local UI state is transient in dialogs/filters/forms.

### Error handling

- Forms and actions typically return `{ success, error? }` and show toast messages with `sonner`.
- Detail pages redirect back to list routes if the requested entity is missing.
- No app-wide error boundary or `error.tsx` route files found.

### Loading states

- Button-level pending/loading states are implemented in forms and mutation controls.
- `src/components/ui/skeleton.tsx` exists, but no route-level loading files were found.

### Feature flags

- `TODO: not identified in repository`

## 5. Domain Context

### Profiles / Team members

- **Represents:** Internal users mapped to Supabase auth users.
- **Where in UI:** navigation identity, team page, task assignee selects.
- **Related screens/components:** `AppNav`, `/equipe`, task dialogs, dashboard collaborator stats.
- **Related services/endpoints:** `src/lib/actions/users.ts`, `src/lib/hooks/useProfile.ts`, `supabase/migrations/001_profiles.sql`
- **Business rules visible in frontend logic:**
  - roles are `master` and `colaborador`
  - only masters can invite users
  - master can see team page and all profiles
  - trigger creates profile automatically on auth user creation

### Clients

- **Represents:** Company accounts served by GoSeven.
- **Where in UI:** clients list, client detail, dashboard metrics, linked from jobs/tasks.
- **Related screens/components:** `/clientes`, `/clientes/[id]`, `ClientDialog`, dashboard recent clients.
- **Related services/endpoints:** `src/lib/actions/clients.ts`, `supabase/migrations/002_clients.sql`
- **Business rules visible in frontend logic:**
  - status is `ativo` or `inativo`
  - size is `micro`, `pequena`, `media`, `grande`
  - only masters can update or toggle status in frontend action checks
  - active clients are used as options when creating jobs

### Tasks

- **Represents:** Operational tasks tied to a client and optionally assigned to a team member.
- **Where in UI:** dashboard metrics, overdue/upcoming lists, tasks screen, client detail.
- **Related screens/components:** `/tarefas`, `ClientTasksSection`, `TaskDialog`, `TaskStatusDropdown`, `TaskBadges`.
- **Related services/endpoints:** `src/lib/actions/tasks.ts`, `src/lib/actions/dashboard.ts`, `supabase/migrations/003_tasks.sql`
- **Business rules visible in frontend logic:**
  - statuses: `pendente`, `em_andamento`, `concluido`, `atrasado`
  - priorities: `baixa`, `media`, `alta`
  - overdue status is auto-derived in frontend/server-action logic when `due_date < today` and task is not completed; the database does not auto-update it
  - only masters can delete tasks in action logic and RLS

### Jobs / Vagas

- **Represents:** Recruitment openings linked to a client.
- **Where in UI:** jobs list, client detail, job detail, dashboard counts.
- **Related screens/components:** `/vagas`, `/vagas/[id]`, `JobDialog`, `JobStatusDropdown`, `ClientJobsSection`.
- **Related services/endpoints:** `src/lib/actions/jobs.ts`, `src/lib/actions/dashboard.ts`, `supabase/migrations/004_jobs.sql`
- **Business rules visible in frontend logic:**
  - type is `nova` or `reposicao`
  - status is `aberta`, `em_andamento`, `pausada`, `concluida`, `cancelada`
  - strategic jobs can carry `leadership_level`
  - UI labels `reposicao` jobs as “sem custo”
  - strategic jobs change displayed assessment expectations on detail page

### Candidates

- **Represents:** Talent pool profiles that can be linked to jobs.
- **Where in UI:** candidate list, candidate detail, job pipeline, add-to-job dialogs.
- **Related screens/components:** `/candidatos`, `/candidatos/[id]`, `CandidateDialog`, `AddCandidateToJobDialog`, `AddToJobDialog`.
- **Related services/endpoints:** `src/lib/actions/candidates.ts`, `supabase/migrations/005_candidates.sql`
- **Business rules visible in frontend logic:**
  - candidates have tags, current role/company, LinkedIn, salary expectation, etc.
  - no resume upload flow is implemented; `resume_url` is always sent as `null` in `CandidateDialog`
  - candidate search is done client-side in list UI and server-side string filtering option exists in action but is not used by page components

### Job candidates / Pipeline entries

- **Represents:** Candidate-to-job links and recruiting stage progression.
- **Where in UI:** job detail pipeline, candidate job history.
- **Related screens/components:** `CandidatePipeline`, `CandidateStageSheet`, job detail page, candidate detail page.
- **Related services/endpoints:** `src/lib/actions/candidates.ts`, `supabase/migrations/005_candidates.sql`
- **Business rules visible in frontend logic:**
  - stage values: `curriculo`, `entrevista`, `teste`, `parecer`, `finalista`, `contratado`, `reprovado`
  - unique `(job_id, candidate_id)` constraint prevents duplicate linking
  - stage sheet allows advancing, manual stage jumping, or reproving
  - rejection reason is only shown/edited when stage is `reprovado`

### Processes

- **Represents:** `TODO: not identified in active frontend implementation`
- **Where in UI:** placeholder “Processos” card on client detail page
- **Related screens/components:** `src/app/(dashboard)/clientes/[id]/page.tsx`
- **Related services/endpoints:** `ProcessType_` and `ProcessStepType` exist in `src/types/index.ts`, but no active screens/actions were found
- **Business rules visible in frontend logic:** `TODO: not identified in repository`

## 6. Routes and Screens

| Path | Purpose | Main components | Guard / auth | Data dependencies | Notable actions |
| --- | --- | --- | --- | --- | --- |
| `/` | Entry redirect | `src/app/page.tsx` | Session-aware redirect | Supabase auth user | Redirects to `/dashboard` or `/login` |
| `/login` | Login screen | `src/app/(auth)/login/page.tsx`, `LoginForm.tsx` | Redirected away if already authenticated by middleware | `loginAction` | Login with email/password |
| `/dashboard` | Operational summary | `src/app/(dashboard)/dashboard/page.tsx`, `DashboardOverdueItem.tsx` | Auth required | `getDashboardDataAction`, `profiles` query | View KPIs, navigate to clients, update overdue task status |
| `/clientes` | Client list | `src/app/(dashboard)/clientes/page.tsx`, `ClientsClient.tsx` | Auth required | `listClientsAction` | Search clients, create client, open client detail |
| `/clientes/[id]` | Client detail | `src/app/(dashboard)/clientes/[id]/page.tsx`, `ClientDetailClient.tsx`, `ClientTasksSection.tsx`, `ClientJobsSection.tsx` | Auth required | `getClientAction`, `listTasksAction`, `listJobsAction`, `listClientsAction`, `listTeamMembersForSelectAction`, profile role query | Edit client, toggle status (master), create/edit tasks, create jobs |
| `/vagas` | Job list | `src/app/(dashboard)/vagas/page.tsx`, `VagasClient.tsx` | Auth required | `listJobsAction`, `listClientsAction` | Filter by status/client, create job, open job detail |
| `/vagas/[id]` | Job detail and pipeline | `src/app/(dashboard)/vagas/[id]/page.tsx`, `JobStatusDropdown.tsx`, `CandidatePipeline.tsx`, `CandidateStageSheet.tsx`, `AddCandidateToJobDialog.tsx` | Auth required | `getJobAction`, `listClientsAction`, `listJobCandidatesAction`, `listCandidatesAction`, profile role query | Change job status, edit job (master UI), add candidate to pipeline, move candidate stages |
| `/candidatos` | Talent pool list | `src/app/(dashboard)/candidatos/page.tsx`, `CandidatosClient.tsx` | Auth required | `listCandidatesAction` | Search candidates, create candidate, open candidate detail |
| `/candidatos/[id]` | Candidate detail | `src/app/(dashboard)/candidatos/[id]/page.tsx`, `AddToJobDialog.tsx`, `CandidateDialog` | Auth required | `getCandidateAction`, `listJobsAction` | Edit candidate, add candidate to active jobs, review job history |
| `/tarefas` | Task list | `src/app/(dashboard)/tarefas/page.tsx`, `TasksClient.tsx` | Auth required | `listTasksAction`, `listClientsAction`, `listTeamMembersForSelectAction`, profile role query | Filter tasks, create task, edit task, update status |
| `/equipe` | Team administration | `src/app/(dashboard)/equipe/page.tsx`, `EquipeClient.tsx`, `InviteUserDialog.tsx` | Master-only; redirects non-master to `/dashboard` | `listProfilesAction`, profile role query | Invite collaborator/master, view user list |

## 7. Components and UI Patterns

### Design system patterns

- Uses shadcn/base-nova configuration via `components.json`.
- Core primitives are in `src/components/ui`.
- Brand styling is driven by CSS variables in `src/app/globals.css`.
- Visual language is consistent: white cards, blue primary (`#1B2165`), soft gray surface backgrounds, rounded corners.

### Reusable UI primitives

- Buttons, inputs, textareas, labels, badges, tables, dialogs, dropdown menus, sheets, cards, avatar, separator, skeleton, select, sonner toaster.
- Utility class merging via `cn()` in `src/lib/utils.ts`.

### Layout conventions

- Protected app uses sidebar on desktop and sheet-based mobile nav.
- Pages usually wrap content with `p-6 md:p-8` and a centered `max-w-*` container.
- Lists are commonly card grids or bordered stacked lists.

### Modal / drawer / table / form patterns

- Create/edit flows mostly use `Dialog`.
- Candidate pipeline detail uses right-side `Sheet`.
- Team page uses `Table`.
- Forms consistently use:
  - `react-hook-form`
  - `zodResolver`
  - shadcn form wrappers from `src/components/ui/form.tsx`
  - inline pending state with `Loader2`
  - toast result feedback

### Naming conventions

- Route pages use Portuguese route names and labels.
- Shared feature components use English filenames with domain-specific Portuguese labels in UI.
- Types are centralized in `src/types/index.ts`.
- Server Actions follow `*Action` naming.

### Where complex components live

- Route-specific complexity lives next to the page:
  - `src/app/(dashboard)/vagas/[id]/*`
  - `src/app/(dashboard)/clientes/[id]/*`
  - `src/app/(dashboard)/candidatos/[id]/*`
- Reusable CRUD dialogs live in `src/components/shared/`.

### Responsiveness / mobile considerations

- Sidebar switches to topbar + sheet on mobile.
- Lists often switch between stacked and grid layouts based on breakpoints.
- Detail headers are built with `flex-col sm:flex-row`.
- No separate mobile-specific route implementations found.

### Accessibility patterns

- Dialogs/sheets/selects rely on shared primitives, likely inheriting accessibility behavior from the UI libraries.
- Form labels and validation messages are present.
- Custom tag input and some trigger patterns are hand-built; audit if accessibility changes are made.

## 8. State and Data Flow

### Global state

- `TODO: not identified in repository`
- No global client store/provider was found.

### Local state patterns

- `useState` for:
  - dialog open/close
  - search/filter state
  - optimistic status updates
  - pipeline stage editing fields
- `useTransition` is used for optimistic dropdown/sheet updates in some components.

### Context providers

- `TODO: not identified in repository`
- No custom React context provider found.

### Stores

- `TODO: not identified in repository`

### Server state / query layer

- Primary query layer is `src/lib/actions/*.ts`.
- Server Components call actions directly before render.
- Client components invoke actions for mutations and then call `router.refresh()` and/or rely on `revalidatePath`.

### API abstraction

- Supabase access is abstracted into:
  - `src/lib/supabase/server.ts`
  - `src/lib/supabase/client.ts`
  - `src/lib/supabase/admin.ts`
- Business operations are abstracted in actions:
  - `auth.ts`
  - `dashboard.ts`
  - `clients.ts`
  - `tasks.ts`
  - `jobs.ts`
  - `candidates.ts`
  - `users.ts`

### DTOs / types / interfaces

- Shared types are in `src/types/index.ts`.
- Actions often cast Supabase rows into these shared types.
- Some duplicate or overlapping types exist (`Client` and `ClientType`, `ProfileType` and `Profile`), so update carefully.

### Optimistic updates / cache invalidation

- Task status dropdown and job status dropdown optimistically update local state before action completion.
- Candidate pipeline sheet edits local state and persists on save.
- Mutations call `revalidatePath` in actions; client components often also call `router.refresh()`.

## 9. Integrations

| Integration | Where/how it is used |
| --- | --- |
| Supabase Auth | Login/logout, middleware session checks, user lookup, invitation flow. Files: `src/lib/actions/auth.ts`, `src/middleware.ts`, `src/lib/actions/users.ts` |
| Supabase Database | All app data: `profiles`, `clients`, `tasks`, `jobs`, `candidates`, `job_candidates`. Files: `src/lib/actions/*.ts`, `supabase/migrations/*.sql` |
| Supabase Admin API | Invite users and list auth users/emails. File: `src/lib/supabase/admin.ts`, `src/lib/actions/users.ts` |
| Sonner | Toast notifications for success/error/loading feedback. Files: `src/components/ui/sonner.tsx`, many client components |
| Lucide React | Icons throughout the UI |
| next-themes | Only referenced by toaster theme handling in `src/components/ui/sonner.tsx`; provider usage not found |
| shadcn/base-nova | UI component scaffolding/style conventions via `components.json` and `src/components/ui/*` |

Not found in current frontend implementation:

- Analytics
- Payments
- File storage upload flow
- Maps
- Chat
- Feature flag SDK
- External REST SDKs beyond Supabase

## 10. Environment Variables

| Variable | Purpose | Where used | Required notes |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL for browser/server SSR clients | `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/admin.ts`, `src/middleware.ts` | Required in dev/prod for app runtime |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key for browser/server SSR auth/database access | `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, `src/middleware.ts` | Required in dev/prod for app runtime |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only admin key for invitations and privileged profile queries | `src/lib/supabase/admin.ts` | Required for invite/team admin flows; must never be exposed client-side |

Notes:

- `.env.local.example` exists, but it contains concrete values rather than placeholders. Treat this as a repository risk and do not copy values into docs or commits.
- `.gitignore` ignores `.env*`, but `.env.local` and `.env.local.example` are present in the working tree.

## 11. Commands

Commands found in `package.json`:

| Purpose | Command | Notes |
| --- | --- | --- |
| Install | `npm install` | Inferred from npm lockfile and package manager usage |
| Dev | `npm run dev` | Runs `next dev` |
| Build | `npm run build` | Runs `next build` |
| Preview / production serve | `npm run start` | Runs `next start`; no separate `preview` script |
| Lint | `npm run lint` | Runs `eslint` |
| Test | `TODO: not identified in repository` | No test script found |
| Typecheck | `npm run typecheck` | Runs `tsc --noEmit` |

Observed command status in this repository:

- `npm run typecheck`: completed successfully during inspection
- `npm run lint`: currently fails; see “Known Risks / Gaps”

## 12. Agent Working Rules

- Preserve the current architecture: App Router pages + Server Actions + Supabase direct access.
- Prefer extending `src/lib/actions/*` instead of adding ad hoc fetch calls inside components.
- Reuse existing dialogs, badges, dropdowns, and ui primitives before creating new components.
- Keep domain naming aligned with the repository:
  - URLs and UI labels are mostly Portuguese
  - shared code symbols are mixed but stable
- Maintain the current Tailwind/CSS-variable styling conventions from `src/app/globals.css`.
- Keep responsive behavior intact for sidebar/topbar, stacked headers, and card/grid layouts.
- Do not break auth redirects in `src/middleware.ts`, `src/app/page.tsx`, or `(dashboard)/layout.tsx`.
- Preserve role checks for `master` vs `colaborador` in both UI and action layers.
- When changing mutations, update all related `revalidatePath(...)` calls and affected detail/list routes.
- Prefer existing service abstractions:
  - Supabase client factories
  - `src/lib/actions/*`
  - `src/types/index.ts`
- Update shared types when schema-related behavior changes.
- Check Supabase migrations before changing entity assumptions; migrations are more reliable than README.
- Avoid introducing new dependencies unless the current stack cannot support the change.
- If adding a new route, fit it into the App Router structure under `src/app`.
- If implementing “Processos”, review the unused process types in `src/types/index.ts` before inventing new models.

## 13. Known Risks / Gaps

- `README.md` is still the default create-next-app README and does not describe the actual product.
- Existing root `AGENTS.md` only contains a generic Next.js warning and does not document the app.
- `npm run lint` currently reports real issues:
  - invalid `<a>` navigation in `src/app/(dashboard)/vagas/[id]/AddCandidateToJobDialog.tsx`
  - render-time component creation in `src/components/shared/AppNav.tsx`
  - several unused variables/imports
- `src/components/ui/sonner.tsx` uses `useTheme()` from `next-themes`, but no `ThemeProvider` was found in `src/app/layout.tsx` or elsewhere.
- Overdue task status is derived in application logic, not persisted by background job or DB trigger. Different queries may disagree if they do not pass through `applyAutoAtrasado(...)`.
- RLS and frontend rules are not perfectly aligned in intent:
  - clients can be inserted by any authenticated user per DB policy
  - jobs and candidates can be created by any authenticated user
  - some frontend UI hides controls, but action/policy review is still important for sensitive changes
- `CandidateStageSheet` stores notes/results/opinions on the join record (`job_candidates`), not on the candidate; preserve that distinction.
- `resume_url` exists in schema/types but no upload or edit flow is implemented.
- `ProcessType_` and `ProcessStepType` exist in types, and client detail shows a “Processos” placeholder, but no active implementation exists.
- `src/types/index.ts` contains overlapping type definitions (`Client` vs `ClientType`, `ProfileType` vs `Profile`).
- `.env.local.example` contains non-placeholder values; treat as sensitive repository hygiene issue.
- No automated tests were found.
- No explicit loading/error route files were found for App Router screens.

## 14. File Path Evidence

### Routing evidence

- App Router root/layout/pages: `src/app/layout.tsx`, `src/app/page.tsx`
- Auth route: `src/app/(auth)/login/page.tsx`
- Protected routes:
  - `src/app/(dashboard)/dashboard/page.tsx`
  - `src/app/(dashboard)/clientes/page.tsx`
  - `src/app/(dashboard)/clientes/[id]/page.tsx`
  - `src/app/(dashboard)/vagas/page.tsx`
  - `src/app/(dashboard)/vagas/[id]/page.tsx`
  - `src/app/(dashboard)/candidatos/page.tsx`
  - `src/app/(dashboard)/candidatos/[id]/page.tsx`
  - `src/app/(dashboard)/tarefas/page.tsx`
  - `src/app/(dashboard)/equipe/page.tsx`

### Auth evidence

- Login/logout actions: `src/lib/actions/auth.ts`
- Middleware redirect logic: `src/middleware.ts`
- Root redirect: `src/app/page.tsx`
- Dashboard auth gate: `src/app/(dashboard)/layout.tsx`

### Env var evidence

- Server Supabase client: `src/lib/supabase/server.ts`
- Browser Supabase client: `src/lib/supabase/client.ts`
- Admin Supabase client: `src/lib/supabase/admin.ts`
- Middleware Supabase SSR: `src/middleware.ts`
- Example env file: `.env.local.example`

### API client evidence

- Server actions:
  - `src/lib/actions/dashboard.ts`
  - `src/lib/actions/clients.ts`
  - `src/lib/actions/tasks.ts`
  - `src/lib/actions/jobs.ts`
  - `src/lib/actions/candidates.ts`
  - `src/lib/actions/users.ts`

### Major feature evidence

- Clients: `src/app/(dashboard)/clientes/*`, `src/components/shared/ClientDialog.tsx`, `supabase/migrations/002_clients.sql`
- Tasks: `src/app/(dashboard)/tarefas/*`, `src/components/shared/TaskDialog.tsx`, `src/components/shared/TaskStatusDropdown.tsx`, `supabase/migrations/003_tasks.sql`
- Jobs: `src/app/(dashboard)/vagas/*`, `src/components/shared/JobDialog.tsx`, `supabase/migrations/004_jobs.sql`
- Candidates: `src/app/(dashboard)/candidatos/*`, `src/components/shared/CandidateDialog.tsx`, `supabase/migrations/005_candidates.sql`
- Team/invitations: `src/app/(dashboard)/equipe/*`, `src/components/shared/InviteUserDialog.tsx`, `src/lib/actions/users.ts`, `supabase/migrations/001_profiles.sql`

### State management evidence

- Local hook only: `src/lib/hooks/useProfile.ts`
- No store/context directories found in root structure
- Optimistic status updates:
  - `src/components/shared/TaskStatusDropdown.tsx`
  - `src/app/(dashboard)/dashboard/DashboardOverdueItem.tsx`
  - `src/app/(dashboard)/vagas/[id]/JobStatusDropdown.tsx`

### Styling/system evidence

- Global theme tokens: `src/app/globals.css`
- shadcn config: `components.json`
- UI primitives: `src/components/ui/*`
- PostCSS/Tailwind integration: `postcss.config.mjs`

### Schema and permission evidence

- Profiles/RLS/trigger: `supabase/migrations/001_profiles.sql`
- Clients/RLS: `supabase/migrations/002_clients.sql`
- Tasks/RLS: `supabase/migrations/003_tasks.sql`
- Jobs/RLS: `supabase/migrations/004_jobs.sql`
- Candidates + job pipeline/RLS: `supabase/migrations/005_candidates.sql`

## 15. Fast Onboarding Summary

### Read this first before editing

- This is a Next.js App Router app under `src/app`, not a Pages Router app.
- The real product behavior is in code; `README.md` is generic starter content.
- The main backend is Supabase; there is no separate REST API layer in the repo.
- Most business logic is concentrated in `src/lib/actions/*.ts`.
- Auth uses Supabase SSR cookies plus redirect rules in `src/middleware.ts`.
- Route group folders `(auth)` and `(dashboard)` do not appear in the URL.
- Role handling is simple: `master` vs `colaborador`.
- `/equipe` and user invitations are master-only.
- Clients, tasks, jobs, candidates, and job pipeline entries are the core entities.
- Task “atrasado” is partly derived in app logic, not fully persisted.
- Job detail pipeline state is stored in `job_candidates`, not on `candidates`.
- Reuse existing dialogs before adding new create/edit screens.
- Keep Portuguese route names and labels consistent with the current UI.
- After mutations, preserve `revalidatePath(...)` behavior and refresh affected screens.
- Check Supabase migrations before changing entity behavior or permissions.
- Lint is currently failing; avoid introducing more issues and consider fixing nearby ones when touching affected files.
