# MONSOONWATCH — implementation status after review

## What was added in this pass

- Added the missing React entry point and browser routes (`src/main.tsx`).
- Connected the existing citizen landing, map and incident-report pages.
- Added citizen pages for browser-local report tracking, shelter directory and hazard-specific safety instructions.
- Added a dark responder command center with shared-store views for overview, incident triage, priority/status changes, internal notes, resource allocation/release, rescue-team status, cascade inspection, prediction explanations, vulnerability ranking, hazard-zone review and shelter occupancy/status.
- Added run/reset demonstration controls in the command center.
- Fixed TypeScript/configuration issues: Vite environment types, Vite alias configuration and unused import.
- Removed unsupported flood impact arrival-time estimates from the heuristic model. The current engine now explicitly reports `Impact time unavailable` and `probability: null`; its index is labelled uncalibrated rather than presenting it as a probability.

## Verification performed

- `tsc -b`: PASS.
- Vite production build: NOT VERIFIED in this Linux review environment. The uploaded `node_modules` does not contain Rollup's Linux optional native package (`@rollup/rollup-linux-x64-gnu`); an attempt to install it timed out. This is an environment/dependency-bundle issue, not a TypeScript error. Run `npm ci` on the development machine, then `npm run build`.
- Vitest: NOT RUN successfully for the same missing Rollup native package. No test files were present in the supplied source tree.
- No browser-based end-to-end test was performed.

## Still incomplete — do not present as production-ready

1. **Authentication/authorization:** responder access is currently demo-oriented; the Zustand store starts with responder authentication enabled. Implement real Supabase Auth, role provisioning, route guards and server-side authorization before deployment.
2. **Database privacy:** the supplied SQL migration includes a broad public incident read policy. Incident descriptions and precise citizen coordinates must not be publicly readable. Replace with owner-scoped citizen reads and responder-only operational reads; review every RLS policy before using real citizen data.
3. **Persistence and realtime:** most UI actions update Zustand/local browser state; not all mutations are persisted to Supabase or synchronized through Realtime.
4. **Image upload:** the report form's image path is not a complete secured Supabase Storage upload workflow.
5. **Public data:** Open-Meteo and USGS are integrated; IMD, CWC, Bhuvan, NASA GPM and authoritative local shelter/road closure feeds are not integrated. A failed weather fetch intentionally returns labelled demonstration data.
6. **Forecast validity:** the flood engine is a transparent heuristic/susceptibility score, not a calibrated probability model. It does not produce a defensible area-specific time-to-impact estimate. Do not use it for real emergency decisions.
7. **Cascade estimates:** cascade graph paths and illustrative windows are scenario logic, not empirically calibrated probabilities or event arrival predictions.
8. **Routing:** shelter pages link to OpenStreetMap coordinates but do not calculate verified safe evacuation routes or avoid live road closures. Do not describe the links as safe routing.
9. **Multilingual completion:** existing translation dictionaries and citizen shell support English/Hindi/Marathi, but the newly added responder and some supporting page content remains English-only. Critical safety translations need human review.
10. **Rescue tracking:** the current team records are demo/manual data. There is no authorized GPS device integration or real-time tracking backend.
11. **Model insights:** no historical validation dataset, feature-importance report, calibrated evaluation metrics or prediction-vs-observation analysis is included. The interface deliberately avoids inventing model accuracy.
12. **Testing/accessibility:** add unit tests, integration tests, keyboard/screen-reader review, WCAG 2.2 AA checks, mobile browser testing and a full end-to-end demo rehearsal.

## Run locally

```bash
npm ci
cp .env.example .env
npm run dev
```

Optional ML service:

```bash
cd ml_service
python -m venv .venv
# activate the virtual environment
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

For a production build, run `npm run build` after `npm ci` completes successfully.

## Safety and demo integrity

All bundled shelters/resources/incident seed records are demonstration records. Check `verificationStatus`, `isSimulated` and provenance before displaying any information. MonsoonWatch is not an emergency dispatch service; users must follow official authorities and verified emergency channels.
