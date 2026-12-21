# Member 3 Issues — Core Backend, Authentication & Incident Management

---

## M3-01 — Initialize FastAPI Modular Monolith, Config & Core MySQL Migrations (GitHub #15)
**Priority:** P0 | **Labels:** `member-3`, `backend`, `database`

### Objective
Establish the FastAPI backend foundation, standardized error/pagination conventions, SQLAlchemy 2.0 + Alembic setup, and core MySQL tables.

### Expected Outcome
A runnable `backend/` FastAPI service with `/health`, standardized JSON error handler, `.env.example`, and initial Alembic migration creating `users`, `regions`, `zones`, `incidents`, `incident_updates`, `risk_assessments`, and `audit_logs`.

### Scope of Work
- Project structure (`app/core/`, `app/auth/`, `app/incidents/`, `app/zones/`, `app/audit/`).
- Pydantic `Settings` loading `DATABASE_URL`, `JWT_SECRET`, `AI_SERVICE_URL`, `REDIS_URL`.
- Global exception handlers returning `{ "error": { "code", "message", "details" } }`.
- Initial Alembic migration for Member 3 owned tables.

### Detailed Implementation Plan
1. Create `backend/requirements.txt` (`fastapi`, `uvicorn[standard]`, `sqlalchemy`, `pymysql`, `alembic`, `pydantic-settings`, `python-jose[cryptography]`, `passlib[bcrypt]`, `httpx`, `shapely`, `pytest`).
2. Create `backend/app/core/config.py` and `backend/app/core/database.py` (SQLAlchemy engine + `SessionLocal` + `get_db`).
3. Create `backend/app/main.py` with CORS, `/health`, and custom exception handlers.
4. Define SQLAlchemy models and run `alembic revision --autogenerate -m "core_schema"`.

### Technical Requirements
- **Stack:** Python 3.11+, FastAPI, SQLAlchemy 2.0, Alembic, MySQL 8.0.
- **Timestamps:** All `DATETIME(6)` stored in UTC.

### Files and Folder Structure
- Proposed new files: `backend/requirements.txt`, `backend/.env.example`, `backend/alembic.ini`, `backend/app/main.py`, `backend/app/core/config.py`, `backend/app/core/database.py`.

### Edge Cases and Error Handling
- Return `503` on `/health` if MySQL connection fails.

### Dependencies
- None (foundational backend issue).

### Acceptance Criteria
- [ ] `alembic upgrade head` creates all 7 core tables in MySQL without errors.
- [ ] `GET /health` returns `200 OK`.

### Testing Requirements
- Pytest: verify `/health` and global `422` validation error format.

### Definition of Done
- Core skeleton merged to `develop` so Member 4 can add operational migrations.

---

## M3-02 — Implement JWT Authentication & RBAC (GitHub #16)
**Priority:** P0 | **Labels:** `member-3`, `backend`, `auth`

### Objective
Secure the platform with password hashing, JWT token issuance, and mandatory backend Role-Based Access Control (RBAC).

### Expected Outcome
`POST /api/v1/auth/login`, `GET /api/v1/auth/me`, and reusable FastAPI dependencies (`get_current_user`, `require_roles([...])`).

### Scope of Work
- Bcrypt password hashing (`passlib`).
- JWT access token generation/verification (`python-jose`).
- Roles: `citizen`, `operator`, `rescue_team`, `supervisor`.

### Detailed Implementation Plan
1. Create `backend/app/auth/security.py` (`hash_password`, `verify_password`, `create_access_token`, `decode_token`).
2. Create `backend/app/auth/dependencies.py` with `get_current_user` and `require_roles(*roles)`.
3. Create `backend/app/auth/router.py` with `POST /api/v1/auth/login` and `GET /api/v1/auth/me`.

### Technical Requirements
- **Endpoints:** `POST /api/v1/auth/login` (returns `access_token`, `token_type`, `user`), `GET /api/v1/auth/me`.

### Files and Folder Structure
- Proposed new files: `backend/app/auth/security.py`, `backend/app/auth/dependencies.py`, `backend/app/auth/router.py`.

### Edge Cases and Error Handling
- Inactive user (`is_active=False`) -> `403 Forbidden`.
- Invalid/expired JWT -> `401 Unauthorized`.

### Dependencies
- `M3-01` (Core FastAPI & `users` table).

### Acceptance Criteria
- [ ] Valid credentials return JWT; invalid credentials return `401`.
- [ ] `require_roles("supervisor")` rejects `operator` and `citizen` with `403`.

### Testing Requirements
- Pytest: test login success/failure, expired token, and role-guard `403` enforcement.

### Definition of Done
- Auth dependencies exported for Member 3 and Member 4 routers.

---

## M3-03 — Implement Zone Management & GPS-to-Zone Polygon Lookup (GitHub #17)
**Priority:** P0 | **Labels:** `member-3`, `backend`, `zones`

### Objective
Divide the pilot region into 3–5 operational zones and automatically assign incoming SOS coordinates to the matching zone.

### Expected Outcome
`GET /api/v1/zones` endpoint and `assign_zone(lat, lng, db)` service using `shapely` point-in-polygon lookup.

### Scope of Work
- Store `regions` and `zones` with `boundary_geojson`.
- Point-in-polygon lookup (`shapely.geometry.Point(lng, lat)`).
- Fallback to nearest zone or `unassigned` flag if outside pilot boundary.

### Detailed Implementation Plan
1. Create `backend/app/zones/service.py` with `find_zone_for_coordinates(lat, lng, db)`.
2. Create `backend/app/zones/router.py` with `GET /api/v1/zones` (and `POST /api/v1/zones` for `supervisor`).
3. Seed 4–5 pilot zones in `backend/app/core/seed_zones.py`.

### Technical Requirements
- **Library:** `shapely` for GeoJSON polygon containment.
- **Endpoint:** `GET /api/v1/zones`.

### Files and Folder Structure
- Proposed new files: `backend/app/zones/service.py`, `backend/app/zones/router.py`.

### Edge Cases and Error Handling
- Coordinates outside all zone polygons -> log warning and assign nearest zone or `null` with `outside_pilot_region=True`.

### Dependencies
- `M3-01` (`zones` table).

### Acceptance Criteria
- [ ] Coordinates inside Zone A return Zone A's `zone_id`.
- [ ] `GET /api/v1/zones` returns GeoJSON boundaries for Leaflet rendering.

### Testing Requirements
- Pytest: test point-in-polygon for each pilot zone and out-of-bounds coordinates.

### Definition of Done
- Zone lookup service tested and ready for `M3-04`.

---

## M3-04 — Build Citizen SOS Intake API (`POST /api/v1/incidents`) with Rate Limiting (GitHub #18)
**Priority:** P0 | **Labels:** `member-3`, `backend`, `incidents`

### Objective
Provide a reliable, rate-limited, idempotent SOS intake endpoint for citizens.

### Expected Outcome
`POST /api/v1/incidents` validates coordinates/category, prevents duplicate offline-sync submissions via `idempotency_key`, assigns `zone_id`, persists the incident, and returns `201 Created` with `reference_code`.

### Scope of Work
- Pydantic validation (`lat` in `[-90, 90]`, `lng` in `[-180, 180]`, valid `category`).
- Idempotency check on `idempotency_key` (if exists, return existing incident `200`/`201`).
- Generate unique `reference_code` (e.g. `RAK-2026-XXXX`).
- Rate limiting (e.g. 5 requests/minute per IP via Redis or in-memory limiter).

### Detailed Implementation Plan
1. Create `backend/app/incidents/schemas.py` (`IncidentCreate`, `IncidentResponse`).
2. Create `backend/app/incidents/service.py` handling idempotency, `reference_code` generation, `find_zone_for_coordinates`, and `incident_updates` initial record.
3. Expose `POST /api/v1/incidents` in `backend/app/incidents/router.py`.

### Technical Requirements
- **Endpoint:** `POST /api/v1/incidents` (Public, rate-limited).

### Files and Folder Structure
- Proposed new files: `backend/app/incidents/schemas.py`, `backend/app/incidents/service.py`, `backend/app/incidents/router.py`.

### Edge Cases and Error Handling
- Invalid coordinates -> `422 Unprocessable Entity`.
- Duplicate `idempotency_key` -> return existing incident without creating a duplicate row.

### Dependencies
- `M3-02` (Auth), `M3-03` (Zone lookup).

### Acceptance Criteria
- [ ] Valid SOS persists in MySQL `incidents` with `zone_id` and returns `reference_code`.
- [ ] Retrying same `idempotency_key` returns the same `reference_code`.

### Testing Requirements
- Pytest: test valid SOS, invalid coordinates (`422`), and idempotent retry.

### Definition of Done
- Integrated with Member 1 Citizen PWA.

---

## M3-05 — Build Incident List, Filtering, Details, Status Lifecycle & Duplicate Merge (GitHub #19)
**Priority:** P0 | **Labels:** `member-3`, `backend`, `incidents`

### Objective
Provide operators and citizens with authorized incident retrieval, filtering, status transitions, and duplicate merging.

### Expected Outcome
`GET /api/v1/incidents`, `GET /api/v1/incidents/{id}`, `GET /api/v1/incidents/track/{ref}`, and `PATCH /api/v1/incidents/{id}`.

### Scope of Work
- Pagination & filtering (`zone_id`, `status`, `category`, `priority`, `search`).
- Citizen-safe projection on `/track/{ref}` (hides reporter phone/internal notes).
- Status transition validation (`Submitted` → `Received` → `Under Review` → `Verified` → `Prioritized` → `Assigned` → `In Progress` → `Resolved`/`Closed`, plus `Duplicate`, `Rejected`, `Unable to Verify`).

### Detailed Implementation Plan
1. Implement `list_incidents`, `get_incident_detail`, `get_citizen_tracking`, and `update_incident_status` in `backend/app/incidents/service.py`.
2. Record every status change in `incident_updates` and `audit_logs`.

### Technical Requirements
- **Endpoints:** `GET /api/v1/incidents`, `GET /api/v1/incidents/{id}`, `GET /api/v1/incidents/track/{ref}`, `PATCH /api/v1/incidents/{id}`.

### Files and Folder Structure
- Modified files: `backend/app/incidents/router.py`, `backend/app/incidents/service.py`, `backend/app/incidents/schemas.py`.

### Edge Cases and Error Handling
- Rejecting or marking duplicate without `note` -> `422`.
- Citizen requesting `/api/v1/incidents` -> `403 Forbidden`.

### Dependencies
- `M3-04` (SOS Intake).

### Acceptance Criteria
- [ ] `/track/{ref}` omits sensitive reporter PII.
- [ ] `PATCH /api/v1/incidents/{id}` writes to `incident_updates` and `audit_logs`.

### Testing Requirements
- Pytest: test filtering, pagination, citizen PII redaction, and status transitions.

### Definition of Done
- Consumed by Member 1 (`/track/:ref`) and Member 2 (Command Centre).

---

## M3-06 — Integrate Core Backend with AI Risk Service & Persist `risk_assessments` (GitHub #20)
**Priority:** P0 | **Labels:** `member-3`, `backend`, `ai-integration`

### Objective
Connect incident creation to Member 5's AI Service so every new incident receives an explainable risk assessment stored in `risk_assessments`.

### Expected Outcome
Async `httpx` client calling `POST {AI_SERVICE_URL}/ai/v1/assess-risk` on SOS creation, persisting the result, and falling back gracefully if AI Service is unavailable.

### Scope of Work
- `AIClient` in `backend/app/core/ai_client.py` with `5s` timeout.
- Persist `score`, `level`, `factors_json`, `confidence`, `data_gaps_json`, `model_version` in `risk_assessments`.
- Fallback rules-based indicator (`model_version="fallback-rules-v1"`) if AI Service times out.

### Detailed Implementation Plan
1. Create `backend/app/core/ai_client.py`.
2. Call `ai_client.assess_risk(...)` in `create_incident` (or background task) and insert into `risk_assessments`.
3. Support operator risk override in `PATCH /api/v1/incidents/{id}` (`is_override=True`, `override_reason`).

### Technical Requirements
- **AI Endpoint:** `POST /ai/v1/assess-risk`.

### Files and Folder Structure
- Proposed new files: `backend/app/core/ai_client.py`.
- Modified files: `backend/app/incidents/service.py`.

### Edge Cases and Error Handling
- AI Service `500` or timeout must NEVER block SOS creation (`POST /api/v1/incidents` still returns `201`).

### Dependencies
- `M3-04` (SOS Intake), `M5-02` (AI Risk Assessment).

### Acceptance Criteria
- [ ] Creating an SOS persists a `risk_assessments` row.
- [ ] Stopping AI Service still allows SOS creation with fallback assessment.

### Testing Requirements
- Pytest: mock `httpx` success and timeout; verify `risk_assessments` persistence.

### Definition of Done
- Milestone 3 AI integration verified.

---

## M3-07 — Implement Core Audit Logging & Pytest RBAC/API Test Suite (GitHub #21)
**Priority:** P1 | **Labels:** `member-3`, `testing`, `security`

### Objective
Ensure all security-sensitive actions are audited and the entire Core Backend passes automated RBAC and API tests.

### Expected Outcome
Reusable `log_audit(...)` helper and a comprehensive Pytest suite covering auth, RBAC, zones, incidents, and AI integration.

### Scope of Work
- `backend/app/audit/service.py` (`log_audit(db, actor_id, action, target_type, target_id, details)`).
- Pytest suite in `backend/tests/core/`.

### Detailed Implementation Plan
1. Create `backend/app/audit/service.py`.
2. Add `tests/conftest.py` with test DB fixtures and role token helpers.
3. Write tests for all Member 3 endpoints and RBAC matrix.

### Technical Requirements
- Pytest, `httpx.AsyncClient` / `TestClient`.

### Files and Folder Structure
- Proposed new files: `backend/app/audit/service.py`, `backend/tests/conftest.py`, `backend/tests/core/test_auth_rbac.py`, `backend/tests/core/test_incidents.py`.

### Edge Cases and Error Handling
- Audit log failures should be logged as critical errors without crashing read-only requests.

### Dependencies
- `M3-05` (Incident lifecycle).

### Acceptance Criteria
- [ ] `pytest backend/tests/core` passes 100%.

### Testing Requirements
- Full Pytest run with zero skipped/failed assertions.

### Definition of Done
- Core Backend ready for Milestone 6 E2E testing.
