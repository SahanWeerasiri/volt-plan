# Software Requirements Specification (SRS)

## JKH "Volt-Plan" B2B Suite

### A Decision-Support Web Platform for Commercial Fleet Electrification

**Document Version:** 1.0  
**Date:** April 2026  
**Prepared For:** John Keells Holdings (JKH) — John Keells CG Auto Division  
**Classification:** Internal / Confidential

## Table of Contents

1. Introduction
2. Overall Description
3. Stakeholders & User Roles
4. Functional Requirements
5. Non-Functional Requirements
6. External Interface Requirements
7. Data Requirements
8. Constraints & Assumptions
9. Glossary

## 1. Introduction

### 1.1 Purpose

This document specifies the software requirements for the JKH "Volt-Plan" B2B Suite — a web-based decision-support platform designed to assist JKH sales teams and corporate clients in evaluating the financial, operational, and environmental viability of transitioning commercial fleets from diesel to BYD electric vehicles.

### 1.2 Scope

The Volt-Plan platform covers four core functional modules:

- Module A — TCO Engine: Total Cost of Ownership comparison between diesel and BYD EV fleets.
- Module B — Operational Feasibility Simulator: Route-based range simulation and depot charger planning.
- Module C — ESG Reporter: Carbon emission calculation and sustainability PDF report generation.
- Module D — Fleet Matchmaker: BYD model recommendation engine based on fleet profile.

The platform is explicitly scoped to exclude real-time GPS tracking, public map crowdsourcing, and payment processing.

### 1.3 Intended Audience

- JKH product and engineering team
- JKH sales operations and business development teams
- External corporate clients (logistics, tourism, FMCG distribution, construction sectors)

### 1.4 Definitions and Acronyms

| Term | Definition |
| --- | --- |
| TCO | Total Cost of Ownership |
| SoC | State of Charge (battery) |
| ESG | Environmental, Social, and Governance |
| NEV | New Energy Vehicle |
| PUCSL | Public Utilities Commission of Sri Lanka |
| SEA | Sustainable Energy Authority (Sri Lanka) |
| WLTP | Worldwide Harmonised Light Vehicle Test Procedure |
| NPV | Net Present Value |
| IRR | Internal Rate of Return |
| ETS | Emissions Trading Scheme |
| VCM | Voluntary Carbon Market |
| CEB | Ceylon Electricity Board |
| CEYPETCO | Ceylon Petroleum Corporation |
| GWP | Global Warming Potential |

## 2. Overall Description

### 2.1 Product Perspective

Volt-Plan is a standalone, web-based B2B SaaS application hosted on JKH's infrastructure. It does not integrate with real-time GPS systems or payment gateways. It interfaces with select external data sources (electricity tariff tables, Google Maps route/elevation APIs, exchange rate feeds) to maintain data accuracy.

### 2.2 Product Context — Why This Exists

JKH (through John Keells CG Auto) is the authorized distributor for BYD vehicles in Sri Lanka. While BYD has achieved strong penetration in the passenger car segment by early 2026, commercial fleet conversion (vans, trucks, buses) remains slow. Corporate clients cite three barriers:

- **Infrastructure Anxiety:** Uncertainty about charging adequacy for commercial routes.
- **Financial Ambiguity:** Inability to accurately project TCO vs. diesel, especially after the ~10% electricity tariff hike of April 2026.
- **Operational Risk:** Doubt about whether EVs can meet payload and terrain demands specific to Sri Lanka.

Volt-Plan resolves these barriers through data-driven simulation and reporting, converting sales objections into quantified, client-specific insights.

### 2.2.1 Customs / Vehicle Scope Contingency

The platform must be resilient to changes in vehicle import permissions or classification disputes (for example, the BYD import classification dispute). The vehicle database and scoring logic shall support the full BYD portfolio including Battery Electric Vehicles (`BEV`), Plug-In Hybrid Electric Vehicles (`PHEV`), and Hybrid Electric Vehicles (`HEV`). The platform shall allow administrators to activate/deactivate models by `vehicle_category` without code deployments so that commercial teams can react quickly to regulatory changes.

### 2.3 Product Functions Summary

| Module | Core Function |
| --- | --- |
| A — TCO Engine | Compare 5–10 year financial cost: current diesel fleet vs. BYD EV fleet |
| B — Operational Simulator | Simulate route feasibility by SoC; calculate depot charger requirements |
| C — ESG Reporter | Calculate CO₂ savings; generate branded PDF sustainability report |
| D — Fleet Matchmaker | Recommend best-fit BYD models based on fleet operational profile |

### 2.4 User Classes and Characteristics

| User Class | Description | Access Level |
| --- | --- | --- |
| Corporate Client | Decision-maker at a logistics, tourism, FMCG, or construction firm | All four modules; report generation; account management |
| JKH Sales Representative | Internal staff using the platform during client meetings | All four modules; lead management; admin-lite view |
| Platform Administrator | JKH IT/Operations team member | Full admin: vehicle DB, tariff tables, emission factors, user management |

### 2.5 Operating Environment

- Web application: accessible via modern desktop and tablet browsers (Chrome, Firefox, Edge, Safari — latest two versions).
- Mobile-responsive layout for presentation use (sales reps using tablets in client meetings).
- Server-side PDF generation for ESG reports.
- Hosted on JKH-approved cloud infrastructure (AWS / Azure preferred).

### 2.6 Design and Implementation Constraints

- All monetary values displayed in Sri Lankan Rupees (LKR) unless otherwise specified.
- The platform must not store sensitive financial data beyond what is required for session/report purposes.
- PDF reports must carry JKH branding and a legal disclaimer.
- No real-time GPS data; route geometry, distance, and elevation data are pre-loaded or fetched via Google Maps Platform APIs.
- No payment processing of any kind within the platform.

## 3. Stakeholders & User Roles

### 3.1 Primary Stakeholders

- JKH CG Auto Division — Product owner; commercializes BYD fleet sales using the platform.
- Corporate Fleet Managers — Primary end-users; input fleet data, consume reports.
- JKH Finance Partners — Data providers for financing rate configurations.
- JKH IT/Engineering — Platform development and maintenance.

### 3.2 Role Permissions Matrix

User provisioning, email verification, and role assignment are handled in Asgardio. The platform syncs the Asgardio role claim on login and defaults new users to `corporate_client` unless Asgardio provides another role.

| Feature | Corporate Client | JKH Sales Rep | Admin |
| --- | --- | --- | --- |
| TCO Engine | ✅ Full access | ✅ Full access | ✅ Full access |
| Operational Simulator | ✅ Full access | ✅ Full access | ✅ Full access |
| ESG Reporter + PDF | ✅ Full access | ✅ Full access | ✅ Full access |
| Fleet Matchmaker | ✅ Full access | ✅ Full access | ✅ Full access |
| Saved sessions / history | ✅ Own sessions | ✅ Assigned client sessions | ✅ All sessions |
| Vehicle DB management | ❌ | ❌ | ✅ |
| Tariff table management | ❌ | ❌ | ✅ |
| Emission factor management | ❌ | ❌ | ✅ |

## 4. Functional Requirements

### 4.1 Module A — TCO Engine

#### 4.1.1 Diesel Fleet Input Collection

- **FR-A-01:** The system shall allow users to input fleet size, vehicle types, fuel consumption (L/100km), and daily distance per vehicle.
- **FR-A-02:** The system shall accept monthly operational cost inputs: fuel price, oil & maintenance, tyres, insurance, road tax, and driver salaries.
- **FR-A-03:** The system shall accept vehicle age and any outstanding loan/lease balance for each vehicle.

#### 4.1.2 EV Fleet Configuration

- **FR-A-04:** The system shall allow users to select BYD replacement models from the pre-configured vehicle database.
 - **FR-A-04:** The system shall allow users to select BYD replacement models from the pre-configured vehicle database.
 - **FR-A-04a:** The `byd_vehicles` catalogue shall include `vehicle_category` with allowed values `BEV | PHEV | HEV` and a `drivetrain_type` field describing hybrid behaviour (e.g., `series | parallel | mild | plug-in`).
 - **FR-A-04b:** The system shall apply different cost and emissions calculations depending on `vehicle_category`:
	 - For `BEV`: charging-only energy cost and grid-emission based CO₂ calculation (existing behaviour).
	 - For `PHEV`: combined fuel + electric charging costs shall be modelled; CO₂ savings shall reflect the share of electric kilometres vs fuel kilometres (user configurable or default split).
	 - For `HEV`: fuel-only cost model shall be used; regen recovery factors shall be applied to reduce effective fuel consumption estimates.
- **FR-A-05:** The system shall allow users to input down payment amount, loan tenure, and select a financing partner from the pre-configured list.
- **FR-A-06:** The system shall auto-populate EV maintenance cost estimates from the vehicle database upon model selection.

#### 4.1.3 Cost Calculations

- **FR-A-07:** The system shall calculate monthly diesel fuel cost using: fleet size × daily distance × working days × fuel consumption rate × diesel price.
- **FR-A-08:** The system shall calculate monthly EV charging cost using: fleet energy consumption × PUCSL tariff rate (including demand charge and surcharges).
- **FR-A-09:** The system shall calculate monthly EV loan/lease repayment using the selected financing partner's rate and tenure via standard amortization formula.
- **FR-A-10:** The system shall produce a 5-year and 10-year TCO comparison table for diesel vs. EV fleet.
- **FR-A-11:** The system shall calculate Break-even Point (months), NPV, and IRR of the EV transition.
- **FR-A-12:** The system shall apply configurable annual escalation rates for diesel price and electricity tariff in multi-year projections.
- **FR-A-13:** The system shall display monthly cash flow delta (EV cost − diesel cost) for the full projection period.
- **FR-A-14:** The system shall provide a sensitivity analysis summary for Module A showing how break-even month and NPV change when diesel price is stressed +5% and when electricity tariff is stressed +10%; this output shall be visible on-screen and included in the PDF report.

### 4.2 Module B — Operational Feasibility Simulator

#### 4.2.1 Route & Range Simulation

- **FR-B-01:** The system shall allow users to input trip start point, end point, number of stops, stop duration, payload weight, passenger count, departure time, and trip frequency.
- **FR-B-02:** The system shall retrieve route geometry, distance, and elevation gain/loss for the entered route using pre-loaded corridor data or Google Maps Platform APIs.
- **FR-B-03:** The system shall calculate estimated energy consumption for the trip, applying payload, elevation, AC load, and urban/highway adjustment factors to the selected BYD model's base consumption.
- **FR-B-04:** The system shall calculate the estimated SoC at trip end and compare it against the configured minimum safe SoC buffer.
- **FR-B-05:** The system shall return a feasibility verdict: FEASIBLE, MARGINAL, or NOT FEASIBLE, with a brief explanation.
- **FR-B-05a:** The system shall store and display the calibration evidence used by Module B, including calibration version, calibrated trip count, validation error threshold, calibration timestamp, and calibration notes.
- **FR-B-05b:** The system shall require the simulator factors to be empirically calibrated against controlled BYD test trips before release, and the admin panel shall flag the model for recalibration whenever validation error exceeds the approved threshold.
- **FR-B-05c:** The system shall treat the minimum safe SoC buffer as a runtime operating threshold only, not as the primary mitigation for inaccurate estimation; the primary mitigation shall be empirical calibration and periodic revalidation.

#### 4.2.2 Depot Charger Planner

- **FR-B-06:** The system shall accept fleet size, shift structure, return time window, charging hours available, target SoC, and preferred charger type.
- **FR-B-07:** The system shall calculate the minimum number of chargers required to fully recharge the fleet within the available window.
- **FR-B-08:** The system shall calculate total capital cost of charger installation (unit cost + civil works + panel upgrade).
- **FR-B-09:** The system shall estimate the additional CEB demand upgrade (kVA) required for the depot.
- **FR-B-10:** The system shall calculate monthly depot electricity cost and charger infrastructure payback period.

### 4.3 Module C — ESG Reporter

#### 4.3.1 Emission Calculations

- **FR-C-01:** The system shall calculate annual CO₂e emissions from the current diesel fleet using the configured IPCC/DEFRA emission factor (2.70 kg CO₂e/litre).
- **FR-C-02:** The system shall calculate annual CO₂e emissions from the EV fleet using the Sri Lanka SEA grid emission intensity factor (kg CO₂/kWh), adjusted for solar contribution if declared by the user.
- **FR-C-03:** The system shall compute net annual and lifetime CO₂e savings.
- **FR-C-04:** The system shall convert CO₂e savings to equivalent metrics: trees planted and km not driven in a petrol car.
- **FR-C-05:** The system shall calculate estimated voluntary carbon credit value (LKR/year) using the configured VCM price and USD/LKR rate.

#### 4.3.2 PDF Report Generation

- **FR-C-06:** The system shall generate a branded PDF report containing: client details, fleet summary, emissions comparison, carbon credit estimate, SDG alignment, and legal disclaimer.
- **FR-C-07:** The PDF shall include the JKH logo, client logo (if uploaded), and a final-page "Data Sources Used" section listing every dynamic input, its value, its source, and the date it was last updated by an admin.
- **FR-C-08:** The system shall store generated reports against the user's account for future download.

### 4.4 Module D — Fleet Matchmaker

- **FR-D-01:** The system shall accept use case, daily distance, payload, passenger count, cargo volume, charging scenario, budget, and priority ranking from the user.
- **FR-D-02:** The system shall score each BYD model in the database against the user's requirements using the configured scoring matrix and priority weights.
- **FR-D-03:** The system shall display ranked BYD model recommendations with match score (%), key specifications, ideal use case, and a dynamically generated "Why this fits your fleet" explanation.
- **FR-D-04:** The system shall show financing summary and JKH inquiry CTA for each recommended model.
- **FR-D-05:** The system shall suppress models with a match score below the configured minimum threshold (default: 70%).

### 4.5 Platform-Wide Features

- **FR-P-01:** The system shall authenticate users through Asgardio SSO; signup, email verification, and initial role assignment shall be handled in Asgardio, and the platform shall sync the Asgardio role claim into the local user record on login.
- **FR-P-02:** The system shall allow users to save analysis sessions and retrieve them from their account dashboard.
- **FR-P-03:** The system shall maintain an audit trail for every generated report: user, timestamp, input snapshot, and data version stamps.
- **FR-P-04:** The admin panel shall allow CRUD operations on the vehicle database, tariff tables, emission factors, financing partners, and charger specifications without requiring code deployment.
- **FR-P-05:** The system shall display the date of last update for all dynamic reference data (tariffs, emission factor, diesel price, exchange rate) on relevant screens in a persistent, always-visible panel that cannot be dismissed or hidden by the user.
- **FR-P-06:** The system shall route new leads (via Matchmaker CTA) to the assigned JKH sales representative; if no assigned rep exists for the client, the system shall assign the lead using round-robin rotation across available JKH sales representatives.
 - **FR-P-07:** The admin panel shall provide filtering and bulk-activation controls for `byd_vehicles` by `vehicle_category` (BEV|PHEV|HEV) so that administrators can quickly deactivate or re-activate classes of vehicles in response to regulatory or commercial events.
- **FR-P-12:** The system shall provide a guided onboarding flow for first-time users that uses a 3–5 step interactive walkthrough to complete a sample TCO calculation with pre-filled hypothetical fleet data before the user enters real data.
- **FR-P-13:** Every module shall provide a Quick Mode with a reduced input set of approximately 5–7 fields using sensible Sri Lankan defaults for the remaining values, and Quick Mode shall return an approximate result in under 2 minutes.
- **FR-P-14:** All primary input forms shall implement inline validation with contextual error messages and guidance; when a user enters a value that would clearly fail a module threshold, the system shall explain the issue in plain language and suggest the next action.
- **FR-P-15:** Admin users shall not have default access to individual client session data content. Admin access shall be limited to user account management, system health data, and aggregate analytics unless a logged justification is provided for a specific client session.
- **FR-P-16:** All simulation outputs and admin configuration screens shall surface calibration provenance for the operational simulator, including the current calibration version and the latest validation status, so users can distinguish between calculated estimates and pre-launch test evidence.
- **FR-P-17:** The platform shall execute an automated reference-data refresh at server startup and once every 24 hours to update machine-fetchable values (including USD/LKR exchange rate and diesel estimate) and log each run in the audit trail.

### Personal Data Protection (PDPA) Requirements

- **FR-P-09:** The system shall display a clear privacy notice at the point of account registration and in the account settings page describing: which personal data is collected, the lawful basis for processing (consent or legitimate interest), retention period, data subject rights, and contact details for data protection inquiries. The privacy notice wording must be approved by legal counsel prior to public launch.
- **FR-P-10:** The system shall provide account holders with the ability to request export or deletion of their personal data via the account settings page. Requests shall create a `data_subject_request` record for admin review and processing. Exports shall include a machine-readable snapshot (JSON) of the user's personal data, saved sessions, generated reports, and leads linked to the account.

 - **FR-P-08:** All generated results and PDFs shall include the `vehicle_category` and `drivetrain_type` for each recommended model so corporate clients clearly understand whether a recommendation is BEV, PHEV, or HEV.

## 5. Non-Functional Requirements

### 5.1 Performance

- **NFR-01:** Module calculation results (TCO, SoC, Matchmaker) shall be returned within 3 seconds for standard inputs on a standard broadband connection.
- **NFR-02:** PDF report generation shall complete within 15 seconds.
- **NFR-03:** The platform shall support at least 100 concurrent sessions without performance degradation.

### 5.2 Security

- **NFR-04:** All data transmission shall be encrypted via HTTPS/TLS 1.2 or higher.
- **NFR-05:** User passwords shall be stored using bcrypt or equivalent one-way hashing.
- **NFR-06:** The platform shall implement role-based access control (RBAC) as defined in Section 3.2.
- **NFR-07:** Admin access shall be governed by Asgardio-issued admin role claims and Asgardio-managed MFA; the platform shall not implement a separate local 2FA flow.
- **NFR-08:** Financial input data shall not be shared between user accounts or accessible by other clients.

### 5.3 Reliability & Availability

- **NFR-09:** The platform shall target 99.5% uptime during business hours (06:00–22:00 SLST).
- **NFR-10:** If an external API (elevation, exchange rate) is unavailable, the system shall gracefully fall back to the most recent cached value and display a notification to the user.

### 5.4 Maintainability

- **NFR-11:** All dynamic reference data (tariffs, emission factors, diesel price, exchange rate, VCM price) shall be editable by admins via the admin panel UI — no code deployment required for updates.
- **NFR-12:** The vehicle database shall support addition of new BYD models without code changes.

### 5.5 Usability

- **NFR-13:** The platform shall be usable on desktop and tablet (minimum viewport: 768px width).
- **NFR-14:** All currency values shall be formatted in LKR with comma separators.
- **NFR-15:** Technical jargon (SoC, NPV, IRR, kWh) shall be accompanied by tooltips or brief inline explanations for non-technical users; the guided onboarding flow, Quick Mode, and inline validation messages shall use plain-language prompts that do not assume domain expertise.

### 5.6 Compliance

- **NFR-16:** PDF reports shall carry a legal disclaimer that projections are estimates based on stated inputs and published data, and do not constitute financial or legal advice.
- **NFR-17:** The platform shall comply with Sri Lanka's data protection requirements and JKH's internal data governance policies.

### Data Protection Non-Functional Requirements

- **NFR-17 (expanded):** The platform shall comply with Sri Lanka's Personal Data Protection Act No. 9 of 2022 and JKH's internal data governance policies. Compliance includes: maintaining records of processing activities, honoring data subject rights (access, rectification, deletion), secure export of personal data upon request, and documented retention/erasure schedules.
- **NFR-18:** The admin panel shall maintain a Data Processing Register recording all categories of personal data collected, the legal basis for processing, retention periods (in days), third-party processors used, and the last review date. The register entries shall be auditable and versioned (using the existing `reference_data_versions` pattern).
- **NFR-19:** All admin access to individual client session data shall generate an audit log entry including the admin's user ID, the client's user ID, the timestamp, and a mandatory reason field; the client shall be able to view this access record in account settings.
- **NFR-20:** Dynamic reference data monitoring shall enforce a 45-day staleness threshold. If any critical source cannot be automatically confirmed within 45 days, the platform shall generate an admin-visible warning and persist a staleness alert record in the audit trail for follow-up.

## 6. External Interface Requirements

### 6.1 External Data Sources

| Source | Data Provided | Update Frequency | Interface Method |
| --- | --- | --- | --- |
| PUCSL Gazette | Electricity tariff tables | Per revision (~quarterly) | Manual admin update |
| Sri Lanka SEA | Grid CO₂ emission intensity | Annually | Manual admin update |
| CEYPETCO / CPC | National diesel price | Per revision | Manual admin update |
| Google Maps Platform (Routes/Directions/Elevation APIs) | Route geometry, distance, and elevation profiles | On-demand (per route query) | REST API call |
| ExchangeRate-API / CBSL | USD/LKR exchange rate | Weekly | REST API call or manual update |
| Gold Standard / Verra VCS | VCM carbon credit price | Monthly review | Manual admin update |
| IPCC / DEFRA | CO₂e emission factors | Per IPCC cycle (~5–7 years) | Manual admin update |

### 6.2 Internal Interfaces

| Interface | Description |
| --- | --- |
| Admin Panel ↔ Vehicle DB | CRUD for BYD model data |
| Admin Panel ↔ Tariff Tables | Update electricity rates |
| Admin Panel ↔ Emission Factors | Update CO₂ factors |
| TCO Engine ↔ Financing DB | Pull partner rates for amortization |
| Route Simulator ↔ Google Maps Platform | Fetch route geometry, distance, and elevation profile per route |
| ESG Reporter ↔ PDF Generator | Pass computed data to server-side PDF renderer |
| Matchmaker ↔ Vehicle DB | Query and score all active BYD models |
| Matchmaker CTA ↔ CRM / Sales Rep | Lead handoff via webhook or email notification |

## 7. Data Requirements

### 7.1 Data Categories Summary

| Category | Managed By | Examples |
| --- | --- | --- |
| User Inputs | End user (per session) | Fleet size, daily km, payload, budget |
| Static Configured Data | Admin (infrequent changes) | BYD vehicle specs, scoring matrix, charger DB |
| Dynamic Reference Data | Admin (regular updates) | Electricity tariffs, diesel price, emission factors, exchange rate |
| System-Generated Data | Computed by platform | TCO outputs, SoC results, CO₂ savings, PDF reports |
| Audit Data | Auto-generated by system | Report ID, timestamp, input snapshot, data version stamps |

#### 7.3 BYD Vehicle Catalogue Fields

The `byd_vehicles` catalogue shall include the following additional fields to support hybrid contingencies and accurate modelling:

- `vehicle_category`: ENUM(`BEV`, `PHEV`, `HEV`) — primary classification used in recommendation and calculation logic.
- `drivetrain_type`: VARCHAR — descriptive tag for drivetrain architecture (e.g., `series`, `parallel`, `mild`, `plug-in`).
- `fuel_consumption_l_per_100km` (optional): NUMERIC — required for `PHEV` / `HEV` models to allow fuel-only or mixed-mode cost calculations.
- `electric_range_km` (optional): NUMERIC — for `PHEV` models to reflect pure-electric range used in mixed-mode calculations.

All generated reports shall snapshot these fields in `data_versions` to ensure historical reproducibility of results.

### 7.2 Data Retention

- User session data and saved analyses: retained for the life of the account.
- Generated PDF reports: retained for minimum 2 years per account.
- Audit logs: retained for minimum 3 years.
- Dynamic reference data history: previous versions retained (not overwritten) to ensure historical report reproducibility.

## 8. Constraints & Assumptions

### 8.1 Constraints

- The platform will not perform real-time GPS tracking or live vehicle telematics.
- The platform will not process any payments or financial transactions.
- Public charger mapping and crowdsourcing are explicitly out of scope.
- The platform targets Sri Lanka-specific tariffs, regulations, and road conditions only (v1.0 scope).

### 8.2 Assumptions

- BYD vehicle specifications entered into the system are accurate per JKH's official product database.
- Sri Lanka grid emission factor of 0.60–0.65 kg CO₂/kWh is sourced from SEA publications and updated annually.
- WLTP-rated range is discounted by 20% to approximate real-world performance under Sri Lankan tropical conditions, elevation, and traffic patterns.
- The voluntary carbon market price is indicative only; formal credit generation requires third-party certification which is outside this platform's scope.
- All electricity costs are calculated assuming industrial or GP tariff categories; domestic tariff categories are not applicable to commercial fleet depot charging.
- Users are responsible for the accuracy of their input data; the platform is not liable for decisions made based on projections.

## 9. Glossary

| Term | Definition |
| --- | --- |
| Break-even Point | The month/year at which cumulative EV savings equal the additional upfront EV investment cost over diesel |
| Carbon Credit | A tradeable certificate representing the right to emit one tonne of CO₂e, or conversely, one tonne of CO₂e avoided |
| Demand Charge | A CEB charge based on the maximum power drawn (kVA) during a billing period, applicable to industrial connections |
| Depot Charger | A private electric vehicle charging unit installed at a company's own warehouse or facility |
| Fuel Adjustment Surcharge | A quarterly CEB levy to adjust for fluctuations in fuel costs used in electricity generation |
| Grid Emission Intensity | The average CO₂ emitted per kWh of electricity generated by the national grid |
| Regen Recovery | The process by which an EV's motor recovers kinetic energy during braking or descents and converts it back to electrical energy stored in the battery |
| SoC Buffer | A minimum reserved battery charge (expressed as %) that should not be depleted, to preserve battery health and ensure safety |
| TCO | The total financial cost of owning and operating a vehicle over a defined period, including purchase, fuel/energy, maintenance, insurance, and financing costs |
| WLTP | A standardised international test cycle used to measure vehicle fuel consumption and range under laboratory conditions |


