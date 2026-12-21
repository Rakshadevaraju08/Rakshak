# 03 — End-to-End Workflow

## 1. Complete 21-Step End-to-End Scenario

| Step | Action | Module | Member | API / Mechanism | DB Interaction |
|---|---|---|---|---|---|
| 1 | Citizen opens Rakshak PWA | Citizen FE | M1 | Static / PWA load | — |
| 2 | Citizen submits SOS with GPS/manual pin & details | Citizen FE | M1 | `POST /api/v1/incidents` | — |
| 3 | Backend validates payload, coordinates & rate limit | Core BE | M3 | Pydantic validation | — |
| 4 | Backend persists incident & generates unique reference | Core BE | M3 | `INSERT incidents` | `incidents`, `incident_updates` |
| 5 | Backend assigns geographical zone via GPS-to-zone lookup | Core BE | M3 | Point-in-polygon / bbox | `zones` |
| 6 | Incident appears on Operator Dashboard (REST + WS) | Operator FE | M2 | `WS incident.created` | `incidents` |
| 7 | Backend requests AI risk & escalation assessment | Core BE / AI | M3, M5 | `POST /ai/v1/assess-risk` | — |
| 8 | AI returns score, band, factors, confidence & version | AI Service | M5 | JSON response | `risk_assessments` |
| 9 | Operator reviews assessment (can override with reason) | Operator FE | M2 | `PATCH /api/v1/incidents/{id}` | `risk_assessments`, `audit_logs` |
| 10 | Operator requests resource recommendations | Operator FE | M2 | `GET /api/v1/incidents/{id}/recommendations` | — |
| 11 | System filters eligible teams & AI ranks candidates | Ops BE / AI | M4, M5 | `POST /ai/v1/recommend-resources` | `rescue_teams`, `resources` |
| 12 | Route service returns alternatives & road/hazard warnings | Ops BE | M4 | `POST /api/v1/routes/plan` | `road_conditions` |
| 13 | Operator explicitly approves dispatch | Operator FE / Ops BE | M2, M4 | `POST /api/v1/dispatches` | `dispatches`, `routes`, `audit_logs` |
| 14 | Rescue team receives assignment notification | Ops BE / Rescue | M4, M2 | `WS dispatch.created` | `dispatches` |
| 15 | Rescue team acknowledges mission | Rescue UI / Ops BE | M2, M4 | `PATCH /api/v1/dispatches/{id}/status` | `dispatches` |
| 16 | Rescue team updates status (en-route → arrived → in-progress) | Rescue UI / Ops BE | M2, M4 | `PATCH /api/v1/dispatches/{id}/status` | `dispatches`, `incidents` |
| 17 | Operator receives real-time updates | Operator FE | M2 | `WS dispatch.updated` | — |
| 18 | Hospital coordination recorded if needed | Operator/Rescue/Ops | M2, M4 | `PATCH /api/v1/dispatches/{id}` | `hospitals`, `dispatches` |
| 19 | Rescue team completes operation | Rescue UI / Ops BE | M2, M4 | `PATCH /api/v1/dispatches/{id}/status` | `dispatches` |
| 20 | Incident closed with complete history & audit | Operator FE / Core BE | M2, M3 | `PATCH /api/v1/incidents/{id}` | `incidents`, `incident_updates`, `audit_logs` |
| 21 | Citizen views permitted status updates | Citizen FE | M1 | `GET /api/v1/incidents/track/{ref}` | `incidents`, `incident_updates` |

---

## 2. Critical Sequence Diagram: SOS to Human-Verified Dispatch

```mermaid
sequenceDiagram
    actor Citizen
    participant C_FE as Citizen PWA (M1)
    participant Core as Core BE (M3)
    participant AI as AI Service (M5)
    participant Ops as Ops BE (M4)
    participant O_FE as Operator UI (M2)
    actor Operator
    participant R_FE as Rescue UI (M2)

    Citizen->>C_FE: Submit SOS (GPS, category, description)
    C_FE->>Core: POST /api/v1/incidents
    Core->>Core: Validate & assign Zone
    Core->>AI: POST /ai/v1/assess-risk
    AI-->>Core: Risk score, band, factors, confidence
    Core-->>C_FE: 201 Created (reference_code)
    Core->>O_FE: WS: incident.created

    Operator->>O_FE: Review incident & AI assessment
    Operator->>O_FE: Request recommendations & routes
    O_FE->>Ops: GET /api/v1/incidents/{id}/recommendations
    Ops->>AI: POST /ai/v1/recommend-resources
    AI-->>Ops: Ranked eligible teams
    Ops-->>O_FE: Recommendations + Route warnings

    Operator->>O_FE: Approve Dispatch (Team + Hospital)
    O_FE->>Ops: POST /api/v1/dispatches
    Ops->>Ops: Persist dispatch & route
    Ops->>R_FE: WS: dispatch.created
    R_FE->>Ops: PATCH /api/v1/dispatches/{id}/status (acknowledged -> completed)
    Ops->>O_FE: WS: dispatch.updated
```
