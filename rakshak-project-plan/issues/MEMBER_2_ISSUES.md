# Member 2 Issues — Operator Command Centre & Rescue UI (Frontend)

---

## M2-01 — Build Operator Auth, RBAC Route Guards & Dark-Mode Shell (GitHub #8)
**Priority:** P0 | **Labels:** `member-2`, `frontend`, `auth`

### Objective
Establish the authenticated, role-protected Operator/Supervisor/Rescue-Team frontend shell using the dark-mode emergency-operations design system.

### Expected Outcome
Login page (`/login`), JWT auth context, RBAC route guards (`operator`, `supervisor`, `rescue_team`), and dark-mode `OperatorLayout` with top navigation, connection status indicator, and role-based menu items.

### Scope of Work
- `AuthContext` storing JWT token, user profile, and role.
- `ProtectedRoute` component redirecting unauthenticated users to `/login` and unauthorized roles to `/unauthorized`.
- `OperatorLayout` matching reference screenshots (dark slate background, top nav for Command Centre, Live Map, Resources, AI Triage, Hospitals, Analytics, Admin).

### Detailed Implementation Plan
1. Create `src/context/AuthContext.tsx` calling `POST /api/v1/auth/login` and `GET /api/v1/auth/me`.
2. Create `src/components/ProtectedRoute.tsx` accepting `allowedRoles: Role[]`.
3. Create `src/apps/operator/pages/LoginPage.tsx` with email/password form and error handling.
4. Create `src/apps/operator/OperatorLayout.tsx` with dark-mode top bar, role badge, WebSocket connection pill, and `<Outlet />`.

### Technical Requirements
- **API:** `POST /api/v1/auth/login`, `GET /api/v1/auth/me`.
- **Roles:** `operator`, `supervisor`, `rescue_team`.

### Files and Folder Structure
- Proposed new files: `frontend/src/context/AuthContext.tsx`, `frontend/src/components/ProtectedRoute.tsx`, `frontend/src/apps/operator/OperatorLayout.tsx`, `frontend/src/apps/operator/pages/LoginPage.tsx`.

### UI/UX Requirements
- Dark-mode command centre palette (`#0B1120` background, `#1E293B` cards, high-contrast text).

### Edge Cases and Error Handling
- Expired JWT (`401`) clears session and redirects to `/login` with "Session expired" notice.

### Dependencies
- `M3-02` (Backend JWT Auth & RBAC).

### Acceptance Criteria
- [ ] Logging in as `operator` redirects to `/operator/command`.
- [ ] Logging in as `rescue_team` redirects to `/rescue/missions` and blocks `/operator/*`.
- [ ] `operator` cannot access `/admin` (only `supervisor`).

### Testing Requirements
- Vitest + RTL: test `ProtectedRoute` role enforcement and `LoginPage` form submission.

### Definition of Done
- Auth shell and RBAC guards tested and merged.

---

## M2-02 — Implement Command Centre Dashboard (KPIs, Queue, Live Map) (GitHub #9)
**Priority:** P0 | **Labels:** `member-2`, `frontend`, `operator`

### Objective
Build the central 3-column Operator Command Centre (`/operator/command`) combining KPIs, filterable incident queue, and live Leaflet map.

### Expected Outcome
A desktop-first Command Centre matching the `Emergency Command Center` reference screenshot, displaying live incidents, zone filters, and layer toggles.

### Scope of Work
- Top KPI bar (Active Incidents, Critical Count, Available Teams, Dispatches in Progress).
- Left panel: Filterable Incident Queue (by Zone, Status, Category, Priority, Search).
- Center panel: Leaflet Live Map with incident markers (color + icon by severity), zone boundaries, and layer toggle controls.
- Right panel: Quick Triage/Selected Incident summary.

### Detailed Implementation Plan
1. Create `src/apps/operator/pages/CommandCentrePage.tsx` with 3-column responsive grid.
2. Fetch `GET /api/v1/incidents` and `GET /api/v1/zones` on mount and filter change.
3. Build `IncidentQueue.tsx` with severity badges (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`—text + color).
4. Build `LiveMap.tsx` using Leaflet with OpenStreetMap/dark tiles, GeoJSON zone polygons, and clickable incident markers.

### Technical Requirements
- **APIs:** `GET /api/v1/incidents`, `GET /api/v1/zones`.
- **Libraries:** `leaflet`, `lucide-react`.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/operator/pages/CommandCentrePage.tsx`, `frontend/src/apps/operator/components/IncidentQueue.tsx`, `frontend/src/apps/operator/components/LiveMap.tsx`, `frontend/src/apps/operator/components/KPICards.tsx`.

### UI/UX Requirements
- Clicking an incident in the queue pans/highlights it on the map and opens it in the right triage panel.
- Include loading skeletons and empty-queue states.

### Edge Cases and Error Handling
- Handle API failure with retry banner; handle 0 incidents gracefully.

### Dependencies
- `M2-01` (Operator shell), `M3-05` (Incident list & zone APIs).

### Acceptance Criteria
- [ ] Zone, status, and priority filters update both the queue and map markers.
- [ ] Severity is always communicated with text label + color, never color alone.

### Testing Requirements
- Vitest + RTL: test filter state changes and incident selection synchronization.

### Definition of Done
- Command Centre renders real backend incidents and zones.

---

## M2-03 — Build Incident Details Modal, Verification & Duplicate Merge UI (GitHub #10)
**Priority:** P0 | **Labels:** `member-2`, `frontend`, `operator`

### Objective
Enable operators to inspect full incident details, verify/reject reports, transition statuses, and link duplicate reports.

### Expected Outcome
An `IncidentDetailModal` (matching the `GINA` Incident Report reference) with evidence viewer, status timeline, verification actions, and duplicate merge selector.

### Scope of Work
- Display incident summary, coordinates, zone, permission-limited reporter info, and evidence photo.
- Action buttons: Verify, Reject (with reason), Mark Unable to Verify, Link as Duplicate, Update Status.
- Chronological `incident_updates` timeline.

### Detailed Implementation Plan
1. Create `src/apps/operator/components/IncidentDetailModal.tsx` fetching `GET /api/v1/incidents/{id}`.
2. Add status transition controls calling `PATCH /api/v1/incidents/{id}`.
3. Add Duplicate Merge modal/dropdown to link `duplicate_of_id` with reason.

### Technical Requirements
- **APIs:** `GET /api/v1/incidents/{id}`, `PATCH /api/v1/incidents/{id}`.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/operator/components/IncidentDetailModal.tsx`.

### UI/UX Requirements
- Require a non-empty `note`/`reason` when rejecting or merging duplicates.

### Edge Cases and Error Handling
- Display `409 Conflict` or `422` invalid transition errors inline.

### Dependencies
- `M2-02` (Command Centre), `M3-05` (Incident detail/update APIs).

### Acceptance Criteria
- [ ] Operator can verify an incident and see the new status in the timeline immediately.
- [ ] Rejecting without a reason is blocked by validation.

### Testing Requirements
- Vitest + RTL: test status update `PATCH` call and validation on reject/merge.

### Definition of Done
- Integrated into Command Centre and Incident List.

---

## M2-04 — Implement AI Risk Assessment & Operator Override Panel (GitHub #11)
**Priority:** P0 | **Labels:** `member-2`, `frontend`, `ai-ui`

### Objective
Surface explainable AI risk assessments and escalation indicators to operators, while preserving human control via an audited override workflow.

### Expected Outcome
An `AIRiskPanel` component (and `/operator/ai-triage` view matching `Sentinel Dispatch`) showing risk score (0–100), band, contributing factors, confidence, data gaps, and an Override modal.

### Scope of Work
- Display `score`, `level`, `factors[]`, `confidence`, `data_gaps[]`, and `model_version`.
- Display escalation forecast with horizon and uncertainty.
- "Override Risk Level" button requiring a new level and mandatory `override_reason`.

### Detailed Implementation Plan
1. Create `src/apps/operator/components/AIRiskPanel.tsx`.
2. Render contributing factors as chips/list and highlight `data_gaps` in an amber warning box.
3. Add `OverrideRiskModal` calling `PATCH /api/v1/incidents/{id}` (or dedicated override endpoint) with `override_reason`.

### Technical Requirements
- **Data:** `risk_assessments` object from `GET /api/v1/incidents/{id}`.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/operator/components/AIRiskPanel.tsx`, `frontend/src/apps/operator/pages/AITriagePage.tsx`.

### UI/UX Requirements
- Clearly distinguish AI forecasts from verified facts.

### Edge Cases and Error Handling
- If AI assessment is missing/fallback, show "Rules-based fallback active" badge.

### Dependencies
- `M2-03` (Incident Details), `M5-02` (AI Risk Assessment).

### Acceptance Criteria
- [ ] Risk score, band, factors, and model version render accurately.
- [ ] Operator can override risk level only when providing a reason.

### Testing Requirements
- Vitest + RTL: test rendering of factors/data gaps and override form submission.

### Definition of Done
- Integrated into Incident Details and AI Triage page.

---

## M2-05 — Build Resource Recommendation, Route Warnings & Dispatch Approval UI (GitHub #12)
**Priority:** P0 | **Labels:** `member-2`, `frontend`, `dispatch`

### Objective
Enable operators to review AI-ranked rescue teams, inspect route alternatives with road/hazard warnings, and explicitly approve dispatches.

### Expected Outcome
A Dispatch & Routing workflow (`/operator/dispatch`, `/operator/routes` matching `MAGNER` & `Smart Mobility` screenshots) where operators select a team, optional hospital, review route warnings, and click "Approve Dispatch".

### Scope of Work
- Fetch `GET /api/v1/incidents/{id}/recommendations` and render ranked team cards (capability, ETA, distance, AI reasons).
- Fetch `POST /api/v1/routes/plan` and render route polylines on Leaflet + `UNPASSABLE` / `FLOOD ALERT` warning banners.
- Explicit "Approve Dispatch" button calling `POST /api/v1/dispatches`.

### Detailed Implementation Plan
1. Create `src/apps/operator/components/ResourceRecommendationList.tsx`.
2. Create `src/apps/operator/components/RoutePlannerPanel.tsx` rendering OSRM geometry and `warnings[]`.
3. Create `src/apps/operator/components/DispatchApprovalModal.tsx` with team + hospital selector and confirmation button.

### Technical Requirements
- **APIs:** `GET /api/v1/incidents/{id}/recommendations`, `POST /api/v1/routes/plan`, `POST /api/v1/dispatches`.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/operator/components/ResourceRecommendationList.tsx`, `frontend/src/apps/operator/components/RoutePlannerPanel.tsx`, `frontend/src/apps/operator/components/DispatchApprovalModal.tsx`.

### UI/UX Requirements
- Never auto-dispatch; require explicit operator confirmation.
- Show `source` and `calculated_at` on routes.

### Edge Cases and Error Handling
- If routing provider fails, show fallback straight-line distance warning and allow manual dispatch.

### Dependencies
- `M2-02`, `M4-03` (Recommendations API), `M4-04` (Route Planning API).

### Acceptance Criteria
- [ ] Ranked teams display AI reasons and ETA.
- [ ] Hazard warnings display prominently on affected routes.
- [ ] Clicking "Approve Dispatch" creates a dispatch and updates UI.

### Testing Requirements
- Vitest + RTL: test team selection, route warning display, and `POST /api/v1/dispatches`.

### Definition of Done
- End-to-end dispatch approval works against Member 4 backend.

---

## M2-06 — Build Rescue Team Mobile Mission PWA (`/rescue/missions`) (GitHub #13)
**Priority:** P0 | **Labels:** `member-2`, `frontend`, `rescue`

### Objective
Provide rescue teams with a mobile-first mission interface to receive assignments, view hazard warnings, and update mission status in real time.

### Expected Outcome
`/rescue/missions` page with availability toggle, active mission card, navigation handoff link, one-tap status buttons, and field report/backup request form.

### Scope of Work
- Fetch `GET /api/v1/teams/me/missions`.
- One-tap status progression: `Acknowledge` → `En Route` → `Arrived` → `In Progress` → `Completed`.
- Display route warnings and target hospital.
- Last-synced timestamp for low-bandwidth awareness.

### Detailed Implementation Plan
1. Create `src/apps/rescue/pages/RescueMissionsPage.tsx`.
2. Implement status action buttons calling `PATCH /api/v1/dispatches/{id}/status`.
3. Add external Google Maps / OSM navigation deep link for the incident coordinates.

### Technical Requirements
- **APIs:** `GET /api/v1/teams/me/missions`, `PATCH /api/v1/dispatches/{id}/status`.

### Files and Folder Structure
- Proposed new files: `frontend/src/apps/rescue/pages/RescueMissionsPage.tsx`, `frontend/src/apps/rescue/components/MissionCard.tsx`.

### UI/UX Requirements
- Large touch targets (`>= 48px`) for gloved/field use.

### Edge Cases and Error Handling
- Disable invalid status jumps; show clear error if network request fails.

### Dependencies
- `M2-01` (Auth), `M4-05` (Mission Status API).

### Acceptance Criteria
- [ ] Rescue team sees assigned missions and can progress status from `assigned` to `completed`.

### Testing Requirements
- Vitest + RTL: test mission rendering and status progression `PATCH` calls.

### Definition of Done
- Tested on mobile viewport against Member 4 APIs.

---

## M2-07 — Build Hospitals, Analytics & Supervisor Admin Pages + WS Live Updates (GitHub #14)
**Priority:** P1 | **Labels:** `member-2`, `frontend`, `realtime`

### Objective
Complete the remaining Operator/Supervisor pages (Hospitals, Analytics, Admin) and connect the entire frontend to `/ws/v1/operations` for real-time updates.

### Expected Outcome
- `/operator/hospitals` showing facility list, capabilities, and `DEMO/SIMULATED` capacity with timestamps.
- `/operator/analytics` showing zone workload and incident trends.
- `/admin` (Supervisor-only) for user/zone/audit-log management.
- `useOperationsWebSocket` hook updating Command Centre and Rescue UI live.

### Scope of Work
- WebSocket client with auto-reconnect and JWT query param.
- Hospitals page, Analytics page, Supervisor Admin page.

### Detailed Implementation Plan
1. Create `src/hooks/useOperationsWebSocket.ts` connecting to `ws://.../ws/v1/operations?token=<JWT>`.
2. Dispatch incoming `incident.created`, `incident.updated`, `dispatch.created`, `dispatch.updated` events to React state.
3. Build `HospitalsPage.tsx`, `AnalyticsPage.tsx`, and `AdminPage.tsx`.

### Technical Requirements
- **WebSocket:** `/ws/v1/operations`
- **APIs:** `GET /api/v1/hospitals`, `GET /api/v1/incidents`, `GET /api/v1/zones`.

### Files and Folder Structure
- Proposed new files: `frontend/src/hooks/useOperationsWebSocket.ts`, `frontend/src/apps/operator/pages/HospitalsPage.tsx`, `frontend/src/apps/operator/pages/AnalyticsPage.tsx`, `frontend/src/apps/supervisor/pages/AdminPage.tsx`.

### UI/UX Requirements
- Show `Connected` / `Reconnecting` pill in `OperatorLayout`.
- Label simulated hospital capacity clearly as `DEMO/SIMULATED`.

### Edge Cases and Error Handling
- Exponential backoff on WebSocket disconnect.

### Dependencies
- `M2-02`, `M4-06` (WebSocket Gateway).

### Acceptance Criteria
- [ ] New SOS appears on Command Centre without page refresh.
- [ ] Rescue team status update reflects live on Operator Dashboard.

### Testing Requirements
- Vitest: mock WebSocket messages and verify state updates; verify `/admin` blocks non-supervisors.

### Definition of Done
- All M2 pages complete, WebSocket live updates verified.
