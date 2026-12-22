import {
  ActionPlanItem,
  AuditRecord,
  OtAsset,
  VulnerabilityItem,
} from '../data/governanceData';
import {
  ASSET_DEPENDENCIES,
  ASSET_PLANT_MAPPINGS,
  INDUSTRIAL_PLANTS,
} from '../data/impactTopologyData';
import { OtLogEntry } from '../data/otLogsData';
import { Locale } from '../i18n/uiStrings';
import { getLocalizedProcedures } from '../i18n/procedureLocaleHelper';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  error?: boolean;
}

export interface StructuredAiAnalysis {
  title: string;
  riskLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  executiveSummary: string;
  rootCauseHypothesis: string;
  correlatedFindings: {
    timestamp: string;
    source: string;
    assetTag: string;
    detail: string;
  }[];
  blastRadiusNote: string;
  triggeredProcedures: {
    code: string;
    reason: string;
  }[];
  recommendedActions: {
    priority: 'Immediate' | 'Short-Term' | 'Planned (CAB)';
    owner: string;
    action: string;
    procedureRef: string;
  }[];
}

export interface WorkspaceContextPayload {
  activeView: string;
  focusedAssetTag?: string;
  selectedLogIds?: string[];
  assets: OtAsset[];
  vulnerabilities: VulnerabilityItem[];
  actionPlans: ActionPlanItem[];
  audits: AuditRecord[];
  logs: {
    id: string;
    timestamp: string;
    assetTag: string;
    sourceType: string;
    severity: string;
    eventCode: string;
    protocol: string;
    actorOrSource: string;
    message: string;
    relatedProcedures: string[];
    relatedRefs: string[];
  }[];
  topologySummary: {
    plants: { code: string; name: string; rtoHours: number }[];
    dependencies: { from: string; to: string; relation: string }[];
    plantMappings: { asset: string; plantId: string; role: string }[];
  };
  proceduresSummary: { code: string; title: string; domain: string }[];
}

export function buildWorkspaceContextPayload(params: {
  activeView: string;
  locale: Locale;
  focusedAssetTag?: string;
  selectedLogIds?: string[];
  assets: OtAsset[];
  vulnerabilities: VulnerabilityItem[];
  actionPlans: ActionPlanItem[];
  audits: AuditRecord[];
  logs: OtLogEntry[];
}): WorkspaceContextPayload {
  const procedures = getLocalizedProcedures(params.locale);
  return {
    activeView: params.activeView,
    focusedAssetTag: params.focusedAssetTag,
    selectedLogIds: params.selectedLogIds,
    assets: params.assets,
    vulnerabilities: params.vulnerabilities,
    actionPlans: params.actionPlans,
    audits: params.audits,
    logs: params.logs.map((l) => ({
      id: l.id,
      timestamp: l.timestamp,
      assetTag: l.assetTag,
      sourceType: l.sourceType,
      severity: l.severity,
      eventCode: l.eventCode,
      protocol: l.protocol,
      actorOrSource: l.actorOrSource,
      message: l.message[params.locale],
      relatedProcedures: l.relatedProcedures,
      relatedRefs: l.relatedRefs,
    })),
    topologySummary: {
      plants: INDUSTRIAL_PLANTS.map((p) => ({
        code: p.code,
        name: p.name,
        rtoHours: p.rtoHours,
      })),
      dependencies: ASSET_DEPENDENCIES.map((d) => ({
        from: d.fromTag,
        to: d.toTag,
        relation: d.relation,
      })),
      plantMappings: ASSET_PLANT_MAPPINGS.map((m) => ({
        asset: m.assetTag,
        plantId: m.plantId,
        role: m.impactRole,
      })),
    },
    proceduresSummary: procedures.map((p) => ({
      code: p.code,
      title: p.title,
      domain: p.domain,
    })),
  };
}

export async function streamAiChat(params: {
  messages: { role: 'user' | 'assistant'; text: string }[];
  locale: Locale;
  context: WorkspaceContextPayload;
  onDelta: (chunk: string) => void;
  signal?: AbortSignal;
}): Promise<void> {
  const response = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: params.messages,
      locale: params.locale,
      context: params.context,
    }),
    signal: params.signal,
  });

  if (!response.ok) {
    let errMsg = `Request failed (${response.status})`;
    try {
      const json = (await response.json()) as { error?: string };
      if (json.error) errMsg = json.error;
    } catch {
      // keep default message
    }
    throw new Error(errMsg);
  }

  if (!response.body) {
    throw new Error('Streaming response body is unavailable.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const payloadStr = line.slice(5).trim();
      if (!payloadStr) continue;
      let parsed: { type?: string; text?: string; error?: string };
      try {
        parsed = JSON.parse(payloadStr) as { type?: string; text?: string; error?: string };
      } catch {
        continue;
      }
      if (parsed.type === 'delta' && parsed.text) {
        params.onDelta(parsed.text);
      } else if (parsed.type === 'error') {
        throw new Error(parsed.error || 'Gemini API streaming error.');
      }
    }
  }
}

export async function requestStructuredAiAnalysis(params: {
  mode: 'asset' | 'logs';
  targetAssetTag?: string;
  selectedLogIds?: string[];
  locale: Locale;
  context: WorkspaceContextPayload;
}): Promise<StructuredAiAnalysis> {
  const response = await fetch('/api/ai/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const json = (await response.json()) as {
    analysis?: StructuredAiAnalysis;
    error?: string;
  };

  if (!response.ok || !json.analysis) {
    throw new Error(json.error || `AI analysis failed (${response.status}).`);
  }

  return json.analysis;
}

// === Feature 1: AI OT-CAB RFC & Rollback Package ===
export interface AiRfcDraft {
  rdmCode: string;
  title: string;
  changeCategory: 'Standard' | 'Normal (OT-CAB)' | 'Emergency';
  riskLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  maintenanceWindow: string;
  technicalJustification: string;
  preExecutionChecks: string[];
  executionSteps: {
    stepNumber: string;
    owner: string;
    duration: string;
    action: string;
  }[];
  rollbackTrigger: string;
  rollbackSteps: string[];
  stakeholderCommunications: {
    audience: string;
    timing: string;
    message: string;
  }[];
  applicableProcedures: string[];
}

export async function requestAiRfcDraft(params: {
  assetTag: string;
  actionLabel: string;
  changeClassification: string;
  priorityWindow: string;
  impactedAssets: string[];
  impactedPlants: { code: string; name: string; role: string; rtoHours: number }[];
  requiredProcedures: string[];
  locale: Locale;
  context: WorkspaceContextPayload;
}): Promise<AiRfcDraft> {
  const response = await fetch('/api/ai/rfc-draft', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const json = (await response.json()) as {
    rfcDraft?: AiRfcDraft;
    error?: string;
  };

  if (!response.ok || !json.rfcDraft) {
    throw new Error(json.error || `RFC draft generation failed (${response.status}).`);
  }

  return json.rfcDraft;
}

export function rfcDraftToMarkdown(draft: AiRfcDraft, assetTag: string): string {
  return [
    `# ${draft.rdmCode} — ${draft.title}`,
    ``,
    `- **Target Asset:** ${assetTag}`,
    `- **Change Category:** ${draft.changeCategory}`,
    `- **Risk Level:** ${draft.riskLevel}`,
    `- **Maintenance Window:** ${draft.maintenanceWindow}`,
    `- **Applicable Procedures:** ${draft.applicableProcedures.join(', ')}`,
    ``,
    `## Technical Justification`,
    draft.technicalJustification,
    ``,
    `## Pre-Execution Verification Checklist`,
    ...draft.preExecutionChecks.map((c) => `- [ ] ${c}`),
    ``,
    `## Execution Runbook`,
    ...draft.executionSteps.map(
      (s) => `${s.stepNumber}. **${s.owner}** (${s.duration}): ${s.action}`
    ),
    ``,
    `## Rollback Plan`,
    `**Trigger:** ${draft.rollbackTrigger}`,
    ``,
    ...draft.rollbackSteps.map((s, idx) => `${idx + 1}. ${s}`),
    ``,
    `## Stakeholder Communications`,
    ...draft.stakeholderCommunications.map(
      (c) => `- **${c.audience}** (${c.timing}): ${c.message}`
    ),
    ``,
  ].join('\n');
}

// === Feature 2: AI Audit Readiness Simulator & Evidence Dossier ===
export interface AiAuditReadiness {
  auditCode: string;
  readinessVerdict: 'Ready' | 'Conditional' | 'At Risk';
  executiveOutlook: string;
  predictedFindings: {
    severity: 'Major NC' | 'Minor NC' | 'Observation';
    assetTag: string;
    procedureRef: string;
    title: string;
    evidenceGap: string;
    recommendedAction: string;
  }[];
  evidenceChecklist: {
    artifact: string;
    sourceSystem: string;
    owner: string;
    status: 'Available' | 'Incomplete' | 'Missing';
    procedureRef: string;
  }[];
  auditorQuestions: {
    question: string;
    targetRole: string;
    recommendedResponse: string;
    procedureRef: string;
  }[];
}

export async function requestAiAuditReadiness(params: {
  auditCode: string;
  auditType: string;
  auditScope: string;
  procedureRef: string;
  locale: Locale;
  context: WorkspaceContextPayload;
}): Promise<AiAuditReadiness> {
  const response = await fetch('/api/ai/audit-readiness', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const json = (await response.json()) as {
    auditReadiness?: AiAuditReadiness;
    error?: string;
  };

  if (!response.ok || !json.auditReadiness) {
    throw new Error(json.error || `Audit readiness simulation failed (${response.status}).`);
  }

  return json.auditReadiness;
}

export function auditReadinessToMarkdown(report: AiAuditReadiness): string {
  return [
    `# Pre-Audit Readiness Dossier — ${report.auditCode}`,
    ``,
    `- **Readiness Verdict:** ${report.readinessVerdict}`,
    ``,
    `## Executive Outlook`,
    report.executiveOutlook,
    ``,
    `## Predicted Audit Findings`,
    ...report.predictedFindings.map(
      (f) =>
        `- **[${f.severity}] ${f.title}** (${f.assetTag} · ${f.procedureRef})\n  - Gap: ${f.evidenceGap}\n  - Action: ${f.recommendedAction}`
    ),
    ``,
    `## Evidence Collection Checklist`,
    ...report.evidenceChecklist.map(
      (e) =>
        `- [${e.status === 'Available' ? 'x' : ' '}] **${e.artifact}** (${e.status}) — Source: ${e.sourceSystem} · Owner: ${e.owner} · ${e.procedureRef}`
    ),
    ``,
    `## Mock Auditor Interview Preparation`,
    ...report.auditorQuestions.map(
      (q, i) =>
        `${i + 1}. **(${q.targetRole} · ${q.procedureRef})** ${q.question}\n   - Recommended Response: ${q.recommendedResponse}`
    ),
    ``,
  ].join('\n');
}

// === Feature 3: AI Executive Committee Minute & Briefing Synthesizer ===
export interface AiCommitteeBrief {
  quarterLabel: string;
  executiveSummary: string;
  agendaHighlights: {
    topic: string;
    metricOrEvidence: string;
    procedureRef: string;
  }[];
  keyDecisions: string[];
  risksRequiringSignOff: {
    riskTitle: string;
    owner: string;
    targetDeadline: string;
    procedureRef: string;
  }[];
}

export async function requestAiCommitteeBrief(params: {
  quarterHint: string;
  previousMinutes: { sequence: string; quarter: string; summary: string }[];
  locale: Locale;
  context: WorkspaceContextPayload;
}): Promise<AiCommitteeBrief> {
  const response = await fetch('/api/ai/committee-brief', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const json = (await response.json()) as {
    committeeBrief?: AiCommitteeBrief;
    error?: string;
  };

  if (!response.ok || !json.committeeBrief) {
    throw new Error(json.error || `Committee brief generation failed (${response.status}).`);
  }

  return json.committeeBrief;
}

export function committeeBriefToMarkdown(brief: AiCommitteeBrief): string {
  return [
    `# OT Governance Committee Executive Briefing — ${brief.quarterLabel}`,
    ``,
    `## Executive Summary`,
    brief.executiveSummary,
    ``,
    `## Agenda Highlights & KPIs`,
    ...brief.agendaHighlights.map(
      (a) => `- **${a.topic}** (${a.procedureRef}): ${a.metricOrEvidence}`
    ),
    ``,
    `## Formal Deliberations & Key Decisions`,
    ...brief.keyDecisions.map((d, i) => `${i + 1}. ${d}`),
    ``,
    `## Risks Requiring Committee Sign-Off`,
    ...brief.risksRequiringSignOff.map(
      (r) => `- **${r.riskTitle}** — Owner: ${r.owner} · Target: ${r.targetDeadline} (${r.procedureRef})`
    ),
    ``,
  ].join('\n');
}

// === Feature 4: AI Proactive OT Insights & GMUD Creation Proposals ===
export interface AiInsightItem {
  id: string;
  category: 'Asset Hardening' | 'SIEM Anomaly' | 'Vulnerability SLA' | 'Compliance Gap';
  severity: 'Critical' | 'High' | 'Medium';
  title: string;
  evidenceSummary: string;
  impactedAssets: string[];
  relatedLogIds: string[];
  procedureRef: string;
  recommendedNextStep: string;
}

export interface AiGmudProposal {
  proposalCode: string;
  title: string;
  targetAssetTag: string;
  gmudType: 'Standard' | 'Normal (OT-CAB)' | 'Emergency';
  creationStrategy: string;
  maintenanceWindow: string;
  rtoAlignment: string;
  preRequisites: string[];
  procedureRefs: string[];
}

export interface AiInsightsReport {
  generatedAt: string;
  riskPulseSummary: string;
  insights: AiInsightItem[];
  gmudProposals: AiGmudProposal[];
}

export async function requestAiInsightsAndGmuds(params: {
  scopeFilter: string;
  locale: Locale;
  context: WorkspaceContextPayload;
}): Promise<AiInsightsReport> {
  const response = await fetch('/api/ai/insights', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const json = (await response.json()) as {
    insightsReport?: AiInsightsReport;
    error?: string;
  };

  if (!response.ok || !json.insightsReport) {
    throw new Error(json.error || `AI insights generation failed (${response.status}).`);
  }

  return json.insightsReport;
}

// === Feature 5: AI Periodic OT Asset Reports & Dispatch Scheduler ===
export type ReportCadence = 'Daily' | 'Weekly' | 'Biweekly' | 'Monthly';

export interface PeriodicReportSchedule {
  id: string;
  title: string;
  cadence: ReportCadence;
  deliveryTimeUtc: string;
  scopeLabel: string;
  assetFilter: string;
  recipients: string[];
  webhookUrl?: string;
  active: boolean;
  lastSentAt?: string;
  nextRunAt: string;
}

export interface AiPeriodicAssetReport {
  reportId: string;
  generatedAt: string;
  reportTitle: string;
  cadence: ReportCadence;
  scopeLabel: string;
  recipients: string[];
  periodCovered: string;
  complianceHeadline: string;
  executiveBrief: string;
  kpiSnapshot: {
    label: string;
    value: string;
    trendNote: string;
  }[];
  assetHighlights: {
    assetTag: string;
    statusSummary: string;
    openRisks: string;
    recommendedAction: string;
    procedureRef: string;
  }[];
  upcomingGmuds: {
    targetAssetTag: string;
    gmudSummary: string;
    priority: string;
  }[];
  emailSubject: string;
  emailBodyPlainText: string;
}

export interface WebhookDeliveryStatus {
  attempted: boolean;
  ok?: boolean;
  statusCode?: number;
  message?: string;
}

export interface DispatchedReportRecord {
  id: string;
  scheduleId?: string;
  report: AiPeriodicAssetReport;
  webhookDelivery: WebhookDeliveryStatus;
  dispatchedAt: string;
}

export async function requestAiPeriodicReport(params: {
  reportTitle: string;
  cadence: ReportCadence;
  scopeLabel: string;
  recipients: string[];
  webhookUrl?: string;
  locale: Locale;
  context: WorkspaceContextPayload;
}): Promise<{ report: AiPeriodicAssetReport; webhookDelivery: WebhookDeliveryStatus }> {
  const response = await fetch('/api/ai/periodic-report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const json = (await response.json()) as {
    report?: AiPeriodicAssetReport;
    webhookDelivery?: WebhookDeliveryStatus;
    error?: string;
  };

  if (!response.ok || !json.report) {
    throw new Error(json.error || `Periodic asset report generation failed (${response.status}).`);
  }

  return {
    report: json.report,
    webhookDelivery: json.webhookDelivery || { attempted: false },
  };
}

export function periodicReportToMarkdown(report: AiPeriodicAssetReport): string {
  return [
    `# ${report.reportTitle}`,
    ``,
    `- **Report ID:** ${report.reportId}`,
    `- **Generated At:** ${report.generatedAt}`,
    `- **Cadence:** ${report.cadence}`,
    `- **Period Covered:** ${report.periodCovered}`,
    `- **Scope:** ${report.scopeLabel}`,
    `- **Recipients:** ${report.recipients.join(', ') || 'OT Governance Team'}`,
    ``,
    `## ${report.complianceHeadline}`,
    report.executiveBrief,
    ``,
    `## Key Indicators`,
    ...report.kpiSnapshot.map((k) => `- **${k.label}:** ${k.value} (${k.trendNote})`),
    ``,
    `## Priority Asset Highlights`,
    ...report.assetHighlights.map(
      (a) =>
        `- **${a.assetTag}** (${a.procedureRef}) — ${a.statusSummary}\n  - Open Risks: ${a.openRisks}\n  - Recommended Action: ${a.recommendedAction}`
    ),
    ``,
    `## Upcoming GMUDs / Changes`,
    ...report.upcomingGmuds.map(
      (g) => `- **${g.targetAssetTag}** [${g.priority}]: ${g.gmudSummary}`
    ),
    ``,
    `---`,
    `### Email Digest`,
    `**Subject:** ${report.emailSubject}`,
    ``,
    report.emailBodyPlainText,
    ``,
  ].join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function periodicReportToHtml(report: AiPeriodicAssetReport): string {
  const kpiRows = report.kpiSnapshot
    .map(
      (k) =>
        `<div style="border:1px solid #cbd5e1;padding:12px;"><div style="font-size:11px;color:#475569;text-transform:uppercase;">${escapeHtml(k.label)}</div><div style="font-size:20px;font-weight:700;color:#0f172a;margin:4px 0;">${escapeHtml(k.value)}</div><div style="font-size:12px;color:#334155;">${escapeHtml(k.trendNote)}</div></div>`
    )
    .join('');

  const assetRows = report.assetHighlights
    .map(
      (a) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;font-family:monospace;font-weight:600;">${escapeHtml(a.assetTag)}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${escapeHtml(a.statusSummary)}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${escapeHtml(a.openRisks)}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${escapeHtml(a.recommendedAction)} (${escapeHtml(a.procedureRef)})</td></tr>`
    )
    .join('');

  return `<!doctype html>
<html>
<head><meta charset="utf-8"><title>${escapeHtml(report.reportTitle)}</title></head>
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.5;">
  <div style="border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:20px;">
    <div style="font-size:11px;font-family:monospace;color:#1d4ed8;text-transform:uppercase;">IAGS v2.0 · ${escapeHtml(report.reportId)} · ${escapeHtml(report.cadence)}</div>
    <h1 style="margin:6px 0 4px;font-size:22px;">${escapeHtml(report.reportTitle)}</h1>
    <div style="font-size:12px;color:#475569;">${escapeHtml(report.periodCovered)} · ${escapeHtml(report.scopeLabel)} · ${escapeHtml(report.recipients.join(', '))}</div>
  </div>
  <h2 style="font-size:16px;margin-bottom:6px;">${escapeHtml(report.complianceHeadline)}</h2>
  <p style="font-size:14px;color:#334155;">${escapeHtml(report.executiveBrief)}</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:20px 0;">${kpiRows}</div>
  <h3 style="font-size:14px;margin-top:24px;">Priority Asset Highlights</h3>
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <thead><tr style="background:#f8fafc;text-align:left;"><th style="padding:8px;border-bottom:1px solid #cbd5e1;">Asset</th><th style="padding:8px;border-bottom:1px solid #cbd5e1;">Status</th><th style="padding:8px;border-bottom:1px solid #cbd5e1;">Open Risks</th><th style="padding:8px;border-bottom:1px solid #cbd5e1;">Recommended Action</th></tr></thead>
    <tbody>${assetRows}</tbody>
  </table>
</body>
</html>`;
}

