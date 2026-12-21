# Member 4 Issues — Operations Backend, Resources, Dispatch & Real-Time

---

## M4-01 — Create Operational MySQL Migrations (GitHub #22)
**Priority:** P0 | **Labels:** `member-4`, `backend`, `database`

### Objective
Extend the MySQL schema with operational tables for rescue teams, resources, hospitals, dispatches, routes, and road conditions.

### Expected Outcome
Alembic migration creating `rescue_teams`, `team_members`, `resources`, `hospitals`, `dispatches`, `routes`, and `road_conditions` with proper foreign keys to Member 3's `users`, `zones`, and `incidents`.

### Scope of Work
- SQLAlchemy models in `backend/app/resources/models.py`, `backend/app/hospitals/models.py`, `backend/app/dispatches/models.py`, `backend/app/routes/models.py`.
- Alembic migration chained after Member 3's `core_schema` revision.

### Detailed Implementation Plan
1. Define SQLAlchemy models matching `06_DATABASE_DESIGN.md`.
2. Run `alembic revision --autogenerate -m "operations_schema"`.
3. Verify `alembic upgrade head` on a clean MySQL database.

### Technical Requirements
- MySQL 8.0, SQLAlchemy 2.0, Alembic.

### Files and Folder Structure
- Proposed new files: `backend/app/resources/models.py`, `backend/app/hospitals/models.py`, `backend/app/dispatches/models.py`, `backend/app/routes/models.py`.

### Edge Cases and Error Handling
- Use `ON DELETE RESTRICT` on `dispatches.incident_id` and `dispatches.team_id` to preserve audit history.

### Dependencies
- `M3-01` (Core MySQL migrations).

### Acceptance Criteria
- [ ] `alembic upgrade head` creates all 7 operational tables cleanly.

### Testing Requirements
- Pytest: verify model relationships and foreign key constraints.

### Definition of Done
- Migration merged to `develop`.

---

## M4-02 — Build Rescue Team, Resource & Hospital Capacity APIs (GitHub #23)
**Priority:** P0 | **Labels:** `member-4`, `backend`, `resources`

### Objective
Expose CRUD and query APIs for rescue teams, equipment/resources, and hospital facilities with explicit `source` and `capacity_updated_at` timestamps.

### Expected Outcome
`GET /api/v1/resources/teams`, `PATCH /api/v1/resources/teams/{id}/availability`, and `GET /api/v1/hospitals`.

### Scope of Work
- List rescue teams with capabilities, home zone, availability, and last-known coordinates.
- List hospitals with capabilities, `reported_capacity`, `capacity_updated_at`, and `source` (`DEMO/SIMULATED`).

### Detailed Implementation Plan
1. Create `backend/app/resources/router.py` and `service.py`.
2. Create `backend/app/hospitals/router.py` and `service.py`.
3. Protect endpoints with `require_roles("operator", "supervisor", "rescue_team")`.

### Technical Requirements
- **Endpoints:** `GET /api/v1/resources/teams`, `GET /api/v1/hospitals`.

### Files and Folder Structure
- Proposed new files: `backend/app/resources/router.py`, `backend/app/resources/service.py`, `backend/app/hospitals/router.py`, `backend/app/hospitals/service.py`.

### Edge Cases and Error Handling
- Stale or null `reported_capacity` must be returned as `null` / `"unknown"`, never fabricated.

### Dependencies
- `M4-01` (Operational migrations), `M3-02` (RBAC).

### Acceptance Criteria
- [ ] `GET /api/v1/hospitals` returns `source` and `capacity_updated_at` for every facility.

### Testing Requirements
- Pytest: test team filtering and hospital capacity response schema.

### Definition of Done
- Consumed by Member 2 Resource & Hospital pages.

---

## M4-03 — Implement Resource Recommendation Orchestration (GitHub #24)
**Priority:** P0 | **Labels:** `member-4`, `backend`, `ai-integration`

### Objective
Orchestrate candidate rescue team filtering and call Member 5's AI Service to rank eligible teams for an incident.

### Expected Outcome
`GET /api/v1/incidents/{id}/recommendations` returning ranked eligible teams with AI explanations and ETA estimates.

### Scope of Work
- Query available `rescue_teams` matching incident requirements.
- Call `POST {AI_SERVICE_URL}/ai/v1/recommend-resources` with incident + eligible teams.
- Fallback to distance-based sorting if AI Service times out.

### Detailed Implementation Plan
1. Create `backend/app/dispatches/recommendations.py`.
2. Filter out `offline` or `busy` teams, then send candidates to `ai_client.recommend_resources(...)`.
3. Expose `GET /api/v1/incidents/{id}/recommendations`.

### Technical Requirements
- **Endpoint:** `GET /api/v1/incidents/{id}/recommendations` (`operator`, `supervisor`).
- **AI Contract:** `POST /ai/v1/recommend-resources`.

### Files and Folder Structure
- Proposed new files: `backend/app/dispatches/recommendations.py`.

### Edge Cases and Error Handling
- 0 available teams -> return `200` with empty `ranked_teams: []` and `"No available teams"` notice.

### Dependencies
- `M4-02` (Teams API), `M5-04` (AI Resource Recommendation).

### Acceptance Criteria
- [ ] Returns ranked eligible teams with `rank_score`, `reasons[]`, and `eta_minutes`.

### Testing Requirements
- Pytest: mock AI Service response and timeout fallback.

### Definition of Done
- Consumed by Member 2 Dispatch UI.

---

## M4-04 — Build Route Planning Integration (OSRM + Hazard Overlay) (GitHub #25)
**Priority:** P0 | **Labels:** `member-4`, `backend`, `routing`

### Objective
Provide route alternatives between a rescue team and an incident/hospital, overlaid with known `road_conditions` hazard/closure warnings.

### Expected Outcome
`POST /api/v1/routes/plan` returning route geometry, distance, ETA, and any intersecting `road_conditions` warnings.

### Scope of Work
- Call OSRM (`/route/v1/driving/{lng1},{lat1};{lng2},{lat2}?alternatives=true&geometries=geojson`).
- Check route geometry against active `road_conditions` using `shapely`.
- Deterministic Haversine fallback if OSRM is unreachable.

### Detailed Implementation Plan
1. Create `backend/app/routes/service.py` with `plan_route(origin, destination, db)`.
2. Intersect returned GeoJSON LineStrings with `road_conditions` polygons/lines.
3. Expose `POST /api/v1/routes/plan`.

### Technical Requirements
- **Endpoint:** `POST /api/v1/routes/plan` (`operator`, `supervisor`).

### Files and Folder Structure
- Proposed new files: `backend/app/routes/service.py`, `backend/app/routes/router.py`.

### Edge Cases and Error Handling
- Never label a route "safe"; always attach `warnings[]`, `provider`, and `calculated_at`.

### Dependencies
- `M4-01` (`road_conditions`), `M3-02` (RBAC).

### Acceptance Criteria
- [ ] Route intersecting a flooded/blocked `road_conditions` segment includes a warning in `warnings[]`.

### Testing Requirements
- Pytest: mock OSRM response and test `shapely` hazard intersection.

### Definition of Done
- Consumed by Member 2 Route Planning UI.

---

## M4-05 — Implement Human-Approved Dispatch Creation & Mission Status APIs (GitHub #26)
**Priority:** P0 | **Labels:** `member-4`, `backend`, `dispatch`

### Objective
Implement the human-verified dispatch workflow and rescue-team-only mission status progression.

### Expected Outcome
`POST /api/v1/dispatches`, `PATCH /api/v1/dispatches/{id}` (reassign/cancel), `GET /api/v1/teams/me/missions`, and `PATCH /api/v1/dispatches/{id}/status`.

### Scope of Work
- Create dispatch only on explicit `operator`/`supervisor` request; record `approved_by`, update incident status to `Assigned`, and mark team `busy`.
- Allow `rescue_team` to view only their own missions and update status (`assigned` → `acknowledged` → `en_route` → `arrived` → `in_progress` → `completed`).
- Persist `routes` snapshot and `audit_logs` entry.

### Detailed Implementation Plan
1. Create `backend/app/dispatches/service.py` and `router.py`.
2. Enforce team ownership check (`team_members.user_id == current_user.id`) on `/teams/me/missions` and `/dispatches/{id}/status`.

### Technical Requirements
- **Endpoints:** `POST /api/v1/dispatches`, `PATCH /api/v1/dispatches/{id}`, `GET /api/v1/teams/me/missions`, `PATCH /api/v1/dispatches/{id}/status`.

### Files and Folder Structure
- Proposed new files: `backend/app/dispatches/service.py`, `backend/app/dispatches/router.py`, `backend/app/dispatches/schemas.py`.

### Edge Cases and Error Handling
- Rescue team updating another team's dispatch -> `403 Forbidden`.

### Dependencies
- `M4-02` (Teams), `M3-05` (Incidents).

### Acceptance Criteria
- [ ] `POST /api/v1/dispatches` persists dispatch, updates incident to `Assigned`, and logs `audit_logs`.
- [ ] `rescue_team` cannot update another team's mission (`403`).

### Testing Requirements
- Pytest: test dispatch creation, team ownership enforcement, and status lifecycle.

### Definition of Done
- Integrated with Member 2 Dispatch & Rescue UIs.

---

## M4-06 — Implement Authenticated WebSocket Gateway & Redis Pub/Sub Fan-Out (GitHub #27)
**Priority:** P0 | **Labels:** `member-4`, `backend`, `realtime`

### Objective
Deliver real-time incident and dispatch updates to authorized clients via authenticated WebSockets and Redis Pub/Sub.

### Expected Outcome
`WS /ws/v1/operations?token=<JWT>` broadcasting `incident.created`, `incident.updated`, `dispatch.created`, and `dispatch.updated` events.

### Scope of Work
- Authenticate JWT on WebSocket handshake; reject invalid tokens (`1008`).
- Scope subscriptions: `operator`/`supervisor` receive all operational events; `rescue_team` receives only events for their `team_id`.
- Publish events to Redis Pub/Sub **only after** MySQL transaction commits.

### Detailed Implementation Plan
1. Create `backend/app/realtime/manager.py` (ConnectionManager + Redis Pub/Sub listener).
2. Create `backend/app/realtime/router.py` exposing `/ws/v1/operations`.
3. Call `publish_event(...)` after DB commit in incident/dispatch services.

### Technical Requirements
- **WebSocket:** `/ws/v1/operations`, Redis Pub/Sub (`redis.asyncio`).

### Files and Folder Structure
- Proposed new files: `backend/app/realtime/manager.py`, `backend/app/realtime/router.py`.

### Edge Cases and Error Handling
- Redis unavailable -> log error and fall back to local in-memory broadcast for single-worker dev.

### Dependencies
- `M4-05` (Dispatch lifecycle).

### Acceptance Criteria
- [ ] Unauthenticated WS connection is rejected.
- [ ] `rescue_team` does not receive dispatches belonging to other teams.

### Testing Requirements
- Pytest: test WS auth rejection and role-scoped event delivery.

### Definition of Done
- Integrated with Member 2 `useOperationsWebSocket`.

---

## M4-07 — Seed `DEMO/SIMULATED` Pilot Data & Pytest Operations/WebSocket Suite (GitHub #28)
**Priority:** P1 | **Labels:** `member-4`, `testing`, `seed-data`

### Objective
Provide a reproducible `DEMO/SIMULATED` seed script for the pilot region and verify all Member 4 operations with Pytest.

### Expected Outcome
`backend/app/core/seed_demo.py` seeding 4–5 zones, 6–8 teams, 3–4 hospitals, 3–5 road conditions, and sample users, plus passing Pytest suite.

### Scope of Work
- Idempotent seed script with explicit `DEMO/SIMULATED` labels.
- Comprehensive Pytest suite in `backend/tests/operations/`.

### Detailed Implementation Plan
1. Create `backend/app/core/seed_demo.py`.
2. Write `backend/tests/operations/test_dispatches.py` and `test_websockets.py`.

### Technical Requirements
- Pytest, MySQL, Redis.

### Files and Folder Structure
- Proposed new files: `backend/app/core/seed_demo.py`, `backend/tests/operations/test_dispatches.py`, `backend/tests/operations/test_websockets.py`.

### Edge Cases and Error Handling
- Running seed script twice must not duplicate rows.

### Dependencies
- `M4-06` (WebSocket Gateway).

### Acceptance Criteria
- [ ] `python -m app.core.seed_demo` populates pilot data idempotently.
- [ ] `pytest backend/tests/operations` passes 100%.

### Testing Requirements
- Full Pytest run with zero failures.

### Definition of Done
- Operations Backend ready for Milestone 6 E2E testing.
