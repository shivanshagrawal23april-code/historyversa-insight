## Heads-up on the backend choice

You picked "separate Express/Prisma backend." One thing to flag before we start: **the Lovable preview and publish pipeline only runs this TanStack Start app — it can't host or deploy an Express server.** If we go that route, this repo will contain:

- the full **frontend** (landing + auth UI + dashboard + chat UI), calling `VITE_API_URL`
- a `backend/` folder with the Express + Prisma code, **which you deploy yourself** to Render/Railway/Fly and point a Neon Postgres at

You will not see the backend running inside the Lovable preview — auth, demo requests, and chat won't work in preview until you deploy the backend and set `VITE_API_URL`. If you'd rather have everything working end-to-end in preview today (Postgres + auth + AI + email all integrated, zero deploy), say the word and I'll switch to Lovable Cloud. **I'll proceed with Express/Prisma as you asked** unless you tell me otherwise.

---

## What ships in this iteration

1. **Demo request funnel** — public multi-step form, backend record, admin table
2. **Auth** — email/password + Google, JWT sessions, roles (admin/researcher/educator/user), forgot/reset password, protected routes
3. **Dashboard app shell** — sidebar + topbar, routes for Overview / Chat / Map / Timeline / Civilizations / Figures / Notes / Collections / Demo Requests (admin) / Settings, most as polished empty states
4. **AI Historian chat** — real streaming responses via Lovable AI Gateway, sessions + messages persisted to Postgres, markdown rendering
5. **User profile** — full profile fields (name, org, role, region, language, avatar) auto-created on signup

Map, Timeline, Civilizations, Figures pages are shells with premium empty states + a "Ask the historian" CTA — full interactive map/timeline is out of scope for this iteration.

---

## Repo structure

```text
/                          ← existing TanStack Start frontend
  src/
    routes/
      demo.tsx             ← public demo request page (multi-step form)
      auth/
        sign-in.tsx
        sign-up.tsx
        forgot-password.tsx
        reset-password.tsx
      _authenticated/
        route.tsx          ← JWT guard, redirects to /auth/sign-in
        app.tsx            ← dashboard layout (sidebar + topbar)
        app.overview.tsx
        app.chat.tsx
        app.chat.$sessionId.tsx
        app.map.tsx
        app.timeline.tsx
        app.civilizations.tsx
        app.figures.tsx
        app.notes.tsx
        app.collections.tsx
        app.settings.tsx
      _authenticated/_admin/
        route.tsx          ← admin role gate
        app.admin.demos.tsx
    components/
      landing/…            ← already built
      auth/AuthForm.tsx
      app/{Sidebar, Topbar, EmptyState, ChatPanel, MessageBubble, DemoForm}.tsx
    lib/
      api.ts               ← fetch wrapper: baseURL=VITE_API_URL, attaches JWT
      auth-context.tsx     ← React context + router auth context
      queries.ts           ← TanStack Query hooks

/backend                   ← new — you deploy this yourself
  src/
    server.ts              ← Express app: helmet, cors, rate-limit, morgan
    env.ts                 ← zod-validated env
    prisma.ts
    auth/
      jwt.ts               ← sign/verify access + refresh tokens
      middleware.ts        ← requireAuth, requireRole
      google.ts            ← Google OAuth (Passport or arctic)
    routes/
      auth.routes.ts       ← signup, signin, refresh, logout, forgot, reset
      users.routes.ts      ← me, update profile
      demo.routes.ts       ← POST public, GET admin
      chat.routes.ts       ← sessions CRUD, POST /chat/stream (SSE proxy to Lovable AI)
      admin.routes.ts      ← users, demos, analytics
    services/
      ai.service.ts        ← Lovable AI Gateway streaming client + system prompt
      email.service.ts     ← nodemailer wrapper (demo notifications, reset emails)
    schemas/               ← zod input validators
  prisma/
    schema.prisma
    migrations/
    seed.ts                ← creates one admin user
  package.json
  tsconfig.json
  .env.example
  README.md                ← deploy instructions (Render + Neon)
  Dockerfile
```

## Prisma schema (initial models)

- `User` — id, email (unique), passwordHash (nullable for OAuth), googleId (nullable), emailVerified, role (enum: ADMIN/RESEARCHER/EDUCATOR/USER), organizationId, createdAt
- `Profile` — 1:1 with User: fullName, avatarUrl, jobTitle, region, preferredLanguage, bio
- `Organization` — id, name, kind (UNIVERSITY/MUSEUM/SCHOOL/OTHER), country
- `DemoRequest` — id, fullName, workEmail, organization, role, region, researchInterest, preferredTime, message, status (NEW/CONTACTED/QUALIFIED/CLOSED), createdAt
- `ChatSession` — id, userId, title, mode (STUDENT/RESEARCH/EXPLORER), createdAt
- `ChatMessage` — id, sessionId, role (USER/ASSISTANT/SYSTEM), content (text), createdAt
- `RefreshToken` — id, userId, tokenHash, expiresAt, revokedAt
- `PasswordResetToken` — id, userId, tokenHash, expiresAt, usedAt

Skipping HistoricalEntity/Place/Event/Civilization/TimelineEntry tables per your "AI-generated on demand" choice — chat answers those queries at runtime. Notes/Bookmarks/Collections deferred to a later iteration to keep this shippable.

## Backend API surface (v1)

```text
POST   /api/auth/signup           { email, password, fullName }
POST   /api/auth/signin           { email, password }             → { accessToken, refreshToken, user }
POST   /api/auth/refresh          { refreshToken }
POST   /api/auth/signout
POST   /api/auth/forgot-password  { email }
POST   /api/auth/reset-password   { token, password }
GET    /api/auth/google           → redirect
GET    /api/auth/google/callback

GET    /api/me
PATCH  /api/me                     (profile fields)

POST   /api/demo-requests         public, rate-limited
GET    /api/admin/demo-requests   admin
PATCH  /api/admin/demo-requests/:id/status

GET    /api/chat/sessions
POST   /api/chat/sessions         { title?, mode }
GET    /api/chat/sessions/:id/messages
POST   /api/chat/sessions/:id/messages   (streams SSE via Lovable AI Gateway)
DELETE /api/chat/sessions/:id
```

Middleware: `helmet`, `cors` (allowlist frontend origin), `express-rate-limit` (tight on `/api/auth/*` and `/api/demo-requests`), `pino` logger, zod validation per route, global error handler.

## AI Historian

- Backend service talks to Lovable AI Gateway with `google/gemini-3-flash-preview` (default). Requires `LOVABLE_API_KEY` in the **backend** env.
- System prompt tuned for research: cite sources when possible, prefer structured answers with sections (Context, Key Figures, Timeline, Comparisons, Further Reading), never fabricate specific quotes/dates without hedging.
- Streams SSE to frontend; frontend renders markdown incrementally.
- Full conversation history sent per request (chat is stateless).
- Mode (Student/Research/Explorer) prepends a mode-specific system directive controlling depth and vocabulary.

## Frontend details

- `src/lib/api.ts` — fetch wrapper using `VITE_API_URL`, injects `Authorization: Bearer`, auto-refreshes on 401.
- Auth context wired into TanStack Router `createRootRouteWithContext<{ auth, queryClient }>`.
- `_authenticated/route.tsx` runs `beforeLoad` — redirects to `/auth/sign-in?redirect=<current>` if unauthenticated.
- `_authenticated/_admin/route.tsx` — additional role check.
- Landing navbar gains **Sign in** / avatar-menu that reflects session state (per the tanstack-auth-guards rule).
- Dashboard sidebar collapsible; premium dark styling consistent with the landing page tokens (surface-1/2/3, cream, Almarai, Instrument Serif italics).
- All list/empty states styled — no default browser look.

## Environment variables

**Frontend (`.env`)**
- `VITE_API_URL` — e.g. `http://localhost:4000` in dev, your deployed backend URL in prod
- `VITE_GOOGLE_CLIENT_ID` (if we do Google button client-side)

**Backend (`backend/.env`)**
- `DATABASE_URL` (Neon)
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` — generate strong random values
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `LOVABLE_API_KEY` — for AI Gateway (you'd copy this from Lovable's project secrets)
- `SMTP_*` — for demo notifications + password reset (optional; logs to console if unset)
- `FRONTEND_ORIGIN` — for CORS
- `PORT`

I'll ship a `backend/README.md` with step-by-step Render + Neon deploy instructions.

## What we're NOT building this iteration

- Real interactive map (Leaflet/Mapbox) — shell only
- Real interactive timeline component — shell only
- Static civilization/figure content tables (per your AI-on-demand choice)
- Notes editor, bookmarks, collections functionality
- Multilingual UI translations (language field stored, not applied)
- Admin analytics dashboards (just the demo request table)
- Payments/subscriptions
- Email verification (deferrable; auth works without it)

These are wired as empty states / stubs so we can add them incrementally.

## Suggested order of build

1. Prisma schema + backend skeleton (auth routes, JWT, middleware)
2. Frontend api client + auth context + auth pages
3. `_authenticated` layout + dashboard shell with empty pages
4. Demo request form (public) + admin table
5. AI chat backend route + streaming
6. Chat UI with session list + markdown rendering
7. Polish, empty states, sign-in affordance on landing navbar
