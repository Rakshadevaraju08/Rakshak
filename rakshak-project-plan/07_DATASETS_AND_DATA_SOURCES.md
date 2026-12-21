# 07 — Datasets and Data Sources

## 1. External Data Sources Evaluation

| Source | URL | Potential Use | Licence / Access | Limitations & Policy |
|---|---|---|---|---|
| **OpenStreetMap (OSM)** | https://www.openstreetmap.org/ | Base map tiles, road network for OSRM routing | ODbL (requires attribution) | Respect tile usage policy; use self-hosted or approved tile server for heavy load. |
| **Humanitarian Data Exchange (HDX)** | https://data.humdata.org/ | Administrative boundaries, hazard layers | Varies per dataset (CC-BY / ODbL) | Verify dataset date and local coverage before use. |
| **NASA Earthdata** | https://www.earthdata.nasa.gov/ | Environmental / flood extent context | Open (requires Earthdata account) | Not real-time tactical; use for historical/context layers only. |
| **WorldPop** | https://www.worldpop.org/ | Population density estimates | CC-BY 4.0 | Modelled estimates, not live headcounts. |
| **India Meteorological Dept (IMD)** | https://mausam.imd.gov.in/ | Weather alerts & rainfall | Official terms apply | No guaranteed public JSON API; do not claim live feed unless verified. |
| **NDMA** | https://ndma.gov.in/ | Disaster response guidelines | Public reference | Reference only; no public operational API. |

## 2. Pilot Region & `DEMO/SIMULATED` Data Strategy
For the prototype, Rakshak uses a **bounded pilot region** (e.g., a 3–5 zone urban/peri-urban sector) with explicitly labeled `DEMO/SIMULATED` seed data:
1. **Zones (4–5 operational sectors):** Polygon boundaries, names, and supervisor assignments.
2. **Rescue Teams (6–8 teams):** Fire, Medical/Ambulance, Flood/Water Rescue, Search & Rescue—with capabilities, equipment, home zone, and simulated GPS.
3. **Hospitals (3–4 facilities):** Trauma/General/Emergency capabilities, simulated bed capacity, `source="DEMO/SIMULATED"`, and `capacity_updated_at`.
4. **Road Conditions (3–5 hazard/closure segments):** Flooded road, bridge closure, landslide blockage—with severity and expiry.
5. **Synthetic Incidents (10–15 seeded cases):** Mix of Critical, High, Medium, Low across categories for dashboard & AI testing.

> [!IMPORTANT]
> All simulated hospital capacities, road closures, and team locations MUST carry `DEMO/SIMULATED` labels in the UI and database `source` fields.
