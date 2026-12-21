# 04 — Five-Member Module Division

## Allocation Validation
The initial 5-member allocation from the blueprint is **validated and retained**:
- **Member 1:** Citizen Experience & Emergency Intake (Frontend)
- **Member 2:** Operator Command Centre & Rescue Team UI (Frontend)
- **Member 3:** Core Backend, Authentication & Incident Management (Backend)
- **Member 4:** Operations Backend, Resources, Dispatch & Real-Time (Backend)
- **Member 5:** AI Service & Intelligence Integration (AI/ML)

---

## Member 1 — Citizen Experience & Emergency Intake
- **Owns:** `frontend/src/apps/citizen/*`, Citizen PWA manifest/offline queue, SOS intake & tracking pages.
- **Does Not Own:** Operator/Supervisor/Rescue pages, backend APIs, or database schemas.
- **Key Features:** SOS home, emergency category selector, GPS capture + manual map pin fallback, description & optional photo upload, offline IndexedDB/localStorage queue with explicit `pending`/`sent`/`failed` states, unique reference display, citizen tracking timeline.
- **Dependencies:** Consumes `POST /api/v1/incidents`, `GET /api/v1/incidents/track/{ref}` from Member 3.
- **Deliverable:** Citizen can submit SOS (online or queued offline), receive server acknowledgement, and track permitted status updates.
- **Testing:** Component tests (Vitest/RTL), offline queue retry tests, mobile responsive checks.

## Member 2 — Operator Command Centre
- **Owns:** `frontend/src/apps/operator/*`, `frontend/src/apps/supervisor/*`, `frontend/src/apps/rescue/*`, shared map/chart components.
- **Does Not Own:** Citizen SOS intake, backend business logic, or AI algorithms.
- **Key Features:** Command Centre dashboard (KPIs, critical queue, live map, zone filters), Incident List/Details/Verification/Merge, AI Risk Assessment & Override UI, Resource Recommendation & Route Planning UI, Dispatch Approval modal, Rescue Team Mission PWA, Hospital/Facility & Analytics pages, Supervisor Admin pages, WebSocket live updates.
- **Dependencies:** Consumes Member 3 (Auth, Incidents, Zones), Member 4 (Resources, Hospitals, Routes, Dispatches, WebSockets), Member 5 outputs (via Backend).
- **Deliverable:** Operator monitors incidents, reviews AI & route recommendations, and approves dispatch; Rescue Team updates mission status in real time.
- **Testing:** Component tests, RBAC route guard tests, E2E Playwright/Cypress scenarios.

## Member 3 — Core Backend, Authentication & Incident Management
- **Owns:** `backend/app/core/*`, `backend/app/auth/*`, `backend/app/incidents/*`, `backend/app/zones/*`, `backend/app/audit/*`, core Alembic migrations.
- **Does Not Own:** Operational dispatch/resource/hospital/route logic (Member 4) or AI models (Member 5).
- **Key Features:** FastAPI app skeleton, JWT Auth & RBAC (`citizen`, `operator`, `rescue_team`, `supervisor`), User management, Citizen SOS endpoint (rate-limited, idempotent), GPS-to-zone polygon/bbox assignment, Incident CRUD/filtering/status transitions/duplicate linking, Evidence upload handling, Core audit logging.
- **Dependencies:** Calls Member 5 `POST /ai/v1/assess-risk` on incident creation; provides Auth/Incident/Zone contracts to Members 1, 2, 4.
- **Deliverable:** Secure, tested FastAPI core that accepts SOS reports, assigns zones, persists incidents, and enforces RBAC.
- **Testing:** Pytest unit, API, RBAC permission, and zone-lookup tests.

## Member 4 — Operations Backend, Resources, Dispatch & Real-Time
- **Owns:** `backend/app/resources/*`, `backend/app/hospitals/*`, `backend/app/dispatches/*`, `backend/app/routes/*`, `backend/app/realtime/*`, operational Alembic migrations.
- **Does Not Own:** Auth/RBAC or Incident intake (Member 3), AI model internals (Member 5).
- **Key Features:** Rescue team & resource registry, capability/availability management, Hospital capacity/status with source & timestamp, Resource recommendation orchestration (calling Member 5), Route planning via OSRM + `road_conditions` hazard overlay, Human-approved Dispatch creation, Team-only mission status updates, WebSocket gateway + Redis Pub/Sub fan-out.
- **Dependencies:** Consumes Member 3 Auth/Incident/Zone contracts and Member 5 `POST /ai/v1/recommend-resources`.
- **Deliverable:** Operator-approved dispatches are assigned to eligible teams, updated in real time, and broadcast to authorized clients.
- **Testing:** Pytest API, permission, WebSocket auth/fan-out, and dispatch lifecycle tests.

## Member 5 — AI Service & Intelligence Integration
- **Owns:** `ai-service/*` (FastAPI/Python AI service), model/rule definitions, schemas, validation, and AI test suite.
- **Does Not Own:** Backend business rules, database migrations, or frontend UI.
- **Key Features:** Risk Assessment engine (score 0–100, band, contributing factors, confidence/data-quality), Escalation Prediction (horizon, uncertainty, rules-based fallback), Resource Recommendation ranking (capability, ETA, workload, zone coverage), Input/output Pydantic validation, model version tracking, synthetic labelled test fixtures.
- **Dependencies:** Provides `/ai/v1/assess-risk`, `/ai/v1/predict-escalation`, `/ai/v1/recommend-resources` to Members 3 & 4.
- **Deliverable:** Standalone, documented, tested AI service callable by the backend with deterministic fallbacks and explainable outputs.
- **Testing:** Pytest unit, contract schema, edge-case/missing-data, and integration tests.
