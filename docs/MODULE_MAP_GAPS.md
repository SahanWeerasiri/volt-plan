# Volt-Plan — Issues Mapped by Module

---

## 1. Unique to TCO (Module A)

- 1.2 — Electricity tariff hike not reflected in multi-year escalation logic
- 10.1 — NPV calculation uses speculative revenue attribution
- 15.2 — FR-A-11: IRR calculation has no defined handling for edge cases
- 15.4 — FR-D-04: Financing summary in Matchmaker has no link to Module A *(shared with Matchmaker but root cause is TCO)*

---

## 2. Unique to ESG (Module C)

- 4.2 — ESG module misses GRI/GHG Protocol alignment
- 15.5 — FR-C-08: Generated reports have no versioning or re-generation mechanism

---

## 3. Unique to Fleet Matchmaker (Module D)

- 15.4 — FR-D-04: Financing summary has no link to Module A
- 18.1 — Fleet Matchmaker enables consumer misuse without access control
- 18.2 — No process for consumer enquiries that bypass the gates

---

## 4. Unique to Route Simulator (Module B)

- 1.3 — Grid instability completely absent from Operational Feasibility logic
- 7.1 — SoC prediction for Sri Lankan terrain is not validated
- 7.2 — Depot Charging Infrastructure Planning has no cost benchmark
- 15.3 — FR-B-05: NOT FEASIBLE verdict does not quantify the gap or offer alternatives
- 17.3 — Elevation API caching uses city names instead of coordinates

---

## 5. Common / Core / Other

- 1.1 — Customs dispute: no platform-level contingency (hybrid vehicle scope) - Done
- 1.4 — Personal Data Protection Act compliance superficially addressed - Done
- 2.1 — Free tool creates a permanent credibility trap (buyer power) - Not relavant for now (user getting know about the admin configs- should be in the each module,and the PDF)
- 2.2 — First-mover window has no formalised competitive monitoring - Not relavant for now
- 3.1 — Manual data update dependency is a platform-threatening vulnerability - Done
- 3.2 — No direct revenue model makes long-term investment justification impossible - Not relavant for now
- 3.3 — JKCG sales team commercial fleet readiness not scoped - Done
- 4.1 — No solution for post-conversion anxiety (Value Proposition gap) - Keep it as future task
- 5.1 — LinkedIn/digital outreach channel not designed - Automation - future
- 5.2 — NTB integration is under-engineered - Can't automate without an API, better to have one, for now we can have a web scrapper, but not he best - Not relavant for now
- 6.1 — No internationalisation-ready architecture (Ansoff Market Development) - This is just for sri lanka, no need of this
- 8.1 — No internal success metrics or KPIs defined - should go to Dashboard - Done
- 9.1 — SOM projections have no bottoms-up sales capacity validation - Done
- 11.1 — Multi-module complexity understates Perceived Ease of Use risk - Done
- 11.2 — Innovator client pilot strategy not operationalised - No need
- 12.1 — SoC mitigation is insufficient (safety margin toggle is not a fix) - About testing
- 12.2 — Data privacy breach under-rated for B2B context - Done
- 12.3 — Key staff turnover rated too low - Done, in the Guide
- 13.1 — International benchmark learnings not translated into feature requirements - not relavant for now
- 14.1 — BYD vehicle data dependency not formally managed - not relavant now
- 14.2 — PUCSL and CEB treated as passive data providers only - About automation, not needed for now.
- 15.1 — FR-P-01: Registration insufficiently enforced for B2B access - Already done with Asgardio
- 16.1 — NFR-03: No load test specification - About testing
- 16.2 — NFR-09: 99.5% uptime target has no monitoring or incident response - About testing
- 16.3 — No performance requirement for the admin panel - Not much admin configs, so no need of this
- 17.1 — Google Drive PDF storage is not enterprise-grade - But with more enterprises, all are done in the internal drives
- 17.2 — Round-robin lead routing has no fairness or load balancing - For now this is good
- 17.4 — Audit log entity_id field not handling all action types consistently - Having some is enough for now