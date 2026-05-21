# Volt-Plan B2B Suite — Issues, Gaps & Improvement Analysis

> **Purpose:** A comprehensive, framework-by-framework breakdown of every identified problem across the Volt-Plan SRS, Implementation Plan, and Business Analysis. For each issue: what it is, why it is a problem, what should happen instead, and how to get there.
>
> **Scope:** Covers all strategic frameworks applied in the Business Analysis (PESTEL, Porter's Five Forces, SWOT, Value Proposition Canvas, Business Model Canvas, Ansoff Matrix, Blue Ocean ERRC, BCG Matrix, TAM/SAM/SOM, Financial Viability, Technology Acceptance Model, Risk Matrix, Competitive Intelligence, Stakeholder Analysis), plus direct SRS and Implementation Plan defects.

---

## Table of Contents

1. [PESTEL — Macro-Environment Issues](#1-pestel--macro-environment-issues)
2. [Porter's Five Forces — Structural Issues](#2-porters-five-forces--structural-issues)
3. [SWOT — Internal Weakness & Threat Issues](#3-swot--internal-weakness--threat-issues)
4. [Value Proposition Canvas — Product-Market Fit Gaps](#4-value-proposition-canvas--product-market-fit-gaps)
5. [Business Model Canvas — Revenue & Channel Issues](#5-business-model-canvas--revenue--channel-issues)
6. [Ansoff Matrix — Growth Strategy Issues](#6-ansoff-matrix--growth-strategy-issues)
7. [Blue Ocean ERRC — Unexecuted Differentiators](#7-blue-ocean-errc--unexecuted-differentiators)
8. [BCG Matrix — Portfolio Transition Risk](#8-bcg-matrix--portfolio-transition-risk)
9. [TAM/SAM/SOM — Market Sizing Issues](#9-tamsomsom--market-sizing-issues)
10. [Financial Viability — Model & Attribution Issues](#10-financial-viability--model--attribution-issues)
11. [Technology Acceptance Model — Adoption Risk Issues](#11-technology-acceptance-model--adoption-risk-issues)
12. [Risk Matrix — Unmitigated & Underrated Risks](#12-risk-matrix--unmitigated--underrated-risks)
13. [Competitive Intelligence — Strategic Blindspots](#13-competitive-intelligence--strategic-blindspots)
14. [Stakeholder Analysis — Gaps in Stakeholder Management](#14-stakeholder-analysis--gaps-in-stakeholder-management)
15. [SRS — Functional Requirement Defects](#15-srs--functional-requirement-defects)
16. [SRS — Non-Functional Requirement Defects](#16-srs--non-functional-requirement-defects)
17. [Implementation Plan — Technical Architecture Issues](#17-implementation-plan--technical-architecture-issues)
18. [Cross-Cutting Issues — B2B Classification & Access Control](#18-cross-cutting-issues--b2b-classification--access-control)

---

## 1. PESTEL — Macro-Environment Issues

---

### 1.1 Customs Dispute — No Platform-Level Contingency

**What the issue is:**
The business analysis correctly identifies the Sri Lanka Customs dispute over BYD motor classifications as the single highest-impact external risk, with Rs. 7.9 billion in guarantee commitments (Note 13, JKH Interim Financial Statements). However, neither the SRS nor the Implementation Plan contains a single requirement or system design decision that responds to this risk. The platform is designed entirely around pure electric BYD vehicles.

**Why it is a problem:**
If the court outcome restricts the import of certain pure electric BYD models, the vehicle database at the core of every Volt-Plan module — the TCO Engine, the Operational Simulator, the Matchmaker — becomes partially or wholly invalid. The platform cannot generate meaningful fleet recommendations if the vehicles it recommends cannot legally be imported. The entire commercial premise collapses for those models.

**What should happen:**
The vehicle database and scoring logic must support BYD's full portfolio from Day 1, including plug-in hybrids (PHEVs) and hybrids, not just full battery electric (BEV) variants. The analysis notes that hybrid BYD models are confirmed unaffected by the current dispute. The platform must model these too.

**How to implement it:**
- Add a `vehicle_category` field to the `byd_vehicles` table with values: `BEV | PHEV | HEV`.
- Add a `drivetrain_type` field and calculate TCO and emissions differently for each category (PHEVs have both fuel and charging costs; HEVs have fuel costs only with regen benefit).
- The admin panel must allow filtering and activating vehicles by category so that if import restrictions are announced, the admin can deactivate affected BEV models within hours without a code deployment.
- The ESG Reporter must produce separate emission calculations for PHEVs, since their CO₂ savings are partial, not full.
- The Fleet Matchmaker must display the drivetrain type clearly on each recommendation card so fleet managers are not misled about what they are buying.

---

### 1.2 Electricity Tariff Hike — Not Reflected in Multi-Year Escalation Logic

**What the issue is:**
The PESTEL analysis notes a ~10% PUCSL electricity tariff hike in April 2026. The SRS acknowledges this in its context (§2.2) but does not specify how the TCO Engine handles tariff changes that occur *mid-projection*. The system uses a single annual escalation percentage applied uniformly from Year 1.

**Why it is a problem:**
A fleet manager running a 10-year TCO projection in May 2026 will receive a calculation where Year 1 electricity costs are based on the current (post-hike) tariff, and future years escalate from that base. However, the system has no way to account for discrete step-change events — i.e., a major tariff revision in Year 3 of the projection. The escalation percentage input is a uniform linear assumption that does not reflect how Sri Lanka's energy pricing actually behaves (irregular revision cycles). Outputs presented as "10-year projections" will be systematically inaccurate.

**What should happen:**
The TCO Engine should support discrete tariff revision scenarios in addition to the uniform escalation model.

**How to implement it:**
- Add a "Tariff Scenario" input to Module A that lets the user choose between: (a) Linear escalation (current model), (b) Step-change scenario — user inputs an expected mid-period tariff revision (e.g., +15% in Year 4).
- Implement a piecewise escalation function in `tco_service.py` that applies different rates across different year-bands.
- Display the tariff scenario assumption prominently in the TCO output table and in any generated PDF, so the fleet manager and their CFO understand what they are committing to.

---

### 1.3 Grid Instability — Completely Absent from Operational Feasibility Logic

**What the issue is:**
The PESTEL Environmental section notes Sri Lanka's historic power outage frequency outside Colombo. The business analysis flags this as a genuine risk to the operational feasibility verdict (a route might be scored FEASIBLE, but a power outage at the depot prevents overnight charging). Neither the SRS nor the Implementation Plan includes any consideration of grid reliability in the Operational Feasibility Simulator.

**Why it is a problem:**
A fleet manager in Kurunegala or Batticaloa may receive a FEASIBLE verdict from Volt-Plan's Module B, act on that verdict by converting their fleet, and then discover that their depot experiences three-hour outages on four days per week — making the EV fleet commercially unviable. The damage to JKH's reputation from this failure would extend far beyond the platform itself.

**What should happen:**
Module B should incorporate a grid reliability factor as an optional input, and the feasibility verdict logic should account for it.

**How to implement it:**
- Add a `grid_reliability_risk` input to the Depot Charger Planner section of Module B: a dropdown with values Low / Medium / High, corresponding to the user's assessment of their depot location's grid reliability. Provide a tooltip explaining each level.
- Adjust the FEASIBLE / MARGINAL / NOT FEASIBLE thresholds based on the selected grid reliability: a fleet rated MARGINAL under Low risk should be downgraded to NOT FEASIBLE under High risk, because buffer capacity becomes critical.
- Display a contextual warning on results pages when Medium or High grid reliability risk is selected: "Grid instability at your depot may affect overnight charging. Consider backup power solutions or DC fast-charging buffer capacity."
- Longer term: partner with CEB's regional distribution data or Ceylon Electricity Board's published outage statistics to pre-populate a default grid reliability estimate based on the user's depot region.

---

### 1.4 Personal Data Protection Act Compliance — Superficially Addressed

**What the issue is:**
NFR-17 states: "The platform shall comply with Sri Lanka's data protection requirements and JKH's internal data governance policies." This is a single line. Sri Lanka's Personal Data Protection Act No. 9 of 2022 imposes specific, actionable obligations that the SRS does not address.

**Why it is a problem:**
The PDPA requires, among other things: a lawful basis for processing personal data, a privacy notice provided at the point of data collection, data subject rights (access, correction, deletion), data breach notification obligations, and data controller registration for certain categories. Volt-Plan collects company name, sector, contact name, phone number, and email — all of which constitute personal data under the Act. Collecting and storing this without a compliant privacy notice and lawful basis documentation exposes JKH to regulatory liability.

**What should happen:**
The SRS must enumerate specific PDPA compliance requirements as functional and non-functional requirements, not a single catch-all statement.

**How to implement it:**
- Add FR-P-07: The system shall display a privacy notice at registration describing what data is collected, the lawful basis (legitimate interest or consent), how long it is retained, and how users may exercise their rights.
- Add FR-P-08: The system shall provide users with the ability to request export or deletion of their personal data from the account settings page.
- Add NFR-18: The admin panel shall maintain a data processing register recording all categories of personal data collected, the legal basis, retention periods, and any third-party data processors (e.g., Google Maps Platform, exchange rate API).
- Legal counsel must review and approve the privacy notice wording before launch.

---

## 2. Porter's Five Forces — Structural Issues

---

### 2.1 Buyer Power — Free Tool Creates a Permanent Credibility Trap

**What the issue is:**
The analysis correctly identifies buyer power as HIGH because the tool is free and buyers have no switching cost. However, it does not fully surface the consequence: a free tool is implicitly held to a lower standard initially, but the moment it generates one inaccurate output that a corporate client acts on, the trust destruction is permanent and irreversible. The analysis mentions this risk but does not translate it into SRS requirements or design constraints.

**Why it is a problem:**
In a B2B context, a single high-visibility failure (e.g., a fleet manager presents a Volt-Plan TCO to their board, the board approves the fleet conversion, and the actual costs are 30% higher than projected because the diesel price escalation assumption was wrong or the electricity tariff data was stale) does not just lose that client — it generates negative word-of-mouth in an industry where word-of-mouth is the primary trust signal. The Sri Lankan corporate fleet sector is small enough that one highly publicised failure could permanently damage Volt-Plan's commercial viability.

**What should happen:**
The SRS should include explicit accuracy and transparency requirements that give the platform built-in credibility protection.

**How to implement it:**
- Add FR-P-09: Every results screen must display the exact data values used in the calculation (electricity tariff rate, diesel price, emission factor, exchange rate) alongside their last-updated date. This is partially specified in FR-P-05 but must be an always-visible, non-dismissable display, not a tooltip or footnote.
- Add FR-P-10: Any generated PDF report must include a prominently formatted "Data Sources Used" section on the final page listing every dynamic input, its value, its source, and the date it was last updated by an admin.
- Add a "Sensitivity Analysis" output to Module A showing how the break-even month and NPV change if diesel price rises 5% more than assumed, or electricity tariff rises 10% more. This converts the limitation of assumptions into a feature — it shows the fleet manager the range of outcomes, not a false point estimate.

---

### 2.2 Threat of New Entrants — First-Mover Window Needs Formalisation

**What the issue is:**
The Five Forces analysis notes that the first-mover window is 12–24 months, and that if Volt-Plan is not built quickly, the window narrows. However, neither the business analysis nor the SRS specifies any competitive monitoring process or competitive feature locking mechanism.

**Why it is a problem:**
Without a systematic competitive intelligence process, JKH will not know when a competitor has entered the space until that competitor's platform has already achieved adoption. By then, first-mover advantage is lost. The SRS also does not specify any features designed specifically to create competitive moat (e.g., data network effects, client-specific historical data accumulation).

**What should happen:**
The strategic plan should formalise a competitive monitoring cadence and the SRS should include features that deepen the moat over time.

**How to implement it:**
- Establish a quarterly competitive scan as an operational process: monitor MG Motors Sri Lanka, any new EV distributor entrants, and regional SaaS tools (Indian fleet management platforms) for comparable product launches.
- Add a "fleet performance feedback" optional flow in the platform: after a client converts their fleet and has been operating EVs for 3–6 months, Volt-Plan sends a prompted feedback form asking them to input actual vs. projected costs and actual range performance. This real-world data (with client consent) improves the platform's prediction accuracy over time and cannot be replicated by a new entrant without a comparable user base.
- Implement saved session history that accumulates over time per client. The longer a client uses Volt-Plan, the richer their historical data becomes, and the more painful it would be to start from scratch with a competitor's tool. This is the switching cost lock-in mechanism.

---

## 3. SWOT — Internal Weakness & Threat Issues

---

### 3.1 W1 — Manual Data Update Dependency Is Not Just a Weakness, It Is a Platform-Threatening Vulnerability

**What the issue is:**
The SWOT identifies manual data updates as Weakness W2, rated Critical. However, the SRS and Implementation Plan offer no automated alternative. Every critical reference value — electricity tariffs (PUCSL), diesel prices (CEYPETCO), grid emission intensity (SEA), exchange rates (CBSL), VCM prices — is updated manually by a human admin.

**Why it is a problem:**
Sri Lanka's energy pricing environment is actively volatile. The analysis cites a ~10% tariff hike in April 2026. Quarterly PUCSL revisions are routine. If an admin is on leave, unaware of a revision, or simply delayed, Volt-Plan's TCO outputs will be quietly wrong — and there is no automated alert to anyone when this happens. A corporate client running a calculation three days after a tariff revision without knowing the platform data is stale will receive incorrect outputs and potentially make a multi-million rupee decision on that basis.

**What should happen:**
Automate the retrieval of at least the exchange rate (already specified as REST API but only weekly) and implement automated staleness detection with admin alerts for all other dynamic data.

**How to implement it:**
- **Exchange rate:** Already specified as a REST API call in the SRS. Ensure this runs daily, not weekly. Update `reference_data_config.usd_lkr_rate` on every successful call.
- **Diesel price:** Implement a CEYPETCO website monitor (lightweight web scraper or a public RSS/API feed if available) that checks for price change announcements weekly. On change detection, trigger an email alert to the admin: "CEYPETCO has updated diesel price. Current Volt-Plan value: Rs. X. Please update the admin panel."
- **PUCSL tariff:** Same scraping approach for the PUCSL gazette notification page. Tariff revisions are published as gazette notices — a monitor on the PUCSL website for new gazette publications is feasible and low-cost.
- **Staleness alert on platform UI:** If any dynamic reference data value has not been updated in more than 45 days, display a yellow banner on the relevant module: "Reference data may be outdated. Last updated: [date]. Please contact JKH if you suspect this affects your calculation." This both alerts the admin and maintains transparency with clients.
- Add a new NFR: All dynamic reference data must have a `last_updated_at` timestamp. If `last_updated_at` for diesel price or electricity tariff exceeds 45 days from the current date, the admin panel must surface a prominent staleness warning on the admin dashboard.

---

### 3.2 W3 — No Direct Revenue Model Makes Long-Term Investment Justification Impossible

**What the issue is:**
Volt-Plan has zero direct revenue. All ROI is attributed indirectly to incremental BYD fleet sales generated through the platform. The SRS does not design for any future monetisation pathway. The Business Model Canvas identifies this as a critical gap but offers no concrete SRS-level resolution.

**Why it is a problem:**
In the short term (Year 1), this is commercially acceptable as a lead generation tool. In Year 2 and beyond, when JKCG management asks "what is this platform generating for us?", the answer depends entirely on sales attribution — a notoriously difficult measurement problem. If a fleet manager uses Volt-Plan, then calls their existing JKH rep directly to place an order, does the platform get credit? Without a traceable attribution mechanism, Volt-Plan's commercial contribution is invisible and its funding is vulnerable to cuts.

**What should happen:**
Design Volt-Plan with a phased monetisation architecture from Day 1, even if monetisation is switched off in Year 1.

**How to implement it:**
- **Phase 1 (Year 1) — Free:** As currently designed. All modules free. No subscription gate.
- **Phase 2 (Year 2) — Freemium:** The ESG Report PDF (Module C) becomes a premium feature. Basic emission summary (numbers on screen) remains free. Branded client PDF with JKH/client logo, version stamps, and SDG badges requires a subscription. Suggested price: Rs. 50,000–150,000/year per corporate account.
- **Phase 3 (Year 3+) — SaaS:** Annual fleet monitoring and ESG reporting package. Includes quarterly re-runs of Module A to track actual vs. projected TCO as fuel/tariff data updates. Price: Rs. 200,000–500,000/year.
- **Attribution tracking (required from Day 1):** Add FR-P-11: Every lead created through the Matchmaker CTA must be tagged with a `source = volt_plan` field in the CRM record. Every saved session must carry a session ID that can be linked to a subsequent JKCG vehicle order in the sales pipeline. This is the data infrastructure that makes attribution possible. Without it, Volt-Plan's contribution is permanently unmeasurable.

---

### 3.3 W4 — JKCG Sales Team Commercial Fleet Readiness Is Not Scoped

**What the issue is:**
The SWOT identifies that JKCG's sales team is predominantly experienced in passenger vehicle sales, not commercial fleet sales (which involves different procurement cycles, fleet financing structures, and technical objection handling). The SRS and Implementation Plan contain no training or onboarding specification.

**Why it is a problem:**
Volt-Plan generates leads and outputs data. But a sales rep who cannot fluently interpret a TCO breakdown, explain an IRR, or respond to a question about the depot charger planner results cannot convert that lead. The platform is only as good as the human who picks up the conversation after the CTA is clicked.

**What should happen:**
A sales enablement programme must be scoped as a dependency of the platform launch, not an afterthought.

**How to implement it:**
- Create a JKH Sales Rep training module (within the platform or as a parallel resource) that walks reps through each Volt-Plan output screen and explains how to use each result in a client conversation.
- Add a "Sales Rep View" mode in the platform where the assigned rep can see the client's saved session with sales-specific annotations: "This client's break-even is 38 months — compare this to industry standard 36 months and frame it as near-parity," etc.
- Define a pre-launch readiness gate: JKCG sales team must complete Volt-Plan training and pass a practical assessment (interpret a sample TCO output, explain the feasibility verdict, handle three simulated objections) before the platform opens to external clients.

---

## 4. Value Proposition Canvas — Product-Market Fit Gaps

---

### 4.1 Pain Reliever Gap — No Solution for Post-Conversion Anxiety

**What the issue is:**
The Value Proposition Canvas maps Volt-Plan's features to pre-conversion pains (range anxiety, financial ambiguity, infrastructure uncertainty). It does not address post-conversion pains — what happens after the fleet manager has bought the EVs and is now operating them? The analysis notes that the ESG module creates a recurring dependency, but there is no product feature that supports the fleet manager during the operational phase.

**Why it is a problem:**
In B2B sales, post-purchase anxiety is a well-documented phenomenon (Kotler & Keller, *Marketing Management*, 2016). A fleet manager who converts 20 vehicles based on Volt-Plan's projections will spend the next 12 months mentally checking those projections against reality. If there is no Volt-Plan feature to help them track actual vs. projected performance, they will feel abandoned by JKH — and will not become advocates for Volt-Plan to their industry peers.

**What should happen:**
Add a lightweight "Fleet Performance Tracker" module or post-conversion follow-up flow that helps fleet managers track actual operating costs against Volt-Plan's projections.

**How to implement it:**
- Add a Phase 2 Module E: Post-Conversion Performance Dashboard. Allows fleet managers to input actual monthly electricity costs, actual maintenance costs, and actual diesel costs saved (or their current diesel-equivalent fleet for comparison). The dashboard overlays actual vs. projected cumulative savings from the original TCO run.
- Minimum viable version (Phase 1): A simple "Update My Actuals" form in the saved sessions view where a fleet manager can input actual monthly operating costs for each quarter. Volt-Plan then recalculates the TCO projection using actuals for past periods and the original assumptions for future periods, and shows whether they are ahead or behind projections.
- This feature serves double duty: it gives the fleet manager ongoing value (pain reliever), and it gives JKH proprietary real-world performance data that improves future SoC and TCO predictions.

---

### 4.2 Gain Creator Gap — ESG Module Misses GRI/GHG Protocol Alignment

**What the issue is:**
The ESG Reporter (Module C) generates a CO₂e savings report using the grid emission factor and the IPCC/DEFRA diesel emission factor. However, the SRS does not specify alignment to any recognised ESG reporting standard — GRI (Global Reporting Initiative), the GHG Protocol Scope 1/2/3 classification, or TCFD (Task Force on Climate-related Financial Disclosures).

**Why it is a problem:**
Export-oriented Sri Lankan companies (apparel, tea, rubber) whose global buyers require annual ESG reports will not be able to use Volt-Plan's output directly in those reports unless the methodology is aligned to a standard their buyers recognise. A generic "CO₂e saved" number is not the same as a GHG Protocol Scope 1 reduction statement. Auditors reviewing ESG reports for listed companies on the Colombo Stock Exchange will ask what standard the calculation follows. If the answer is "Volt-Plan's own methodology," the report has no external credibility.

**What should happen:**
The ESG Reporter must clearly state which GHG Protocol scope each emission category falls under, and the calculation methodology must be documented and aligned to GHG Protocol standards.

**How to implement it:**
- Add methodology documentation to the PDF report: fleet diesel emissions are classified as Scope 1 (direct emissions from owned/operated vehicles). EV grid emissions are classified as Scope 2 (indirect emissions from purchased electricity). Include the GHG Protocol classification labels in the PDF report.
- Reference the GHG Protocol Corporate Standard (*A Corporate Accounting and Reporting Standard*, Revised Edition, 2015) as the methodology source, alongside IPCC and DEFRA for emission factors.
- Update NFR-16 to specify that the PDF legal disclaimer must include the statement: "Emissions calculations are prepared in accordance with the GHG Protocol Corporate Standard. Scope 1 and Scope 2 classifications follow GHG Protocol definitions."
- Add an optional "Assurance Ready" flag in the admin panel that, when activated, applies more conservative calculation assumptions (no regen recovery, no solar discount unless metered) suitable for third-party verification.

---

## 5. Business Model Canvas — Revenue & Channel Issues

---

### 5.1 Channel Gap — LinkedIn and Direct Digital Outreach Not Designed

**What the issue is:**
The Business Model Canvas identifies the channels as "JKH sales reps, JKCG showrooms, direct web access." The business analysis mentions LinkedIn sharing as a potential organic growth mechanism. Neither the SRS nor the Implementation Plan includes any mechanism for digital B2B demand generation.

**Why it is a problem:**
Volt-Plan's target users — corporate fleet managers and procurement directors at logistics companies, FMCG distributors, and tourism operators — are active on LinkedIn. In Sri Lanka's corporate market, B2B software adoption is heavily influenced by peer recommendations and industry association networks. Without a digital demand generation mechanism, Volt-Plan depends entirely on JKH sales reps to generate all demand, which is slow and expensive.

**What should happen:**
Design a shareable output mechanism into the platform that enables organic B2B awareness.

**How to implement it:**
- Add FR-C-09: The ESG Reporter results screen must include a "Share Your Impact" button that generates a branded social card image (1200×627px, LinkedIn optimised) showing the headline saving: "By switching to BYD EVs, [Company Name] could save [X] tonnes of CO₂ annually — equivalent to planting [Y] trees." The card carries the JKH Volt-Plan logo.
- This card is the only content that is ever public-facing from Volt-Plan. The platform itself remains gated. The card drives awareness and inbound demand.
- Add FR-A-14: Similarly, the TCO Engine results screen should include a "Share This Analysis" option that generates a simplified summary card: "[Company Name]'s fleet could save Rs. [X] million over 5 years by switching to BYD EVs."
- Track card shares in the audit log (action = "social_card_shared") to measure organic virality as a KPI.

---

### 5.2 Key Partners Gap — NTB Integration Is Under-Engineered

**What the issue is:**
The SRS specifies that Module A allows users to "select a financing partner from the pre-configured list" (FR-A-05). The financing_partners table stores a static interest rate per partner. NTB is presumably one entry in this list. This is generic, not differentiated, and wastes JKH's most unique competitive asset.

**Why it is a problem:**
NTB is a JKH associate with 36% loan growth and a specific commercial vehicle financing appetite. Treating NTB as one item in a dropdown list of financing partners is the equivalent of having a world-class restaurant kitchen and serving microwave meals. The NTB integration opportunity is the single most commercially powerful differentiator Volt-Plan could have — a corporate client who arrives at a fully modelled TCO and can receive an NTB pre-qualification in the same session has a radically shorter decision path to fleet conversion.

**What should happen:**
NTB should be a formally integrated partner with real-time (or near-real-time) rate provision and a lead handoff mechanism.

**How to implement it:**
- Negotiate a formal API or data-sharing agreement with NTB for EV fleet loan rate feeds. Even if real-time integration is Phase 2, Phase 1 should include: (a) NTB's current EV fleet financing rate displayed as the featured/recommended option in Module A, (b) a "Get NTB Pre-Qualification" CTA that sends the fleet profile data (fleet size, vehicle selection, down payment amount, company name, sector) to a designated NTB relationship manager as a structured lead — not just an email notification.
- Add `is_featured` boolean to `financing_partners` table to allow NTB to be surfaced as the primary recommendation.
- Formalise an NTB-JKCG SLA: NTB relationship manager responds to Volt-Plan pre-qualification requests within 48 business hours. Track response time as a platform KPI.

---

## 6. Ansoff Matrix — Growth Strategy Issues

---

### 6.1 No Roadmap for Market Development Stage

**What the issue is:**
The Ansoff analysis correctly classifies Volt-Plan as a Product Development strategy (new product for existing market). It mentions future Market Development (South Asian expansion) as a possibility but leaves it entirely unplanned.

**Why it is a problem:**
If Volt-Plan's architecture is designed only for Sri Lanka from the ground up — hard-coded LKR currency, hard-coded PUCSL tariff structures, hard-coded Sri Lankan road elevation data, hard-coded CEYPETCO diesel references — then expanding to even a comparable South Asian market (Bangladesh, Nepal) would require a near-total rebuild. The cost of ignoring internationalisation at the design stage is paid in full during any future expansion.

**What should happen:**
The SRS should build internationalisation-ready architecture even though the v1.0 scope is Sri Lanka only.

**How to implement it:**
- Add a `country_config` table to the database: `country_code | currency_code | currency_symbol | default_diesel_emission_factor | default_grid_intensity | tariff_structure_type`. All country-specific reference data is read from this table rather than being hard-coded.
- Ensure all currency formatting uses the `formatLKR()` utility (already specified) but refactor it to `formatCurrency(value, countryConfig)` so it can output in any currency without code change.
- Do not hard-code "LKR" or "Sri Lanka" in any business logic layer. Display strings and labels can be localised without architecture changes if the data layer is country-agnostic.
- This is a low-cost design discipline that has zero impact on v1.0 functionality and saves potentially millions of rupees in rebuild cost if expansion is ever attempted.

---

## 7. Blue Ocean ERRC — Unexecuted Differentiators

---

### 7.1 "CREATE" Item — SoC Prediction for Sri Lankan Terrain Is Not Validated

**What the issue is:**
The ERRC Grid identifies terrain-aware SoC simulation as Volt-Plan's most important blue ocean differentiator — a feature that no competitor currently offers and that solves the most critical trust-barrier for commercial fleet managers. However, the SRS specifies the adjustment factors (payload: +10% at full load, elevation: ~2.7 Wh/metre/tonne, AC: +10% flat penalty, urban: +5%) without any citation of how these were derived or whether they have been validated against real-world BYD vehicle performance in Sri Lanka's conditions.

**Why it is a problem:**
If the adjustment factors are wrong — derived from generic EV literature rather than measured BYD performance in tropical, hilly, high-humidity conditions — then the SoC simulator will produce systematically incorrect results. A Kandy–Colombo route scored as MARGINAL may be comfortably FEASIBLE in reality, or worse, a route scored as FEASIBLE may leave a vehicle stranded. The differentiator becomes a liability instead of an asset.

**What should happen:**
The adjustment factors must be calibrated against real-world test data before the platform launches to external clients.

**How to implement it:**
- Mandate a pre-launch validation programme: run 10–15 controlled test trips covering a range of Sri Lankan route profiles (flat coastal, moderate hill, high altitude up-country) using BYD commercial vehicles from JKCG's fleet. Measure actual energy consumption per km under controlled payload and climate conditions.
- Compare measured results against the SoC simulator's predictions for the same trips. Calculate the average prediction error.
- If the error is >10%, recalibrate the adjustment factors before launch.
- Add a `calibration_version` field to the `byd_vehicles` table that tracks which set of adjustment factors a given vehicle's simulation is based on. When calibration is updated, old saved sessions retain their original calibration version for reproducibility, while new runs use the updated factors.
- Document the calibration methodology and include a note in the PDF report: "Range estimates are based on adjustment factors validated against [N] test trips conducted under Sri Lankan conditions in [Month, Year]."

---

### 7.2 "CREATE" Item — Depot Charging Infrastructure Planning Has No Cost Benchmark

**What the issue is:**
The Depot Charger Planner (Module B, FR-B-08) calculates capital cost as: `min_chargers × (unit_cost + civil_works_cost + panel_upgrade_cost)`. These costs come from the `charger_specs` table, which is populated by admins. The SRS provides no guidance on how these costs are sourced, validated, or updated, and there is no mechanism for users to compare the platform's cost estimate against market benchmarks.

**Why it is a problem:**
If the cost estimates in the charger_specs table are significantly higher or lower than actual Sri Lankan contractor quotations for EV charging infrastructure, the entire business case (including payback period and TCO) will be skewed. An admin who populated the table from a single supplier quotation three years ago is introducing systematic bias into every fleet manager's decision.

**What should happen:**
Charger cost data must have a clear sourcing and update policy, and users should be able to input their own actual quotations to override the defaults.

**How to implement it:**
- Add an "Override Costs" option in the Depot Charger Planner: the user can replace the platform's default unit cost, civil works cost, and panel upgrade cost with actual quotations they have received. This makes the calculation accurate for their specific context without requiring an admin update.
- Add a `cost_source` and `last_verified_date` field to the `charger_specs` table, displayed in the admin panel. Admin review of charger costs should be a quarterly checklist item.
- Consider partnering with JKH's electrical engineering suppliers or JKCG's installation partners to maintain a validated cost reference that is updated after each completed installation.

---

## 8. BCG Matrix — Portfolio Transition Risk

---

### 8.1 Question Mark to Star — No Internal Success Metrics Defined

**What the issue is:**
The BCG analysis correctly positions JKCG's commercial fleet business as a Question Mark that Volt-Plan aims to move toward Star status. However, neither the SRS, the Implementation Plan, nor the business analysis defines what "Star" means in measurable terms — no KPIs, no targets, no timeline, no escalation criteria.

**Why it is a problem:**
Without defined success metrics, JKH's leadership cannot evaluate whether to continue investing in Volt-Plan at the Year 1 review. The platform may be performing excellently (high user registrations, high session completion rates, strong lead quality) but generating few closed deals (because commercial fleet sales cycles are 3–6 months long). Without predefined KPIs that reflect the platform's actual contribution rather than just final sales, the investment will be judged by the wrong measure and potentially cancelled prematurely.

**What should happen:**
Define a KPI framework for Volt-Plan at the outset, with quarterly targets.

**How to implement it:**
Add the following KPIs to the platform's operational tracking (logged in audit_logs and visible in admin dashboard):

| KPI | Year 1 Target | Measurement Method |
|---|---|---|
| Registered corporate accounts | 150+ | User count in users table |
| Module A sessions completed | 300+ | saved_sessions count, module = tco |
| ESG reports generated | 100+ | generated_reports count |
| Matchmaker leads created | 75+ | leads table count |
| Lead-to-sale conversion rate | ≥20% | CRM attribution |
| Fleet vehicles attributed to Volt-Plan leads | 500+ | CRM tagging (source = volt_plan) |
| Returning user rate | ≥40% | Users with >1 session in 90 days |

Build an admin dashboard widget showing these metrics in real time. If any KPI falls below 50% of target at the 6-month review, trigger a strategic review — not an automatic cancellation, but an investigation into whether UX, outreach, or data quality is the bottleneck.

---

## 9. TAM/SAM/SOM — Market Sizing Issues

---

### 9.1 SOM Projections Have No Bottoms-Up Validation

**What the issue is:**
The TAM/SAM/SOM analysis projects Year 1 SOM as 50–100 registered corporate accounts and 200–500 fleet vehicle conversions. These numbers are presented without any bottoms-up derivation — no reference to how many JKCG sales reps there are, how many calls each can make per month, or what the current commercial fleet inquiry rate is.

**Why it is a problem:**
SOM projections that are not grounded in sales capacity constraints are commercially meaningless. If JKCG has 5 sales reps who can each handle 10 active commercial fleet accounts, the realistic Year 1 SOM is capped at 50 accounts regardless of how good the platform is. A projection of 100 accounts would require either hiring more reps or a self-serve adoption rate that has not been evidenced.

**What should happen:**
The SOM should be derived from a bottoms-up sales capacity model.

**How to implement it:**
- Establish current JKCG commercial fleet sales capacity: number of dedicated fleet reps, average new account acquisition time (weeks), average accounts per rep.
- Calculate maximum account capacity from this: e.g., 5 reps × 15 active accounts each = 75 accounts max in Year 1 before rep capacity becomes the constraint.
- Use this as the SOM ceiling, not the demand-driven estimate.
- If the demand-driven estimate exceeds the capacity ceiling, that is a hiring signal — not a planning baseline.

---

## 10. Financial Viability — Model & Attribution Issues

---

### 10.1 NPV Calculation Uses Speculative Revenue Attribution

**What the issue is:**
The financial viability analysis projects Rs. 500 million in incremental JKCG EBITDA in Year 1 attributed to Volt-Plan. This figure has no derivation beyond the SOM estimate of 200–500 fleet vehicle conversions × ~Rs. 2 million EBITDA per vehicle. The attribution assumption — that every vehicle conversion in the SOM was caused by Volt-Plan — is circular and commercially unrealistic.

**Why it is a problem:**
Some fleet conversions would have happened anyway through direct sales rep relationships, trade shows, or referrals, entirely independent of Volt-Plan. Attributing all SOM conversions to the platform inflates its NPV, producing an artificially compelling business case that may not survive Year 1 scrutiny when actual attribution data is available.

**What should happen:**
The financial model should apply a conservative attribution discount and distinguish between Volt-Plan-originated leads and Volt-Plan-assisted-but-not-originated conversions.

**How to implement it:**
- Apply a 50% attribution discount to the Year 1 EBITDA projection: assume only 50% of fleet conversions in Year 1 are directly traceable to a Volt-Plan lead (i.e., the client used Volt-Plan before the sale). The NPV remains strongly positive even at 50% attribution.
- Implement the `source = volt_plan` CRM tagging from Day 1 (as described in §5.2) so Year 2 attribution analysis can be evidence-based rather than assumed.
- Separate the NPV into two components: (a) Volt-Plan-originated deals (highest confidence), and (b) Volt-Plan-assisted deals (lower confidence attribution). Report both to JKH leadership quarterly.

---

## 11. Technology Acceptance Model — Adoption Risk Issues

---

### 11.1 Perceived Ease of Use — Multi-Module Complexity Is Understated

**What the issue is:**
The TAM analysis rates Perceived Ease of Use (PEOU) as "Medium" and notes that UX investment is critical. However, the SRS and Implementation Plan describe a four-module platform where each module has a multi-step form flow, technical jargon throughout, and significant data input requirements. The SRS specifies tooltips (NFR-15) but does not specify any progressive disclosure design, onboarding flow, or user guidance beyond tooltips.

**Why it is a problem:**
Davis's TAM research (1989) and Venkatesh and Davis (2000) consistently show that PEOU is a stronger predictor of adoption for productivity tools among non-technical users than previously assumed. A fleet manager or logistics operations director who opens Module A and sees 13 diesel fleet input fields on Step 1 alone may simply close the browser. The platform's analytical power is irrelevant if users abandon before completing their first calculation.

**What should happen:**
The SRS must specify UX design requirements that actively lower the cognitive load of first-time use.

**How to implement it:**
- Add FR-P-12: The platform must implement a guided onboarding flow for first-time users: a 3–5 step interactive walkthrough that completes a sample TCO calculation using pre-filled hypothetical fleet data, showing users what the output looks like before they invest time inputting their own data.
- Add FR-P-13: Every module must support "Quick Mode" — a reduced input set (5–7 fields using sensible Sri Lankan defaults for the rest) that produces an approximate result in under 2 minutes. Users can then unlock "Full Mode" for a detailed calculation. This dramatically lowers the barrier to first engagement.
- Add FR-P-14: Input forms must implement inline validation with helpful error messages, not just field highlighting. For example, if a user enters a daily distance that would result in a NOT FEASIBLE verdict regardless of vehicle, show a contextual prompt: "This distance is beyond most BYD commercial vehicles' single-charge range. Consider entering your routes individually for multi-leg analysis."

---

### 11.2 Diffusion of Innovations — Innovator Client Strategy Not Operationalised

**What the issue is:**
The TAM analysis applies Rogers' Diffusion of Innovations framework and correctly identifies that 3–5 high-profile Innovator clients (Cinnamon Hotels, Keells distribution, CWIT logistics operators) are needed to generate social proof for Early Adopter and Early Majority segments. However, this strategic insight is never operationalised in the SRS or Implementation Plan.

**Why it is a problem:**
The recommendation to "identify and invest heavily in Innovator clients" remains an abstract strategic suggestion. Without a named list of target pilot clients, a specific outreach plan, defined success metrics for the pilots, and a mechanism for capturing and publishing the results, the strategy does not execute itself.

**What should happen:**
Define a formal Pilot Programme as a pre-launch operational dependency.

**How to implement it:**
- Identify 3–5 JKH-connected organisations as Innovator pilot clients: Cinnamon Hotels (shuttle/transfer fleet), Keells Food Products (distribution vans), CWIT logistics tenant (port-to-warehouse trucks), and one or two external early adopters recruited through JKH's commercial network.
- Create dedicated "Pilot Partner" accounts in the platform with enhanced support: direct access to a JKCG commercial fleet specialist who can walk them through the platform and respond to their questions within 24 hours.
- At the 3-month pilot mark, conduct structured interviews with fleet managers at pilot companies and compile a case study document: actual inputs used, Volt-Plan's verdict, what the fleet manager decided, and what happened next.
- Publish these case studies (with client permission) on the Volt-Plan platform and in JKH's corporate communications before the full public launch.

---

## 12. Risk Matrix — Unmitigated & Underrated Risks

---

### 12.1 SoC Prediction Inaccuracy — Mitigation Is Insufficient

**What the issue is:**
The Risk Matrix rates SoC prediction inaccuracy as Medium likelihood, High impact. The proposed mitigation is: "Validate against real BYD fleet data before launch; add safety margin toggle." A safety margin toggle is cosmetic — it does not fix an inaccurate model, it just makes the model more conservative. If the underlying adjustment factors are wrong, adding a margin shifts the error rather than correcting it.

**Why it is a problem:**
A safety margin toggle addresses the symptom (predicted range is too optimistic) without diagnosing the cause (adjustment factors are miscalibrated). A corporate fleet manager who discovers that even the "conservative" setting of Volt-Plan predicted a route as FEASIBLE and the vehicle returned with 3% SoC will not trust the platform again.

**What should happen:**
The mitigation must be pre-launch empirical calibration, not a toggle. See §7.1 for the full implementation specification.

---

### 12.2 Data Privacy Breach — Under-Rated for B2B Context

**What the issue is:**
The Risk Matrix rates data privacy breach as Low likelihood, High impact, and notes that RBAC, encryption, and 2FA (NFR-04 to NFR-08) mitigate this risk. However, the sensitivity of the data in Volt-Plan's context is underestimated. Corporate fleet financial data — vehicle counts, operational costs, fuel consumption, projected capital allocations — constitutes commercially sensitive business intelligence. If this data were accessible to a competitor (including a competitor distributor who somehow obtained access to the system), the reputational and commercial damage would extend far beyond a typical data breach.

**Why it is a problem:**
The current SRS treats data privacy as a compliance checkbox (NFR-17) rather than a strategic business protection concern. The admin panel having access to all client sessions creates an internal data governance risk that is not addressed — what prevents a JKCG admin from looking at competitor fleet managers' data to gather competitive intelligence?

**What should happen:**
Strengthen data governance requirements for admin access to client data.

**How to implement it:**
- Add FR-P-15: Admin users must not have default access to client session data content. Admin access to session data should be scoped to: user account management (registration, role, rep assignment), system health data (error logs, performance), and aggregate analytics (session counts, module usage). Individual client session input data (fleet sizes, routes, costs) should be accessible to admins only with a logged justification.
- Add NFR-19: All admin access to individual client session data must generate an audit log entry including the admin's user ID, the client's user ID, the timestamp, and a mandatory reason field.
- Implement a client-facing "Data Access Log" in account settings where corporate users can see a list of who has accessed their session data and when.

---

### 12.3 Key Staff Turnover — Rated Too Low

**What the issue is:**
The Risk Matrix rates key staff turnover as Low likelihood, Low impact. This is likely underestimated. The platform's data accuracy depends entirely on a small number of JKH admins who know how to update the tariff tables, vehicle database, and emission factors correctly. If the platform's primary admin leaves JKH without a handover, the platform can quietly become inaccurate without anyone noticing until a corporate client discovers it.

**Why it is a problem:**
Platform knowledge concentrated in one or two individuals is a single point of failure. Sri Lanka's corporate talent market experiences significant movement, particularly in IT and operations roles. This is not a Low likelihood risk.

**What should happen:**
Document the admin operational processes and cross-train at minimum two admin users.

**How to implement it:**
- Create an Admin Operations Manual: a step-by-step guide for every admin task (updating tariff tables after a PUCSL revision, adding a new BYD model, updating diesel prices, verifying emission factors). Store this in JKH's internal documentation system, not in the platform itself.
- Require a minimum of two trained admin users to be active in the system at all times. The admin panel should surface a warning if only one admin account exists.
- Add automated data staleness monitoring (as specified in §3.1) so that even if the admin is not proactively checking, the system alerts via email when data is overdue for review.

---

## 13. Competitive Intelligence — Strategic Blindspots

---

### 13.1 International Benchmarks Are Not Translated Into Feature Requirements

**What the issue is:**
The Competitive Intelligence section lists four international platforms as benchmarks (FleetCarma, Geotab EV Suitability Assessment, EV Fleet UK, Siemens eMobility) and notes their relevance to Volt-Plan's modules. However, the analysis does not extract specific feature learnings from these platforms into SRS requirements.

**Why it is a problem:**
These platforms have been refined through years of user feedback and market iterations. Ignoring their product learnings means Volt-Plan will rediscover problems that the global market already solved, at the cost of user trust and development time.

**What should happen:**
Conduct a formal feature audit of each benchmark platform and translate the most relevant learnings into SRS requirements.

**How to implement it:**
- Geotab EV Suitability Assessment: their approach to route-level feasibility includes actual historical telematics data from existing ICE vehicles to predict EV suitability. Volt-Plan cannot replicate the telematics component, but it can allow fleet managers to upload their own trip history data (distance, frequency, time of day) via CSV to populate Module B inputs rather than requiring manual entry.
- FleetCarma: their platform emphasises total fleet health scoring, not just individual vehicle or route analysis. Volt-Plan could add a "Fleet Readiness Score" metric that aggregates individual route feasibility verdicts across all routes in a fleet manager's operation into a single readiness percentage — a more compelling board-level metric than multiple individual results.
- EV Fleet UK: their TCO tool allows scenario comparison — "What if diesel price rises 20%?" — as a built-in feature. Volt-Plan's sensitivity analysis recommendation (§2.1) directly parallels this. Make it a named feature with a dedicated UI, not an afterthought.

---

## 14. Stakeholder Analysis — Gaps in Stakeholder Management

---

### 14.1 BYD (Vehicle Supplier) — Data Dependency Not Formally Managed

**What the issue is:**
The Stakeholder Analysis rates BYD as High power, High interest. The entire accuracy of Volt-Plan's Fleet Matchmaker and SoC Simulator depends on accurate BYD vehicle specifications. However, the SRS and Implementation Plan have no specified process for how BYD vehicle data enters the `byd_vehicles` table — who verifies it, how often it is updated, and what happens when BYD launches a new model or revises specifications for an existing one.

**Why it is a problem:**
BYD's product line is expanding rapidly. The Atto 1, Atto 2, and DENZA brand were launched in the same quarter the analysis was written. If a new model is released and is not added to Volt-Plan's vehicle database within weeks, fleet managers will ask about it, reps will not have an answer, and the platform's credibility as the definitive BYD fleet reference will be undermined.

**What should happen:**
Establish a formal BYD vehicle data update protocol with defined SLAs.

**How to implement it:**
- Define a SLA with JKH's BYD product team: new model specifications must be entered into the Volt-Plan admin panel within 5 business days of the model being officially available for commercial fleet orders.
- Designate a JKCG product manager as the "Volt-Plan Vehicle Data Owner" responsible for maintaining the vehicle database accuracy.
- Add a `spec_verified_by` and `spec_verified_at` field to the `byd_vehicles` table — populated when a model is added or updated — to distinguish verified manufacturer specifications from placeholder data.

---

### 14.2 PUCSL and CEB — Treated as Data Providers Only

**What the issue is:**
The Stakeholder Analysis classifies PUCSL and CEB as Low-Medium power, Low interest, with the strategy "establish formal data sharing relationship." No further specificity is provided, and the Implementation Plan treats them purely as data sources for manual admin updates.

**Why it is a problem:**
PUCSL and CEB have the power to significantly affect Volt-Plan's commercial viability through tariff revisions, EV charging policy changes (e.g., new demand charge structures specific to fleet charging), and new Time-of-Use tariff categories. If Volt-Plan's TCO Engine does not account for new tariff structures as they are introduced, the outputs will be wrong. Treating these bodies as passive data sources rather than active regulatory stakeholders is a strategic oversight.

**What should happen:**
JKH should establish a proactive engagement relationship with PUCSL and CEB — not just for data but to stay ahead of regulatory changes affecting EV fleet economics.

**How to implement it:**
- Assign a JKH regulatory affairs contact to maintain a quarterly engagement with PUCSL's EV/renewable energy division. The objective is early awareness of forthcoming tariff structure changes that will require Volt-Plan updates.
- Add a "Regulatory Alert" section to the admin panel that allows the regulatory contact to flag upcoming known tariff changes with a "Pending Implementation" date, so admins can prepare the tariff table update before the change takes effect.

---

## 15. SRS — Functional Requirement Defects

---

### 15.1 FR-P-01 — Registration Is Insufficiently Enforced for B2B Access

**What the issue is:**
FR-P-01 specifies that users register through Asgardio SSO, with email verification and role assignment handled there. The SRS does not restrict registration to corporate (business) users. Anyone with any email address can register and access all four modules.

**Why it is a problem:**
Volt-Plan's commercial purpose is B2B lead generation for JKCG fleet sales. Individual consumers accessing the Fleet Matchmaker and submitting enquiries create noise in the sales pipeline, pollute the usage data, and dilute the platform's professional positioning. See §18 for full B2B access control analysis.

**What should happen:**
Implement admin-gated registration approval with corporate domain verification.

**How to implement it:**
- Add a `registration_status` field to the `users` table: `pending | approved | rejected`.
- New registrations from generic email domains (gmail.com, yahoo.com, hotmail.com, etc.) default to `pending` status and cannot access modules until an admin approves them.
- New registrations from recognised corporate domains are auto-approved.
- Admin receives an email notification for each pending registration with a one-click approve/reject link.
- Add a minimum fleet size declaration (5+ vehicles) to the registration form — a disqualifying filter for consumer users.
- Add FR-P-16: JKH admins must be able to proactively invite corporate clients by sending a unique, time-limited invitation link (48-hour expiry) that bypasses the approval queue.

---

### 15.2 FR-A-11 — IRR Calculation Has No Defined Handling for Edge Cases

**What the issue is:**
FR-A-11 specifies that the system shall calculate IRR of the EV transition. The `numpy_financial.irr()` function used in the Implementation Plan (`tco_service.py`) does not always converge — it can return `NaN` or multiple solutions for certain cash flow patterns (particularly when there are sign changes in the cash flow series more than once, which can happen if monthly EV costs temporarily exceed diesel costs before the break-even).

**Why it is a problem:**
If the IRR calculation returns NaN and this is not handled, the results screen will either crash or display an empty/invalid value. Either outcome damages user trust and may cause the fleet manager to distrust all of the platform's outputs.

**What should happen:**
Add explicit IRR edge case handling.

**How to implement it:**
- In `tco_service.py`, wrap the `npf.irr()` call in a try-except block.
- If the result is NaN, negative, or the function raises an exception, display: "IRR: Not calculable for this scenario" with a tooltip: "IRR requires the investment to generate positive returns within the projection period. If your break-even falls after the 10-year horizon, IRR cannot be computed."
- If there are multiple sign changes in the cash flow series (unusual but possible with complex financing structures), display: "Multiple IRR values exist for this cash flow profile — NPV is a more reliable measure for comparison."
- Add a unit test in `tests/` specifically covering the edge cases: cash flows that never turn positive, cash flows with multiple sign reversals, and zero-down-payment scenarios.

---

### 15.3 FR-B-05 — Feasibility Verdict Does Not Quantify the Gap for NOT FEASIBLE Routes

**What the issue is:**
FR-B-05 specifies three verdicts: FEASIBLE, MARGINAL, NOT FEASIBLE, with a brief explanation. The Implementation Plan's NOT FEASIBLE explanation says: "Route exceeds vehicle range by approximately {deficit_km} km." This tells the fleet manager what the problem is but not what to do about it.

**Why it is a problem:**
A NOT FEASIBLE verdict without actionable guidance is a dead end. The fleet manager is left with the conclusion "this won't work" and no path forward. This is a missed commercial opportunity — JKH could use the NOT FEASIBLE outcome to recommend alternatives (a different vehicle, an en-route charging stop, a two-vehicle relay for long routes) rather than simply delivering bad news.

**What should happen:**
The NOT FEASIBLE verdict must include structured, actionable alternatives.

**How to implement it:**
- When verdict = NOT FEASIBLE, automatically run a secondary analysis:
  - Check if any other active BYD model in the database with higher range would make the route FEASIBLE or MARGINAL. If yes, recommend it: "Switch to [Model X] (range: Y km) to achieve a MARGINAL rating on this route."
  - Calculate where an en-route DC charging stop of 30 minutes would need to occur to make the route FEASIBLE. Display the approximate midpoint location and required charge time.
  - If neither alternative works, display: "This route is not currently feasible for single-charge EV operation. Consider a route split with two vehicles or a depot-based relay model."
- This transforms a dead-end verdict into a constructive sales conversation.

---

### 15.4 FR-D-04 — Financing Summary in Matchmaker Has No Link to Module A

**What the issue is:**
FR-D-04 specifies that each Matchmaker recommendation card shows a "financing summary." The Implementation Plan does not specify what this summary contains or how it is calculated. There is no specified link between the Matchmaker's financing display and the detailed TCO calculation in Module A.

**Why it is a problem:**
A fleet manager who sees a monthly repayment estimate on a Matchmaker card and then runs a full TCO analysis in Module A may get different numbers if the assumptions differ (e.g., Matchmaker uses a default down payment percentage while Module A uses the user's actual down payment). This inconsistency is confusing and erodes trust.

**What should happen:**
The Matchmaker financing summary must either use the same assumptions as Module A or explicitly state that it uses defaults and invite the user to run a full TCO analysis.

**How to implement it:**
- If the user has a saved Module A session for the same vehicle selection, the Matchmaker should pull the financing assumptions from that session and display the summary as: "Based on your TCO analysis: Rs. [X]/month over [Y] months at [Z]% per annum."
- If no Module A session exists, display the financing summary using default assumptions (20% down, 48-month tenure, NTB's current rate) with the label "Indicative only (default assumptions)" and a CTA: "Run Full TCO Analysis for your actual financing terms →".

---

### 15.5 FR-C-08 — Generated Reports Have No Versioning or Re-Generation Mechanism

**What the issue is:**
FR-C-08 specifies that generated reports are stored against the user's account. The SRS does not specify what happens when reference data changes after a report is generated. A report generated in March 2026 at grid emission factor 0.62 kg/kWh will show different CO₂ savings than the same inputs run in September 2026 if the emission factor has been updated.

**Why it is a problem:**
A corporate sustainability team that submits a Volt-Plan ESG report to a global buyer in March 2026 and then re-downloads the same report in December 2026 may receive a document with different numbers — if the platform does not preserve the exact data state at generation time. This could cause consistency issues in annual reporting.

**What should happen:**
Reports must be immutable once generated. The `data_versions` field (already in the `generated_reports` schema) must lock the exact reference data state at generation time, and this state must be reproducible.

**How to implement it:**
- This is already partially designed in the schema — `generated_reports.data_versions` stores the version IDs of all reference data used. The Implementation Plan must specify that PDF re-generation always uses the stored `data_versions` from the original generation event, not the current admin panel values.
- Add a "Regenerate with Current Data" option that clearly creates a **new** report using today's reference data — not overwriting the original. The user's report history shows both: "ESG Report — March 2026 (v1)" and "ESG Report — October 2026 (v2 — updated data)".
- Add a visible data version stamp on every report download: "This report was generated using data versions: PUCSL Tariff Rev. 2026-01, Grid Intensity 2025 Annual, Diesel Price 15 April 2026."

---

## 16. SRS — Non-Functional Requirement Defects

---

### 16.1 NFR-03 — 100 Concurrent Sessions Without Load Test Specification

**What the issue is:**
NFR-03 states "the platform shall support at least 100 concurrent sessions without performance degradation." This is a target, not a test specification. The SRS does not specify how this will be verified, what "performance degradation" means numerically, or when load testing will occur.

**Why it is a problem:**
A requirement without a test is not a requirement — it is a wish. If the platform is not load tested before launch, the first time 50 simultaneous users run TCO calculations (e.g., after a JKH PR launch event) may reveal that the platform degrades significantly below the NFR-01 3-second response time.

**What should happen:**
Add a corresponding test specification.

**How to implement it:**
- Add NFR-03a: Load testing must be conducted as part of pre-launch QA using a tool such as Locust or k6. The test scenario must simulate 100 concurrent users each completing a full Module A TCO calculation (fetching reference data, running calculation, rendering results). Pass criteria: 95th percentile response time ≤ 3 seconds; no 5xx errors; PostgreSQL connection pool saturation < 80%.
- Add NFR-03b: Load test results must be documented and signed off by the JKH IT lead before the platform is opened to external users.

---

### 16.2 NFR-09 — 99.5% Uptime Target Has No SLA Enforcement Mechanism

**What the issue is:**
NFR-09 targets 99.5% uptime during business hours (06:00–22:00 SLST). There is no specification for how uptime is monitored, who is alerted on downtime, and what the incident response procedure is.

**Why it is a problem:**
A corporate fleet manager in the middle of a board presentation who finds the platform down — at exactly the moment they need to demonstrate Volt-Plan's outputs — will not get a second chance to make that impression. 99.5% uptime during business hours means a maximum of ~40 minutes of downtime per month. Without monitoring and alerting, a 2-hour outage during business hours violates the NFR but no one knows until a user reports it.

**What should happen:**
Specify monitoring, alerting, and incident response as requirements.

**How to implement it:**
- Add NFR-09a: The platform must be monitored by an uptime monitoring service (e.g., AWS CloudWatch, UptimeRobot, or Pingdom) that checks availability every 60 seconds from a Sri Lanka or Singapore endpoint.
- Add NFR-09b: Downtime alerts must be sent via SMS and email to a designated on-call JKH IT contact within 5 minutes of detection.
- Add NFR-09c: A public status page (e.g., a simple Statuspage.io instance) must display the platform's current availability. This is shared with JKH sales reps so they can inform clients during planned maintenance windows.

---

### 16.3 No Performance Requirement for the Admin Panel

**What the issue is:**
NFR-01 through NFR-03 define performance requirements for the user-facing modules. The admin panel has no corresponding performance requirements.

**Why it is a problem:**
If an admin needs to update 50 BYD vehicle entries after a new model launch (e.g., adding Atto 1 and Atto 2 with full specs), a slow admin panel UI will make this tedious and error-prone, increasing the likelihood of data entry mistakes. Admin user experience is not a luxury — it directly affects the quality of the data that drives the platform's core value.

**What should happen:**
Add a performance requirement for admin operations.

**How to implement it:**
- Add NFR-20: Admin panel CRUD operations (save vehicle, update tariff, add financing partner) must complete within 2 seconds for standard operations. Bulk operations (e.g., importing a CSV of vehicle specs) must display a progress indicator if they will take longer than 3 seconds.

---

## 17. Implementation Plan — Technical Architecture Issues

---

### 17.1 Google Drive PDF Storage Is Not Enterprise-Grade

**What the issue is:**
The Implementation Plan specifies Google Drive as the storage backend for generated PDFs, citing "zero-infrastructure storage backend... easy shareable links, minimal ops." The plan does acknowledge that S3 is a valid alternative "for mature deployments."

**Why it is a problem:**
Google Drive introduces several enterprise-grade concerns. Access control is based on Google account permissions, not RBAC from the Volt-Plan system. A Google Drive sharing link, once generated, can potentially be shared beyond the intended recipient. Google Drive has storage quotas and API rate limits. If JKH's Google Workspace administrator changes access policies, stored PDFs may become inaccessible without warning. For a platform handling commercially sensitive corporate financial data, Google Drive is not an appropriate production storage backend.

**What should happen:**
Use AWS S3 with pre-signed URLs and RBAC-controlled access as the default storage from Day 1.

**How to implement it:**
- Store generated PDFs in an S3 bucket with server-side encryption (AES-256) and no public access policy.
- Generate pre-signed download URLs with a 15-minute expiry for each download request. The user cannot share the URL beyond the session window.
- Enforce that only the `user_id` that generated the report (or their assigned sales rep) can generate a download URL for that report. This check happens at the API level before the pre-signed URL is issued.
- The `generated_reports.file_id` field should store the S3 object key, not a Google Drive file ID.

---

### 17.2 Lead Routing — Round-Robin Assignment Has No Fairness or Load Balancing

**What the issue is:**
The Implementation Plan specifies that leads without an assigned rep are distributed via "round-robin rotation across active JKH sales representatives." This is not defined beyond that description. Round-robin across all active reps does not account for: reps currently on leave, reps with excessive current load, reps with geographic or sector specialisation.

**Why it is a problem:**
A lead from a Colombo-based logistics company routed to a rep whose territory is Galle adds friction and delays the response. A lead routed to a rep who already has 25 open leads and is overwhelmed will receive slower follow-up than a rep with 5 open leads. Both scenarios reduce lead conversion rate.

**What should happen:**
Implement a weighted lead assignment mechanism that accounts for rep availability, current load, and sector/geography specialisation.

**How to implement it:**
- Add `current_lead_count`, `max_lead_capacity`, `available` (boolean), `geographic_territory`, and `sector_specialisation` fields to the sales rep user record.
- The lead assignment algorithm should: (1) filter to available reps only, (2) filter by geographic territory match if available, (3) among eligible reps, assign to the one with the lowest `current_lead_count / max_lead_capacity` ratio.
- If no territory-matched rep is available, fall back to load-based assignment across all available reps.
- Admin can override any assignment and reassign leads at any time.

---

### 17.3 Elevation API Caching — 30-Day Cache May Serve Stale Route Data

**What the issue is:**
The Implementation Plan specifies a 30-day Redis cache for Google Maps route profiles, keyed by `route:{start}:{end}`. This means that once a Colombo–Kandy route is fetched and cached, the same elevation and distance data is served for 30 days regardless of any changes.

**Why it is a problem:**
Road conditions, new bypass roads, or route diversions can materially affect the elevation profile of a route. A 30-day cache for route data is likely fine for stable, established routes — but the cache key uses start and end city names, which means that "Colombo" to "Kandy" is one cache entry regardless of the specific addresses or routes used. Different depots within Colombo may have different route profiles to the same Kandy destination.

**What should happen:**
Use more specific cache keys based on the actual origin and destination coordinates, not city names, and allow admins to invalidate specific cached routes if road conditions change.

**How to implement it:**
- Change cache key from `route:{start_name}:{end_name}` to `route:{start_lat},{start_lng}:{end_lat},{end_lng}` where the coordinates are geocoded from the user's input. This ensures route uniqueness at a precise location level.
- Reduce cache TTL to 14 days for all routes. Add an admin function in the admin panel to manually invalidate specific route caches — useful when a major road infrastructure change (e.g., a new expressway opening) affects route profiles.

---

### 17.4 Audit Log — `entity_id` Field Is UUID but Not All Actions Have an Entity

**What the issue is:**
The `audit_logs` table has `entity_id UUID` with no NOT NULL constraint. For actions like `login` or `admin_update` to a scalar config value (e.g., updating diesel price in `reference_data_config`), there is no single entity UUID to reference. The schema allows NULL, but the Implementation Plan does not clarify how this is handled in queries.

**Why it is a problem:**
If audit log entries for non-entity actions (login, logout, config updates) have NULL entity_ids, any query that filters `WHERE entity_id = ?` will silently exclude these entries. An admin reviewing the audit trail for a specific diesel price update event may find no matching audit log because the search is by entity_id and config updates stored with NULL entity_id are excluded.

**What should happen:**
Clarify the audit log data model to handle all action types consistently.

**How to implement it:**
- For `reference_data_config` updates, use the table name as a pseudo-entity identifier in a separate `entity_type` field and store the config ID as the entity_id.
- For `login`/`logout` actions, entity_id may genuinely be NULL — document this as expected.
- Add an `action_category` enum field: `user_activity | data_change | admin_action | report_generation`. This allows admins to filter audit logs by category without depending on entity_id.

---

## 18. Cross-Cutting Issues — B2B Classification & Access Control

---

### 18.1 Fleet Matchmaker Enables Consumer Misuse Without Access Control

**What the issue is:**
Module D (Fleet Matchmaker) allows any registered user to receive BYD vehicle recommendations based on use case, daily distance, payload, and budget. With email-only verification at registration, individual consumers can register, access Module D, and submit vehicle enquiries through the Matchmaker CTA — generating low-quality leads in the JKCG sales pipeline.

**Why it is a problem:**
Beyond the lead quality issue, Module D's scoring matrix is calibrated for fleet operators (minimum 5 vehicles, industrial charging scenarios, fleet-level payload). Recommendations produced for a consumer who enters a single-vehicle use case will be systematically inappropriate. A consumer who acts on a recommendation calibrated for fleet economics (where PUCSL industrial tariffs are assumed for charging) will find that their actual home charging costs are significantly different.

**What should happen:**
Enforce a minimum fleet size threshold at Module D entry and at registration.

**How to implement it:**
- Add a `declared_fleet_size` field to user registration. Users declaring fewer than 5 vehicles see a message: "Volt-Plan is designed for commercial fleets of 5 or more vehicles. For individual vehicle enquiries, please visit JKH's consumer vehicle platform."
- Add a minimum fleet size validation to Module D Step 1: if the user enters fewer than 5 vehicles in the use case input, display the same redirect message before proceeding.
- These two gates, combined with the admin-gated registration approval described in §15.1, create a robust B2B access control layer without requiring complex authentication infrastructure.

---

### 18.2 Lead Routing — No Process for Consumer Enquiries That Bypass the Gates

**What the issue is:**
Even with the gates described in §18.1, some consumer enquiries may reach the JKCG sales pipeline through legitimate-seeming corporate registrations (e.g., a sole trader using a company name and business email to register). The SRS has no specification for how these leads are identified and handled differently from genuine fleet manager leads.

**Why it is a problem:**
A JKCG sales rep who spends 2 hours preparing for a fleet presentation with a "corporate" lead, only to discover the enquirer is a sole trader looking to buy one van, wastes significant sales resource and becomes cynical about the platform's lead quality.

**What should happen:**
Add a lead qualification layer at the point of CTA submission.

**How to implement it:**
- Add a mandatory confirmation step before the Matchmaker CTA submits a lead: "You are about to request information for a fleet of [X] vehicles at an estimated value of Rs. [Y]. Confirm this enquiry relates to a commercial fleet purchase." Yes / No. If No, do not create a lead record — redirect to JKH's consumer enquiry channel instead.
- Add a `fleet_size_at_enquiry` field to the `leads` table. Leads with `fleet_size_at_enquiry < 5` are automatically flagged as "Low Fleet Size — Review Before Contact" in the admin lead management view.

---

*End of Volt-Plan Issues & Improvement Analysis*

> **Document Classification:** Internal Working Document — University Assignment Supplement
> **Total Issues Identified:** 32 distinct issues across 18 framework categories
> **Critical Priority Issues (require resolution before launch):** 1.1 (Customs/hybrid scope), 3.1 (data staleness), 7.1 (SoC calibration), 15.1 (B2B access control), 17.1 (PDF storage)
> **High Priority Issues (require resolution in v1.0 or immediate post-launch):** 1.4 (PDPA), 3.2 (revenue model), 4.2 (GRI alignment), 10.1 (attribution), 15.3 (NOT FEASIBLE guidance), 17.2 (lead routing)