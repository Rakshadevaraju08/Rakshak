# 09 — Testing & Deployment Guide

## 1. Testing Pyramid
- **Unit Tests:**
  - Frontend (M1, M2): Vitest + React Testing Library (offline queue, form validation, RBAC guards).
  - Backend (M3, M4): Pytest (zone point-in-polygon, status transitions, dispatch rules).
  - AI Service (M5): Pytest (risk scoring bounds, missing-data handling, deterministic fallbacks).
- **API & Contract Tests:**
  - Validate all `/api/v1/*` and `/ai/v1/*` endpoints against `05_SHARED_API_CONTRACTS.md` schemas.
  - **Mandatory RBAC Matrix Tests:** Verify `citizen` cannot access `/operator/*` or `/api/v1/dispatches`, `rescue_team` can only update assigned dispatches, and unauthenticated requests return `401`.
- **End-to-End (E2E) Tests:**
  - Playwright/Cypress running the 21-step scenario from Citizen SOS → Zone Assignment → AI Risk → Operator Approval → Rescue Team Completion → Citizen Tracking.

## 2. Deployment & Environment
- **Local / Staging:** `docker-compose.yml` orchestrating `frontend` (Vite/Nginx), `backend` (FastAPI/Uvicorn), `ai-service` (FastAPI/Uvicorn), `mysql` (8.0), and `redis` (7.x).
- **Secrets:** Never commit `.env`. Maintain `.env.example` with `DATABASE_URL`, `REDIS_URL`, `AI_SERVICE_URL`, `JWT_SECRET`, `OSRM_URL`.
