# RAKSHAK — PROJECT BLUEPRINT
## AI-Powered Disaster Response Coordination Platform
**Version:** 2.0  
**Purpose:** Source-of-truth product and implementation blueprint for Antigravity IDE and a five-member team.

# 1. Project overview
Rakshak is an AI-assisted disaster response coordination platform for floods, earthquakes, landslides, cyclones and other emergencies. It turns scattered emergency reports into structured incidents, helps operators assess urgency, recommends suitable response resources and routes, and coordinates rescue operations through a human-verified workflow.

## Problem statement
During disasters, citizens report emergencies through different channels. Information becomes fragmented, duplicated, incomplete or delayed. Operators may lack a shared view of incident severity, team availability, hospital capacity and road accessibility. Rakshak helps convert uncertain, changing information into timely, coordinated and accountable response decisions.

## Product goals
1. Make it easy for a citizen or bystander to submit an emergency report.
2. Consolidate reports into a central incident workflow.
3. Provide explainable AI-assisted risk assessment and escalation indicators.
4. Recommend resources using capability, availability, workload and travel context.
5. Support route planning with known road closures and hazard information.
6. Keep dispatch decisions under authorized human control.
7. Provide real-time updates to authorized users.
8. Maintain traceable incident and dispatch history.

## First-release non-goals
- Fully autonomous emergency dispatch.
- Guaranteed prediction of disaster escalation or safe routes.
- Nationwide or city-wide production deployment.
- Unverified live hospital-capacity claims.
- Replacing official emergency services or incident-command procedures.

# 2. User roles and access model
| Role | Purpose | Main permissions |
|---|---|---|
| Citizen / Reporter | Submit and follow up on an emergency report | Create SOS, share location/details, receive reference, view permitted status |
| Operator / Dispatcher | Coordinate incidents and response | Review/verify incidents, inspect AI recommendations, select resources, approve dispatch, monitor |
| Rescue Team | Execute assigned missions | View assignments, acknowledge, update status, submit field reports, request backup |
| Supervisor / Admin | Configure and oversee deployment | Manage accounts, roles, zones, teams, resources, facilities, configuration and audit records |

A citizen may be a victim, family member, neighbour or bystander. Do not require lengthy registration before an emergency report. Use low-friction/guest reporting where practical, with suitable abuse controls. Do not expose personal contact information or precise locations to users who do not need them. Backend authorization is mandatory; frontend route guards alone are insufficient.

# 3. Geographic pilot strategy
Start with one bounded pilot region rather than an entire city, state or country. Choose an area for which the team can prepare realistic map data, sample incidents, facilities and response resources.

Divide it into a small number of meaningful operational zones—often 3–5 for a prototype if appropriate. Prefer wards, panchayats or recognized response sectors. Otherwise define sectors based on geography, road access, terrain, population and response coverage. Do not use tiny arbitrary map squares as the primary ownership model. A grid/hex system may be used internally for heatmaps.

## Zone workflow
1. Citizen submits SOS with GPS or manually selected location.
2. Backend validates coordinates and determines the zone using its boundary.
3. Incident appears in the region-wide queue and map.
4. Operator filters by zone, status, category and priority.
5. Resource recommendations may consider teams outside the incident's zone.
6. Cross-zone dispatch and handover are recorded.
7. Supervisor reviews zone workload and coverage.

Use OpenStreetMap for prototype maps and geographic features where licence and service terms permit. Use verified official/partner sources for operational road closures and hazards where available. Label simulated data and record source/update time.

# 4. Functional requirements
## Citizen SOS reporting
- Mobile-first SOS experience; emergency category and concise description.
- GPS capture with permission handling; manual map pin/landmark fallback.
- Optional photo attachment and minimal contact/consent.
- Unique report reference and permitted status tracking.
- Offline queue where feasible, with pending/sent/failed states.
- Retry-safe synchronization and duplicate prevention.
- Do not show “submitted” until server acknowledgement. Offline reports must be labelled pending.

## Incident management
- Central incident list and map; search/filter by zone, status, category, date and priority.
- Details, location, permission-limited reporter information, evidence and history.
- Verification/rejection with reasons; duplicate linking/merging.
- Status transitions, ownership and audit trail.
Suggested statuses: Submitted → Received → Under Review → Verified → Prioritized → Assigned → In Progress → Resolved/Closed. Also support Duplicate, Rejected and Unable to Verify with reasons.

## AI risk assessment
- Reuse the existing AI service and actual model implementation wherever possible.
- Return risk score/band, contributing factors, model/rule version and confidence/data-quality indicators where supported.
- Show missing, stale or conflicting information.
- Store assessment history.
- Allow authorized operator override with a recorded reason.
- Do not invent model accuracy or replace a working model without a documented reason.

## Escalation prediction
Use existing validated capability if available. Distinguish forecasts from facts. Show prediction horizon, inputs, uncertainty and timestamp. If reliable data is unavailable, use a transparent rules-based indicator rather than claiming predictive performance.

## Resource recommendation
Filter unavailable teams and teams missing mandatory skills/equipment. Rank eligible candidates using capability, availability, ETA, workload and zone-coverage impact. Explain recommendations. Operator chooses/overrides; no automatic dispatch in the first release.

## Route planning
Show route alternatives and ETA from an available routing engine/provider. Check against known closures/hazards. Display warnings, source and update time. Never call a route “safe” merely because a routing API returned it.

## Hospital coordination
Maintain facility profile, capabilities, location and contact details. Show capacity only with source and last-confirmed time. Treat unknown/stale capacity as unknown.

## Rescue team operations
Team availability, assigned missions, acknowledgement, en-route/arrived/in-progress/completed updates, backup requests, field reports and low-bandwidth/last-synced indicators.

## Real-time coordination
Publish incident, dispatch and team-status events. Authenticate WebSockets and authorize subscriptions by role, assignment and zone. Persist important state changes before broadcasting. Redis Pub/Sub is not the durable source of truth.

# 5. Frontend experience and design
Build three primary experiences: Citizen mobile-first PWA, Operator desktop-first command centre, Rescue Team mobile-first PWA. Supervisor/Admin features can be protected areas of the operator app.

## Visual direction
Use a professional emergency-operations visual language. Preserve the repository's existing design system where practical. Use high contrast, clear Critical/High/Medium/Low labels, and never communicate severity by color alone. Put map, incident queue and contextual details at the centre of operator workflow. Show source and last-updated time for changing data. Include loading, empty, offline, stale-data and error states. Use large touch targets on mobile.

## Operator pages/components
| Page | Components |
|---|---|
| Command Centre | KPI cards, critical queue, live map, zone filter, resource availability, hospital summary, activity feed, connection indicator |
| Live Map | Incident/team/facility markers, zone boundaries, hazard/closure overlays, layer controls |
| Incident List | Search, filters, sortable table/cards, pagination, status/priority badges |
| Incident Details | Summary, map, reporter details (permission-limited), evidence, risk, history, duplicate links |
| AI Assessment | Risk score/band, factors, confidence/data gaps, history, operator override |
| Resource Allocation | Requirements, candidate teams, capabilities, availability, ETA, reasons, comparison |
| Route Planning | Route alternatives, ETA/distance, closure/hazard warnings, review |
| Dispatch Centre | Dispatch summary, selected team/facility, approval, acknowledgement, reassignment/cancel, audit |
| Hospitals & Shelters | Facility list/map, capabilities, capacity state, source and confirmation time |
| Resource Management | Team/resource registry, skills, equipment, availability and assignments |
| Analytics | Incident trends, zone workload, response milestones, utilization, data quality |
| Administration | Users, roles, zones, incident types, configuration and audit logs |

## Citizen pages/components
SOS home; emergency category selector; report form; GPS capture/manual pin; photo attachment; offline queue; report reference; tracking timeline; permitted messages; privacy/consent/help.

## Rescue-team pages/components
Team home and availability; mission list/details; map/navigation handoff; hazard warnings; acknowledge/en-route/arrived/started/completed actions; request backup; field report; mission history.

## Screenshot mapping
Inspect every supplied screenshot. Create a mapping table with filename, intended role, page, matching existing page/component, required changes and owner. For missing pages, create specifications consistent with the existing design system; do not invent unrelated visual styles.

# 6. Recommended technical architecture
The repository is the source of truth for the current stack. Preserve existing working technologies unless there is a strong documented reason to change them. A suitable target, subject to audit:

| Layer | Candidate technology | Responsibility |
|---|---|---|
| Frontend | Existing React/Vite, Tailwind | Citizen, operator and rescue-team experiences |
| Maps | Leaflet + OpenStreetMap or existing provider | Maps, zones, markers and overlays |
| Backend | Existing FastAPI | Auth, validation, business rules, APIs, orchestration |
| Database | Existing MySQL | Users, incidents, resources, facilities, dispatches, audit |
| Real-time | WebSockets + Redis if needed | Authorized live updates |
| AI service | Existing Python AI implementation | Risk, escalation, resource recommendations |
| Routing | Existing integration or OSRM/GraphHopper if suitable | Routes and travel estimates |
| Evidence | Existing/controlled object storage | Images and attachments |

Prefer a modular monolith backend; avoid unnecessary microservices. Keep an explicit AI service boundary if it already runs independently.

## Logical architecture (target)
```mermaid
flowchart TB
  subgraph Clients["Frontend Layer"]
    Citizen["Citizen PWA"]
    Operator["Operator Command Centre"]
    Rescue["Rescue Team PWA"]
    Admin["Supervisor/Admin Area"]
  end
  subgraph Backend["Backend Layer — FastAPI"]
    API["REST API / WebSocket Gateway"]
    Auth["Authentication & RBAC"]
    Incident["Incident Management"]
    Resource["Resource Management"]
    Dispatch["Dispatch & Coordination"]
    Hospital["Hospital / Facility Management"]
    Zone["Zone & Geography Management"]
    Audit["Audit & Notifications"]
  end
  subgraph AI["AI Service Layer"]
    Risk["Risk Assessment"]
    Escalation["Escalation Prediction"]
    Recommend["Resource Recommendation"]
  end
  subgraph Data["Data & Infrastructure"]
    DB[("Relational Database")]
    Redis[("Redis / Pub-Sub")]
    Files[("Evidence Storage")]
    Routing["Routing Engine / Map Data"]
    Feeds["Approved Hazard / Weather / Road Feeds"]
  end
  Citizen --> API
  Operator --> API
  Rescue --> API
  Admin --> API
  API --> Auth
  API --> Incident
  API --> Resource
  API --> Dispatch
  API --> Hospital
  API --> Zone
  API --> Audit
  Incident --> Risk
  Risk --> Escalation
  Risk --> Recommend
  Recommend --> Resource
  Dispatch --> Routing
  Incident --> DB
  Resource --> DB
  Dispatch --> DB
  Hospital --> DB
  Zone --> DB
  Audit --> DB
  API <--> Redis
  API --> Files
  Routing --> Feeds
  Redis --> Operator
  Redis --> Rescue
  Redis --> Citizen
```
This is a target logical diagram, not proof that components exist. Produce accurate as-is and to-be diagrams after repository inspection.

# 7. Conceptual data model
Inspect existing schema before changing it. The following is a checklist, not an instruction to duplicate tables.

| Entity | Illustrative fields |
|---|---|
| users | id, name, contact, credential reference, role, active, created_at |
| regions | id, name, boundary, active |
| zones | id, region_id, name, boundary_geometry, supervisor_id, active |
| incidents | id, reporter_id nullable, type, description, latitude, longitude, accuracy, zone_id, source, status, created_at |
| incident_updates | id, incident_id, actor_id, old_status, new_status, note, created_at |
| risk_assessments | id, incident_id, model_version, score, level, explanation, confidence/data_quality, assessed_at |
| rescue_teams | id, name, type, home_zone_id, availability, current_location, last_location_at |
| team_members | id, team_id, user_id, membership_role |
| resources | id, type, quantity, status, assigned_team_id, updated_at |
| hospitals | id, name, location, capabilities, reported_capacity, capacity_updated_at, source |
| dispatches | id, incident_id, team_id, hospital_id nullable, approved_by, status, timestamps |
| routes | id, dispatch_id, provider, distance, eta, geometry, warnings, calculated_at |
| road_conditions | id, road_segment_id, condition, severity, source, verified_at, expires_at |
| audit_logs | id, actor_id, action, target_type, target_id, details, created_at |

Use foreign keys, indexes and transactions. Store timestamps consistently (prefer UTC). Use spatial indexes or GIS-capable storage only when justified.

# 8. API contract checklist
Audit existing endpoints first. Candidate endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/v1/incidents | Create SOS |
| GET | /api/v1/incidents | List/filter incidents |
| GET | /api/v1/incidents/{id} | Incident details |
| PATCH | /api/v1/incidents/{id} | Update permitted fields/status |
| POST | /api/v1/incidents/{id}/assess-risk | Request/store risk assessment |
| GET | /api/v1/incidents/{id}/recommendations | Candidate resource recommendations |
| POST | /api/v1/dispatches | Create approved dispatch |
| PATCH | /api/v1/dispatches/{id} | Reassign/cancel/update dispatch |
| GET | /api/v1/teams/me/missions | Current team missions |
| PATCH | /api/v1/dispatches/{id}/status | Assigned team mission update |
| GET | /api/v1/hospitals | Facility information |
| POST | /api/v1/routes/plan | Route alternatives/warnings |
| GET | /api/v1/zones | Zone boundaries and metadata |
| WS | /ws/v1/operations | Authorized real-time events |

For every endpoint document owner, consumer, auth, request/response schemas, validation, errors, status codes and tests. Do not duplicate an equivalent working endpoint.

# 9. AI decision-support design
Reuse and document the existing service's actual models, preprocessing, dependencies, input/output schemas and runtime. Do not invent accuracy metrics. Resource recommendation should filter eligibility first, then rank by capability, equipment, availability, ETA, workload and zone coverage. Escalation forecasts must show horizon and uncertainty. AI is decision support only; operators approve or override. Store model/rule version, output, timestamp and override reason.

# 10. Data sources and dataset strategy
Use synthetic data for development/demo and label it. Do not represent synthetic values as live/official.

| Source | Potential use | Caution |
|---|---|---|
| OpenStreetMap — https://www.openstreetmap.org/ | Base map/geographic features | Respect ODbL attribution and tile/service policies |
| Humanitarian Data Exchange — https://data.humdata.org/ | Hazard, population and humanitarian datasets | Check licence, coverage, date and quality |
| NASA Earthdata — https://www.earthdata.nasa.gov/ | Earth observation/environmental context | Account/API may be required; not necessarily real-time |
| WorldPop — https://www.worldpop.org/ | Population distribution | Modelled estimates, not live individual data |
| IMD — https://mausam.imd.gov.in/ | Weather and warnings | Verify access method, terms and update cadence |
| NDMA — https://ndma.gov.in/ | Disaster-management guidance/resources | Do not assume a public operational API |

For each selected source record URL, owner, licence, fields, coverage, update frequency, acquisition method, module and limitations. Seed demo zones, incidents, teams, hospitals and hazard/closure overlays with explicit DEMO/SIMULATED labels.

# 11. Five-member modular work division
The following is the recommended default. Validate against the repository and adjust only when necessary. Each module has one accountable owner, explicit inputs/outputs and tests.

## Member 1 — Citizen Experience & Emergency Intake (Frontend)
**Owns:** Citizen-facing frontend and SOS user journey.
- Audit/improve citizen app.
- Implement SOS home, category selection and report form.
- GPS permission, current location, manual map pin/landmark fallback.
- Optional attachment UI.
- Report reference and tracking pages.
- Offline queue UX/retry state where supported.
- Integrate agreed incident APIs.
- Loading, validation, offline, success and failure states.
- Responsive/accessibility work and tests.
**Consumes:** Auth/guest rules, incident create/read APIs, citizen-visible status events, shared UI/schema contracts.
**Deliverable:** Citizen submits a report, receives server acknowledgement/reference and views permitted updates. Pending offline reports are never falsely shown as delivered.

## Member 2 — Operator Command Centre (Frontend)
**Owns:** Operator and supervisor frontend.
- Command-centre dashboard, incident list/filters/details/timeline.
- Live map with incidents, zones, teams, facilities and supported hazard/closure layers.
- AI assessment display and override UI.
- Resource recommendation and dispatch review.
- Hospital/facility and analytics pages.
- Role-aware navigation and permission-aware controls.
- Integrate backend APIs and real-time events.
- Map supplied screenshots to pages; specify missing pages in the same design system.
- UI and end-to-end tests.
**Consumes:** Auth/RBAC, incident/risk/resource/hospital/route/dispatch APIs, WebSocket contract.
**Deliverable:** Operator monitors incidents, reviews AI and resource/route recommendations and approves dispatch; supervisor pages are protected.

## Member 3 — Core Backend, Identity & Incident Platform
**Owns:** Backend foundation, authentication, incident lifecycle and zones.
- Audit backend and preserve working code.
- Shared API conventions, error format and versioning.
- Authentication, RBAC, user/role/permission checks.
- Incident creation, validation, listing, details and permitted updates.
- Status transitions, duplicate linking and incident history.
- GPS-to-zone lookup and zone filters.
- Authorized evidence metadata/upload integration if required by audit.
- Migrations for core entities and audit logging.
- Unit, API, permission and integration tests.
**Owns core identity, incident and zone contracts consumed by Members 1 and 2.**
**Deliverable:** Secure tested backend accepts citizen reports, persists incidents, assigns zones and serves authorized incident data.

## Member 4 — Operations Backend, Resources, Dispatch & Real-Time
**Owns:** Operational backend after incident intake.
- Rescue-team/resource registry APIs.
- Capabilities, equipment, availability and assignment state.
- Hospital/facility registry and timestamped capacity/status.
- Resource eligibility and recommendation orchestration using Member 5's AI contract where applicable.
- Dispatch creation only after operator approval.
- Assignment permissions and team-only mission updates.
- Dispatch lifecycle, reassignment, cancellation and audit events.
- Route orchestration and road/hazard warning integration.
- WebSocket/Redis event delivery as required by current architecture.
- Persist state changes before broadcasting.
- API, permission, real-time and end-to-end tests.
**Consumes:** Member 3 auth/incident/zone contracts; Member 5 AI contract; routing provider contract.
**Deliverable:** Approved dispatch is assigned to an eligible team, acknowledged and updated by that team, with authorized clients receiving operational updates.

## Member 5 — AI Service, Model Integration & Validation
**Owns:** Existing AI service and its contract.
- Audit AI service, models, dependencies, input/output schemas and run instructions.
- Preserve working models/algorithms.
- Identify missing adapters, validation, error handling and tests.
- Define stable risk, escalation and resource-recommendation request/response schemas.
- Make service callable reliably by backend.
- Return explanations, model/rule version and confidence/data-quality indicators where supported.
- Add validation, timeouts and safe failure behavior.
- Document datasets, preprocessing and limitations.
- Prepare labelled synthetic fixtures.
- Validate with available labelled data; no unsupported accuracy claims.
- Provide integration examples to Members 3 and 4.
- Unit, contract and integration tests.
**Deliverable:** Existing AI service is documented, testable and callable through a stable contract without duplicated AI logic.

## Shared responsibility rules
- Member 1 owns citizen frontend; Member 3 owns core incident APIs.
- Member 2 owns operator frontend; Members 3 and 4 own consumed APIs.
- Member 4 owns operational backend; Member 5 owns AI algorithms/service contract.
- Member 3 owns identity/incident/zone contracts; Member 4 owns operational contracts.
- Member 5 does not independently change backend business rules/schema without agreement.
- Every member tests their module; all members participate in integration.
- If repository evidence shows imbalance, propose minimal changes while keeping one accountable owner per feature.

# 12. Shared contracts before parallel development
Agree on repository ownership, API base/version, auth/session, role permissions, response/error format, shared schemas, status transitions, WebSocket events, AI schemas, environment variable names and local startup commands. Members use contract-compliant mock fixtures until dependencies are ready.

# 13. GitHub issue creation requirements
Create about 6–7 meaningful issues per member, maximum 10. Do not split trivial tasks just to hit a count. Each issue includes unique key, title, member, module, context/objective, implementation steps, expected files, API/database needs, dependencies, measurable acceptance criteria, tests, Definition of Done, labels and priority.

Create:
- issues/MEMBER_1_ISSUES.md
- issues/MEMBER_2_ISSUES.md
- issues/MEMBER_3_ISSUES.md
- issues/MEMBER_4_ISSUES.md
- issues/MEMBER_5_ISSUES.md
- github-issue-import/issues.csv
- github-issue-import/issues.json
- github-issue-import/README.md

Do not publish issues until user approval. Later, if approved, check GitHub CLI (`gh`) authentication and target repository. Never guess repo or assignee usernames. Make creation idempotent where possible and report created/skipped/failed items.

# 14. Integration roadmap
**Milestone 0 — Audit/contracts:** Inspect repo, branches, README, env and tests; identify current functionality/gaps; confirm owners and contracts.
**Milestone 1 — Parallel foundations:** Members 1–2 build frontends with mock contracts; Member 3 core auth/schema/incident/zone; Member 4 resource/dispatch skeleton; Member 5 stabilizes AI contract/tests.
**Milestone 2 — First vertical integration:** Connect citizen SOS and operator incident list/map/details; verify zone assignment and lifecycle.
**Milestone 3 — AI integration:** Connect backend to existing AI service; persist assessments; display factors/uncertainty and operator override.
**Milestone 4 — Resource/dispatch:** Integrate resource registry/recommendations, route alternatives/warnings, operator approval and team assignment.
**Milestone 5 — Real-time/field workflow:** Integrate WebSocket events and rescue-team UI; verify acknowledgement through completion and citizen-visible status.
**Milestone 6 — Hardening:** End-to-end, permission, offline, duplicate and stale-data tests; provider-failure tests; accessibility/responsive fixes; deployment/demo documentation.

# 15. End-to-end acceptance scenario
1. Citizen opens Rakshak and submits SOS with location/details.
2. Backend validates, persists and returns reference.
3. Incident is assigned to a zone and appears on operator dashboard.
4. AI service returns supported risk score/band and explanation.
5. Operator reviews uncertainty and requests team recommendations.
6. System considers capability, equipment, availability, workload and travel context.
7. Route planning shows alternatives and known hazard/closure warnings.
8. Operator explicitly approves dispatch.
9. Assigned team receives and acknowledges mission.
10. Team updates en route, arrived, in progress and completed states.
11. Authorized clients receive real-time updates.
12. Hospital coordination is recorded if needed.
13. Incident closes with history/audit.
14. Citizen sees only permitted status updates.

Every step must map to an owned module, issue and test.

# 16. Security, privacy, reliability and quality
- Enforce authorization on every protected backend endpoint.
- Hash credentials securely; never store plaintext passwords.
- Use HTTPS in deployed environments.
- Validate/rate-limit public SOS endpoints.
- Protect uploads by type, size and access controls.
- Restrict reporter details by role and purpose.
- Audit dispatch approvals, reassignment and overrides.
- Use idempotency or duplicate-safe submission.
- Do not treat offline queued SOS as delivered.
- Show source/timestamps for dynamic data; stale data is uncertain.
- Test unauthorized access across roles.
- Include keyboard accessibility, contrast and non-colour status cues.
- Keep secrets out of Git; provide `.env.example` without secrets.
- Document backup, logging and recovery assumptions.

# 17. Required documentation structure
```text
rakshak-project-plan/
├── 00_PROJECT_OVERVIEW.md
├── 01_EXISTING_PROJECT_AUDIT.md
├── 02_FINAL_ARCHITECTURE.md
├── 03_END_TO_END_WORKFLOW.md
├── 04_MODULE_DIVISION.md
├── 05_SHARED_API_CONTRACTS.md
├── 06_DATABASE_DESIGN.md
├── 07_DATASETS_AND_DATA_SOURCES.md
├── 08_INTEGRATION_STRATEGY.md
├── 09_TESTING_AND_DEPLOYMENT.md
├── 10_TEAM_IMPLEMENTATION_GUIDE.md
├── screenshot-mapping/
│   └── SCREENSHOT_TO_PAGE_MAPPING.md
├── issues/
│   ├── MEMBER_1_ISSUES.md
│   ├── MEMBER_2_ISSUES.md
│   ├── MEMBER_3_ISSUES.md
│   ├── MEMBER_4_ISSUES.md
│   └── MEMBER_5_ISSUES.md
└── github-issue-import/
    ├── issues.csv
    ├── issues.json
    └── README.md
```
The team guide must be understandable without reading every other file. Explain project, architecture, five roles, boundaries, APIs, dependencies, Git workflow, integration checkpoints and Definition of Done.

# 18. Definition of completion
Rakshak is end-to-end complete only when all three primary experiences work; auth/RBAC is enforced; citizen reports persist and appear to operators; zones work; existing AI service is integrated; AI outputs are explained/stored; resource recommendations work; routes and known hazard warnings display; operator approval is required; rescue teams update missions; authorized real-time updates work; hospital coordination can be recorded; incident/audit history exists; critical end-to-end and permission tests pass; and setup/deployment instructions are documented.

# 19. Instructions to Antigravity
1. Inspect the repository before changing code.
2. Treat source code as truth for current implementation and this blueprint as target behavior.
3. Preserve working code, especially the existing AI service.
4. Identify gaps and map them to the five modules.
5. Generate planning and issue files before broad implementation changes.
6. Do not create or assign GitHub issues until the user approves the issue plan.
7. Do not make destructive changes, overwrite files or push commits without explicit approval.
8. Ask clarification only when a missing decision blocks safe progress; otherwise document assumptions.
9. Keep documentation, implementation and tests consistent with the end-to-end acceptance scenario.
