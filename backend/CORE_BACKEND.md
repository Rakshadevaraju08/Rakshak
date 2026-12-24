# Core Backend (Member 3) — Implementation Guide

Technical reference for Rakshak's Member 3 core backend (`backend/`), aligned with [05_SHARED_API_CONTRACTS.md](../rakshak-project-plan/05_SHARED_API_CONTRACTS.md), [06_DATABASE_DESIGN.md](../rakshak-project-plan/06_DATABASE_DESIGN.md), and [MEMBER_3_ISSUES.md](../rakshak-project-plan/issues/MEMBER_3_ISSUES.md).

---

## 1. Implementation Progress

| Issue / Part | Scope | Status |
|---|---|---|
| **#15 (`M3-01`) — Part 1** | Database-aware `GET /health`, standardized HTTP / 422 / 500 error handlers, tests | **Completed** (`faef0c8`) |
| **#15 (`M3-01`) — Part 2** | Seven core SQLAlchemy 2.0 ORM models, central registry, `UTCDateTime`, schema/DDL tests | **Completed** |
| **#15 (`M3-01`) — Part 3** | Alembic `env.py`, `script.py.mako`, `core_schema` migration (`0744eda82a2a`), `06_DATABASE_DESIGN.md` sync, local MySQL upgrade & live verification | **Completed** |
| **#16–#21 (`M3-02`–`M3-07`)** | JWT/RBAC, zones service/API, SOS intake, incident lifecycle, AI client, audit service | **Pending** |

---

## 2. Core Database Tables

All seven Member 3-owned tables are defined using SQLAlchemy 2.0 typed `Mapped` columns and registered on the shared `Base` metadata.

| Model | Table | Source File | Responsibility | Foreign Keys & `ON DELETE` |
|---|---|---|---|---|
| `User` | `users` | `backend/app/auth/models.py` | Accounts, credentials (`password_hash`), RBAC role, active flag | — |
| `Region` | `regions` | `backend/app/zones/models.py` | Top-level pilot geographic region with GeoJSON boundary | — |
| `Zone` | `zones` | `backend/app/zones/models.py` | Operational zones inside a region, assigned to a supervisor | `region_id` → `regions.id` (`RESTRICT`), `supervisor_id` → `users.id` (`RESTRICT`) |
| `Incident` | `incidents` | `backend/app/incidents/models.py` | Citizen SOS / incident records, coordinates, status, duplicate link | `reporter_id` → `users.id` (`SET NULL`, nullable), `zone_id` → `zones.id` (`RESTRICT`, nullable), `duplicate_of_id` → `incidents.id` (`SET NULL`, nullable) |
| `IncidentUpdate` | `incident_updates` | `backend/app/incidents/models.py` | Immutable-style status change timeline for incidents | `incident_id` → `incidents.id` (`RESTRICT`), `actor_id` → `users.id` (`SET NULL`, nullable) |
| `RiskAssessment` | `risk_assessments` | `backend/app/incidents/models.py` | AI risk score/level/factors/confidence and operator override fields | `incident_id` → `incidents.id` (`RESTRICT`) |
| `AuditLog` | `audit_logs` | `backend/app/audit/models.py` | Security- and operations-relevant audit records | `actor_id` → `users.id` (`SET NULL`, nullable) |

### Key Relationships
- `Region.zones` ↔ `Zone.region`
- `User.supervised_zones` ↔ `Zone.supervisor`
- `User.reported_incidents` ↔ `Incident.reporter`
- `Zone.incidents` ↔ `Incident.zone`
- `Incident.duplicate_of` ↔ `Incident.duplicates` (self-referencing, disambiguated with `remote_side=[id]` and `foreign_keys=[duplicate_of_id]`)
- `Incident.updates` ↔ `IncidentUpdate.incident`
- `User.incident_updates` ↔ `IncidentUpdate.actor`
- `Incident.risk_assessments` ↔ `RiskAssessment.incident`
- `User.audit_logs` ↔ `AuditLog.actor`

No ORM relationship uses `delete` or `delete-orphan` cascades; all history-bearing relationships use `passive_deletes=True` so MySQL `ON DELETE` rules protect incident and audit history.

### Unique Constraints
- `users`: `uq_users_email` (`email`)
- `incidents`: `uq_incidents_reference_code` (`reference_code`, e.g. `RAK-2026-0001`)

---

## 3. Shared Database Conventions

Shared constants and helpers live in `backend/app/core/model_utils.py`:

- **Primary Keys:** Signed `BIGINT AUTO_INCREMENT` (`sqlalchemy.BigInteger`) on all seven tables.
- **Foreign Keys:** Matching signed `BIGINT` columns. Every FK has an explicit constraint name (`fk_<table>_<column>`) and safe `ON DELETE` behavior (`RESTRICT` for parent/history integrity, `SET NULL` for optional actors/reporters/duplicate links).
- **MySQL Storage Options (`MYSQL_TABLE_ARGS`):** `ENGINE=InnoDB`, `CHARSET=utf8mb4`, `COLLATE=utf8mb4_unicode_ci`.
- **Timestamps (`UTCDateTime`):** Implemented as a SQLAlchemy `TypeDecorator` (`cache_ok = True`) in `backend/app/core/model_utils.py`. It compiles to `DATETIME(6)` on MySQL 8.0 (`DateTime(timezone=False)` on non-MySQL dialects), converts timezone-aware inputs to naive UTC with microsecond precision on bind, explicitly rejects naive datetimes (`ValueError`), preserves `None` for nullable columns, and restores `tzinfo=timezone.utc` on retrieval. Defaults use `utc_now()` (`datetime.now(timezone.utc)`). Applies to `users.created_at`, `incidents.created_at`, `incidents.updated_at`, `incident_updates.created_at`, `risk_assessments.assessed_at`, and `audit_logs.created_at`.
- **JSON Columns:** `regions.boundary_geojson`, `zones.boundary_geojson`, `risk_assessments.factors_json`, `risk_assessments.data_gaps_json`, and `audit_logs.details_json` (nullable).
- **Enum & Range `CHECK` Constraints:** Enum columns use `VARCHAR` (`native_enum=False`, `create_constraint=True`, `validate_strings=True`) so MySQL 8.0 enforces allowed values without `ALTER TABLE MODIFY ENUM` rebuilds:
  - `user_role`: `'citizen'`, `'operator'`, `'rescue_team'`, `'supervisor'` (default `'citizen'`)
  - `incident_source`: `'web_sos'`, `'offline_sync'`, `'demo'` (default `'web_sos'`)
  - `risk_level`: `'LOW'`, `'MEDIUM'`, `'HIGH'`, `'CRITICAL'`
  - `ck_incidents_latitude_range`: `-90 <= latitude <= 90` (`DECIMAL(9, 6)`)
  - `ck_incidents_longitude_range`: `-180 <= longitude <= 180` (`DECIMAL(9, 6)`)
  - `ck_incidents_accuracy_non_negative`: `accuracy_meters IS NULL OR accuracy_meters >= 0`
  - `ck_risk_assessments_score_range`: `0 <= score <= 100`
  - `ck_risk_assessments_confidence_range`: `0 <= confidence <= 1`
- **Unconstrained Text/String Fields (conservative):** `incidents.category` (`VARCHAR(64)`), `incidents.status` (`VARCHAR(32)`, default `'Submitted'`), `incident_updates.old_status`/`new_status` (`VARCHAR(32)`), `audit_logs.target_id` (`VARCHAR(64)`, nullable for polymorphic targets).

---

## 4. Model Registration

- `backend/app/core/database.py` defines the single shared `engine`, `SessionLocal`, `get_db()`, and declarative `Base`. Do **not** create separate `DeclarativeBase` classes or engines.
- `backend/app/core/models.py` is the central registry that imports and re-exports all seven ORM models and enums (`User`, `UserRole`, `Region`, `Zone`, `Incident`, `IncidentSource`, `IncidentUpdate`, `RiskAssessment`, `RiskLevel`, `AuditLog`).
- Importing `app.core.models` registers all seven tables on `Base.metadata` and ensures string-based relationship references (such as `User.audit_logs` → `AuditLog.actor_id`) resolve cleanly in standalone scripts, tests, and Alembic autogeneration.

---

## 5. API Conventions

### Health Check (`GET /health`)
Implemented in `backend/app/main.py`:
- Runs `SELECT 1` inside `with engine.connect() as connection:` so the DB connection is always closed/returned even when execution fails.
- **Database reachable:** returns `200 OK` with `{"status": "ok"}`.
- **Database failure (`SQLAlchemyError`):** raises `HTTPException(status_code=503, detail="Database unavailable") from None`, formatted by the global HTTP handler into:
  ```json
  {
    "error": {
      "code": "HTTP_ERROR",
      "message": "Service Unavailable",
      "details": []
    }
  }
  ```

### Standardized Error Responses
Registered via `register_exception_handlers(app)` in `backend/app/core/errors.py`, following the global contract in `05_SHARED_API_CONTRACTS.md`:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [{ "field": "count", "issue": "Value is below the allowed minimum." }]
  }
}
```

- **`StarletteHTTPException`** (covers FastAPI `HTTPException` and Starlette 404/405): preserves status code and headers; replaces `exc.detail` with `HTTPStatus(exc.status_code).phrase` (fallback `"HTTP request failed."`) so internal details are not leaked.
- **`RequestValidationError` (`422`):** returns `code: "VALIDATION_ERROR"` with sanitized `field` and `issue` mappings (omits raw input and `ctx`).
- **`Exception` (`500`):** returns `code: "INTERNAL_SERVER_ERROR"` with generic message `"An unexpected error occurred."` and empty `details`.

API v1 routers mount on `api_v1_router = APIRouter(prefix="/api/v1")` in `backend/app/main.py`.

---

## 6. Member 4 Integration Requirements

Member 4 operational tables depend on Member 3's core tables:

| Member 4 FK Column | Referenced Member 3 PK | Required SQL Type | Recommended `ON DELETE` |
|---|---|---|---|
| `rescue_teams.home_zone_id` | `zones.id` | Signed `BIGINT` (`BigInteger`) | `RESTRICT` |
| `team_members.user_id` | `users.id` | Signed `BIGINT` (`BigInteger`) | `RESTRICT` |
| `dispatches.incident_id` | `incidents.id` | Signed `BIGINT` (`BigInteger`) | `RESTRICT` (per `M4-01`) |
| `dispatches.approved_by` | `users.id` | Signed `BIGINT` (`BigInteger`) | `RESTRICT` |

**Compatibility rules:**
- Use **signed `BIGINT`** (`sqlalchemy.BigInteger`) — do **not** use `BIGINT UNSIGNED`, `INT`, or UUIDs, or MySQL foreign-key creation will fail (errno 150).
- Do not add `ON DELETE CASCADE` targeting `incidents`, `zones`, or `users`.
- Treat `incidents.zone_id` as **`number | null`** in API responses, schemas, filters, and WebSocket `incident.created` payloads. Ensure zone-scoped operator/supervisor queues and dashboards expose unassigned (`zone_id: null`) incidents in an explicit "Unassigned" bucket so out-of-polygon SOS reports are never silently hidden.
- Deactivate zones via `is_active = False` rather than physically deleting rows (`incidents.zone_id` retains `ON DELETE RESTRICT` to preserve historical zone associations).
- When creating a dispatch (`M4-05`), update `incidents.status` to Title Case `'Assigned'` (matching the incident lifecycle; `dispatches.status` remains lowercase snake_case).

---

## 7. Technical Decisions

1. **`incidents.zone_id` nullability (team-approved and synced):**
   - `Mapped[int | None]` with `nullable=True` and retained `ondelete="RESTRICT"` so out-of-polygon SOS reports can persist as unassigned (`zone_id: null`) while preserving historical zone associations (deactivate zones using `is_active = False` instead of deleting them).
   - Aligns with `M3-03` (`outside_pilot_region=True`) and `M5-02` (`data_gaps[]`). Synced in `rakshak-project-plan/06_DATABASE_DESIGN.md`. Downstream consumers must handle `zone_id` as `number | null` and keep unassigned incidents visible.
2. **Incident status casing convention (confirmed, documented for alignment):**
   - `incidents.status` uses Title Case (`'Submitted'`, `'Received'`, `'Under Review'`, `'Verified'`, `'Prioritized'`, `'Assigned'`, `'In Progress'`, `'Resolved'`, `'Closed'`, `'Duplicate'`, `'Rejected'`, `'Unable to Verify'`).
   - `dispatches.status` uses lowercase snake_case (`'assigned'`, `'acknowledged'`, `'en_route'`, `'arrived'`, `'in_progress'`, `'completed'`, `'cancelled'`).
3. **Deferred `idempotency_key`:**
   - Not part of Issue #15 (`M3-01`) or `06_DATABASE_DESIGN.md`; intentionally deferred to `M3-04` (`POST /api/v1/incidents`).
4. **Zone supervisor requirement:**
   - `zones.supervisor_id` is `NOT NULL` per `06_DATABASE_DESIGN.md`, so zone seeding must create a supervisor user first (unless relaxed by team decision).

---

## 8. Verification

Recorded results from the existing `.venv` (Python 3.11.9, SQLAlchemy 2.1.10, PyMySQL 2.2.8, Alembic 1.20.1, pytest 9.2.0) against local MySQL `8.0.46` (`localhost:3306/rakshak`):

- **Pytest suite (`..\.venv\Scripts\python.exe -m pytest -v` from `backend/`):** **`18 passed, 1 warning in 1.85s`**
  - `backend/tests/test_health.py` (6 passed): healthy DB `200`, connect failure `503`, query failure `503` with connection close verification, `422` validation contract, HTTP exception header preservation & detail redaction, `500` unexpected exception redaction.
  - `backend/tests/test_models.py` (12 passed): shared `Base` registration, unambiguous mapper configuration & no delete cascades, exact column sets & PKs, FK targets & `ON DELETE` rules, unique constraints, nullability, JSON/Boolean/Enum definitions, compiled MySQL DDL (`DATETIME(6)`, `ENGINE=InnoDB`, `CHARSET=utf8mb4`, `COLLATE utf8mb4_unicode_ci`, enum `CHECK` constraints), and `UTCDateTime` regression tests (IST-to-UTC conversion, UTC input & `None` handling, naive datetime rejection, UTC restoration on read, microsecond preservation).
- **Physical MySQL schema & Alembic verification:**
  - Tables present (8): `alembic_version`, `audit_logs`, `incident_updates`, `incidents`, `regions`, `risk_assessments`, `users`, `zones`.
  - All 7 app tables verified `InnoDB`, `utf8mb4`, `utf8mb4_unicode_ci`, signed `bigint auto_increment` PKs, `datetime(6)` timestamps, nullable `incidents.zone_id` with `ON DELETE RESTRICT`, all 9 FKs, 2 `UNIQUE` constraints, 15 non-unique indexes, and 8 `CHECK` constraints.
  - `alembic current`: `0744eda82a2a (head)` | `alembic heads`: `0744eda82a2a (head)` | `alembic check`: `No new upgrade operations detected.`
- **Live transactional ORM integration checks (rolled back; zero leftover rows):**
  - Unassigned incident (`zone_id=None`) persisted and retrieved cleanly with default `status='Submitted'`.
  - IST timestamp `2026-12-24T17:15:30.654321+05:30` stored in MySQL as raw `2026-12-24 11:45:30.654321` and read back as timezone-aware `2026-12-24T11:45:30.654321+00:00`.
  - Deleting a referenced zone failed with MySQL error `1451` (`ON DELETE RESTRICT`).
- **Live MySQL `GET /health` check:** `200 {'status': 'ok'}` (unreachable DB verified earlier as `503` standard error payload).
- **Known warning (non-blocking):** `StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated; install httpx2 instead.` (pre-existing dependency warning).

---

## 9. Migration Details

**Applied locally (`0744eda82a2a`).**

- **Revision ID:** `0744eda82a2a` (`down_revision = None`, single Alembic head)
- **File:** `backend/alembic/versions/0744eda82a2a_core_schema.py`
- **Alembic setup:** `backend/alembic/env.py` imports `app.core.models`, escapes `%` in `settings.DATABASE_URL`, and defines `render_item` so `UTCDateTime` emits native `mysql.DATETIME(fsp=6)`. `backend/alembic/script.py.mako` uses the standard Alembic `generic` template.
- **Teammate commands (from `backend/`):**
  ```powershell
  ..\.venv\Scripts\python.exe -m alembic upgrade head
  ..\.venv\Scripts\python.exe -m alembic current
  ..\.venv\Scripts\python.exe -m alembic heads
  ..\.venv\Scripts\python.exe -m alembic check
  ```
- **Downgrade/re-upgrade check:** Pending — the local `rakshak` MySQL user only has privileges on `rakshak.*` (no `CREATE DATABASE` privilege), so downgrade/re-upgrade was not executed against the active dev database. Run against a disposable database created with admin privileges if desired.

---

## 10. Setup and Testing Commands

Do not commit `.env` files or credentials. Configure local environment variables from `.env.example` (`DATABASE_URL`, `REDIS_URL`, `AI_SERVICE_URL`, `JWT_SECRET`, `OSRM_URL`).

```powershell
# 1. Start local MySQL and Redis infrastructure (from repository root)
docker compose up -d mysql redis

# 2. Ensure local env file exists (fill in local dev values as needed)
Copy-Item .env.example .env

# 3. Run the backend test suite using the existing virtual environment
Set-Location backend
..\.venv\Scripts\python.exe -m pytest -v

# 4. Run the FastAPI backend locally with hot reload
..\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000

# 5. Apply and verify the core schema migration
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m alembic current
..\.venv\Scripts\python.exe -m alembic check
```

Read-only live health check (from `backend/`):
```powershell
..\.venv\Scripts\python.exe -c "from fastapi.testclient import TestClient; from app.main import app; r = TestClient(app).get('/health'); print(r.status_code, r.json())"
```
