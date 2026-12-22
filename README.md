<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/assets/aistudio/iags-logo-banner-dark-v3.png" />
    <source media="(prefers-color-scheme: light)" srcset="public/assets/aistudio/iags-logo-banner-light-v3.png" />
    <img alt="IAGS — Industrial Automation Governance Studio" src="public/assets/aistudio/iags-logo-banner-light-v3.png" width="460" />
  </picture>
</p>

# IAGS — Industrial Automation Governance Studio (v2.0)

**Industrial Automation Governance Studio (IAGS)** is a comprehensive, vendor-agnostic web platform designed to centralize, visualize, simulate, and operationalize **Operational Technology (OT) Cybersecurity and Industrial Automation Service Governance** — now enhanced in **v2.0** with an **embedded AI Cybersecurity & Automation Analyst**, an **OT Telemetry & SIEM Log Correlation Lab**, and **Structured AI Asset Diagnostics**.

Aligned with **ISA/IEC 62443-2-1**, **ISO/IEC 27001**, **ISO/IEC 20000**, and **ITIL v4**, IAGS transforms static industrial cybersecurity policies into an interactive studio combining real-time governance dashboards, context-aware AI investigations, animated procedure-interaction maps, Purdue-model change impact simulation, critical OT asset lifecycle tracking, vulnerability/compliance pipelines, and 15 complete normative procedures ready for audit and export.

---

## What's New in IAGS v2.0 — Embedded OT AI Capabilities

- **Docked IAGS AI Analyst (Live Streaming Chat):** Toggleable right-hand analyst panel accessible from any view, grounded strictly in the live OT asset inventory, 14 multi-source SIEM/Firewall/PAM/PLC logs, CVSS vulnerabilities, action plans, plant topology, and all 15 IAGS normative procedures. Responses stream over Server-Sent Events (SSE) with clickable `IAGS-01`–`IAGS-15` procedure links and interactive OT asset tags.
- **OT Telemetry Lab & SIEM Log Correlation (`AI · Logs & Assets`):** Dedicated investigation workspace featuring 4 pre-correlated industrial incident & readiness chains (P1 lateral probe, engineering USB/PLC upload, HMI commissioning gaps, and SCADA patching/DRP readiness), multi-dimensional log filters (asset, severity, source, protocol), and one-click AI correlation.
- **Structured AI Diagnostic Reports & Deep Asset Diagnostics:** Generates schema-validated diagnostic reports containing Assessed Risk, Executive Summary, Root Cause Hypothesis, Chronological Correlated Evidence, Purdue Blast-Radius Assessment, Triggered/Violated IAGS Procedures, and a prioritized Remediation Plan (Immediate / Short-Term / Planned OT-CAB).
- **Contextual AI Entry Points Across Workflows:** Launch targeted AI investigations directly from **OT Assets (CMDB)** (`Analyze Asset with AI` and `Correlate Asset Logs`) or from individual CVE rows inside **Vulnerabilities & Audits** (`AI` risk & safe patching assessment), with seamless hand-off to the docked AI chat.
- **Built-in OT Safety Guardrails & Trilingual AI Output:** Server-side prompt grounding enforces OT rules (active pentest exclusion for PLCs/RTUs and Industrial UPS units per `IAGS-10`, 5-stage industrial patching workflow, and OT-CAB/P6 planned outage gates per `IAGS-03`) and automatically responds in the active workspace language (**PT / EN / ES**).

---

## Visual Tour & Live Snapshots

### Executive Dashboard — Adaptive Light & Dark Modes
Real-time KPIs across all 15 IAGS procedures, domain adherence vs. target, operational pulse (Changes, OT Incidents & SIEM Alerts), vulnerability SLA windows, and critical asset reconciliation — with instant **PT / EN / ES** language switching, one-click **AI Analyst** panel toggle, and dedicated Light & Dark visual identities for corporate offices and 24/7 OT control rooms.

| Light Mode | Dark Mode |
| :---: | :---: |
| ![Executive Dashboard — Light Mode](docs/screenshots/01-executive-dashboard-light.png) | ![Executive Dashboard — Dark Mode](docs/screenshots/02-executive-dashboard-dark.png) |

### OT Telemetry Lab — SIEM Log Correlation (AI v2.0)
Investigate pre-detected OT correlation chains or filter multi-source telemetry (`SIEM`, `Firewall`, `PAM`, `PLC Audit`, `Endpoint`, `NTP / Syslog`) across industrial assets, then trigger one-click AI correlation or hand off selected events straight into the docked AI Analyst chat.

![OT Telemetry Lab — SIEM Log Correlation](docs/screenshots/07-ai-telemetry-lab-dark.png)

### Structured AI Diagnostic Report & Deep Asset Diagnostics (AI v2.0)
Run deep AI diagnostics on any OT asset or log chain to generate a structured technical dossier cross-referencing failing security gates, open CVEs and SLA burn, action plans, correlated telemetry timelines, plant blast radius, violated `IAGS-01`–`IAGS-15` procedures, and prioritized OT-CAB remediation steps.

![Structured AI Diagnostic Report](docs/screenshots/08-ai-diagnostic-report-light.png)

### Docked IAGS AI Analyst Copilot (AI v2.0)
Keep the live-streaming AI Analyst docked alongside any workspace view (`Executive Dashboard`, `OT Assets`, `Impact Simulator`, `Vulns & Audits`, or `Procedures`) for real-time root-cause analysis, OT-CAB briefings, and clickable citations that jump straight to normative procedures or asset diagnostics.

![Docked IAGS AI Analyst Copilot](docs/screenshots/09-ai-analyst-panel-dark.png)

### Interactive Map & Workflow Simulation (15 Procedures)
Explore real upstream/downstream dependencies across `IAGS-01` through `IAGS-15` or play animated end-to-end operational scenarios (such as *SIEM Intrusion Alert to Full Recovery*, *Critical CVE to Plant Patch*, *Contractor Offboarding*, and *Critical Infrastructure Disruption*), complete with fullscreen expansion (`Maximize`).

![Interactive Map & Workflow Simulation](docs/screenshots/03-interaction-studio-dark.png)

### Change Impact Simulator — OT Assets, Plants & Systems
Select any target industrial asset (PLC, SCADA, HMI, Historian, Firewall, Industrial Switch, UPS) and proposed intervention (*Logic/Firmware*, *Patch/Reboot*, *Power/Outage*, *Network/FW*, *Failure/Crisis*) to visualize direct and cascading blast radius across connected OT assets, affected industrial plants, RTO targets, and mandatory OT-CAB governance gates before submitting an RFC.

![Change Impact Simulator](docs/screenshots/04-impact-simulator-light.png)

### Dedicated Procedure Workspaces (`IAGS-01` – `IAGS-15`)
Every procedure has its own dedicated view highlighting the **Primary Accountable Owner**, **Approver / Oversight**, **Executing Teams**, **Interfaces & Stakeholders**, operational summary, normative references, interactive **Correlation Map** (clickable inputs/outputs), full normative text reader, and one-click `.md` copy/download.

![Individual Procedure Workspace — IAGS-03 Change Management](docs/screenshots/05-procedure-detail-light.png)

### Vulnerabilities (TVM/TCM), Safe OT Patching & AI Risk Assessment
Track CVSS remediation SLAs (`60d / 90d / 120d / 180d`), launch per-CVE **AI Risk & Patching Analysis**, enforce the safe 5-stage OT patching sequence (*Vendor Approval → Off-line Test → Stand-by Deployment → Production via RFC → Mitigated/Closed*), flag safety-excluded PLC/UPS pentest assets, and manage action plans and periodic compliance audits.

![Vulnerabilities, Patching & Audits](docs/screenshots/06-compliance-audits-dark.png)

---

## Key Benefits of the Tool

### 1. From Static PDFs to Living, AI-Assisted Governance
Traditional OT cybersecurity procedures live in disconnected documents that engineers rarely consult during day-to-day maintenance or emergencies. IAGS turns all **15 normative procedures (`IAGS-01` through `IAGS-15`)** into interactive modules backed by a **context-aware AI Analyst** that correlates live asset posture, telemetry logs, and exact procedure requirements in seconds.

### 2. Multi-Source OT Telemetry Correlation & Root-Cause Diagnostics
SOC/NOC analysts and automation engineers can cross-reference Endpoint EDR alerts, IDMZ Firewall blocks, PAM vault anomalies, PLC logic audit trails, and NTP/Syslog gaps in one workspace—automatically reconstructing chronological attack or fault timelines and mapping every finding to the exact IAGS controls triggered or violated.

### 3. Blast-Radius Visibility Before Touching Plant Equipment
Modifying a PLC, SCADA server, industrial switch, or historian without understanding cross-plant dependencies can halt production or compromise safety. The **Change Impact Simulator** models Purdue-level propagation so engineering teams see which assets, industrial plants, supervisory systems, and mandatory governance gates (RDM approvals, homologation, backups, rollback plans) are affected before executing a change.

### 4. Clear Accountability and Audit Readiness
Every procedure explicitly highlights its **Accountable Owner, Supporting Roles, Governance Committee oversight, review cadence, and controlled records**. Combined with interactive audit tracking, corrective action plans, committee minutes, AI-generated diagnostic briefs, and one-click Markdown exports (single procedure or full 15-procedure compendium), audit preparation time drops dramatically.

### 5. Safe OT Patching & Continuity Discipline
Unlike standard IT patching, industrial environments require strict staging to protect continuous processes. IAGS embeds a 5-stage OT patching workflow (**Vendor Homologation → Off-line Lab Testing → Stand-by Node Application → Production via Change Control → Mitigated/Closed**) alongside RTO/RPO continuity tracking, pentest exclusion flags for PLCs/UPS units, and physical perimeter controls.

### 6. Global, Multi-Team Usability
Built-in **Trilingual Support (Português, English, Español)** switches every menu, chart, simulator node, asset table, telemetry log, AI response, normative procedure, and exported Markdown document on the fly, while **Light/Dark Theme Support** and **Fullscreen Graph Expansion** ensure comfortable use in both corporate offices and 24/7 industrial control rooms.

---

## Core Modules & Capabilities

| Module | What It Does |
| :--- | :--- |
| **Executive Dashboard** | High-level KPI overview of OT governance maturity, domain coverage, SLA compliance, vulnerability remediation status, asset criticality breakdown, and interactive analytics charts. |
| **IAGS AI Analyst (Docked Panel)** | Live-streaming, context-aware OT cybersecurity copilot grounded in the active workspace snapshot, featuring quick investigation presets, stop/clear controls, and clickable `IAGS-XX` procedure and asset-tag citations. |
| **AI · Logs & Assets (Telemetry Lab)** | Dual-mode AI investigation workspace combining **SIEM Log Correlation** (4 detected incident/readiness chains + 14 filterable multi-source OT telemetry events) and **Deep Asset Diagnostics** producing structured JSON diagnostic reports with follow-up chat hand-off. |
| **Process Interaction Studio** | Animated network graph illustrating relationships across all 15 IAGS procedures, with selectable operational scenarios (e.g., Cyber Incident Response, Emergency Change, Patch Lifecycle, Access Governance) and fullscreen mode. |
| **Change Impact Simulator** | Interactive industrial topology simulator: select any OT asset (PLC, SCADA, HMI, Historian, Firewall, Industrial Switch, UPS) and proposed change action to visualize cascading impacts across connected assets, plant areas, safety/availability risk tiers, and required governance checkpoints. |
| **OT Asset Inventory (CMDB)** | Lifecycle management of critical industrial assets with Purdue zones, 6 interactive security gates, ERP/CMDB reconciliation, new asset registration, and direct one-click **Analyze Asset with AI** / **Correlate Asset Logs** triggers. |
| **Compliance, Vulnerabilities & Audits** | Unified workspace for Technical Vulnerability Management (TVM), inline per-CVE **AI Risk Analysis**, 5-stage OT patching progression, technical compliance audits, corrective action plans, physical security perimeters, and critical infrastructure continuity (DRP RTO/RPO targets). |
| **Governance & Roles Matrix** | Centralized governance committee structure, RACI responsibility matrix across automation/cybersecurity/operations roles, and formal committee decision minutes. |
| **15 Individual Procedure Workspaces (`IAGS-01`–`IAGS-15`)** | Dedicated sidebar navigation for every normative procedure featuring: executive summary, key SLA/control metrics, clearly highlighted responsible owners, interactive correlation map linking directly to related procedures, full normative text viewer, and Markdown export. |
| **Fullscreen Graph Expansion** | Every interactive graph, topology, and correlation map includes a one-click maximize/fullscreen frame (`Esc` to exit) for detailed analysis and executive presentations. |
| **Trilingual Engine (`PT` \| `EN` \| `ES`)** | Complete live localization of the UI, data views, charts, OT telemetry logs, AI prompts/responses, simulator outputs, all 15 full normative procedures, and exported Markdown documentation. |
| **Adaptive Light & Dark Modes** | Dedicated high-DPI Light and Dark IAGS visual branding and theme-aware surfaces tailored for both daylight offices and low-light OT control centers. |

---

## Normative Governance Catalog (15 Integrated Procedures)

All procedures are sanitized, standardized, and structured under the **IAGS** framework:

| Code | Procedure Title | Domain |
| :--- | :--- | :--- |
| **IAGS-01** | Automation Service Governance Framework | Governance & Strategy |
| **IAGS-02** | Automation Asset Lifecycle Management | Assets & Configuration |
| **IAGS-03** | Automation Services & Assets Change Management | Service Operations |
| **IAGS-04** | Automation Services & Assets Incident Management | Service Operations |
| **IAGS-05** | Automation Service Catalog Management | Service Operations |
| **IAGS-06** | Automation Service Desk Operations | Service Operations |
| **IAGS-07** | Automation Service Request Management | Service Operations |
| **IAGS-08** | OT Logical Access Management (IAM) | Access & Identity |
| **IAGS-09** | OT Privileged Account Management (PAM) | Access & Identity |
| **IAGS-10** | OT Vulnerability & Technical Compliance Management | Cyber Defense & Compliance |
| **IAGS-11** | Critical Automation Infrastructure Continuity Management | Continuity & Protection |
| **IAGS-12** | OT Physical Security Management | Continuity & Protection |
| **IAGS-13** | Critical Automation Asset Protection & Maintenance | Continuity & Protection |
| **IAGS-14** | OT Software Homologation, Installation & Upgrade | Assets & Configuration |
| **IAGS-15** | OT Asset Logs & Security Events Management | Cyber Defense & Compliance |

---

## Technology Stack

- **Frontend Framework:** React 19 + TypeScript
- **Backend & AI Proxy:** Express 4 (`server.ts` via `tsx`) serving Vite middleware in development and static assets in production, with server-side `/api/health`, `/api/ai/chat` (SSE streaming), and `/api/ai/analyze` (schema-validated structured JSON) endpoints
- **AI Engine:** Gemini API via `@google/genai` SDK (server-side only; API key never exposed to the browser)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with custom Light/Dark theme variants
- **Data Visualization:** Recharts 3
- **Animations:** Motion (`motion/react`)
- **Icons:** Lucide React
- **Build Tooling:** Vite 8

---

## Project Structure

```text
├── README.md                              # Project documentation & live visual tour
├── .env.example                           # Environment variable template (GEMINI_API_KEY, APP_URL)
├── server.ts                              # Express full-stack server & server-side Gemini AI API routes
├── docs/
│   └── screenshots/                       # Live application snapshots embedded in README (01–09)
├── index.html                             # Application entry HTML, fonts, and theme-aware icons
├── metadata.json                          # Application metadata & server-side AI capability manifest
├── public/
│   └── assets/aistudio/                   # High-DPI Light & Dark IAGS brand assets
└── src/
    ├── main.tsx                           # React 19 root mount wrapped in I18nProvider
    ├── App.tsx                            # App shell, navigation sidebar, theme/language switchers & AI state
    ├── index.css                          # Tailwind CSS v4 configuration and typography tokens
    ├── services/
    │   └── aiClient.ts                    # Workspace context builder, SSE chat client & structured report fetcher
    ├── components/
    │   ├── IagsLogo.tsx                   # Theme-aware high-DPI IAGS banner & mark component
    │   ├── GraphExpandableFrame.tsx       # Reusable fullscreen expansion wrapper for graphs & maps
    │   ├── OverviewView.tsx               # Executive Dashboard KPIs & charts
    │   ├── AiAnalystPanel.tsx             # Docked streaming AI Analyst chat with clickable IAGS/asset citations
    │   ├── AiTelemetryLabView.tsx         # OT Telemetry Lab (SIEM log correlation & deep asset diagnostics)
    │   ├── InteractionStudioView.tsx      # Animated inter-procedure topology & scenario simulator
    │   ├── ImpactSimulatorView.tsx        # Purdue-layer OT change blast-radius simulator
    │   ├── AssetInventoryView.tsx         # OT asset inventory, security gates & AI diagnostic triggers
    │   ├── ComplianceAuditView.tsx        # Vulnerabilities, per-CVE AI risk triggers, patching, audits & DRP
    │   ├── GovernanceMatrixView.tsx       # Committee minutes & RACI governance matrix
    │   └── ProcedureDetailView.tsx        # Dedicated per-procedure summary, owners, correlations & full text
    ├── data/
    │   ├── governanceData.ts              # Operational datasets (assets, CVEs, audits, DRP, minutes, scenarios)
    │   ├── impactTopologyData.ts          # Plant/asset dependency topology & change impact rules
    │   ├── otLogsData.ts                  # 14 localized OT SIEM/Firewall/PAM/PLC logs & 4 correlation chains
    │   ├── procedureGovernanceDetails.ts  # Ownership, roles, and review cadence per procedure
    │   ├── procedures.ts                  # Combined 15-procedure catalog & Markdown generators
    │   ├── proceduresPart1.ts             # Normative definitions (IAGS-01 to IAGS-08)
    │   ├── proceduresPart2.ts             # Normative definitions (IAGS-09 to IAGS-15)
    │   └── proceduresTypes.ts             # TypeScript domain interfaces
    └── i18n/
        ├── I18nContext.tsx                # Persistent locale provider (PT | EN | ES)
        ├── uiStrings.ts                   # UI dictionaries & canonical enum translators
        ├── aiStrings.ts                   # Trilingual strings for AI Analyst Panel & OT Telemetry Lab
        ├── dataTranslations.ts            # Localized datasets, charts & simulation labels
        ├── proceduresEn.ts                # Complete English normative texts (IAGS-01 to IAGS-15)
        ├── proceduresEs.ts                # Complete Spanish normative texts (IAGS-01 to IAGS-15)
        └── procedureLocaleHelper.ts       # Localized procedure selectors & Markdown exporters
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ and **npm**
- A **Gemini API key** configured as `GEMINI_API_KEY` (required for the AI Analyst chat and OT Telemetry Lab diagnostics; all core governance dashboards, maps, and simulators also operate independently)

### Installation & Local Development

```bash
# Install dependencies
npm install

# Configure environment variables (copy template and set GEMINI_API_KEY)
cp .env.example .env

# Start the full-stack development server (Express + Vite on http://localhost:3000)
npm run dev
```

### Type Checking & Production Build

```bash
# Run TypeScript type check
npm run lint

# Build production frontend bundle
npm run build

# Start production server
NODE_ENV=production npm start
```

---

## Who Is IAGS Built For?

- **OT Cybersecurity Managers & CISOs:** Monitor compliance maturity, remediation SLAs, risk exposure, AI-synthesized threat diagnostics, and audit readiness across industrial sites.
- **Industrial SOC / NOC Analysts:** Correlate SIEM, IDMZ Firewall, PAM vault, Endpoint, and PLC audit logs with live asset gates and generate structured incident briefs mapped directly to `IAGS-01`–`IAGS-15`.
- **Automation & Control Engineers:** Evaluate change blast radius before modifying PLCs/SCADA/network equipment, check required homologation/rollback gates, and consult exact procedure controls or AI asset diagnostics instantly.
- **Plant Operations & Maintenance Leaders:** Coordinate maintenance windows, physical perimeter access, service requests, and continuity drills with zero ambiguity.
- **Internal & External Auditors:** Review accountable owners, controlled records, RACI matrices, committee decisions, and export complete localized normative documentation in Markdown format.
