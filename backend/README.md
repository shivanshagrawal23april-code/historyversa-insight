# HistoryVersa Backend

Express + Prisma + PostgreSQL API for the HistoryVersa platform. Deploy this separately (Render/Railway/Fly + Neon Postgres) and point the frontend at it via `VITE_API_URL`.

## Local setup

```bash
cd backend
cp .env.example .env
# Fill in DATABASE_URL, JWT_*_SECRET, LOVABLE_API_KEY, etc.

npm install
npx prisma migrate dev --name init
npm run seed        # creates default admin: admin@historyversa.com / changeme12345
npm run dev         # http://localhost:4000
```

## Environment variables

| Var | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection (Neon works out of the box) |
| `JWT_ACCESS_SECRET` | Sign short-lived access tokens (32+ chars) |
| `JWT_REFRESH_SECRET` | Sign refresh tokens (32+ chars) |
| `ACCESS_TOKEN_TTL` | e.g. `15m` |
| `REFRESH_TOKEN_TTL_DAYS` | e.g. `30` |
| `FRONTEND_ORIGIN` | Comma-separated CORS allowlist |
| `LOVABLE_API_KEY` | Server-side key for Lovable AI Gateway |
| `LOVABLE_AI_MODEL` | Defaults to `google/gemini-3-flash-preview` |
| `SMTP_*` | Optional — emails log to console when unset |
| `GOOGLE_CLIENT_ID/SECRET/REDIRECT_URI` | Optional, OAuth stub included |

## Deploy to Render + Neon

1. Create a Postgres database in [Neon](https://neon.tech). Copy `DATABASE_URL`.
2. Create a new **Web Service** on [Render](https://render.com) from this repo, root directory `backend`.
3. Build command: `npm install && npx prisma migrate deploy && npm run build`
4. Start command: `npm start`
5. Add all env vars from `.env.example`.
6. Once deployed, set the frontend's `VITE_API_URL` to the Render URL (e.g. `https://historyversa-api.onrender.com`).

## API

Base path: `/api`

- `POST /auth/signup | signin | refresh | signout | forgot-password | reset-password`
- `GET /me`, `PATCH /me`
- `POST /demo-requests` (public), `GET /demo-requests/admin` (admin)
- `GET /chat/sessions`, `POST /chat/sessions`, `GET /chat/sessions/:id/messages`
- `POST /chat/sessions/:id/messages` — SSE stream, requires bearer token
