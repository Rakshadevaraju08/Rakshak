# 02 — Final System Architecture

## 1. Current vs. Target State
- **Current State (As-Is):** Greenfield repository containing `README.md` and `docs/RAKSHAK_Project_Blueprint_v2.md`. No running services exist yet.
- **Target State (To-Be):** A 3-layer modular architecture (Frontend, Backend Modular Monolith, AI Service) backed by MySQL, Redis, Evidence Storage, and OSRM/OpenStreetMap.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Layer 1: Frontend (React + Vite + Tailwind + Leaflet)"]
        Citizen["Citizen PWA\n(Mobile-First)"]
        Operator["Operator Command Centre\n(Desktop-First)"]
        Rescue["Rescue Team PWA\n(Mobile-First)"]
        Admin["Supervisor / Admin Area\n(Protected Routes)"]
    end

    subgraph Backend["Layer 2: Backend Modular Monolith (FastAPI)"]
        Gateway["REST API (/api/v1) & WebSocket Gateway (/ws/v1)"]
        Auth["Auth & RBAC"]
        Incidents["Incident & Zone Management"]
        Resources["Resource & Hospital Management"]
        Dispatch["Dispatch & Route Orchestration"]
        Audit["Audit & Notification Service"]
    end

    subgraph AI["Layer 3: AI Service (Python FastAPI)"]
        Risk["Risk Assessment Engine"]
        Escalation["Escalation Predictor"]
        Recommend["Resource Recommender"]
    end

    subgraph Infra["Supporting Infrastructure"]
        MySQL[("MySQL 8.0\n(Durable Source of Truth)")]
        Redis[("Redis\n(Pub/Sub & Rate Limiting)")]
        Files[("Evidence Storage\n(Local / S3-compatible)")]
        Routing["Routing Engine\n(OSRM + Hazard Overlay)"]
        Maps["OpenStreetMap / Leaflet Tiles"]
    end

    Citizen --> Gateway
    Operator --> Gateway
    Rescue --> Gateway
    Admin --> Gateway

    Citizen -.-> Maps
    Operator -.-> Maps
    Rescue -.-> Maps

    Gateway --> Auth
    Gateway --> Incidents
    Gateway --> Resources
    Gateway --> Dispatch
    Gateway --> Audit

    Incidents --> Risk
    Risk --> Escalation
    Dispatch --> Recommend
    Dispatch --> Routing

    Incidents --> MySQL
    Resources --> MySQL
    Dispatch --> MySQL
    Audit --> MySQL

    Gateway <--> Redis
    Incidents --> Files
```

---

## 3. Frontend-to-Backend Communication Diagram

```mermaid
flowchart LR
    subgraph FE["Frontend Apps"]
        C["Citizen PWA"]
        O["Operator Dashboard"]
        R["Rescue Team PWA"]
    end

    subgraph AuthN["Authentication"]
        Guest["Guest / Reference Token\n(Citizen SOS)"]
        JWT["JWT Bearer Token\n(Operator / Rescue / Admin)"]
    end

    subgraph BE["FastAPI Backend"]
        REST["REST API\n/api/v1/*"]
        WS["WebSocket Gateway\n/ws/v1/operations"]
    end

    C -->|"POST /incidents (Guest/Rate-Limited)"| REST
    C -->|"GET /incidents/{ref}"| REST
    O -->|"JWT + REST"| REST
    R -->|"JWT + REST"| REST
    O <-->|"JWT Auth + Zone/Role Sub"| WS
    R <-->|"JWT Auth + Team Sub"| WS
```

---

## 4. Backend-to-AI Communication Diagram

```mermaid
sequenceDiagram
    participant BE as FastAPI Backend
    participant AI as AI Service (/ai/v1)
    participant DB as MySQL

    BE->>AI: POST /ai/v1/assess-risk (incident + zone context)
    AI-->>BE: RiskAssessmentResponse (score, level, factors, confidence, model_version)
    BE->>DB: Persist risk_assessments record
    Note over BE,AI: On timeout/error, Backend falls back to rules-based indicator & logs warning

    BE->>AI: POST /ai/v1/recommend-resources (incident + eligible teams)
    AI-->>BE: ResourceRecommendationResponse (ranked_teams, explanations, model_version)
```

---

## 5. Database Interaction Diagram

```mermaid
flowchart TB
    subgraph Core["Member 3 Owned Tables"]
        users
        regions
        zones
        incidents
        incident_updates
        audit_logs
    end

    subgraph Ops["Member 4 Owned Tables"]
        rescue_teams
        team_members
        resources
        hospitals
        dispatches
        routes
        road_conditions
    end

    subgraph AI_Tables["Member 3/5 Shared"]
        risk_assessments
    end

    incidents --> zones
    zones --> regions
    incident_updates --> incidents
    risk_assessments --> incidents
    dispatches --> incidents
    dispatches --> rescue_teams
    dispatches --> hospitals
    routes --> dispatches
    team_members --> rescue_teams
    team_members --> users
    resources --> rescue_teams
```
