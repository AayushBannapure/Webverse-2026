# MONSOONWATCH — Citizen UX Redesign

## Design decision
The citizen experience is now help-first rather than dashboard-first. The landing page is designed for a person who may be stressed, using a phone, and unfamiliar with emergency technology.

## What changed
- Replaced the horizontal multi-link citizen navigation with a single, clearly labelled Menu control.
- Moved reporting, report tracking, shelter directory, map, safety guidance, and responder access into a slide-in navigation drawer.
- Kept language selection visible in the header.
- Made emergency assistance the primary action on the home page.
- Added a direct `tel:112` emergency-call action for India.
- Kept shelter discovery as a secondary, clearly named action.
- Removed technical prediction cards and telemetry-heavy dashboard content from the citizen landing page.
- Reduced the home page to emergency help, emergency calling, safe-place discovery, current public alerts, and concise navigation guidance.
- Added Escape-key support and accessible labels for the navigation drawer.
- Moved demo controls out of the normal citizen home view and into the menu, with a clear demo-only label.

## Citizen home hierarchy
1. Emergency assistance / SOS
2. Call 112
3. Find a safe place
4. Current public alerts
5. Secondary functions inside Menu

## Important safety boundary
MonsoonWatch is not an emergency dispatch service. The citizen interface explicitly advises users to call 112 when someone is in immediate danger. The app must not claim that an SOS has dispatched emergency services unless a real authorized dispatch integration confirms it.

## Verification
- TypeScript project build (`tsc -b`) completed successfully after the UI changes.
- Vite production bundling could not be completed in this Linux validation environment because the supplied dependency tree is missing the optional `@rollup/rollup-linux-x64-gnu` package. This is an environment/dependency installation issue, not a reported source compilation error.
- Reinstall dependencies on the development machine with `npm ci`, then run `npm run build`.
