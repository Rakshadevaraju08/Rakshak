# 10 — Team Implementation Guide

## 1. Git Branching Workflow
```text
main (protected — production/demo releases only)
└── develop (integration branch)
    ├── feature/member-1-citizen-frontend
    ├── feature/member-2-operator-frontend
    ├── feature/member-3-core-backend
    ├── feature/member-4-operations-backend
    └── feature/member-5-ai-service
```

### Rules
1. **No direct commits** to `main` or `develop`.
2. Every PR must reference a GitHub issue (e.g. `Closes #12`) and pass module tests.
3. Sync your feature branch regularly: `git fetch origin && git rebase origin/develop`.
4. Never commit `.env`, API keys, or local database dumps.

## 2. Quick-Start Local Setup (Target)
1. Copy `.env.example` to `.env`.
2. Start infrastructure: `docker compose up -d mysql redis`
3. Run Backend (M3/M4): `cd backend && alembic upgrade head && uvicorn app.main:app --reload --port 8000`
4. Run AI Service (M5): `cd ai-service && uvicorn app.main:app --reload --port 8001`
5. Run Frontend (M1/M2): `cd frontend && npm install && npm run dev`
