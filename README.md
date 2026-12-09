# MONSOONWATCH

Predict. Prepare. Protect.

React + TypeScript + Vite emergency intelligence prototype. This repository contains a citizen portal, demonstration data, heuristic hazard scoring, a configurable cascade graph and a demo responder command center.

## Start

```bash
npm ci
cp .env.example .env
npm run dev
```


## Incident persistence and multi-device sync

The app defaults to demo mode (`VITE_DEMO_MODE=true`). Demo incidents persist in this browser and synchronize between tabs on the same browser origin, but they are not sent to emergency services or shared across devices.

To enable shared incident storage and live responder updates:

1. Create a Supabase project and run the SQL in `supabase_schema.sql` in the Supabase SQL Editor.
2. In Supabase Authentication, create responder accounts with email/password. Copy each user's UUID from the Auth users page.
3. Add each approved responder to `public.responder_profiles`, for example: `insert into public.responder_profiles (user_id, role, display_name) values ('AUTH-USER-UUID', 'commander', 'Duty Commander');`. Do not expose the service-role key in the browser.
4. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_DEMO_MODE=false`. Use only the Supabase project URL and publishable/anon key in the frontend.
5. Restart the Vite dev server or rebuild/redeploy the app.

In production mode, citizen incident/SOS submissions are inserted into Supabase. Only authenticated users listed in `responder_profiles` can read incident records or update them; Realtime broadcasts changes to authorized responder sessions. If the database insert fails, the citizen form shows an error instead of displaying a success confirmation. The SQL does not configure emergency dispatch, SMS, push notifications, or official agency integration. There is also no offline retry queue in this version: if the server is unreachable, the form reports that the incident was not saved. Configure and validate these separately before any real-world use.

## Optional services

- Supabase: configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`.
- Python prediction service: see `ml_service/requirements.txt`; run with `uvicorn main:app --reload --port 8000` from `ml_service`.

The app runs without Supabase and uses clearly labelled demonstration data. Do not treat demo shelters, GPS, incident records, cascade windows or heuristic scores as official information or validated forecasts.

See [IMPLEMENTATION_AUDIT.md](./IMPLEMENTATION_AUDIT.md) for verified build status, limitations and production-readiness gaps.
