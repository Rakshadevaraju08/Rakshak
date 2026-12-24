# Core Backend (Member 3) — Implementation Guide

Technical reference for Rakshak's Member 3 core backend (`backend/`), aligned with [05_SHARED_API_CONTRACTS.md](../rakshak-project-plan/05_SHARED_API_CONTRACTS.md), [06_DATABASE_DESIGN.md](../rakshak-project-plan/06_DATABASE_DESIGN.md), and [MEMBER_3_ISSUES.md](../rakshak-project-plan/issues/MEMBER_3_ISSUES.md).

---

## 1. Implementation Summary & Progress

**Issue #15 (`M3-01`) — Initialize FastAPI Modular Monolith, Config & Core MySQL Migrations** is implemented and verified locally across Parts 1–4.

| Issue / Part | Scope | Status |
|---|---|---|
| **#15 (`M3-01`) — Part 1** | Database-aware `GET /health`, standardized HTTP / 422 / 500 error handlers, tests | **Completed** (`faef0c8`) |
| **#15 (`M3-01`) — Part 2** | Seven core SQLAlchemy 2.0 ORM models, central registry, `UTCDateTime` `TypeDecorator`, schema/DDL tests | **Completed** (`fec3322`) |
| **#15 (`M3-01`) — Part 3** | Alembic `env.py`, `script.py.mako`, `core_schema` migration (`0744eda82a2a`), `06_DATABASE_DESIGN.md` sync, local MySQL upgrade & live verification | **Completed** (`b8ae26e`) |
| **#15 (`M3-01`) — Part 4** | App-startup model registration (`app/main.py`), sanitized 500 logging & nested validation fix (`app/core/errors.py`), shared pagination utility (`app/core/pagination.py`), regression tests & PR prep | **Completed** (uncommitted) |
| **#16–#21 (`M3-02`–`M3-07`)** | JWT/RBAC, zones service/API, SOS intake, incident lifecycle, AI client, audit service | **Ready to start** |

---

## 2. Application Initialization & Model Registration

- **`backend/app/core/config.py`**: Pydantic `Settings` loads `DATABASE_URL`, `REDIS_URL`, `AI_SERVICE_URL`, `JWT_SECRET`, and `OSRM_URL` from environment variables / `.env` (`extra="ignore"`). All five keys match root `.env.example` (which also defines frontend and Docker MySQL keys).
- **`backend/app/core/database.py`**: Defines the single shared SQLAlchemy `engine` (`pool_pre_ping=True`), `SessionLocal`, `get_db()` generator dependency (closes session in `finally`), and declarative `Base`. Do **not** create separate `DeclarativeBase` classes or engines.
- **`backend/app/core/models.py`**: Central registry importing and re-exporting all seven Member 3 ORM models and enums (`User`, `UserRole`, `Region`, `Zone`, `Incident`, `IncidentSource`, `IncidentUpdate`, `RiskAssessment`, `RiskLevel`, `AuditLog`).
- **`backend/app/main.py`**: Imports `app.core.models` during normal FastAPI startup, registers global exception handlers (`register_exception_handlers(app)`), configures CORS, mounts `api_v1_router = APIRouter(prefix="/api/v1")` for Member 3 & Member 4 routers, and exposes `GET /health`.
  - Normal app workflows (`app.main`) automatically register all seven models on `Base.metadata` so string-based relationship references (e.g., `User.audit_logs` → `AuditLog.actor_id`) resolve without manual registry imports.
  - Standalone scripts importing a single domain model directly should still `import app.core.models` first.

---

## 3. Core Database Tables & Conventions

### Member 3 Owned Tables

| Model | Table | Source File | Responsibility | Foreign Keys & `ON DELETE` |
|---|---|---|---|---|
| `User` | `users` | `backend/app/auth/models.py` | Accounts, credentials (`password_hash`), RBAC role, active flag | — |
| `Region` | `regions` | `backend/app/zones/models.py` | Top-level pilot geographic region with GeoJSON boundary | — |
| `Zone` | `zones` | `backend/app/zones/models.py` | Operational zones inside a region, assigned to a supervisor | `region_id` → `regions.id` (`RESTRICT`), `supervisor_id` → `users.id` (`RESTRICT`) |
| `Incident` | `incidents` | `backend/app/incidents/models.py` | Citizen SOS / incident records, coordinates, status, duplicate link | `reporter_id` → `users.id` (`SET NULL`, nullable), `zone_id` → `zones.id` (`RESTRICT`, **nullable**), `duplicate_of_id` → `incidents.id` (`SET NULL`, nullable) |
| `IncidentUpdate` | `incident_updates` | `backend/app/incidents/models.py` | Status change timeline for incidents | `incident_id` → `incidents.id` (`RESTRICT`), `actor_id` → `users.id` (`SET NULL`, nullable) |
| `RiskAssessment` | `risk_assessments` | `backend/app/incidents/models.py` | AI risk score/level/factors/confidence and operator override fields | `incident_id` → `incidents.id` (`RESTRICT`) |
| `AuditLog` | `audit_logs` | `backend/app/audit/models.py` | Security- and operations-relevant audit records | `actor_id` → `users.id` (`SET NULL`, nullable) |

### Key Schema Conventions (`backend/app/core/model_utils.py`)
- **Primary keys & FKs:** Signed `BIGINT AUTO_INCREMENT` (`BigInteger`) on all seven tables, with matching signed `BIGINT` FK columns and explicit constraint names (`fk_<table>_<column>`).
- **Storage engine & collation:** MySQL 8.0, `ENGINE=InnoDB`, `CHARSET=utf8mb4`, `COLLATE=utf8mb4_unicode_ci`.
- **UTC timestamps (`UTCDateTime`):** SQLAlchemy `TypeDecorator` (`cache_ok = True`) compiling to `DATETIME(6)` on MySQL 8.0 (`DateTime(timezone=False)` on other dialects). Converts timezone-aware inputs to naive UTC with microsecond precision on bind, rejects naive datetimes (`ValueError`), preserves `None`, and restores `tzinfo=timezone.utc` on retrieval. Python defaults use `utc_now()` (`datetime.now(timezone.utc)`).
- **Safe deletion rules:** No ORM `delete`/`delete-orphan` cascades; history-bearing relationships use `passive_deletes=True`. Zones are deactivated via `is_active = False` rather than deleted.
- **Unique constraints:** `uq_users_email` (`users.email`), `uq_incidents_reference_code` (`incidents.reference_code`).
- **JSON columns:** `regions.boundary_geojson`, `zones.boundary_geojson`, `risk_assessments.factors_json`, `risk_assessments.data_gaps_json`, `audit_logs.details_json` (nullable).
- **`CHECK` constraints (8 total, MySQL 8.0 enforced):**
  - `user_role`: `'citizen'`, `'operator'`, `'rescue_team'`, `'supervisor'` (default `'citizen'`)
  - `incident_source`: `'web_sos'`, `'offline_sync'`, `'demo'` (default `'web_sos'`)
  - `risk_level`: `'LOW'`, `'MEDIUM'`, `'HIGH'`, `'CRITICAL'`
  - `ck_incidents_latitude_range` (`-90..90`), `ck_incidents_longitude_range` (`-180..180`), `ck_incidents_accuracy_non_negative` (`>= 0` or `NULL`)
  - `ck_risk_assessments_score_range` (`0..100`), `ck_risk_assessments_confidence_range` (`0..1`)
- **Unconstrained text/string fields:** `incidents.category` (`VARCHAR(64)`), `incidents.status` (`VARCHAR(32)`, default `'Submitted'`), `incident_updates.old_status`/`new_status` (`VARCHAR(32)`), `audit_logs.target_id` (`VARCHAR(64)`, nullable for polymorphic targets).

### Approved Schema Decisions
- **`incidents.zone_id` (team-approved, synced in `06_DATABASE_DESIGN.md`):** `nullable=True` with retained `ondelete="RESTRICT"`. `NULL` represents an unassigned incident (including SOS reports outside pilot polygons).
- **Status casing:** `incidents.status` uses Title Case (`'Submitted'`, `'Received'`, `'Under Review'`, `'Verified'`, `'Prioritized'`, `'Assigned'`, `'In Progress'`, `'Resolved'`, `'Closed'`, `'Duplicate'`, `'Rejected'`, `'Unable to Verify'`). `dispatches.status` uses lowercase snake_case (`'assigned'`, `'acknowledged'`, `'en_route'`, `'arrived'`, `'in_progress'`, `'completed'`, `'cancelled'`).
- **Deferred items:** `idempotency_key` belongs to `M3-04` (`POST /api/v1/incidents`), not Issue #15. `zones.supervisor_id` remains `NOT NULL` per `06_DATABASE_DESIGN.md`, so zone seeding must create a supervisor user first.

---

## 4. Shared API Utilities

### Health Check (`GET /health` in `backend/app/main.py`)
- Executes `SELECT 1` inside `with engine.connect() as connection:` (guarantees connection cleanup).
- Returns `200 OK` with `{"status": "ok"}` when MySQL is reachable.
- On `SQLAlchemyError`, raises `HTTPException(status_code=503, detail="Database unavailable") from None`, serialized via the standardized error handler (`{"error": {"code": "HTTP_ERROR", "message": "Service Unavailable", "details": []}}`).

### Standardized Error Handlers (`backend/app/core/errors.py`)
Registered via `register_exception_handlers(app)` following `05_SHARED_API_CONTRACTS.md`:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [{ "field": "page", "issue": "Value is below the allowed minimum." }]
  }
}
```

- **`StarletteHTTPException`** (covers FastAPI `HTTPException` and Starlette 404/405): preserves status code and headers; replaces `exc.detail` with `HTTPStatus(exc.status_code).phrase` (fallback `"HTTP request failed."`).
- **`RequestValidationError` (`422`):** strips only the **leading** request location prefix (`body`, `query`, `path`, `header`, `cookie`) so nested field names matching those words (e.g., `header.title`, `body`) are preserved; emits sanitized `field`/`issue` entries with no raw input or `ctx`.
- **`Exception` (`500`):** logs only sanitized metadata server-side (`Unhandled <ExceptionType> for <METHOD> <path>` — no query string, body, SQL, or tokens) and returns generic `{"error": {"code": "INTERNAL_SERVER_ERROR", "message": "An unexpected error occurred.", "details": []}}`.

### Shared Pagination Utility (`backend/app/core/pagination.py`)
Aligned with `05_SHARED_API_CONTRACTS.md` (`?page=1&limit=20` → `{"items": [...], "total": ..., "page": ..., "limit": ...}`):
- `DEFAULT_PAGE = 1`, `DEFAULT_LIMIT = 20`, `MAX_LIMIT = 100` (conservative safety cap; not specified in the shared contract).
- `PaginationParams`: frozen Pydantic model validating `page >= 1` and `1 <= limit <= 100`, with computed `offset = (page - 1) * limit`.
- `get_pagination_params`: FastAPI `Depends(...)` dependency returning `PaginationParams` (invalid query params flow through the standardized `422` error handler).
- `PaginatedResponse[T]` & `paginate_items(items, total, params)`: build the standard `{items, total, page, limit}` response envelope (`total >= 0`).

---

## 5. Migration Details

- **Revision ID:** `0744eda82a2a` (`down_revision = None`, single head, **applied locally**)
- **Files:** `backend/alembic/env.py` (imports `app.core.models`, escapes `%` in `settings.DATABASE_URL`, renders `UTCDateTime` as native `mysql.DATETIME(fsp=6)`), `backend/alembic/script.py.mako` (standard Alembic `generic` template), and `backend/alembic/versions/0744eda82a2a_core_schema.py`.
- **Tables created (dependency order):** `regions` → `users` → `audit_logs` → `zones` → `incidents` → `incident_updates` → `risk_assessments` (plus `alembic_version`). `downgrade()` drops indexes and tables in exact reverse order.
- **State verified:** `alembic current` = `0744eda82a2a (head)`, `alembic heads` = `0744eda82a2a (head)`, `alembic check` = `No new upgrade operations detected.`

---

## 6. Integration Requirements for Other Members

- **Member 2 (Operator Frontend):**
  - Handle `error.code`, `error.message`, `error.details[]` on all non-2xx API responses.
  - Use `?page=1&limit=20` pagination (`limit <= 100`) and render `{items, total, page, limit}` responses.
  - Treat `incidents.zone_id` as `number | null` and display `zone_id: null` incidents in an explicit "Unassigned" bucket so out-of-polygon SOS reports remain visible.
- **Member 4 (Operations Backend):**
  - Declare FKs referencing `zones.id` (`rescue_teams.home_zone_id`), `users.id` (`team_members.user_id`, `dispatches.approved_by`), and `incidents.id` (`dispatches.incident_id`) as **signed `BIGINT`** (`sqlalchemy.BigInteger`) — never `UNSIGNED`, `INT`, or UUIDs (MySQL errno 150).
  - Use `ON DELETE RESTRICT` on `dispatches.incident_id` and `dispatches.team_id`; do not add `ON DELETE CASCADE` targeting Member 3 tables.
  - Register module routers on `api_v1_router` in `backend/app/main.py` and reuse `get_db` + `app.core.pagination`.
  - Treat `incidents.zone_id` as `int | None` (`number | null`) in API/WebSocket payloads; update `incidents.status` to Title Case `'Assigned'` on dispatch creation (keep `dispatches.status` lowercase snake_case).
- **Member 5 (AI Service):**
  - Continue handling missing/`null` `zone_id` gracefully in `/ai/v1/assess-risk` (lowered `confidence` + `data_gaps[]`).
  - Match `RiskLevel` values (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), `score` (`0..100`), and `confidence` (`0..1`).

---

## 7. Verification Results

Environment: existing `.venv` (Python 3.11.9, SQLAlchemy 2.1.10, PyMySQL 2.2.8, Alembic 1.20.1, pytest 9.2.0), MySQL `8.0.46` (`localhost:3306/rakshak`).

- **Pytest suite (`..\.venv\Scripts\python.exe -m pytest -v` from `backend/`):** **`28 passed, 1 warning in 1.68s`**
  - `backend/tests/test_health.py` (8 passed): healthy `200`, connect failure `503`, query failure `503` with connection close, `422` validation contract, nested location-named fields (`header.title`, `body`), HTTP exception header preservation & detail redaction, `500` unexpected exception redaction + sanitized server-side logging, and app-startup model registration + `configure_mappers()`.
  - `backend/tests/test_models.py` (12 passed): shared `Base` registration, unambiguous mappers & no delete cascades, exact column sets & PKs, FKs & `ON DELETE` rules, unique constraints, nullability (including `incidents.zone_id`), JSON/Boolean/Enum definitions, compiled MySQL DDL, and `UTCDateTime` regression tests.
  - `backend/tests/test_pagination.py` (8 passed): defaults & offsets, invalid parameter rejection (`page < 1`, `limit < 1`, `limit > 100`, `total < 0`), empty results & response envelope, and FastAPI dependency `422` integration.
- **Live MySQL `GET /health`:** `200 {'status': 'ok'}` (unreachable DB verified earlier as `503`).
- **Alembic checks:** `current` = `0744eda82a2a (head)`, `heads` = `0744eda82a2a (head)`, `check` = `No new upgrade operations detected.`
- **Physical MySQL schema & transactional live ORM checks (Part 3 evidence, unchanged models/migration):**
  - All 8 tables (`alembic_version` + 7 app tables), `InnoDB` / `utf8mb4` / `utf8mb4_unicode_ci`, signed `bigint auto_increment` PKs, `datetime(6)` timestamps, nullable `incidents.zone_id` (`ON DELETE RESTRICT`), 9 FKs, 2 unique constraints, 15 indexes, and 8 `CHECK` constraints verified.
  - Rollback-isolated round trip confirmed `zone_id=None` insert (`status='Submitted'`), IST→UTC `DATETIME(6)` storage/retrieval (`+05:30` → raw `11:45:30.654321` → aware `+00:00`), and MySQL error `1451` blocking deletion of a referenced zone.

---

## 8. Known Limitations & Unverified Checks

- **Disposable-database downgrade/re-upgrade unverified:** Local `rakshak` MySQL user only holds `ALL PRIVILEGES ON rakshak.*` (no `CREATE DATABASE` privilege), so `alembic downgrade base` → `upgrade head` was not run against the active dev DB. Run against an admin-created disposable database if required before production rollout.
- **Pre-existing warning (non-blocking):** `StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated; install httpx2 instead.`
- **Timestamp `server_default`:** Timestamp columns use Python-side `utc_now` defaults only; raw SQL inserts omitting `created_at`/`updated_at`/`assessed_at` must supply explicit UTC timestamps.
- **Root `.env.example`:** All backend `Settings` keys exist in root `.env.example`; a duplicate `backend/.env.example` was intentionally omitted to avoid config drift.

---

## 9. Setup, Migration & Testing Commands

Do not commit `.env` files or credentials. Configure `.env` from root `.env.example` (`DATABASE_URL`, `REDIS_URL`, `AI_SERVICE_URL`, `JWT_SECRET`, `OSRM_URL`).

```powershell
# 1. Start local MySQL and Redis infrastructure (from repository root)
docker compose up -d mysql redis

# 2. Copy root environment template (fill in local values as needed)
Copy-Item .env.example .env

# 3. Apply and verify the core schema migration (from backend/)
Set-Location backend
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m alembic current
..\.venv\Scripts\python.exe -m alembic heads
..\.venv\Scripts\python.exe -m alembic check

# 4. Run the complete backend test suite
..\.venv\Scripts\python.exe -m pytest -v

# 5. Start the FastAPI backend locally with hot reload
..\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Read-only live health check (from `backend/`):
```powershell
..\.venv\Scripts\python.exe -c "from fastapi.testclient import TestClient; from app.main import app; r = TestClient(app).get('/health'); print(r.status_code, r.json())"
```

---

## 10. Readiness for Subsequent Member 3 Issues

The core foundation is ready for **Issues #16–#21 (`M3-02`–`M3-07`)**:
- `M3-02` (JWT/RBAC) can build directly on `User`, `UserRole`, `Settings.JWT_SECRET`, and `get_db`.
- `M3-03` (Zones) can build on `Region`, `Zone`, and nullable `Incident.zone_id`.
- `M3-04`–`M3-06` (SOS intake, lifecycle, AI integration) can build on `Incident`, `IncidentUpdate`, `RiskAssessment`, `app.core.pagination`, and standardized error handling (add `idempotency_key` migration in `M3-04`).
- `M3-07` (Audit & RBAC tests) can build on `AuditLog` and the existing pytest layout.
