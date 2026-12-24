# 06 — Database Design (MySQL 8.0)

## 1. Schema Conventions
- **Engine:** MySQL 8.0 (`InnoDB`, `utf8mb4_unicode_ci`)
- **Timestamps:** All `*_at` columns stored in **UTC** (`DATETIME(6)`).
- **Migrations:** Managed via **Alembic** (`backend/alembic/`). Member 3 owns core migrations; Member 4 owns operational migrations.

---

## 2. Entity Ownership & Core Tables

### Member 3 Owned Tables
- `users`: `id` (PK), `name`, `email` (unique), `phone`, `password_hash`, `role` (`citizen`, `operator`, `rescue_team`, `supervisor`), `is_active`, `created_at`
- `regions`: `id` (PK), `name`, `boundary_geojson` (JSON), `is_active`
- `zones`: `id` (PK), `region_id` (FK → `regions.id`), `name`, `boundary_geojson` (JSON), `supervisor_id` (FK → `users.id`), `is_active`
- `incidents`: `id` (PK), `reference_code` (unique, e.g. `RAK-2026-0001`), `reporter_id` (nullable FK → `users.id`), `category`, `description`, `latitude`, `longitude`, `accuracy_meters`, `zone_id` (nullable FK → `zones.id`, `ON DELETE RESTRICT`), `source` (`web_sos`, `offline_sync`, `demo`), `status`, `duplicate_of_id` (nullable FK → `incidents.id`), `created_at`, `updated_at`
  - *`incidents.zone_id` policy (team-approved):* `NULL` represents an unassigned incident (including SOS reports outside registered pilot zones). The FK retains `ON DELETE RESTRICT` to preserve historical zone associations; deactivate zones via `is_active = false` rather than physically deleting them. Downstream consumers (APIs, UI filters, dashboards, WebSockets, and AI integration) must support nullable `zone_id` values and keep unassigned incidents visible.
- `incident_updates`: `id` (PK), `incident_id` (FK → `incidents.id`), `actor_id` (nullable FK → `users.id`), `old_status`, `new_status`, `note`, `created_at`
- `risk_assessments`: `id` (PK), `incident_id` (FK → `incidents.id`), `model_version`, `score`, `level`, `factors_json` (JSON), `confidence`, `data_gaps_json` (JSON), `is_override` (BOOL), `override_reason`, `assessed_at`
- `audit_logs`: `id` (PK), `actor_id` (nullable FK → `users.id`), `action`, `target_type`, `target_id`, `details_json` (JSON), `created_at`

### Member 4 Owned Tables
- `rescue_teams`: `id` (PK), `name`, `team_type`, `home_zone_id` (FK → `zones.id`), `availability` (`available`, `busy`, `offline`), `current_lat`, `current_lng`, `last_location_at`
- `team_members`: `id` (PK), `team_id` (FK → `rescue_teams.id`), `user_id` (FK → `users.id`), `membership_role`
- `resources`: `id` (PK), `name`, `resource_type`, `quantity`, `status`, `assigned_team_id` (FK → `rescue_teams.id`), `updated_at`
- `hospitals`: `id` (PK), `name`, `latitude`, `longitude`, `capabilities_json` (JSON), `reported_capacity`, `capacity_updated_at`, `source` (`DEMO/SIMULATED` or verified source)
- `dispatches`: `id` (PK), `incident_id` (FK → `incidents.id`), `team_id` (FK → `rescue_teams.id`), `hospital_id` (nullable FK → `hospitals.id`), `approved_by` (FK → `users.id`), `status` (`assigned`, `acknowledged`, `en_route`, `arrived`, `in_progress`, `completed`, `cancelled`), `created_at`, `updated_at`
- `routes`: `id` (PK), `dispatch_id` (FK → `dispatches.id`), `provider`, `distance_meters`, `eta_seconds`, `geometry_geojson` (JSON), `warnings_json` (JSON), `calculated_at`
- `road_conditions`: `id` (PK), `segment_name`, `geometry_geojson` (JSON), `condition` (`flooded`, `blocked`, `damaged`), `severity`, `source`, `verified_at`, `expires_at`
