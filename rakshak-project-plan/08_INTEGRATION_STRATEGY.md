# 08 — Integration Strategy & Milestones

| Milestone | Name | Goal & Checkpoint | Exit Criteria |
|---|---|---|---|
| **M0** | Audit & Contracts | Agree on architecture, APIs, DB schema, and module ownership | All 5 docs signed off; `develop` & feature branches created |
| **M1** | Independent Foundations | Each member builds their module using agreed mock contracts | Unit tests pass per module; Docker/local dev runs |
| **M2** | Core Vertical Integration | Connect Citizen SOS (M1) + Operator Queue (M2) to Core BE (M3) | SOS persists in MySQL, assigns zone, appears in Operator list |
| **M3** | AI Integration | Connect Core BE (M3) & Ops BE (M4) to AI Service (M5) | Risk score, factors & confidence persisted and shown in UI |
| **M4** | Resource & Dispatch | Connect Recommendations, Routes, and Human-Approved Dispatch (M2, M4, M5) | Operator reviews route warnings & approves dispatch |
| **M5** | Real-Time & Field Ops | Connect WebSockets/Redis & Rescue Team PWA (M2, M4) | Team receives mission, updates status, Operator sees live |
| **M6** | End-to-End Hardening | Full 21-step scenario, RBAC, offline sync, and failure-mode tests | All E2E & permission tests pass without mock data |
| **M7** | Deployment & Demo | Finalize `.env.example`, seed scripts, and demo runbook | Live 21-step demo succeeds cleanly |
