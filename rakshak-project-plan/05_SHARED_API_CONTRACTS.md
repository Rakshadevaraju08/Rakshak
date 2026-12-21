# 05 — Shared API Contracts

## 1. Global API Conventions
- **Base URL:** `/api/v1` (Backend), `/ai/v1` (AI Service), `/ws/v1` (WebSockets)
- **Auth:** `Authorization: Bearer <JWT>` for `operator`, `rescue_team`, `supervisor`. Citizen SOS (`POST /api/v1/incidents`) allows guest/rate-limited access; tracking (`GET /api/v1/incidents/track/{reference_code}`) returns only citizen-permitted fields.
- **Standard Error Format:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid latitude/longitude coordinates",
    "details": [{ "field": "latitude", "issue": "must be between -90 and 90" }]
  }
}
```
- **Pagination:** `?page=1&limit=20` returning `{ "items": [...], "total": 100, "page": 1, "limit": 20 }`.

---

## 2. Core REST Endpoints (Member 3)
| Method | Endpoint | Auth / Roles | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public | Issue JWT access/refresh tokens |
| `GET` | `/api/v1/auth/me` | Any authenticated | Current user profile & role |
| `POST` | `/api/v1/incidents` | Public (Rate-limited) | Create Citizen SOS; assigns zone; calls AI risk |
| `GET` | `/api/v1/incidents/track/{ref}` | Public (by reference) | Citizen-safe status & timeline |
| `GET` | `/api/v1/incidents` | `operator`, `supervisor` | List/filter incidents (zone, status, category, priority) |
| `GET` | `/api/v1/incidents/{id}` | `operator`, `supervisor`, `rescue_team` (assigned) | Full incident details, evidence, risk, history |
| `PATCH` | `/api/v1/incidents/{id}` | `operator`, `supervisor` | Verify, reject, merge duplicate, or update status |
| `GET` | `/api/v1/zones` | Authenticated | List operational zones & GeoJSON boundaries |

---

## 3. Operations REST Endpoints (Member 4)
| Method | Endpoint | Auth / Roles | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/resources/teams` | `operator`, `supervisor` | List rescue teams, capabilities & availability |
| `GET` | `/api/v1/incidents/{id}/recommendations` | `operator`, `supervisor` | Eligible teams ranked by AI Service |
| `POST` | `/api/v1/routes/plan` | `operator`, `supervisor` | Route alternatives + `road_conditions` hazard warnings |
| `POST` | `/api/v1/dispatches` | `operator`, `supervisor` | **Human-approved** dispatch creation |
| `PATCH` | `/api/v1/dispatches/{id}` | `operator`, `supervisor` | Reassign or cancel dispatch |
| `GET` | `/api/v1/teams/me/missions` | `rescue_team` | Active & past missions for logged-in team |
| `PATCH` | `/api/v1/dispatches/{id}/status` | `rescue_team` (assigned) | Mission progression (`acknowledged` → `en_route` → `arrived` → `in_progress` → `completed`) |
| `GET` | `/api/v1/hospitals` | `operator`, `supervisor`, `rescue_team` | Hospital profiles, capabilities, timestamped capacity |

---

## 4. AI Service Contracts (Member 5)
| Method | Endpoint | Consumer | Request / Response Summary |
|---|---|---|---|
| `POST` | `/ai/v1/assess-risk` | Member 3 (on SOS) | **Req:** `incident_id`, `category`, `description`, `lat`, `lng`, `zone_id`. **Res:** `score` (0–100), `level` (`LOW`/`MEDIUM`/`HIGH`/`CRITICAL`), `factors` (`list[str]`), `confidence` (0–1), `data_gaps` (`list[str]`), `model_version`. |
| `POST` | `/ai/v1/predict-escalation` | Member 3 / 4 | **Req:** `incident_id`, `category`, `current_score`, `zone_context`. **Res:** `escalation_risk`, `horizon_minutes`, `uncertainty`, `model_version`. |
| `POST` | `/ai/v1/recommend-resources` | Member 4 | **Req:** `incident_id`, `category`, `risk_level`, `lat`, `lng`, `eligible_teams[]`. **Res:** `ranked_teams[]` (`team_id`, `rank_score`, `reasons[]`, `eta_minutes`), `model_version`. |

---

## 5. WebSocket Contract (`/ws/v1/operations`) — Member 4
- **Auth:** `ws://host/ws/v1/operations?token=<JWT>`
- **Subscription:** Scoped by `role` (`operator`/`supervisor` receive zone/region events; `rescue_team` receives only their `team_id` dispatches).
- **Events:**
  - `incident.created`: `{ incident_id, reference_code, category, zone_id, risk_level, created_at }`
  - `incident.updated`: `{ incident_id, old_status, new_status, updated_at }`
  - `dispatch.created`: `{ dispatch_id, incident_id, team_id, hospital_id, status }`
  - `dispatch.updated`: `{ dispatch_id, team_id, old_status, new_status, updated_at }`
