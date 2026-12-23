<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/assets/aistudio/iags-logo-banner-dark-v3.png" />
    <source media="(prefers-color-scheme: light)" srcset="public/assets/aistudio/iags-logo-banner-light-v3.png" />
    <img alt="IAGS — Industrial Automation Governance Studio" src="public/assets/aistudio/iags-logo-banner-light-v3.png" width="460" />
  </picture>
</p>

# IAGS — Industrial Automation Governance Studio (v2.0)

**Industrial Automation Governance Studio (IAGS) v2.0** is a comprehensive, vendor-agnostic web platform designed to centralize, visualize, simulate, and operationalize **Operational Technology (OT) Cybersecurity and Industrial Automation Service Governance**.

Aligned with **ISA/IEC 62443-2-1**, **ISO/IEC 27001**, **ISO/IEC 20000**, and **ITIL v4**, v2.0 introduces a redesigned **Cyber OT Command Architecture** featuring thematic Light & Dark schematic backdrops, a **Dynamic Interactive Dashboard** with live cross-filtering charts and Purdue-layer posture mapping, **Proactive AI Insights & GMUD Creation Proposals**, **Automated Periodic OT Asset Reports & Dispatch Center**, an **OT-CAB RFC & Rollback Generator**, an **ISA/IEC 62443 Audit Readiness Simulator**, an **Executive Committee Minute Synthesizer**, a **Docked Streaming AI Analyst**, an **OT Telemetry & SIEM Log Correlation Lab**, and a **Dynamic Interactive User Manual** (available both inside the app and as a standalone navigable HTML guide at [`docs/manual-iags-v2.html`](docs/manual-iags-v2.html)) — all preserving 100% of the 15 normative procedures and operational governance workflows from v1.0.

> **Interactive User Manual:** Open **[`docs/manual-iags-v2.html`](docs/manual-iags-v2.html)** directly in any browser (or via GitHub Pages) for the full searchable, navigable HTML handbook with scroll-spy TOC, interactive role playbooks, screenshots, and Light/Dark modes — or click **Manual** inside the running app for live deep links straight into every tab, dashboard lens, asset, and procedure.

---

## What's New in IAGS v2.0

### 1. Redesigned Cyber OT Command Architecture & Thematic Backdrops
- **Horizontal Top Command Navigation Deck:** Primary workspace navigation (`Dashboard`, `Telemetria IA`, `Simulador`, `Ativos OT`, `CVEs & Audit`, `Interações`, `RACI`, `Manual`) moved into a sleek frosted top command bar with dedicated Cyber OT iconography (`Compass`, `Crosshair`, `Cpu`, `HardDrive`, `ShieldAlert`, `Network`, `Scale`, `BookText`) and an active petrol-teal / electric-cyan highlight.
- **Right-Edge Floating Cyber OT Utility Rail:** Collapsible vertical dock anchored on the right edge (`68px` icon dock ↔ `240px` expanded) housing quick actions for **`15 Normas`** (`ScrollText`), **`Insights & GMUDs`** (`Zap`), **`Relatórios IA`** (`Send`), **`Manual`** (`BookText`), **Compendium `.md` Export** (`Download`), **`PT | EN | ES`** locale switching, and **Light / Dark** mode toggling — automatically yielding when the docked **AI Analyst** panel opens.
- **Right-Side Searchable `15 Normas` Slide-Over Drawer:** Slides smoothly from the right edge for instant access to `IAGS-01` through `IAGS-15` from any screen without cluttering the primary workspace.
- **Asymmetric 12-Column Dashboard Command Deck:** Pairs a widescreen 8-column **Cyber OT Hero Showcase** (with integrated lens switcher and live scope filters) alongside a 4-column **2×2 Frosted Glass Telemetry KPI Deck**.
- **Custom High-Resolution Cyber OT Backdrops (Light & Dark):** Dedicated architectural SCADA/PLC/Purdue schematic canvases and isometric Cyber OT hero artwork rendered behind translucent `rounded-xl` frosted glass cards (`#081322/78` dark obsidian with cyan hairlines · crisp ceramic-white glass with petrol-teal accents in light mode).

### 2. Dynamic Executive Dashboard & Live Interactive Charts
- **Live Workspace Filters & Lens Switcher:** Filter dynamically by **Asset Class** and **Compliance Status** (`All`, `Pending / Incidents`, `Compliant`) or focus by lens (`Dynamic Overview`, `AI Insights & GMUDs`, `Periodic Reports`, `Analytics & Committee`).
- **4-Card Interactive Recharts Visualization Suite (`DynamicDashboardCharts`):**
  - **Live 6-Gates OT Hardening Radar ↔ IAGS Domains ComposedChart:** Dynamically computes fleet adherence across all 6 OT security gates (*Homologation*, *No Default Passwords*, *OT Hardening*, *Vuln Scan*, *ERP ↔ CMDB*, *SIEM Logs*) vs. the `90%` normative target with automatic weakest-gate callout, or toggles to domain maturity bars with a `90%` reference threshold.
  - **OT Operational Pulse (`3M | 6M | 12M` · `Area | Bar`):** Interactive gradient `AreaChart` ↔ `BarChart` tracking monthly Changes (`IAGS-03`), OT Incidents (`IAGS-04`), and SIEM Alerts (`IAGS-15`) with per-series toggle chips and live period totals.
  - **Live Vulnerabilities SLA (`IAGS-10`) ↔ SIEM Telemetry by Source (`IAGS-15`):** Switches seamlessly between CVSS remediation SLA burn and horizontal stacked SIEM severity counts (`Critical/High` vs. `Medium/Low`) reactive to active dashboard filters.
  - **Interactive Fleet Compliance Donut + Cross-Filtering 6-Class Table:** Click any Donut slice (`Compliant`, `Pending`, `SI Incident`) or any row in the **6 Critical Asset Classes** table to cross-filter the entire dashboard on the fly.
- **Live Purdue Layer OT Security Posture Map:** Visualizes active assets across **Level 3.5 (IDMZ)**, **Level 3 (SCADA / Historian)**, **Level 2 (HMI / Engineering)**, and **Level 1 (PLC / RTU / UPS)** with instant asset inspection, recent SIEM logs, and one-click AI/Simulator/Lab triggers.

### 3. Seven Embedded OT AI Capabilities (Server-Side Grounded)
- **Proactive AI Insights & GMUD Creation Proposals (`POST /api/ai/insights`):** Cross-references live assets, 6 security gates, SIEM logs, and open CVEs to detect silent operational risks and propose structured **GMUD / RDM creation pathways** (*Normal*, *Emergency*, *Standard*) with pre-change checklist, rollback trigger, OT-CAB approvers, and one-click conversion into an active Action Plan / RDM.
- **Periodic OT Asset Reports & Dispatch Center (`POST /api/ai/periodic-report`):** Configure recurring schedules (Daily, Weekly, Biweekly, Monthly) by asset scope, trigger AI-generated executive asset governance reports on demand, export as `.md` or print-ready `.html`, open pre-filled email digests, or dispatch JSON/Markdown payloads directly to an HTTPS webhook (Teams / Slack / ITSM / Automation).
- **Docked IAGS AI Analyst (`POST /api/ai/chat` — SSE Streaming):** Context-aware OT copilot accessible from any screen, streaming responses with clickable `IAGS-01`–`IAGS-15` procedure links and OT asset tags.
- **OT Telemetry Lab & Deep Asset Diagnostics (`POST /api/ai/analyze`):** Correlates 14 multi-source logs (`SIEM`, `Firewall`, `PAM`, `PLC Audit`, `Endpoint`, `NTP / Syslog`) across 4 pre-correlated industrial chains into schema-validated technical diagnostic dossiers.
- **OT-CAB RFC & Rollback Package Generator (`POST /api/ai/rfc-draft`):** Integrated directly into the **Change Impact Simulator** to generate OT-CAB-ready change packages (pre-checks, P6 outage window, 5-stage patching sequence, rollback triggers, and post-change validation) with `.md` export.
- **ISA/IEC 62443 Audit Readiness Simulator (`POST /api/ai/audit-readiness`):** Integrated into **Compliance & Audits** to score current audit readiness (`0–100`), simulate likely auditor questions, highlight missing evidence, and export an audit readiness dossier.
- **Executive Committee Minute Synthesizer (`POST /api/ai/committee-brief`):** Synthesizes live fleet KPIs, escalated SecOps items, and prior committee history into ready-to-approve quarterly minutes with one-click saving into the 3-year controlled minutes archive.

---

## Visual Tour & Live Snapshots

### Executive Dashboard v2.0 — Adaptive Light & Dark Cyber OT Modes
The redesigned Cyber OT v2.0 workspace features the **Horizontal Top Command Navigation Deck**, **Right-Edge Floating Utility Rail**, **Asymmetric Hero + 2×2 KPI Command Deck**, custom high-resolution Light/Dark Cyber OT thematic backdrops, live class/status filters, and the dynamic Recharts suite — with instant **PT / EN / ES** localization.

| Light Mode | Dark Mode |
| :---: | :---: |
| ![Executive Dashboard v2.0 — Light Mode](docs/screenshots/01-executive-dashboard-light.png) | ![Executive Dashboard v2.0 — Dark Mode](docs/screenshots/02-executive-dashboard-dark.png) |

### Dynamic Interactive Charts Suite (v2.0)
All four dashboard visualizations respond live to asset class/status filters and support direct chart-mode toggles (`Radar 6-Gates` ↔ `IAGS Domains`, `3M/6M/12M`, `Area` ↔ `Bar`, `CVEs & SLA` ↔ `SIEM Logs by Source`) plus click-to-cross-filter on the Fleet Compliance Donut and 6-Class Reconciliation Table.

![Dynamic Interactive Charts Suite](docs/screenshots/10-dynamic-charts-dark.png)

### Proactive AI Insights & GMUD Creation Engine (v2.0)
Analyze active OT assets, failing hardening gates, and SIEM anomalies to uncover hidden risks and receive concrete, procedure-compliant proposals on how to structure and open each GMUD/RDM (`IAGS-03`) — with one-click Action Plan creation.

![Proactive AI Insights & GMUD Proposals](docs/screenshots/11-ai-insights-gmud-dark.png)

### Periodic OT Asset Reports & Dispatch Center (v2.0)
Configure recurring schedules for full-fleet or non-compliant OT asset digests, generate AI executive reports with live KPIs and upcoming GMUDs, dispatch via HTTPS webhooks or email digests, and download `.md` / `.html` dossiers.

![Periodic OT Asset Reports & Dispatch Center](docs/screenshots/12-periodic-reports-light.png)

### OT Telemetry Lab — SIEM Log Correlation (AI v2.0)
Investigate pre-detected OT correlation chains or filter multi-source telemetry (`SIEM`, `Firewall`, `PAM`, `PLC Audit`, `Endpoint`, `NTP / Syslog`) across industrial assets, then trigger one-click AI correlation or hand off selected events straight into the docked AI Analyst chat.

![OT Telemetry Lab — SIEM Log Correlation](docs/screenshots/07-ai-telemetry-lab-dark.png)

### Structured AI Diagnostic Report & Deep Asset Diagnostics (AI v2.0)
Run deep AI diagnostics on any OT asset or log chain to generate a structured technical dossier cross-referencing failing security gates, open CVEs and SLA burn, action plans, correlated telemetry timelines, plant blast radius, violated `IAGS-01`–`IAGS-15` procedures, and prioritized OT-CAB remediation steps.

![Structured AI Diagnostic Report](docs/screenshots/08-ai-diagnostic-report-light.png)

### Docked IAGS AI Analyst Copilot (AI v2.0)
Keep the live-streaming AI Analyst docked alongside any workspace view (`Executive Dashboard`, `OT Assets`, `Impact Simulator`, `Vulns & Audits`, or `Procedures`) for real-time root-cause analysis, OT-CAB briefings, and clickable citations.

![Docked IAGS AI Analyst Copilot](docs/screenshots/09-ai-analyst-panel-dark.png)

### Interactive Map & Workflow Simulation (15 Procedures)
Explore real upstream/downstream dependencies across `IAGS-01` through `IAGS-15` or play animated end-to-end operational scenarios (*SIEM Intrusion Alert to Full Recovery*, *Critical CVE to Plant Patch*, *Contractor Offboarding*, and *Critical Infrastructure Disruption*), complete with fullscreen expansion (`Maximize`).

![Interactive Map & Workflow Simulation](docs/screenshots/03-interaction-studio-dark.png)

### Change Impact Simulator & AI OT-CAB RFC Generator
Select any target industrial asset (PLC, SCADA, HMI, Historian, Firewall, Industrial Switch, UPS) and proposed intervention (*Logic/Firmware*, *Patch/Reboot*, *Power/Outage*, *Network/FW*, *Failure/Crisis*) to visualize Purdue blast radius, affected plants, RTO targets, and generate a complete AI **OT-CAB RFC & Rollback Package**.

![Change Impact Simulator](docs/screenshots/04-impact-simulator-light.png)

### Dedicated Procedure Workspaces (`IAGS-01` – `IAGS-15`)
Accessible via the searchable `15 Normas` slide-over drawer, every procedure highlights its **Primary Accountable Owner**, **Approver / Oversight**, **Executing Teams**, **Interfaces & Stakeholders**, interactive **Correlation Map**, full normative text reader, and one-click `.md` copy/download.

![Individual Procedure Workspace — IAGS-03 Change Management](docs/screenshots/05-procedure-detail-light.png)

### Vulnerabilities (TVM/TCM), Safe OT Patching & AI Audit Simulator
Track CVSS remediation SLAs (`60d / 90d / 120d / 180d`), launch per-CVE **AI Risk & Patching Analysis**, run the **ISA/IEC 62443 Audit Readiness Simulator (AI)**, enforce the safe 5-stage OT patching sequence, and manage action plans, physical security perimeters, and DRP continuity targets.

![Vulnerabilities, Patching & Audits](docs/screenshots/06-compliance-audits-dark.png)

### Dynamic Interactive User Manual (In-App & GitHub HTML)
Access the searchable, trilingual **Interactive User Manual** directly from the top command deck or right-edge utility rail to jump live into any Dashboard lens, chart, AI tool, asset, or `IAGS-01`–`IAGS-15` procedure, follow persistent role-based playbooks, or open the standalone navigable HTML guide at [`docs/manual-iags-v2.html`](docs/manual-iags-v2.html).

![Dynamic Interactive User Manual](docs/screenshots/13-interactive-manual-dark.png)

---

## Core Modules & Capabilities

| Module | What It Does |
| :--- | :--- |
| **Dynamic Executive Dashboard (v2.0)** | Live class & status filters, 4 interactive Recharts modules (6-Gates Radar, 3M/6M/12M Gradient Area/Bar Pulse, Live CVEs/SIEM Source Bar, Cross-Filtering Fleet Compliance Donut + 6-Class Table), Purdue Layer Posture Map, and Executive Committee Minutes with AI synthesis. |
| **AI Insights & GMUD Engine (v2.0)** | Proactively correlates live assets, security gates, CVEs, and SIEM logs to propose safe GMUD/RDM structures (`Normal`, `Emergency`, `Standard`) with rollback triggers and one-click conversion into Action Plans. |
| **Periodic Asset Reports Center (v2.0)** | Recurring report scheduler (Daily/Weekly/Biweekly/Monthly), on-demand AI executive reports, HTTPS webhook dispatch, email digest composer, and `.md`/`.html` export. |
| **IAGS AI Analyst (Docked Panel)** | Live-streaming, context-aware OT cybersecurity copilot grounded in the active workspace snapshot, featuring quick investigation presets and clickable `IAGS-XX` procedure and asset-tag citations. |
| **AI · Logs & Assets (Telemetry Lab)** | Dual-mode AI investigation workspace combining **SIEM Log Correlation** (4 detected incident/readiness chains + 14 filterable multi-source OT telemetry events) and **Deep Asset Diagnostics**. |
| **Process Interaction Studio** | Animated network graph illustrating relationships across all 15 IAGS procedures, with selectable operational scenarios and fullscreen mode. |
| **Change Impact Simulator + RFC AI** | Purdue-layer industrial blast-radius simulator paired with one-click AI generation of OT-CAB RFC & Rollback packages (`IAGS-03`). |
| **OT Asset Inventory (CMDB)** | Lifecycle management of critical industrial assets with Purdue zones, 6 interactive security gates, ERP/CMDB reconciliation, new asset registration, and direct AI diagnostic triggers. |
| **Compliance, Vulns & Audit Simulator** | Technical Vulnerability Management (TVM), per-CVE AI risk assessment, 5-stage OT patching workflow, **AI Audit Readiness Simulator**, corrective action plans, physical perimeters, and DRP continuity. |
| **Governance & Roles Matrix** | Centralized governance committee structure, RACI responsibility matrix across automation/cybersecurity/operations roles, and formal committee minutes. |
| **Dynamic Interactive Manual (v2.0)** | Searchable in-app handbook (`PT \| EN \| ES`) with live workspace metrics, role-based interactive checklists (CISO, SOC, Automation Engineer, Auditor), one-click deep links to every tab/dashboard lens/asset/procedure/AI prompt, and offline HTML export — paired with [`docs/manual-iags-v2.html`](docs/manual-iags-v2.html) for GitHub. |
| **15 Normative Procedures Drawer (`IAGS-01`–`IAGS-15`)** | Searchable slide-over catalog opening dedicated per-procedure workspaces with accountable owners, correlation maps, full localized text, and Markdown export. |
| **Trilingual Engine (`PT` \| `EN` \| `ES`)** | Complete live localization of the UI, dynamic charts, OT telemetry logs, AI outputs, simulator, all 15 normative procedures, and exported Markdown/HTML artifacts. |

---

## Normative Governance Catalog (15 Integrated Procedures)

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

## Technology Stack & Server-Side AI API

- **Frontend Framework:** React 19 + TypeScript + Vite 8
- **Backend & AI Proxy:** Express 4 (`server.ts` via `tsx`) serving Vite middleware in development and static assets in production
- **AI Engine:** Gemini API via `@google/genai` SDK (strictly server-side; API key never exposed to the browser)
- **Server-Side API Routes:**
  - `GET /api/health` — Runtime health & AI availability status
  - `POST /api/ai/chat` — SSE streaming grounded OT AI Analyst
  - `POST /api/ai/analyze` — Structured JSON OT telemetry correlation & deep asset diagnostics
  - `POST /api/ai/insights` — Proactive asset/log risk insights & GMUD creation proposals
  - `POST /api/ai/periodic-report` — Periodic OT asset governance report generator + optional HTTPS webhook dispatch
  - `POST /api/ai/rfc-draft` — OT-CAB RFC & Rollback package generator
  - `POST /api/ai/audit-readiness` — ISA/IEC 62443 audit readiness simulator & evidence dossier
  - `POST /api/ai/committee-brief` — Quarterly executive committee minute synthesizer
- **Styling & Visualization:** Tailwind CSS v4 (`@tailwindcss/vite`), Recharts 3, Motion (`motion/react`), Lucide React

---

## Project Structure

```text
├── README.md                              # Project documentation & v2.0 visual tour
├── .env.example                           # Environment variable template (GEMINI_API_KEY, APP_URL)
├── server.ts                              # Express full-stack server & 7 server-side Gemini AI endpoints
├── docs/
│   ├── manual-iags-v2.html                # Standalone navigable HTML user manual for GitHub / offline use
│   └── screenshots/                       # Refreshed v2.0 application snapshots (01–13)
├── index.html                             # Application entry HTML, fonts, and theme-aware icons
├── metadata.json                          # Application metadata & server-side AI capability manifest
├── public/
│   └── assets/aistudio/                   # High-DPI Light & Dark IAGS brand assets
└── src/
    ├── main.tsx                           # React 19 root mount wrapped in I18nProvider
    ├── App.tsx                            # v2.0 Top Command Navigation Deck, Right-Edge Utility Rail, 15 Normas drawer & AI state
    ├── index.css                          # Tailwind CSS v4 configuration and typography tokens
    ├── assets/
    │   └── images/                        # High-resolution Light & Dark Cyber OT canvas & hero artwork
    ├── services/
    │   └── aiClient.ts                    # Workspace context builder, SSE chat & typed AI endpoint clients
    ├── components/
    │   ├── IagsLogo.tsx                   # Theme-aware high-DPI IAGS banner & mark component
    │   ├── CyberOtBackdrop.tsx            # Thematic Cyber OT full-canvas & Hero backdrop frames (Light & Dark)
    │   ├── GraphExpandableFrame.tsx       # Reusable fullscreen expansion wrapper for graphs & maps
    │   ├── OverviewView.tsx               # v2.0 Dynamic Executive Dashboard, Purdue Posture Map & Committee Briefs
    │   ├── DynamicDashboardCharts.tsx     # 4-card live interactive Recharts suite with cross-filtering
    │   ├── AiInsightsGmudPanel.tsx        # Proactive AI Insights (Assets & Logs) + GMUD Creation Proposals
    │   ├── PeriodicReportsPanel.tsx       # AI Periodic OT Asset Reports, Scheduler & Webhook/Digest Dispatch
    │   ├── AiAnalystPanel.tsx             # Docked streaming AI Analyst chat with clickable IAGS/asset citations
    │   ├── AiTelemetryLabView.tsx         # OT Telemetry Lab (SIEM log correlation & deep asset diagnostics)
    │   ├── InteractionStudioView.tsx      # Animated inter-procedure topology & scenario simulator
    │   ├── ImpactSimulatorView.tsx        # Purdue-layer OT change blast-radius simulator + AI RFC Generator
    │   ├── AssetInventoryView.tsx         # OT asset inventory, security gates & AI diagnostic triggers
    │   ├── ComplianceAuditView.tsx        # CVEs, per-CVE AI risk triggers, patching, DRP & AI Audit Simulator
    │   ├── GovernanceMatrixView.tsx       # Committee minutes & RACI governance matrix
    │   ├── UserManualView.tsx             # Dynamic in-app user manual with live deep links & role playbooks
    │   └── ProcedureDetailView.tsx        # Dedicated per-procedure summary, owners, correlations & full text
    ├── data/
    │   ├── governanceData.ts              # Operational datasets (assets, CVEs, audits, DRP, minutes, scenarios)
    │   ├── impactTopologyData.ts          # Plant/asset dependency topology & change impact rules
    │   ├── otLogsData.ts                  # 14 localized OT SIEM/Firewall/PAM/PLC logs & 4 correlation chains
    │   ├── manualData.ts                  # Trilingual dynamic manual chapters, playbooks & deep-link definitions
    │   ├── procedureGovernanceDetails.ts  # Ownership, roles, and review cadence per procedure
    │   ├── procedures.ts                  # Combined 15-procedure catalog & Markdown generators
    │   ├── proceduresPart1.ts             # Normative definitions (IAGS-01 to IAGS-08)
    │   ├── proceduresPart2.ts             # Normative definitions (IAGS-09 to IAGS-15)
    │   └── proceduresTypes.ts             # TypeScript domain interfaces
    └── i18n/
        ├── I18nContext.tsx                # Persistent locale provider (PT | EN | ES)
        ├── uiStrings.ts                   # UI dictionaries & canonical enum translators
        ├── aiStrings.ts                   # Trilingual strings for v2.0 shell, dynamic charts & all 7 AI modules
        ├── dataTranslations.ts            # Localized datasets, charts & simulation labels
        ├── proceduresEn.ts                # Complete English normative texts (IAGS-01 to IAGS-15)
        ├── proceduresEs.ts                # Complete Spanish normative texts (IAGS-01 to IAGS-15)
        └── procedureLocaleHelper.ts       # Localized procedure selectors & Markdown exporters
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ and **npm**
- A **Gemini API key** configured as `GEMINI_API_KEY` (required for the 7 AI modules; all core governance dashboards, dynamic charts, maps, and simulators also operate independently)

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

- **OT Cybersecurity Managers & CISOs:** Monitor dynamic 6-gate hardening radar, compliance maturity, automated periodic asset reports, AI-synthesized committee minutes, and audit readiness across industrial sites.
- **Industrial SOC / NOC Analysts:** Correlate SIEM, IDMZ Firewall, PAM vault, Endpoint, and PLC audit logs with live asset posture and generate structured incident briefs mapped directly to `IAGS-01`–`IAGS-15`.
- **Automation & Control Engineers:** Evaluate Purdue-layer change blast radius before touching PLCs/SCADA/network equipment, generate OT-CAB-ready GMUD/RFC & Rollback packages with AI, and verify exact normative controls instantly.
- **Plant Operations & Maintenance Leaders:** Coordinate P6 maintenance windows, physical perimeter access, service requests, and continuity drills with zero ambiguity.
- **Internal & External Auditors:** Run AI audit readiness simulations, review accountable owners, RACI matrices, controlled minutes, and export localized normative documentation in Markdown or HTML format.
