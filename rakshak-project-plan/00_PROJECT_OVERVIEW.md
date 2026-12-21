# RAKSHAK — Project Overview

**Project Name:** RAKSHAK — AI-Powered Disaster Response Coordination Platform  
**Version:** 2.0 (Planning & Architecture Baseline)  
**Repository:** `https://github.com/Rakshadevaraju08/Rakshak.git` (Note: prompt also references `Rakshak.0.git`; current local `origin` remote is `Rakshak.git`)  
**Team Size:** 5 Developers  

## 1. Vision & Problem Statement
During disasters (floods, earthquakes, landslides, cyclones), citizen emergency reports are fragmented, duplicated, incomplete, or delayed. Operators lack a unified view of incident severity, rescue team availability, hospital capacity, and road accessibility.

**Rakshak** converts scattered emergency reports into structured, zone-assigned incidents, provides explainable AI-assisted risk assessment and resource recommendations, supports hazard-aware route planning, and coordinates rescue operations through a **human-verified dispatch workflow** with real-time updates.

## 2. Core Product Goals
1. **Low-friction Citizen SOS:** Mobile-first emergency reporting with GPS/manual pin, photo attachment, offline queue, and unique reference tracking.
2. **Centralized Incident Management:** Unified queue and live map with verification, deduplication, status lifecycle, and audit trail.
3. **Explainable AI Decision Support:** Risk scoring, contributing factors, uncertainty/data-quality indicators, and escalation indicators—always subject to operator override.
4. **Human-Verified Dispatch:** Resource eligibility filtering, capability/ETA/workload ranking, route alternatives with hazard warnings, and explicit operator approval.
5. **Rescue Team & Hospital Coordination:** Mobile-first mission updates (acknowledge → en-route → arrived → in-progress → completed) and timestamped hospital capacity tracking.
6. **Real-Time Operations:** Authenticated, role- and zone-scoped WebSocket updates backed by durable database persistence.

## 3. First-Release Non-Goals
- Fully autonomous emergency dispatch (human approval is mandatory).
- Guaranteed prediction of disaster escalation or safe routes.
- Nationwide or city-wide production deployment (bounded 3–5 zone pilot region).
- Unverified live hospital-capacity claims (all simulated/demo data is explicitly labeled `DEMO/SIMULATED`).

## 4. Five-Member Module Allocation
| Member | Module | Technical Area | Primary Ownership |
|---|---|---|---|
| **Member 1** | Citizen Experience & Emergency Intake | Frontend | Citizen PWA, SOS form, GPS/manual pin, offline queue, tracking |
| **Member 2** | Operator Command Centre | Frontend | Operator/Supervisor dashboard, live map, AI/resource/route/dispatch UI |
| **Member 3** | Core Backend, Auth & Incident Management | Backend | FastAPI foundation, Auth/RBAC, incidents, zones, GPS-to-zone, audit |
| **Member 4** | Operations Backend, Resources, Dispatch & Real-Time | Backend | Teams, resources, hospitals, dispatch workflow, routing, WebSockets/Redis |
| **Member 5** | AI Service & Intelligence Integration | AI / ML | Risk assessment, escalation, resource recommendation, contracts & tests |

## 5. Documentation Index
- [01_EXISTING_PROJECT_AUDIT.md](./01_EXISTING_PROJECT_AUDIT.md) — Current repository state and gap analysis
- [02_FINAL_ARCHITECTURE.md](./02_FINAL_ARCHITECTURE.md) — Target 3-layer architecture and diagrams
- [03_END_TO_END_WORKFLOW.md](./03_END_TO_END_WORKFLOW.md) — 21-step end-to-end scenario and sequence diagrams
- [04_MODULE_DIVISION.md](./04_MODULE_DIVISION.md) — Detailed responsibilities, deliverables, and tests per member
- [05_SHARED_API_CONTRACTS.md](./05_SHARED_API_CONTRACTS.md) — REST, WebSocket, and AI service contracts
- [06_DATABASE_DESIGN.md](./06_DATABASE_DESIGN.md) — Unified MySQL schema, ownership, and migrations
- [07_DATASETS_AND_DATA_SOURCES.md](./07_DATASETS_AND_DATA_SOURCES.md) — External data sources and `DEMO/SIMULATED` seed strategy
- [08_INTEGRATION_STRATEGY.md](./08_INTEGRATION_STRATEGY.md) — Milestones 0–7 and integration checkpoints
- [09_TESTING_AND_DEPLOYMENT.md](./09_TESTING_AND_DEPLOYMENT.md) — Test pyramid, E2E verification, and deployment guide
- [10_TEAM_IMPLEMENTATION_GUIDE.md](./10_TEAM_IMPLEMENTATION_GUIDE.md) — Git workflow, branching, PR rules, and local setup
- [screenshot-mapping/SCREENSHOT_TO_PAGE_MAPPING.md](./screenshot-mapping/SCREENSHOT_TO_PAGE_MAPPING.md) — UI reference mapping and missing page specs
- [issues/](./issues/) — Per-member GitHub issue specifications
- [github-issue-import/](./github-issue-import/) — CSV, JSON, and `gh` CLI import scripts
