# Member 1 Issues — Citizen Experience & Emergency Intake (Frontend)

---

## M1-01 — Initialize Citizen PWA shell, routing & mobile-first layout (GitHub #1)
**Priority:** P0 | **Labels:** `member-1`, `frontend`, `citizen`

### Objective
Establish the foundational React + Vite + Tailwind CSS Progressive Web App (PWA) shell for citizens, enabling mobile-first navigation, offline capability, and clean integration points for SOS intake, GPS/map, and tracking modules.

### Expected Outcome
A runnable `frontend/` Vite React application with `/` (SOS Home), `/track` (Queue & Lookup), `/track/:ref` (Status Timeline), `/help` (Privacy/Consent/Help), and `*` (Not Found) routes, PWA manifest, and service worker registration.

### Scope of Work
- Initialize Vite + React + TypeScript + Tailwind CSS in `frontend/`.
- Configure `react-router-dom` with citizen routes.
- Build mobile-first `CitizenLayout` (sticky top header with online/offline badge, bottom navigation bar, error boundary).
- Configure `vite-plugin-pwa` with manifest and offline shell caching.

### Detailed Implementation Plan
1. Run `npm create vite@latest frontend -- --template react-ts` and install `react-router-dom`, `lucide-react`, `tailwindcss`, `vite-plugin-pwa`.
2. Configure `tailwind.config.js` with high-contrast emergency tokens (`critical: #DC2626`, `high: #EA580C`, `medium: #D97706`, `low: #16A34A`).
3. Create `src/apps/citizen/CitizenLayout.tsx` with a sticky header (`Rakshak SOS` + `Online`/`Offline` pill) and mobile bottom nav (`Report SOS`, `Track`, `Help`).
4. Set up `src/App.tsx` with `<BrowserRouter>` and routes for `/`, `/track`, `/track/:ref`, `/help`, and `*`.
5. Add `ErrorBoundary.tsx` and `NotFoundPage.tsx`.
6. Configure `vite-plugin-pwa` in `vite.config.ts` with `registerType: 'autoUpdate'` and app icons.

### Technical Requirements
- **Stack:** React 18+, TypeScript, Vite, Tailwind CSS, `react-router-dom` v6, `vite-plugin-pwa`.
- **Shared Contracts:** Uses base API URL from `import.meta.env.VITE_API_BASE_URL` (default `http://localhost:8000/api/v1`).

### Files and Folder Structure
- Proposed new files: `frontend/package.json`, `frontend/vite.config.ts`, `frontend/src/App.tsx`, `frontend/src/apps/citizen/CitizenLayout.tsx`, `frontend/src/apps/citizen/pages/NotFoundPage.tsx`, `frontend/src/components/ErrorBoundary.tsx`.

### UI/UX Requirements
- Mobile-first (`360px`–`430px` primary, scales cleanly to desktop).
- Minimum touch target `44x44px` for all nav items and buttons.
- High-contrast text (WCAG AA) and non-color-only status indicators.

### Edge Cases and Error Handling
- Unmatched routes render `NotFoundPage` with a prominent "Return to SOS Home" button.
- Service worker registration failure logs a warning without crashing the app.

### Dependencies
- None (foundational issue).

### Acceptance Criteria
- [ ] `npm run dev` starts the app and renders `/` without console errors.
- [ ] `npm run build` succeeds and generates `dist/manifest.webmanifest` and service worker.
- [ ] Navigating between `/`, `/track`, and `/help` works on mobile viewport (`375x667`).

### Testing Requirements
- Vitest + React Testing Library: verify routes render, `CitizenLayout` displays online/offline indicator, and `*` renders `NotFoundPage`.

### Definition of Done
- Code committed to `feature/member-1-citizen-frontend`, unit tests pass, PR reviewed.

---

## M1-02 — Build Emergency Category Selector & SOS Intake Form (GitHub #2)
**Priority:** P0 | **Labels:** `member-1`, `frontend`, `citizen`

### Objective
Provide a low-friction, mobile-first SOS form allowing citizens or bystanders to report emergencies without mandatory registration.

### Expected Outcome
A functional SOS intake form on `/` with category selection, description, optional contact/consent, and submission to `POST /api/v1/incidents`.

### Scope of Work
- Emergency category grid: `flood`, `fire`, `medical`, `landslide`, `cyclone`, `other`.
- Concise description textarea (min 10 chars, max 1000 chars).
- Optional reporter name/phone + explicit consent checkbox.
- Submit handler calling `POST /api/v1/incidents` (or queuing offline if offline).

### Detailed Implementation Plan
1. Create `src/apps/citizen/components/CategorySelector.tsx` with large icon+label cards and `aria-pressed` state.
2. Create `src/apps/citizen/pages/SosHomePage.tsx` integrating `CategorySelector`, description field, optional contact fields, and consent checkbox.
3. Implement `src/services/incidentApi.ts` with `createIncident(payload)` posting to `POST /api/v1/incidents`.
4. Handle loading state (disable button + spinner), success (navigate to `/track/:ref`), and API validation errors (`422`).

### Technical Requirements
- **API:** `POST /api/v1/incidents`
  - Request: `{ category, description, latitude, longitude, accuracy_meters?, reporter_name?, reporter_phone?, source: "web_sos" }`
  - Response (`201`): `{ id, reference_code, zone_id, status, created_at }`

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/citizen/pages/SosHomePage.tsx`, `frontend/src/apps/citizen/components/CategorySelector.tsx`, `frontend/src/services/incidentApi.ts`.

### UI/UX Requirements
- Large touch targets (`>= 64px` height for category cards).
- Clear inline validation messages; never show "Submitted" until server returns `201`.

### Edge Cases and Error Handling
- Double-tap prevention on Submit button.
- Handle `429 Too Many Requests` (rate limit) with clear retry-after message.

### Dependencies
- `M1-01` (PWA shell and routing).

### Acceptance Criteria
- [ ] All 6 emergency categories are selectable with keyboard and touch.
- [ ] Submitting without category or location shows inline validation error.
- [ ] Valid submission calls `POST /api/v1/incidents` and redirects to `/track/:ref`.

### Testing Requirements
- Vitest + RTL: test form validation, category selection, mocked `201` redirect, and `422`/`429` error display.

### Definition of Done
- Component tests pass, integrated with `M1-01` shell.

---

## M1-03 — Implement GPS Capture & Manual Map Pin Fallback (Leaflet) (GitHub #3)
**Priority:** P0 | **Labels:** `member-1`, `frontend`, `maps`

### Objective
Enable accurate incident location capture via browser Geolocation API with a reliable manual Leaflet map pin fallback when GPS is denied or inaccurate.

### Expected Outcome
A reusable `LocationPicker` component embedded in `SosHomePage` that captures GPS coordinates (`lat`, `lng`, `accuracy_meters`) or lets the user drag/click a pin on an OpenStreetMap Leaflet map.

### Scope of Work
- "Use My Current Location" button using `navigator.geolocation.getCurrentPosition`.
- Permission denied / timeout / unavailable handling.
- Interactive Leaflet map with OpenStreetMap tiles and draggable marker.
- Display selected coordinates and accuracy badge.

### Detailed Implementation Plan
1. Install `leaflet` and `@types/leaflet` (and `react-leaflet` if desired).
2. Create `src/apps/citizen/components/LocationPicker.tsx`.
3. Implement GPS capture with `{ enableHighAccuracy: true, timeout: 10000 }`.
4. On GPS failure or user toggle, render Leaflet map centered on pilot region default coordinates, allowing click-to-place or drag marker.
5. Pass `{ latitude, longitude, accuracy_meters }` up to `SosHomePage`.

### Technical Requirements
- **Libraries:** `leaflet`, OpenStreetMap tiles (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` with ODbL attribution).
- **Validation:** Latitude `[-90, 90]`, Longitude `[-180, 180]`.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/citizen/components/LocationPicker.tsx`.

### UI/UX Requirements
- Show loading spinner while acquiring GPS.
- Show clear banner if GPS permission is denied, automatically opening manual map pin mode.

### Edge Cases and Error Handling
- `navigator.geolocation` undefined (non-HTTPS or unsupported browser) -> default to manual map pin.
- Offline tile load failure -> still allow coordinate entry/pin placement.

### Dependencies
- `M1-01` (PWA shell).

### Acceptance Criteria
- [ ] Clicking "Use My Location" populates lat/lng/accuracy when permitted.
- [ ] Denying GPS permission displays a helpful message and enables manual map pin.
- [ ] Clicking/dragging the map marker updates coordinates passed to the SOS form.

### Testing Requirements
- Vitest: mock `navigator.geolocation` success and error callbacks; verify coordinate state updates.

### Definition of Done
- Integrated into `SosHomePage`, unit tests pass.

---

## M1-04 — Add Optional Photo Attachment & Client-Side Validation (GitHub #4)
**Priority:** P1 | **Labels:** `member-1`, `frontend`

### Objective
Allow citizens to attach an optional photo of the emergency while enforcing file type and size limits before upload.

### Expected Outcome
A `PhotoUploader` component in `SosHomePage` supporting camera/gallery selection, image preview, removal, and client-side validation.

### Scope of Work
- File input accepting `image/jpeg`, `image/png`, `image/webp`.
- Max file size validation (e.g., `5 MB`).
- Thumbnail preview and "Remove" button.

### Detailed Implementation Plan
1. Create `src/apps/citizen/components/PhotoUploader.tsx`.
2. Validate `file.type` and `file.size <= 5 * 1024 * 1024`.
3. Generate object URL preview (`URL.createObjectURL`) and revoke on unmount/remove.
4. Attach file to SOS submission payload (multipart/form-data or base64 per backend contract).

### Technical Requirements
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`. Max size: `5 MB`.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/citizen/components/PhotoUploader.tsx`.

### UI/UX Requirements
- Accessible file button (`capture="environment"` for mobile camera) + clear error text for oversized/invalid files.

### Edge Cases and Error Handling
- Reject `.pdf`, `.exe`, or `> 5MB` files with immediate inline error.

### Dependencies
- `M1-02` (SOS Intake Form).

### Acceptance Criteria
- [ ] Valid image shows preview and can be removed.
- [ ] Invalid file type or `> 5MB` file is rejected with an inline error.

### Testing Requirements
- Vitest: test valid image selection, oversized file rejection, and invalid MIME rejection.

### Definition of Done
- Component tests pass, integrated into `SosHomePage`.

---

## M1-05 — Implement Offline SOS Queue & Retry-Safe Synchronization (GitHub #5)
**Priority:** P1 | **Labels:** `member-1`, `frontend`, `offline`

### Objective
Ensure citizens in poor/no-connectivity disaster zones can still record an SOS locally and synchronize it safely when connectivity returns—without ever falsely showing a queued report as delivered.

### Expected Outcome
An offline queue backed by `localStorage`/IndexedDB that stores pending SOS reports with `pending` / `sent` / `failed` states and auto-retries when `navigator.onLine` becomes true.

### Scope of Work
- Generate client-side `idempotency_key` (UUID) for every SOS.
- Store failed/offline submissions in `offlineQueue.ts`.
- Listen to `window.addEventListener('online', ...)` to auto-sync.
- Manual "Retry Now" button on `/track`.

### Detailed Implementation Plan
1. Create `src/apps/citizen/services/offlineQueue.ts` with `enqueueReport`, `getQueuedReports`, `updateReportStatus`, `syncQueue`.
2. Update `SosHomePage` submit handler: if `!navigator.onLine` or network error occurs, save to queue with status `pending` and navigate to `/track` showing a clear **"Pending — Waiting for Connection"** banner.
3. On `/track`, list all queued reports with `Pending`, `Sent`, or `Failed` badges and a "Retry" button.

### Technical Requirements
- Include `idempotency_key` in `POST /api/v1/incidents` so retries never create duplicate incidents.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/citizen/services/offlineQueue.ts`, `frontend/src/apps/citizen/components/OfflineQueueList.tsx`.

### UI/UX Requirements
- **Critical Rule:** Never label a `pending` offline report as "Submitted" or "Delivered".

### Edge Cases and Error Handling
- Server `422` validation error on sync marks item `failed` with server error message instead of infinite retry.

### Dependencies
- `M1-02` (SOS Form), `M3-04` (Backend SOS API).

### Acceptance Criteria
- [ ] Submitting while offline saves report with `pending` status.
- [ ] Coming back online triggers sync and updates status to `sent` with server `reference_code`.
- [ ] Retrying the same `idempotency_key` does not create duplicate backend incidents.

### Testing Requirements
- Vitest: mock `navigator.onLine = false`, submit SOS, verify `pending` state, then mock `online` event and verify `POST` call.

### Definition of Done
- Offline queue tested and integrated with `/track`.

---

## M1-06 — Build Report Reference Display & Citizen Tracking Timeline (GitHub #6)
**Priority:** P0 | **Labels:** `member-1`, `frontend`, `integration`

### Objective
Allow citizens to view their unique report reference code after submission and track permitted incident status updates.

### Expected Outcome
`/track` (reference lookup + offline queue) and `/track/:ref` (confirmation card, copyable `reference_code`, and status timeline).

### Scope of Work
- Reference lookup form on `/track`.
- Fetch `GET /api/v1/incidents/track/{ref}` on `/track/:ref`.
- Display status timeline (`Submitted` → `Received` → `Under Review` → `Verified` → `Assigned` → `In Progress` → `Resolved`).

### Detailed Implementation Plan
1. Create `src/apps/citizen/pages/TrackLookupPage.tsx` (`/track`) with reference input and `OfflineQueueList`.
2. Create `src/apps/citizen/pages/TrackDetailPage.tsx` (`/track/:ref`) fetching `GET /api/v1/incidents/track/{ref}`.
3. Display copy-to-clipboard button for `reference_code`, current status badge, zone name, and chronological `updates[]` timeline.

### Technical Requirements
- **API:** `GET /api/v1/incidents/track/{reference_code}`
  - Response (`200`): `{ reference_code, category, status, zone_name, created_at, updates: [{ new_status, note, created_at }] }`

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/citizen/pages/TrackLookupPage.tsx`, `frontend/src/apps/citizen/pages/TrackDetailPage.tsx`, `frontend/src/apps/citizen/components/StatusTimeline.tsx`.

### UI/UX Requirements
- Clear loading skeleton, `404` "Reference not found" empty state, and auto-refresh/manual refresh button.

### Edge Cases and Error Handling
- Invalid or unknown `reference_code` displays a friendly `404` message without crashing.

### Dependencies
- `M3-04` (SOS API), `M3-05` (Incident tracking endpoint).

### Acceptance Criteria
- [ ] Entering a valid `reference_code` displays the incident's current status and update timeline.
- [ ] Unknown `reference_code` shows a clear "Not Found" state.

### Testing Requirements
- Vitest + RTL: test `200` timeline rendering and `404` error handling.

### Definition of Done
- Integrated with Member 3 backend APIs; tests pass.

---

## M1-07 — Citizen PWA Accessibility, Responsive & Vitest Suite (GitHub #7)
**Priority:** P1 | **Labels:** `member-1`, `testing`

### Objective
Verify that the entire Citizen PWA meets mobile-first responsiveness, WCAG AA accessibility, and automated test coverage requirements.

### Expected Outcome
Passing Vitest suite covering all Citizen PWA pages/components, keyboard navigation, and mobile viewport checks.

### Scope of Work
- Audit contrast, `aria-label`s, focus management, and non-color-only status badges.
- Verify `360px`–`1280px` responsive layouts.
- Consolidate unit and integration tests.

### Detailed Implementation Plan
1. Run accessibility audit (keyboard-only tabbing through `SosHomePage`, `LocationPicker`, `TrackDetailPage`).
2. Add missing `aria-live="polite"` regions for status/error announcements.
3. Ensure `npm test` runs all Citizen PWA tests cleanly.

### Technical Requirements
- Vitest, `@testing-library/react`, `@testing-library/jest-dom`.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/citizen/__tests__/*.test.tsx`.

### UI/UX Requirements
- Every status badge includes text + icon, never color alone.

### Edge Cases and Error Handling
- Screen reader announces form validation errors and offline queue state changes.

### Dependencies
- `M1-06` (all Citizen pages implemented).

### Acceptance Criteria
- [ ] `npm test` passes 100% of Citizen PWA tests.
- [ ] Full SOS-to-Track flow is keyboard-navigable.

### Testing Requirements
- Full Vitest suite execution with zero failures.

### Definition of Done
- All M1 issues verified, tests passing, ready for Milestone 2/6 integration.
