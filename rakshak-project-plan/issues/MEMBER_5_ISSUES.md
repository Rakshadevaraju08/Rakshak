# Member 5 Issues — AI Service & Intelligence Integration

---

## M5-01 — Initialize `ai-service/` FastAPI Project, Pydantic Contracts & Version Tracking (GitHub #29)
**Priority:** P0 | **Labels:** `member-5`, `ai-service`

### Objective
Establish the standalone Python FastAPI AI Service (`ai-service/`) with strict Pydantic v2 input/output contracts, `/health`, and model version tracking.

### Expected Outcome
A runnable `ai-service/` microservice on port `8001` with `/health`, `/ai/v1/version`, and shared Pydantic schemas matching `05_SHARED_API_CONTRACTS.md`.

### Scope of Work
- Initialize `ai-service/app/main.py`, `schemas.py`, `config.py`.
- Include `model_version` in every AI response.

### Detailed Implementation Plan
1. Create `ai-service/requirements.txt` (`fastapi`, `uvicorn[standard]`, `pydantic`, `numpy`, `scikit-learn`, `pytest`, `httpx`).
2. Create `ai-service/app/schemas.py` defining `RiskAssessmentRequest/Response`, `EscalationRequest/Response`, `ResourceRecommendationRequest/Response`.
3. Create `ai-service/app/main.py` with `/health` and `/ai/v1/version`.

### Technical Requirements
- **Stack:** Python 3.11+, FastAPI, Pydantic v2.

### Files and Folder Structure
- Proposed new files: `ai-service/requirements.txt`, `ai-service/app/main.py`, `ai-service/app/schemas.py`.

### Edge Cases and Error Handling
- Return `422` with clear field errors on malformed input.

### Dependencies
- None (foundational AI issue).

### Acceptance Criteria
- [ ] `uvicorn app.main:app --port 8001` starts and `/health` returns `200 OK`.

### Testing Requirements
- Pytest: test `/health` and schema validation.

### Definition of Done
- AI Service skeleton merged to `develop`.

---

## M5-02 — Implement Risk Assessment Engine (`POST /ai/v1/assess-risk`) (GitHub #30)
**Priority:** P0 | **Labels:** `member-5`, `ai-service`, `risk`

### Objective
Provide explainable, deterministic/ML-assisted risk scoring (`0–100`) and severity banding (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) for incoming incidents.

### Expected Outcome
`POST /ai/v1/assess-risk` returning `score`, `level`, `factors[]`, `confidence`, `data_gaps[]`, and `model_version`.

### Scope of Work
- Evaluate category severity, keyword/urgency signals in `description`, location/zone context.
- Return human-readable `factors[]` (e.g., `"Category: flood (+30)"`, `"Urgency keyword: trapped (+25)"`).
- Compute `confidence` (`0.0–1.0`) and list `data_gaps[]` when optional fields are missing.

### Detailed Implementation Plan
1. Create `ai-service/app/engines/risk_engine.py`.
2. Implement scoring logic + factor attribution + data-gap detection.
3. Expose `POST /ai/v1/assess-risk` in `ai-service/app/main.py`.

### Technical Requirements
- **Endpoint:** `POST /ai/v1/assess-risk`.

### Files and Folder Structure
- Proposed new files: `ai-service/app/engines/risk_engine.py`.

### Edge Cases and Error Handling
- Empty description or missing `zone_id` -> lower `confidence`, add to `data_gaps[]`, still return valid `score` and `level`.

### Dependencies
- `M5-01` (AI Service skeleton).

### Acceptance Criteria
- [ ] Returns `score` in `[0, 100]`, valid `level`, non-empty `factors[]`, and `model_version`.

### Testing Requirements
- Pytest: test high-risk vs. low-risk scenarios and missing-field handling.

### Definition of Done
- Integrated with Member 3 (`M3-06`).

---

## M5-03 — Implement Escalation Prediction (`POST /ai/v1/predict-escalation`) (GitHub #31)
**Priority:** P1 | **Labels:** `member-5`, `ai-service`, `escalation`

### Objective
Provide transparent escalation risk indicators with explicit prediction horizon and uncertainty.

### Expected Outcome
`POST /ai/v1/predict-escalation` returning `escalation_risk` (`LOW`/`MEDIUM`/`HIGH`), `horizon_minutes`, `uncertainty`, and `model_version`.

### Scope of Work
- Rules-based + context-aware escalation indicator (e.g., `flood` + `HIGH` score -> `HIGH` escalation risk over `60` min horizon).
- Explicit `uncertainty` indicator.

### Detailed Implementation Plan
1. Create `ai-service/app/engines/escalation_engine.py`.
2. Expose `POST /ai/v1/predict-escalation`.

### Technical Requirements
- **Endpoint:** `POST /ai/v1/predict-escalation`.

### Files and Folder Structure
- Proposed new files: `ai-service/app/engines/escalation_engine.py`.

### Edge Cases and Error Handling
- Missing `zone_context` -> increase `uncertainty` and document in response.

### Dependencies
- `M5-02` (Risk Assessment).

### Acceptance Criteria
- [ ] Every response includes `horizon_minutes` and `uncertainty`.

### Testing Requirements
- Pytest: test escalation bands and uncertainty calculation.

### Definition of Done
- Tested and documented for Operator AI Triage UI.

---

## M5-04 — Implement Resource Recommendation Ranking (`POST /ai/v1/recommend-resources`) (GitHub #32)
**Priority:** P0 | **Labels:** `member-5`, `ai-service`, `recommendations`

### Objective
Rank eligible rescue teams using capability match, estimated travel time (ETA), current workload, and zone coverage.

### Expected Outcome
`POST /ai/v1/recommend-resources` returning `ranked_teams[]` with `team_id`, `rank_score`, `reasons[]`, `eta_minutes`, and `model_version`.

### Scope of Work
- Filter/penalize teams missing required capability for `category`.
- Compute Haversine distance -> `eta_minutes` estimate.
- Score and sort candidates; generate human-readable `reasons[]`.

### Detailed Implementation Plan
1. Create `ai-service/app/engines/recommendation_engine.py`.
2. Expose `POST /ai/v1/recommend-resources`.

### Technical Requirements
- **Endpoint:** `POST /ai/v1/recommend-resources`.

### Files and Folder Structure
- Proposed new files: `ai-service/app/engines/recommendation_engine.py`.

### Edge Cases and Error Handling
- Empty `eligible_teams[]` -> return `200` with `ranked_teams: []`.

### Dependencies
- `M5-01` (AI Service skeleton).

### Acceptance Criteria
- [ ] Teams with matching capability and closer ETA rank higher than distant/mismatched teams.

### Testing Requirements
- Pytest: test capability matching, ETA ranking, and empty candidate list.

### Definition of Done
- Integrated with Member 4 (`M4-03`).

---

## M5-05 — Create Labelled Synthetic Test Fixtures & Edge-Case Validation Suite (GitHub #33)
**Priority:** P1 | **Labels:** `member-5`, `testing`

### Objective
Validate all AI Service endpoints against a labelled synthetic dataset and edge-case test suite.

### Expected Outcome
`ai-service/tests/fixtures/synthetic_incidents.json` and passing Pytest suite covering risk, escalation, and recommendations.

### Scope of Work
- 15+ labelled synthetic incidents across all categories and severities.
- Edge-case tests (empty strings, extreme coordinates, empty team lists).

### Detailed Implementation Plan
1. Create `ai-service/tests/fixtures/synthetic_incidents.json`.
2. Write `ai-service/tests/test_engines.py` and `test_contracts.py`.

### Technical Requirements
- Pytest.

### Files and Folder Structure
- Proposed new files: `ai-service/tests/fixtures/synthetic_incidents.json`, `ai-service/tests/test_engines.py`, `ai-service/tests/test_contracts.py`.

### Edge Cases and Error Handling
- Verify no `NaN` or out-of-bounds scores (`< 0` or `> 100`).

### Dependencies
- `M5-02`, `M5-04`.

### Acceptance Criteria
- [ ] `pytest ai-service/tests` passes 100%.

### Testing Requirements
- Full Pytest execution with zero failures.

### Definition of Done
- AI Service verified for Milestone 3 & 4 integration.

---

## M5-06 — Document AI Contracts, Preprocessing & Backend Integration Examples (GitHub #34)
**Priority:** P1 | **Labels:** `member-5`, `documentation`

### Objective
Provide clear integration examples and limitations documentation for Members 3 and 4.

### Expected Outcome
`ai-service/README.md` with `curl` / `httpx` examples, schema reference, and model limitations.

### Scope of Work
- Document startup command, env vars, request/response examples, and fallback behavior.

### Detailed Implementation Plan
1. Write `ai-service/README.md` covering all 3 `/ai/v1/*` endpoints.

### Technical Requirements
- Markdown documentation.

### Files and Folder Structure
- Proposed new files: `ai-service/README.md`.

### Dependencies
- `M5-04`.

### Acceptance Criteria
- [ ] Members 3 and 4 can call all AI endpoints using the documented examples.

### Testing Requirements
- Verify `curl` examples against running `ai-service`.

### Definition of Done
- Documentation merged to `develop`.
