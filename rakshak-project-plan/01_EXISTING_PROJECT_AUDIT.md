# 01 — Existing Project Audit

**Audit Date:** 2026-12-21  
**Repository:** `c:\Users\Raksha\Rakshak`  
**Current Branch:** `main` (up to date with `origin/main`)  
**Remote:** `origin -> https://github.com/Rakshadevaraju08/Rakshak.git`

---

## 1. Repository & Git State
- **Tracked files:** `README.md` (contains `# Rakshak`)
- **Untracked files:** `docs/RAKSHAK_Project_Blueprint_v2.md` (456 lines, v2.0 product and architectural blueprint)
- **Branches:** Only `main` exists locally and on `origin`.
- **Uncommitted user changes:** None to tracked files; `docs/` is untracked and must be preserved.

## 2. Component-by-Component Audit

| Component | Current Status | Classification | Findings |
|---|---|---|---|
| **Frontend (Citizen PWA)** | Not present in repo | **Missing** | No `frontend/` directory, `package.json`, React/Vite app, or citizen pages exist yet. |
| **Frontend (Operator & Supervisor)** | Not present in repo | **Missing** | No operator dashboard, live map, or admin pages exist yet. Reference screenshots (8 images) were supplied for UI design. |
| **Frontend (Rescue Team PWA)** | Not present in repo | **Missing** | No rescue team mission UI exists yet. |
| **Backend (Core FastAPI)** | Not present in repo | **Missing** | No `backend/` directory, FastAPI app, auth/RBAC, incident endpoints, or zone logic exist yet. |
| **Backend (Operations / Dispatch)** | Not present in repo | **Missing** | No resource, hospital, dispatch, routing, or WebSocket/Redis implementation exists yet. |
| **AI Service Layer** | Not present in repo | **Missing** | No `ai-service/` directory, Python models, or inference endpoints exist in this repository. |
| **Database Schema & Migrations** | Not present in repo | **Missing** | No MySQL schema, Alembic migrations, or seed scripts exist yet. |
| **Documentation & Blueprint** | `docs/RAKSHAK_Project_Blueprint_v2.md` | **Completed** | Comprehensive v2.0 blueprint is present and serves as the source-of-truth target specification. |
| **UI Reference Screenshots** | 8 uploaded reference images | **Completed** | Visual references for Command Centre, Live Map, Resource Management, AI Intelligence, Flood-Aware Routing, and Incident Reports. |

## 3. Key Audit Conclusions & Implications
1. **Greenfield Codebase with Blueprint & Visuals:** Unlike a partially built repo, `c:\Users\Raksha\Rakshak` currently contains only `README.md` and `docs/RAKSHAK_Project_Blueprint_v2.md`. All application layers (Frontend, Backend, AI Service, Database) must be built from scratch following the blueprint.
2. **AI Service Note:** Because no pre-existing AI service code is present in this repository, **Member 5** will establish the Python AI Service (`ai-service/`) with clean, well-documented, deterministic/ML-ready risk assessment, escalation prediction, and resource recommendation models and contracts, rather than wrapping legacy code.
3. **Recommended Target Stack (per Blueprint Section 6):**
   - **Frontend:** React + Vite + Tailwind CSS + Leaflet (OpenStreetMap)
   - **Backend:** Python FastAPI (modular monolith) + WebSockets
   - **Database:** MySQL (with SQLAlchemy + Alembic migrations)
   - **Cache / Pub-Sub:** Redis (for WebSocket fan-out; MySQL remains durable source of truth)
   - **AI Service:** Python FastAPI / Pydantic microservice (`ai-service/`)
   - **Routing:** OSRM / OpenRouteService (with deterministic fallback + hazard/closure overlay)
4. **Repository Protection:** We will not modify `main` directly during development. All 5 members will work on dedicated `feature/member-<N>-*` branches off `develop`.
