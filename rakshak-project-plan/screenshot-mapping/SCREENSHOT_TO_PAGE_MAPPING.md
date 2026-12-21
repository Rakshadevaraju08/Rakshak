# Screenshot to Page Mapping & Missing Page Specifications

## 1. Supplied Screenshot Mapping

| Filename | Intended Role | Target Page | Existing Impl. | Required Improvements / Adaptation | Assigned Member | Key Components |
|---|---|---|---|---|---|---|
| `media_1797843732182_f3eb3a2c.jpg` | Operator | Navigation Overview (4-screen reference) | None | Use as top-level IA reference for Command Centre, Live Map, Resource Mgmt, AI Intelligence | Member 2 | Top nav, module switcher |
| `media_1797843732426_19d0db27.jpg` | Operator | **Command Centre** (`/operator/command`) | None | Adapt to Rakshak 3-column dark-mode layout: Queue + Live Map + Triage/AI panel; remove "World Cup" demo controls, add Zone filter & WS indicator | Member 2 | `KPICards`, `IncidentQueue`, `LiveMap`, `LayerControl`, `TriagePanel` |
| `media_1797843732296_ed73da88.jpg` | Operator / Supervisor | **Live Map & Zone Overview** (`/operator/map`) | None | Use clustered incident/facility markers, left zone/category/status filters, bottom category counters | Member 2 | `ClusteredMap`, `FilterSidebar`, `CategoryCounters`, `ReportFeed` |
| `media_1797843732254_ad1af5f2.jpg` | Operator | **Resource Management & Dispatch** (`/operator/resources`, `/operator/dispatch`) | None | Adapt dark-mode unit cards (available vs. busy), ETA/distance badges, and explicit "Approve Dispatch" CTA | Member 2 | `TeamCard`, `UnitStatusGrid`, `DispatchSummary`, `ApproveDispatchModal` |
| `media_1797843732485_3172a699.jpg` | Operator | **AI Intelligence & Triage** (`/operator/ai-triage`) | None | Unify into Rakshak dark theme; keep Risk Score badge (0–100), severity legend, contributing factors, and Acknowledge/Override actions | Member 2 | `PrioritizedCaseList`, `RiskHeatmap`, `AIAlertFeed`, `OverrideModal` |
| `media_1797843732487_bd799296.jpg` | Operator | **Incident Details & Report Modal** (`/operator/incidents/:id`) | None | Include permission-limited reporter info, evidence gallery, status timeline, and audit log | Member 2 | `IncidentDetailModal`, `StatusTimeline`, `EvidenceViewer`, `AuditLogList` |
| `media_1797843732536_f38d1b84.jpg` | Supervisor / Operator | **Strategic Hazard & Analytics** (`/operator/analytics`) | None | Use flood/hazard overlay toggles, temporal/zone metrics, and incident log; label simulated layers `DEMO/SIMULATED` | Member 2 | `HazardOverlayMap`, `ZoneWorkloadChart`, `SystemStatusPanel` |
| `media_1797843732714_0f8baa28.jpg` | Operator | **Flood-Aware Route Planning** (`/operator/routes`) | None | Show route alternatives, ETA, `UNPASSABLE` / `FLOOD ALERT` road warnings, and source/timestamp | Member 2 | `RouteComparisonPanel`, `HazardWarningBanner`, `RouteMapOverlay` |

---

## 2. Missing Pages (Not in Screenshots) — Design Specifications

All missing pages must follow the **Rakshak Emergency-Operations Design System** (high contrast, dark-mode primary for Operator, mobile-first high-contrast for Citizen & Rescue Team, non-color-only severity badges).

1. **Citizen SOS Home & Intake (`/`) — Member 1**
   - **Purpose:** Low-friction emergency reporting without mandatory login.
   - **Layout:** Single-column mobile-first PWA. Top: SOS header + offline/online indicator. Center: Large touch-target Emergency Category grid (Flood, Fire, Medical, Landslide, Cyclone, Other), GPS Capture button + Manual Map Pin fallback, Description input, Optional Photo upload. Bottom: Sticky "Submit SOS" button.
2. **Citizen Offline Queue & Tracking (`/track`, `/track/:ref`) — Member 1**
   - **Purpose:** View pending offline reports (`Pending` / `Sent` / `Failed`—never falsely marked delivered) and track submitted report status timeline.
3. **Rescue Team Mission PWA (`/rescue/missions`) — Member 2**
   - **Purpose:** Mobile-first mission list, availability toggle, active mission details, hazard warnings, one-tap status progression (`Acknowledge` → `En Route` → `Arrived` → `In Progress` → `Completed`), backup request, and field report form.
4. **Hospitals & Shelters (`/operator/hospitals`) — Member 2**
   - **Purpose:** Facility list + map, capabilities, reported bed capacity with explicit `source` (`DEMO/SIMULATED`) and `capacity_updated_at` timestamp.
5. **Supervisor Administration (`/admin`) — Member 2**
   - **Purpose:** Protected routes for managing Users/Roles, Zones, Incident Types, and System Audit Logs.
