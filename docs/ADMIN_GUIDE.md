# Admin Panel Configuration Guide

This guide provides a comprehensive overview of all admin panel configurations available in the Volt Plan platform. Each configuration controls specific calculation parameters, thresholds, or reference data that affects how modules process user inputs and generate results.

---

## Table of Contents

1. [Vehicle Database](#vehicle-database)
2. [Tariff Tables](#tariff-tables)
3. [Emission Factors](#emission-factors)
4. [Financing Partners](#financing-partners)
5. [Charger Specifications](#charger-specifications)
6. [Reference Data Configuration](#reference-data-configuration)
7. [Simulator Adjustment Factors (Module B)](#simulator-adjustment-factors-module-b)
8. [ESG Adjustment Factors (Module C)](#esg-adjustment-factors-module-c)
9. [Matchmaker Adjustment Factors (Module D)](#matchmaker-adjustment-factors-module-d)
10. [User Data Export Requests](#user-data-export-requests)
11. [Account Deletion & Data Retention](#account-deletion--data-retention)

---

## Vehicle Database

### UI Location
**Admin Panel → Vehicles Tab**

### Description
Master database of available BYD vehicle models that users can select for analysis across all modules.

### Fields

| Field | Type | Required | Example | Purpose |
|-------|------|----------|---------|---------|
| Model Name | String | Yes | BYD T3 Van | Vehicle identification |
| Vehicle Type | String (van/pickup/truck/bus) | Yes | van | Use case classification |
| WLTP Range | km | No | 300 | EPA/WLTP certified range |
| Real-World Range | km | Yes | 240 | Practical range after efficiency loss |
| Battery Capacity | kWh | No | 44.9 | Total battery energy storage |
| Payload | kg | Yes | 780 | Maximum cargo weight capacity |
| Passenger Capacity | Integer | No | 2 | Seating capacity |
| Cargo Volume | m³ | No | 3.5 | Interior cargo space |
| Base Consumption | kWh/km | No | 0.18 | Baseline energy efficiency |
| Purchase Price | LKR | Yes | 19,500,000 | Vehicle cost in Sri Lankan Rupees |
| Annual Maintenance | LKR | No | 450,000 | Yearly service & upkeep cost |
| Ideal Use Case | String | No | Urban last-mile | Recommended application |
| Charging Type | String (AC/DC/both) | No | AC | Supported charging standards |
| Max Charge Rate | kW | No | 7.0 | Peak charging power |
| Active Status | Boolean | Yes | true | Availability for recommendations |

### Why It's Needed
Users cannot select vehicles for analysis without this master database. The data directly impacts TCO calculations, feasibility assessments, and matchmaker recommendations.

### Where It's Needed
- **Module A (TCO Analyzer):** Vehicle cost, maintenance, payload, range
- **Module B (Simulator):** Range, battery capacity, consumption, charging type
- **Module C (ESG Reporter):** Vehicle emissions baseline
- **Module D (Matchmaker):** All specs used for scoring

### How It Affects the System
- **Incorrect Range:** Users get inaccurate feasibility assessments
- **Wrong Payload:** TCO and payload matching becomes incorrect
- **Outdated Price:** Financial analysis doesn't reflect current market rates
- **Missing Charging Type:** Simulator can't assess charging compatibility

### Admin Actions
- ✅ Add new vehicle models (no code deployment needed)
- ✅ Update prices, specs, or maintenance costs
- ✅ Mark vehicles as inactive to hide from recommendations
- ✅ Delete vehicles (will affect historical analyses)

---

## Tariff Tables

### UI Location
**Admin Panel → Tariffs Tab**

### Description
Electricity tariff rates published by Ceylon Electricity Board (CEB) or other providers. Used to calculate operating costs in TCO and simulator modules.

### Fields

| Field | Type | Required | Example | Purpose |
|-------|------|----------|---------|---------|
| Tariff Category | String | Yes | industrial | Customer class (residential/commercial/industrial) |
| Base Rate | LKR/kWh | Yes | 47.5 | Energy cost per kWh |
| Demand Charge | LKR/kVA | No | 1,200 | Peak demand penalty (for industrial) |
| Fuel Adj. Surcharge | LKR/kWh | No | 3.5 | Fuel adjustment component |
| Fixed Charge | LKR/month | No | 2,500 | Monthly base charge |
| Effective From | Date | Yes | 2026-04-01 | Start date of this tariff |
| Is Current | Boolean | Yes | true | Active tariff flag |
| Source Reference | String | No | PUCSL Apr 2026 | Regulatory authority reference |

### Why It's Needed
Electricity costs are a major component of fleet operating expenses. Tariffs change quarterly/annually with regulatory approval. Admin must maintain current rates to ensure TCO accuracy.

### Where It's Needed
- **Module A (TCO Analyzer):** Charging cost calculation per km
- **Module B (Simulator):** Cost estimation for feasibility assessment
- **Frontend Dashboard:** Reference data display (last update timestamp)

### How It Affects the System
- **Outdated Tariff:** TCO calculations underestimate operating costs
- **Wrong Category:** Tariff applied to wrong customer class
- **Missing Surcharge:** Total charging cost is incomplete
- **inactive flag not set:** Old tariffs contaminate calculations

### Admin Actions
- ✅ Add new tariff rates after CEB announcement
- ✅ Mark old tariffs as inactive
- ✅ Maintain `is_current=true` for one active tariff per category
- ✅ Store historical tariffs for audit trail

---

## Emission Factors

### UI Location
**Admin Panel → Emissions Tab**

### Description
Environmental impact coefficients used by Module C (ESG Reporter) to calculate CO₂ emissions from diesel consumption and grid electricity usage.

### Fields

| Field | Type | Required | Example | Purpose |
|-------|------|----------|---------|---------|
| Factor Type | String | Yes | diesel_co2e / grid_intensity / vehicle_end_of_life | Category of emissions source |
| Value | Float | Yes | 2.70 | Emission coefficient (kg CO₂e per unit) |
| Unit | String | Yes | kg_co2e_per_litre / kg_co2_per_kwh | Measurement unit |
| Source | String | No | IPCC / SEA | Regulatory/research authority |
| Effective From | Date | Yes | 2026-01-01 | Publication date |
| Is Current | Boolean | Yes | true | Active factor flag |
| Notes | String | No | Updated per latest IPCC report | Additional context |

### Why It's Needed
CO₂ calculations must reflect current scientific consensus and regional conditions. Grid intensity varies by energy mix (fossil vs. renewable). Admin must keep factors current to ensure ESG credibility.

### Where It's Needed
- **Module C (ESG Reporter):** Core calculation:
  - Diesel emissions = diesel_consumed × 2.70 kg CO₂e/L
  - Grid emissions = kwh_consumed × 0.62 kg CO₂/kWh
  - Total = diesel + grid + vehicle_manufacturing + end_of_life
- **Frontend:** ESG report displays emission factors used

### How It Affects the System
- **Outdated Grid Intensity:** ESG benefits overestimated if grid becomes cleaner
- **Wrong Diesel Factor:** CO₂ savings comparison becomes unreliable
- **Multiple Active Factors:** System uses first found (order matters)
- **Missing Unit:** Calculation fails or uses wrong multiplier

### Admin Actions
- ✅ Update grid_intensity annually (as renewable % changes)
- ✅ Update diesel_co2e if fuel composition changes
- ✅ Add new factor types (e.g., manufacturing, end-of-life)
- ✅ Deprecate old factors (keep for audit trail, mark inactive)

---

## Financing Partners

### UI Location
**Admin Panel → Financing Tab**

### Description
Available financing options for vehicle purchase. Displayed to users in TCO and Matchmaker modules as financing summary and CTA context.

### Fields

| Field | Type | Required | Example | Purpose |
|-------|------|----------|---------|---------|
| Partner Name | String | Yes | JKH Finance | Financing company name |
| Annual Rate (%) | Float | Yes | 14.5 | Interest rate per annum |
| Min Tenure | months | No | 24 | Shortest loan term offered |
| Max Tenure | months | No | 84 | Longest loan term offered |
| Min Down Payment (%) | Float | No | 20 | Minimum upfront payment required |
| Processing Fee (%) | Float | No | 1.5 | Loan origination fee |
| Active Status | Boolean | Yes | true | Available for new loans |

### Why It's Needed
Users need realistic financing options for vehicle purchase decisions. JKH is the primary partner, but admin may need to add alternatives or update rates when partner agreements change.

### Where It's Needed
- **Module A (TCO Analyzer):** Financing option display and monthly payment calculation
- **Module D (Matchmaker):** Financing summary shown on each recommendation card
- **Lead Creation:** Financing context passed to sales rep

### How It Affects the System
- **Wrong Interest Rate:** TCO financing cost is incorrect
- **Inactive Partner:** Users cannot see available financing options
- **Missing Down Payment %:** Frontend cannot calculate min initial cost
- **High Processing Fee:** Total financing cost appears more expensive than reality

### Admin Actions
- ✅ Add new financing partners
- ✅ Update interest rates when rates change
- ✅ Mark partners inactive (e.g., if max loan amount reached)
- ✅ Adjust down payment requirements per partner policy

---

## Charger Specifications

### UI Location
**Admin Panel → Chargers Tab**

### Description
Available charging infrastructure options (AC/DC, various power ratings) and their associated installation costs. Used by Module B (Simulator) to estimate charging infrastructure investment required for feasibility.

### Fields

| Field | Type | Required | Example | Purpose |
|-------|------|----------|---------|---------|
| Charger Type | String | Yes | AC_22kW / DC_60kW | Charging standard and power |
| Power Output | kW | Yes | 22 | Charging power capacity |
| Unit Cost | LKR | Yes | 950,000 | Charger hardware cost |
| Civil Works Cost | LKR | Yes | 250,000 | Installation/construction cost |
| Panel Upgrade Cost | LKR | No | 180,000 | Electrical panel upgrade (if needed) |
| Active Status | Boolean | Yes | true | Available for infrastructure planning |

### Why It's Needed
Infrastructure feasibility is a key consideration for fleet electrification. Charger types, power ratings, and costs affect both technical feasibility (charging speed) and financial feasibility (infrastructure investment). Costs change with supply chains and labor rates.

### Where It's Needed
- **Module B (Simulator):** Infrastructure cost estimation
  - Selects appropriate charger based on daily distance and charging scenario
  - Adds charger cost + civil works + panel upgrade to infrastructure ROI calculation
- **Admin Dashboard:** Infrastructure cost reference data

### How It Affects the System
- **Outdated Costs:** Infrastructure feasibility assessment under/overestimates investment
- **Wrong Power Rating:** Simulator recommends charger that can't meet daily distance needs
- **Missing Civil Works:** Total installation cost is incomplete
- **Inactive Charger Type:** That option becomes unavailable for recommendations

### Admin Actions
- ✅ Add new charger technologies
- ✅ Update unit costs (annually or with supplier changes)
- ✅ Adjust civil works cost based on site conditions
- ✅ Mark chargers inactive if supply exhausted

---

## Reference Data Configuration

### UI Location
**Admin Panel → Reference Tab**

### Description
Global reference values used across multiple modules for energy cost and carbon credit calculations. These are platform-wide constants that affect TCO, ESG, and simulator outputs.

### Fields

| Field | Type | Required | Example | Purpose |
|-------|------|----------|---------|---------|
| Diesel Price | LKR/L | Yes | 380 | Current fuel cost |
| USD/LKR Exchange Rate | Rate | Yes | 325 | Currency conversion for carbon credits |
| VCM Price | USD/tonne | Yes | 12 | Voluntary Carbon Market credit value |
| Updated At | DateTime | Auto | 2026-05-19 | Last modification timestamp |
| Updated By | User ID | Auto | admin@portal.com | Admin who made change |

### Why It's Needed
These are volatile external market data points that must be updated frequently:
- **Diesel Price:** Changes weekly with global oil prices; directly impacts TCO comparison (diesel vs. EV)
- **Exchange Rate:** Changes daily; affects carbon credit valuations
- **VCM Price:** Changes quarterly with market conditions; determines financial benefit of carbon credits

### Where It's Needed
- **Module A (TCO Analyzer):**
  - Diesel baseline cost = km_traveled × diesel_consumption × diesel_price_lkr
  - Carbon credit value = co2_avoided_tonne × vcm_price_usd × exchange_rate
- **Module C (ESG Reporter):**
  - Carbon credit revenue = co2_savings × vcm_price
  - ESG report displays VCM value as financial benefit
- **Frontend:** Dashboard shows last update timestamp for data freshness

### How It Affects the System
- **Outdated Diesel Price:**
  - If actual price is higher: TCO makes EV look more attractive than reality
  - If actual price is lower: EV loses competitive advantage
- **Stale Exchange Rate:** Carbon credit value is incorrect
- **Wrong VCM Price:** ESG report shows inaccurate financial benefit

### Admin Actions
- ✅ Update diesel price weekly (track government pump prices or distributor costs)
- ✅ Update exchange rate daily (use central bank rate or market average)
- ✅ Update VCM price quarterly (monitor carbon market exchanges)
- ✅ System audits track who changed what and when

---

## Simulator Adjustment Factors (Module B)

### UI Location
**Admin Panel → Simulator Tab**

### Description
Fine-tuning parameters for the Operational Feasibility Simulator (Module B). These factors adjust energy consumption calculations based on real-world driving conditions, vehicle load, terrain, and AC/heating impacts.

### Purpose
The simulator must account for variables beyond EPA/WLTP lab testing:
- Payload impact on energy consumption
- Elevation gain energy cost
- AC/heating seasonal impact
- Urban vs. highway driving efficiency
- Passenger load impact
- Regenerative braking effectiveness

### Fields & Rationale

#### **Energy Consumption Adjustment Factors**

| Field | Type | Default | Example | Purpose | Impact |
|-------|------|---------|---------|---------|--------|
| Payload Factor (%) | Float | 10.0 | 10 | Consumption increase per unit of payload relative to vehicle capacity | When user specifies 500kg payload and vehicle can carry 1000kg: consumption increases by 5% (10% × 0.5) |
| Elevation Factor (kWh/m) | Float | 0.0027 | 0.0027 | Extra energy cost per meter of elevation gain | Route with 500m elevation gain costs 500 × 0.0027 = 1.35 kWh extra |
| AC Load Factor (Day) | Float | 1.10 | 1.10 | Multiplier for daytime AC consumption | On 40°C day: base_consumption × 1.10 |
| AC Load Factor (Night) | Float | 1.05 | 1.05 | Multiplier for nighttime AC/heating consumption | On cold night: base_consumption × 1.05 |
| Urban Factor | Float | 1.05 | 1.05 | Multiplier for stop-and-go urban driving | Urban route: base_consumption × 1.05 |
| Highway Factor | Float | 1.00 | 1.00 | Multiplier for constant-speed highway driving | Highway: base_consumption × 1.00 (baseline) |
| Passenger Factor (%) | Float | 0.5 | 0.5 | Consumption increase per additional passenger | Each passenger adds 0.5% (lightweight impact) |
| Regen Recovery Factor | Float | 0.65 | 0.65 | Efficiency of regenerative braking (0–1.0) | Energy recovered during braking = km_elevation_down × 0.65 × energy_per_m |

#### **Safety & Infrastructure Parameters**

| Field | Type | Default | Example | Purpose | Impact |
|-------|------|---------|---------|---------|--------|
| Min Safe SoC Buffer (%) | Float | 15.0 | 15 | Reserve charge to protect battery health | If buffer = 15%: min usable battery = 15%, user can only use 85% of capacity |
| CEB Demand Charge (LKR/kVA) | Float | (dynamic) | 1200 | Ceylon Electricity Board demand rate for cost calculation | Infrastructure cost includes: charger_cost + civil_works + panel_size × demand_charge |
| Panel Upgrade Cost (LKR/kVA) | Float | (dynamic) | (regional) | Electrical panel capacity upgrade cost per kVA | Panel upgrade cost = required_power_kva × panel_cost_per_kva |

### Why It's Needed
These factors make simulator output realistic for Sri Lankan conditions:
- **Elevation Factor:** Sri Lanka has varying terrain; coastal vs. hill country routes differ significantly
- **AC Load Factor:** Tropical climate means continuous air conditioning impact; seasonal variation important
- **Urban Factor:** Traffic congestion adds ~5% consumption penalty vs. smooth highway driving
- **Regen Recovery:** Vehicle-specific efficiency; BYD models may differ from assumptions

### Where It's Needed
- **Module B (Simulator):** Core calculation:
  1. Base consumption = vehicle.base_consumption_kwh_km
  2. Payload adjusted = base × (1 + payload_factor_pct/100 × payload_ratio)
  3. Elevation adjusted = elevation_adjusted + (elevation_gain_m × elevation_kwh_per_m)
  4. AC adjusted = (elevation_adjusted) × (ac_load_factor_day or night based on time)
  5. Route adjusted = (ac_adjusted) × (urban_factor or highway_factor)
  6. Passenger adjusted = (route_adjusted) × (1 + passenger_factor_pct/100 × passenger_count)
  7. Final = passenger_adjusted × regen_recovery_factor
  8. Min SoC enforced = max(0, final_kwh_needed - battery_capacity × (1 - min_safe_soc_buffer_pct/100))

### How It Affects the System
Each factor directly impacts feasibility classification:

- **Too High Payload Factor:**
  - Heavy payloads are penalized excessively
  - Routes become MARGINAL/NOT FEASIBLE when they should be FEASIBLE
  - Discourages fleet adoption

- **Too Low Elevation Factor:**
  - Hilly routes appear feasible when range is insufficient
  - False positives lead to unrealistic promises

- **Incorrect AC Factor:**
  - Summer routes have wrong range estimates
  - Users charged for AC impact that may not exist

- **Wrong Min SoC Buffer:**
  - Too high: Wastes 20%+ of battery (unrealistic)
  - Too low: Battery degradation risk (vehicle damage)

### Admin Actions
- ✅ Calibrate factors based on real-world fleet data
- ✅ Adjust seasonally if needed (higher AC in summer, lower in winter)
- ✅ Update when new vehicle models are added (regenerative efficiency varies)
- ✅ Fine-tune after gathering user feedback on range accuracy

### Recommended Calibration Process
1. Collect real driving data from test fleet
2. Compare actual consumption vs. simulator predictions
3. Calculate delta factors
4. Update parameters incrementally (5% at a time)
5. Re-test and validate
6. Document changes in audit trail

---

## ESG Adjustment Factors (Module C)

### UI Location
**Admin Panel → ESG Tab**

### Description
Conversion factors that translate CO₂ savings into tangible environmental metrics that users can relate to and communicate to stakeholders.

### Purpose
CO₂ savings alone (kg or tonnes) are abstract and hard to visualize. These factors convert savings into relatable units:
- Number of trees planted/grown
- Equivalent kilometers not driven in petrol car
- Other environmental equivalents

### Fields

| Field | Type | Default | Example | Purpose | Impact |
|-------|------|---------|---------|---------|--------|
| CO₂ per Tree (kg/year) | Float | 21.0 | 21 | Average CO₂ absorbed by one tree per year | Formula: Trees Equivalent = CO₂ Savings (kg) ÷ 21 kg |
| CO₂ per km (kg) | Float | 0.21 | 0.21 | Average CO₂ emissions from petrol car per km | Formula: km Not Driven = CO₂ Savings (kg) ÷ 0.21 kg |

### Calculation Examples

#### Example 1: Annual savings of 2,100 kg CO₂
```
Trees Equivalent = 2,100 kg ÷ 21 kg/tree = 100 trees
km Not Driven = 2,100 kg ÷ 0.21 kg/km = 10,000 km
```
**User-friendly output:** "Your EV saved enough CO₂ to grow 100 trees and avoid 10,000 km of petrol car driving!"

#### Example 2: Monthly savings of 105 kg CO₂
```
Trees Equivalent = 105 kg ÷ 21 kg/tree = 5 trees
km Not Driven = 105 kg ÷ 0.21 kg/km = 500 km
```

### Why It's Needed
ESG credibility depends on transparent, realistic equivalents:
- **Too Low Trees Factor (e.g., 5 kg/year):** User claims "my vehicle grew 400 trees!" (unrealistic)
- **Too High Trees Factor (e.g., 50 kg/year):** Savings look insignificant; discourages adoption
- **Wrong Petrol km Factor:** ESG benefit is over/underestimated

These factors are cited in sustainability reports and investor communications—accuracy is critical.

### Where It's Needed
- **Module C (ESG Reporter):** Calculation:
  - co2_saved = diesel_baseline_co2 - ev_grid_co2 (calculated from Reference Data and Emission Factors)
  - trees_equivalent = co2_saved ÷ trees_equivalent_co2_kg
  - km_not_driven = co2_saved ÷ km_not_driven_co2_kg
  - ESG report displays both metrics prominently
- **Frontend:** ESG card and report show "X trees + Y km equivalent"

### How It Affects the System
- **Outdated Tree CO₂ Factor:**
  - If trees actually absorb 25 kg/year: factor of 21 overstates benefit by 19%
  - Results appear exaggerated to environmental auditors

- **Wrong Petrol Emissions:**
  - If actual petrol car emits 0.25 kg CO₂/km: factor of 0.21 understates EV advantage
  - ESG benefit appears 19% lower than reality

### Admin Actions
- ✅ Update trees factor if scientific consensus changes (IPCC, forestry research)
- ✅ Update petrol km factor based on regional vehicle fleet average (evolves as older cars retire)
- ✅ Reference reliable sources (FAO, EPA, national environmental agency)
- ✅ Document source and publication date with each update

### Recommended Sources
- **Trees CO₂ Absorption:** FAO forestry reports, IPCC guidelines
- **Petrol Car Emissions:** EPA vehicle database, national environmental registries, automotive research

---

## Matchmaker Adjustment Factors (Module D)

### UI Location
**Admin Panel → Matchmaker Tab**

### Description
Scoring threshold that determines which vehicle recommendations are shown to users. Acts as a quality filter to prevent poor matches from cluttering results.

### Purpose
Module D scores vehicles on 5 dimensions (range, payload, budget, charging, use case) and combines them with user priorities. The MIN_MATCH_SCORE threshold ensures only viable matches appear in recommendations.

### Field

| Field | Type | Default | Range | Purpose |
|-------|------|---------|-------|---------|
| Min Match Score (%) | Float | 70 | 0–100 | Minimum score for recommendation |

### Scoring Algorithm Context

Each vehicle receives a match score:
```
match_score = (
    0.30 × use_case_score              # Use case alignment (non-negotiable baseline)
    + 0.70 × (
        priority_weights[range] × range_score
        + priority_weights[payload] × payload_score
        + priority_weights[cost] × budget_score
        + priority_weights[charging] × charging_score
    )
)
```

**Score Breakdown:**
- **90–100%:** Excellent fit (recommended)
- **80–89%:** Very good fit (recommended)
- **70–79%:** Acceptable fit (borderline, depends on threshold)
- **Below 70%:** Poor fit (typically filtered out)

### Threshold Impact Examples

#### Scenario: User needs 300 km daily range, budget 25M LKR

**Vehicle A:** 280 km range, 24M price → score = 85%
**Vehicle B:** 200 km range, 20M price → score = 65%
**Vehicle C:** 300 km range, 30M price → score = 72%

**Min_match_score = 70%:** All three appear (A, B passed by threshold is close, C qualifies)
**Min_match_score = 75%:** Only A and C appear (B filtered out, too risky)
**Min_match_score = 80%:** Only A appears (C borderline, B poor match)

### Why It's Needed
Without a threshold:
- **Too Low (50%):** Users see dozens of marginal matches; UI becomes cluttered; poor recommendations harm credibility
- **Too High (90%):** Users see very few results; might miss viable options; fewer leads generated
- **Default (70%):** Balances recommendation quality with volume

### Where It's Needed
- **Module D (Matchmaker):** Recommendation filtering:
  1. Calculate match score for each active vehicle
  2. Filter: keep only vehicles with score ≥ min_match_score
  3. Sort by score (highest first)
  4. Display top 3 to user

### How It Affects the System

| Threshold | Outcome | Use Case |
|-----------|---------|----------|
| 50% | Many results, lower quality | Early testing, high volume target |
| 70% | Balanced results (default) | Production use, good quality/volume balance |
| 80% | Fewer results, high quality | Strict quality control, premium service |
| 90% | Very few results | Only perfect matches (rarely achieved) |

**Business Impact:**
- **Low threshold:** More leads but higher bounce rate (users reject poor matches)
- **High threshold:** Fewer leads but higher conversion (users trust recommendations)

### Admin Actions
- ✅ Set threshold based on business goals:
  - Volume target: Lower to 60–65%
  - Quality target: Raise to 75–80%
- ✅ Monitor recommendation volume and user satisfaction
- ✅ Adjust quarterly based on business metrics

### Recommended Approach
1. Start with default 70%
2. Track metrics:
   - Number of recommendations shown
   - User clicks on recommendations
   - Leads created from recommendations
   - Lead-to-sale conversion
3. If volume too high: Raise threshold to 75%
4. If volume too low: Lower threshold to 65%
5. Document changes and monitor conversion rate

---

## Configuration Dependencies & Update Sequence

### Recommended Update Order
When making multiple configuration changes, follow this sequence to ensure data consistency:

1. **Emission Factors** (if grid intensity changes)
2. **Reference Data** (diesel price, exchange rate, VCM price)
3. **Charger Specifications** (if infrastructure costs change)
4. **Tariff Tables** (if CEB rates change)
5. **Vehicle Database** (new models or spec updates)
6. **Financing Partners** (if partnership/rates change)
7. **Simulator Factors** (calibration, if consumption baseline changes)
8. **ESG Factors** (if scientific data updates)
9. **Matchmaker Threshold** (business decision, independent)

### Critical Dependencies

- **Vehicle Database ↔ Simulator:** If vehicle specs change, consider recalibrating simulator factors
- **Reference Data ↔ ESG:** If diesel price changes, monitor TCO vs. EV cost difference
- **Tariff Tables ↔ Simulator:** If electricity rates spike, infrastructure ROI may change feasibility
- **Emission Factors ↔ ESG:** Core input; always verify against latest scientific consensus

---

## Audit Trail & Change History

All admin changes are automatically logged:
- **Who:** User ID of admin making change
- **What:** Field name and old/new value
- **When:** Timestamp of modification
- **Why:** Stored in audit log with entity_type and action type

Access audit logs:
**Admin Panel → Audit Logs Tab** to review all changes by user, date, or entity type.

User Data Export Requests are also logged here. Every export request — submission, admin approval or denial, link generation, download confirmation, and link expiry — is recorded in the audit trail with the user ID, admin ID, timestamp, and action taken. Access these records under Admin Panel → Audit Logs Tab → filter by entity_type: data_export_request.

---

### User Data Export Requests

#### UI Location
**Admin Panel → Data & Privacy Tab → Export Requests**

#### Legal Basis
Sri Lanka's **Personal Data Protection Act No. 9 of 2022 (PDPA), Articles 22–24** grants every data subject the right to request a copy of their personal data. Volt-Plan must respond within **14 calendar days**. Failure to respond is a PDPA violation.

#### Who Submits the Request
The corporate user logs into their Volt-Plan account dashboard and clicks **"Request My Data"**. The request is tied to their authenticated session — it cannot be submitted on behalf of another user.

#### What Gets Exported
The export package contains everything stored under that user's account:

| Data Category | Format | Notes |
|---------------|--------|-------|
| Account profile | JSON | Company name, sector, contact details, registered email |
| Saved session inputs | JSON | All fleet inputs, route data, payload data entered across all sessions |
| Saved session outputs | JSON | TCO results, SoC verdicts, matchmaker scores |
| Generated PDF reports | PDF files | All ESG reports, TCO summaries generated by that user |
| Personal audit trail | JSON | Report IDs, timestamps, data version stamps for that user's reports |

**Not included in the export:**
- Platform reference data (tariff tables, emission factors, vehicle database) — these are JKH operational data, not the user's personal data
- Other users' data
- Internal JKH sales rep notes about the client (these are JKH's internal CRM records, not the user's personal data)

#### The Admin Flow

**Step 1 — Request arrives**

A new task appears in **Admin Panel → Data & Privacy Tab → Export Requests** with status `pending`. The dashboard shows: requesting user, company, request timestamp, and a **14-day countdown timer**. The system also sends an automated acknowledgement email to the user within 1 hour of submission, confirming receipt and the 14-day response window.

> ⚠️ The countdown timer is non-dismissible. The request cannot be archived or hidden until it is either approved or formally denied.

**Step 2 — Admin verifies legitimacy**

Confirm the request came from the authenticated account owner. Check:
- Request was submitted through a logged-in session (system flags this automatically)
- Account email matches the registered corporate email
- No recent suspicious activity on the account (flag for manual review if unsure)

For most requests this check takes under a minute. If anything is suspicious, use the **"Flag for Review"** action — this pauses the countdown and notifies the data team.

**Step 3 — Admin approves or denies**

**To approve:** Click **"Approve & Generate Export"**. The system compiles the export package and generates a secure, time-limited download link (expires in 48 hours). The link is sent to the user's verified email. The admin does not see or handle the actual data file.

**To deny:** Click **"Deny Request"**. A mandatory **Reason** field must be completed before the denial can be submitted. Valid denial reasons under PDPA are narrow — for example, if fulfilling the request would expose another person's personal data, or if there is an active legal matter. The system auto-sends the denial notice to the user with the stated reason. The user has the right to escalate to Sri Lanka's Data Protection Authority.

> ⚠️ Denial without a documented reason is not permitted. The reason field cannot be left blank.

**Step 4 — User receives and downloads**

The user receives a secure link by email. Clicking the link requires re-authentication (password confirmation or OTP). After authentication the ZIP file downloads. The link expires after 48 hours whether or not it was used.

**Step 5 — Request closes**

The request status updates to `completed` (if downloaded) or `expired` (if link was not used within 48 hours). An expired request does not auto-re-generate — the user must submit a new request. The full request record is retained in the audit log for 3 years.

#### Status Reference

| Status | Meaning | Admin Action Required |
|--------|---------|----------------------|
| `pending` | Request submitted, not yet reviewed | Review within 14 days |
| `flagged` | Suspicious — paused for manual review | Data team to investigate |
| `approved` | Admin approved, link sent to user | None — monitor for download |
| `denied` | Admin denied with documented reason | None — denial notice auto-sent |
| `completed` | User downloaded the file | None |
| `expired` | Link expired before download | None — user may resubmit |

#### How It Affects the System
- **No response within 14 days:** PDPA violation — legal exposure for JKH
- **Export sent to wrong email:** Data breach — verify email address before approval
- **Denial without reason:** PDPA non-compliance — reason field is mandatory
- **Link not time-limited:** Sensitive corporate financial data remains accessible indefinitely — 48-hour expiry is non-negotiable

#### Admin Actions
- ✅ Review pending requests daily (check the countdown, do not let requests go stale)
- ✅ Verify request legitimacy before approving
- ✅ Document denial reason if denying (mandatory)
- ✅ Flag suspicious requests rather than approving or denying under uncertainty

---

### Account Deletion & Data Retention

#### UI Location
**Admin Panel → Data & Privacy Tab → Account Deletion Requests**

#### The Gap This Addresses
The SRS states that session data is "retained for the life of the account" but defines no process for what happens when an account is closed. Under PDPA, once the legitimate purpose for holding personal data no longer exists, data must be deleted or anonymised. This section defines that process.

#### What Happens When a User Closes Their Account

**Personal data deleted immediately:**
- Account profile (name, email, company, contact details)
- Saved session inputs and outputs
- Active download links

**Data retained in anonymised form (for platform integrity):**
- Aggregated usage statistics (no personal identifier — e.g. "23 TCO analyses run in this sector")
- Audit log entries — retained for 3 years per SRS policy but with the user ID replaced by an anonymised token

**Data retained in original form (legal obligation overrides deletion):**
- Generated PDF reports — retained for minimum 2 years per SRS policy. These may be required as evidence if a corporate client disputes a business decision made using the platform. After the 2-year minimum they are purged.
- Audit trail records involving financial calculations — retained for 3 years for regulatory compliance.

#### Admin Flow for Account Deletion

Similar to export requests — the user submits a deletion request from their account dashboard, the admin reviews it, confirms it is from the authenticated account owner, and approves. The system then executes the deletion/anonymisation schedule above automatically. The admin does not manually delete records — the system handles the tiered deletion.

---

## Best Practices

### Monthly Checklist
- [ ] Update diesel price (last Friday of month based on government announcement)
- [ ] Update USD/LKR exchange rate (use central bank rate)
- [ ] Review vehicle specs for accuracy (call dealers if unsure)
- [ ] Check charger inventory and availability
- [ ] Review Data & Privacy Tab — check for pending export requests approaching the 14-day deadline
- [ ] Review Data & Privacy Tab — check for account deletion requests pending approval

### Quarterly Checklist
- [ ] Update tariff tables (typically 1st of quarter, after CEB approval)
- [ ] Update VCM carbon credit price
- [ ] Review emission factors (IPCC/SEA latest data)
- [ ] Analyze simulator accuracy (collect real fleet data)
- [ ] Review matchmaker recommendation volume and quality metrics

### Annual Checklist
- [ ] Comprehensive vehicle database audit (retire old models, add new ones)
- [ ] Financing partner review (rates, terms, max loan amounts)
- [ ] ESG factor validation (scientific consensus update)
- [ ] Simulator factor recalibration (based on year's driving data)
- [ ] Security audit of admin panel access

### Key Principles
1. **Traceability:** Every change is logged with user, time, and rationale
2. **Source Documentation:** Reference official sources (CEB, IPCC, EPA, etc.)
3. **Testing:** Validate changes with test case before applying to production
4. **Communication:** Notify users if changes significantly affect calculations
5. **Versioning:** Keep historical values for audit trail and scenario comparison

---

## Support & Troubleshooting

### Common Issues

**Problem:** TCO calculations suddenly changed  
**Cause:** Reference data (diesel price, tariff, financing rate) updated  
**Solution:** Check Admin → Audit Logs to see what changed, review Reference Data tab  

**Problem:** Simulator shows "NOT FEASIBLE" for routes that should work  
**Cause:** AC factor too high, elevation factor too high, or payload factor too aggressive  
**Solution:** Review Simulator tab factors; compare to real-world data  

**Problem:** Matchmaker showing only 1–2 results  
**Cause:** min_match_score threshold too high  
**Solution:** Check Matchmaker tab; lower threshold to 65% to see more options  

**Problem:** Lead created without the expected sales rep  
**Cause:** The client does not have an assigned rep, so the backend is using round-robin assignment across available sales reps  
**Solution:** Check the lead assignment order in the lead inbox, or assign a specific rep to the client in Asgardio if the account should always route to one rep  

**Problem:** ESG report claims unrealistic number of "trees equivalent"  
**Cause:** Trees CO₂ factor too low (overestimates trees)  
**Solution:** Review ESG tab factor; verify against forestry research  

**Problem:** User reports they did not receive their data export link
**Cause:** Email delivery failure, or link already expired
**Solution:** Check Admin → Audit Logs → filter by data_export_request for that user. If the link was generated but expired, re-approve the request to generate a new link. If the email was never sent, check email delivery logs and verify the registered email address is correct.

**Problem:** Admin cannot deny a data export request (reason field blocking submission)
**Cause:** By design — PDPA requires a documented denial reason
**Solution:** Enter the specific legal basis for denial (e.g. "Fulfilling this request would expose personal data of another registered user"). Vague reasons such as "not applicable" are not acceptable.

---

## Contact & Updates

For questions about configuration values or recommended updates, contact:
- **System Administrator:** admin@portal.com
- **Data Team:** Reference data accuracy and source validation
- **Business Operations:** Matchmaker threshold and business metrics

Last Updated: May 20, 2026
