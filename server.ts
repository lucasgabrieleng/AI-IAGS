import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MODEL_ID = 'gemini-helium';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getLanguageName(locale?: string): string {
  if (locale === 'pt') return 'Portuguese (Português do Brasil)';
  if (locale === 'es') return 'Spanish (Español)';
  return 'English';
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

interface WorkspaceContextPayload {
  activeView?: string;
  focusedAssetTag?: string;
  selectedLogIds?: string[];
  assets?: unknown[];
  vulnerabilities?: unknown[];
  actionPlans?: unknown[];
  audits?: unknown[];
  logs?: unknown[];
  topologySummary?: unknown;
  proceduresSummary?: unknown[];
}

function buildSystemInstruction(locale: string, context: WorkspaceContextPayload): string {
  const lang = getLanguageName(locale);
  const serializedContext = JSON.stringify(
    {
      activeView: context.activeView || 'overview',
      focusedAssetTag: context.focusedAssetTag || null,
      selectedLogIds: context.selectedLogIds || [],
      assets: context.assets || [],
      vulnerabilities: context.vulnerabilities || [],
      actionPlans: context.actionPlans || [],
      audits: context.audits || [],
      otSiemLogs: context.logs || [],
      topologySummary: context.topologySummary || null,
      proceduresCatalog: context.proceduresSummary || [],
    },
    null,
    2
  );

  return [
    `You are the IAGS OT Cybersecurity & Automation Governance Analyst embedded inside the Industrial Automation Governance Studio (IAGS v2.0).`,
    `ALWAYS respond exclusively in ${lang}.`,
    `Your mission is to help OT cybersecurity engineers, automation engineers, SOC/NOC analysts, and auditors analyze OT asset details, correlate SIEM/syslog/PAM/firewall/PLC logs, assess Purdue blast-radius impact, and map findings directly to the 15 IAGS normative procedures (IAGS-01 through IAGS-15).`,
    `Ground every claim strictly in the live IAGS workspace JSON provided below. Cite exact asset tags (e.g., OWS-OP-012, CLP-PROC-101, SCADA-SRV-01), log IDs (e.g., LOG-001), CVE IDs, RDM numbers, Action Plan codes (e.g., PA-2026-08-02), and procedure codes (IAGS-01 to IAGS-15).`,
    `Respect OT safety guardrails: PLCs/RTUs and Industrial UPS units are excluded from active penetration testing (IAGS-10); production patching must follow the 5-stage industrial sequence (Vendor Approval -> Off-line Lab -> Stand-by -> Production RFC -> Mitigated); changes affecting critical units require OT-CAB approval and P6 planned outage windows (IAGS-03).`,
    `Keep answers structured, crisp, technical, and actionable using clean Markdown headings, concise bullet points, and bold citations. Never invent assets, logs, or external commercial vendor names not present in the workspace data.`,
    ``,
    `=== LIVE IAGS WORKSPACE SNAPSHOT ===`,
    serializedContext,
  ].join('\n');
}

function extractApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'Gemini API authentication failed. Please verify your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API rate limit or quota exceeded. Wait a moment or check your billing-enabled API key in Settings > Secrets.',
    };
  }
  return { status: 500, message: raw || 'Unexpected error communicating with Gemini API.' };
}

const ANALYSIS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Concise diagnostic headline.' },
    riskLevel: {
      type: 'string',
      enum: ['Critical', 'High', 'Medium', 'Low'],
      description: 'Overall assessed OT risk severity.',
    },
    executiveSummary: {
      type: 'string',
      description: '2-3 sentence executive summary citing specific tags, logs, and CVEs.',
    },
    rootCauseHypothesis: {
      type: 'string',
      description: 'Technical correlation / root-cause explanation connecting telemetry and asset posture.',
    },
    correlatedFindings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          timestamp: { type: 'string' },
          source: { type: 'string' },
          assetTag: { type: 'string' },
          detail: { type: 'string' },
        },
        required: ['timestamp', 'source', 'assetTag', 'detail'],
      },
      description: 'Chronological correlated evidence items from logs, CVEs, gates, or action plans.',
    },
    blastRadiusNote: {
      type: 'string',
      description: 'Expected impact across connected OT assets, plants, and RTO/DRP systems.',
    },
    triggeredProcedures: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          code: { type: 'string', description: 'Procedure code from IAGS-01 to IAGS-15.' },
          reason: { type: 'string', description: 'Why this procedure is triggered or violated.' },
        },
        required: ['code', 'reason'],
      },
    },
    recommendedActions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          priority: { type: 'string', enum: ['Immediate', 'Short-Term', 'Planned (CAB)'] },
          owner: { type: 'string' },
          action: { type: 'string' },
          procedureRef: { type: 'string' },
        },
        required: ['priority', 'owner', 'action', 'procedureRef'],
      },
    },
  },
  required: [
    'title',
    'riskLevel',
    'executiveSummary',
    'rootCauseHypothesis',
    'correlatedFindings',
    'blastRadiusNote',
    'triggeredProcedures',
    'recommendedActions',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      model: MODEL_ID,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  // Streaming SSE Multi-turn Analyst Chat
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const body = req.body as {
      messages?: ChatMessageInput[];
      locale?: string;
      context?: WorkspaceContextPayload;
    };

    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const locale = typeof body?.locale === 'string' ? body.locale : 'en';
    const context = body?.context && typeof body.context === 'object' ? body.context : {};

    if (messages.length === 0) {
      res.status(400).json({ error: 'At least one user message is required.' });
      return;
    }

    const sanitizedMessages = messages
      .slice(-14)
      .filter(
        (m): m is ChatMessageInput =>
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      );

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'Messages payload is empty.' });
      return;
    }

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
      return;
    }

    const latestUserMessage = sanitizedMessages[sanitizedMessages.length - 1].text.trim();
    const priorHistory = sanitizedMessages.slice(0, -1);

    const promptInput =
      priorHistory.length === 0
        ? latestUserMessage
        : [
            '=== CONVERSATION HISTORY ===',
            ...priorHistory.map(
              (m) => `${m.role === 'user' ? 'ANALYST' : 'IAGS AI'}: ${m.text.trim()}`
            ),
            '',
            '=== NEW QUESTION ===',
            `ANALYST: ${latestUserMessage}`,
          ].join('\n');

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const heartbeat = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 10000);

    try {
      const stream = await ai.interactions.create({
        model: MODEL_ID,
        input: promptInput,
        system_instruction: buildSystemInstruction(locale, context),
        generation_config: {
          thinking_level: 'low',
        },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          sendEvent({ type: 'delta', text: event.delta.text });
        }
      }

      sendEvent({ type: 'done' });
      res.end();
    } catch (err) {
      const parsed = extractApiError(err);
      sendEvent({ type: 'error', error: parsed.message, status: parsed.status });
      res.end();
    } finally {
      clearInterval(heartbeat);
    }
  });

  // Structured JSON Diagnostic Report (Asset Deep-Dive or Multi-Log SIEM Correlation)
  app.post('/api/ai/analyze', async (req: Request, res: Response) => {
    const body = req.body as {
      mode?: 'asset' | 'logs';
      targetAssetTag?: string;
      selectedLogIds?: string[];
      locale?: string;
      context?: WorkspaceContextPayload;
    };

    const mode = body?.mode === 'logs' ? 'logs' : 'asset';
    const locale = typeof body?.locale === 'string' ? body.locale : 'en';
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const lang = getLanguageName(locale);

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
      return;
    }

    const userPrompt =
      mode === 'asset'
        ? `Perform a comprehensive OT cybersecurity & governance diagnostic for asset "${body.targetAssetTag || context.focusedAssetTag || 'OWS-OP-012'}". Cross-reference its 6 security gates, compliance status, open CVEs & SLA burn, open action plans, SIEM/OT logs involving this asset or its connected neighbors, and its blast-radius dependencies across industrial plants and systems. Write all prose fields in ${lang}.`
        : `Correlate the selected OT SIEM/telemetry log IDs [${(body.selectedLogIds || []).join(', ')}] (or the highest-severity active incident chain if none specified). Reconstruct the chronological attack or failure timeline, explain how the events connect to asset security gates, open CVEs, and action plans, identify blast-radius risks across connected assets/plants, map all triggered IAGS-01 through IAGS-15 procedures, and produce an actionable remediation plan. Write all prose fields in ${lang}.`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: userPrompt,
        system_instruction: buildSystemInstruction(locale, {
          ...context,
          focusedAssetTag: body.targetAssetTag || context.focusedAssetTag,
          selectedLogIds: body.selectedLogIds || context.selectedLogIds,
        }),
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty structured response from Gemini API.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ analysis: parsed, model: MODEL_ID });
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Feature 1: AI OT-CAB RFC & Rollback Package Generator (IAGS-03 / IAGS-11 / IAGS-14)
  const RFC_DRAFT_SCHEMA = {
    type: 'object',
    properties: {
      rdmCode: { type: 'string', description: 'Proposed RDM identifier (e.g., RDM-2026-0482).' },
      title: { type: 'string', description: 'Concise formal RFC title.' },
      changeCategory: {
        type: 'string',
        enum: ['Standard', 'Normal (OT-CAB)', 'Emergency'],
      },
      riskLevel: {
        type: 'string',
        enum: ['Critical', 'High', 'Medium', 'Low'],
      },
      maintenanceWindow: {
        type: 'string',
        description: 'Recommended maintenance window and priority (e.g., P6 Planned Outage Window).',
      },
      technicalJustification: {
        type: 'string',
        description: 'Technical justification referencing asset state, blast radius, CVEs, or operational need.',
      },
      preExecutionChecks: {
        type: 'array',
        items: { type: 'string' },
        description: 'Mandatory pre-change gates (backups, off-line lab / stand-by validation, PAM approval, CMDB check).',
      },
      executionSteps: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            stepNumber: { type: 'string' },
            owner: { type: 'string' },
            duration: { type: 'string' },
            action: { type: 'string' },
          },
          required: ['stepNumber', 'owner', 'duration', 'action'],
        },
      },
      rollbackTrigger: {
        type: 'string',
        description: 'Objective technical trigger condition that mandates immediate rollback.',
      },
      rollbackSteps: {
        type: 'array',
        items: { type: 'string' },
        description: 'Ordered rollback recovery steps respecting impacted plant RTO targets.',
      },
      stakeholderCommunications: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            audience: { type: 'string' },
            timing: { type: 'string' },
            message: { type: 'string' },
          },
          required: ['audience', 'timing', 'message'],
        },
      },
      applicableProcedures: {
        type: 'array',
        items: { type: 'string' },
        description: 'Applicable procedure codes from IAGS-01 to IAGS-15.',
      },
    },
    required: [
      'rdmCode',
      'title',
      'changeCategory',
      'riskLevel',
      'maintenanceWindow',
      'technicalJustification',
      'preExecutionChecks',
      'executionSteps',
      'rollbackTrigger',
      'rollbackSteps',
      'stakeholderCommunications',
      'applicableProcedures',
    ],
  };

  app.post('/api/ai/rfc-draft', async (req: Request, res: Response) => {
    const body = req.body as {
      assetTag?: string;
      actionLabel?: string;
      changeClassification?: string;
      priorityWindow?: string;
      impactedAssets?: string[];
      impactedPlants?: { code: string; name: string; role: string; rtoHours: number }[];
      requiredProcedures?: string[];
      locale?: string;
      context?: WorkspaceContextPayload;
    };

    const locale = typeof body?.locale === 'string' ? body.locale : 'en';
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const lang = getLanguageName(locale);
    const assetTag = typeof body?.assetTag === 'string' && body.assetTag.trim() ? body.assetTag.trim() : 'CLP-PROC-101';

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
      return;
    }

    const simulationBrief = JSON.stringify(
      {
        targetAssetTag: assetTag,
        proposedAction: body?.actionLabel || 'Logic / Firmware Intervention',
        changeClassification: body?.changeClassification || 'Normal (OT-CAB)',
        priorityWindow: body?.priorityWindow || 'P6 Planned Outage',
        impactedAssets: body?.impactedAssets || [],
        impactedPlants: body?.impactedPlants || [],
        requiredProcedures: body?.requiredProcedures || ['IAGS-03'],
      },
      null,
      2
    );

    const userPrompt = [
      `Draft a formal, audit-ready OT Request for Change (RDM/RFC) and Rollback Package for the simulated industrial change below.`,
      `Cross-reference the target asset's security gates, open CVEs, active SIEM logs, and plant RTO targets from the workspace snapshot.`,
      `Ensure strict adherence to IAGS-03 (Change Management), IAGS-11 (Continuity/RTO), IAGS-14 (Homologation & Off-line/Stand-by Staging), and IAGS-09 (PAM window).`,
      `Write all prose fields in ${lang}.`,
      ``,
      `=== SIMULATED CHANGE PARAMETERS ===`,
      simulationBrief,
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: userPrompt,
        system_instruction: buildSystemInstruction(locale, {
          ...context,
          focusedAssetTag: assetTag,
        }),
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RFC_DRAFT_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty structured RFC response from Gemini API.' });
        return;
      }

      res.json({ rfcDraft: JSON.parse(rawText), model: MODEL_ID });
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Feature 2: AI Audit Readiness Simulator & Evidence Dossier (IAGS-02 / IAGS-10 / ISA 62443)
  const AUDIT_READINESS_SCHEMA = {
    type: 'object',
    properties: {
      auditCode: { type: 'string' },
      readinessVerdict: {
        type: 'string',
        enum: ['Ready', 'Conditional', 'At Risk'],
      },
      executiveOutlook: {
        type: 'string',
        description: '2-3 sentence executive audit readiness assessment citing live workspace metrics and specific assets.',
      },
      predictedFindings: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            severity: { type: 'string', enum: ['Major NC', 'Minor NC', 'Observation'] },
            assetTag: { type: 'string' },
            procedureRef: { type: 'string' },
            title: { type: 'string' },
            evidenceGap: { type: 'string' },
            recommendedAction: { type: 'string' },
          },
          required: ['severity', 'assetTag', 'procedureRef', 'title', 'evidenceGap', 'recommendedAction'],
        },
      },
      evidenceChecklist: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            artifact: { type: 'string' },
            sourceSystem: { type: 'string' },
            owner: { type: 'string' },
            status: { type: 'string', enum: ['Available', 'Incomplete', 'Missing'] },
            procedureRef: { type: 'string' },
          },
          required: ['artifact', 'sourceSystem', 'owner', 'status', 'procedureRef'],
        },
      },
      auditorQuestions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            question: { type: 'string' },
            targetRole: { type: 'string' },
            recommendedResponse: { type: 'string' },
            procedureRef: { type: 'string' },
          },
          required: ['question', 'targetRole', 'recommendedResponse', 'procedureRef'],
        },
      },
    },
    required: [
      'auditCode',
      'readinessVerdict',
      'executiveOutlook',
      'predictedFindings',
      'evidenceChecklist',
      'auditorQuestions',
    ],
  };

  app.post('/api/ai/audit-readiness', async (req: Request, res: Response) => {
    const body = req.body as {
      auditCode?: string;
      auditType?: string;
      auditScope?: string;
      procedureRef?: string;
      locale?: string;
      context?: WorkspaceContextPayload;
    };

    const locale = typeof body?.locale === 'string' ? body.locale : 'en';
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const lang = getLanguageName(locale);
    const auditCode = typeof body?.auditCode === 'string' && body.auditCode.trim() ? body.auditCode.trim() : 'AUD-2026-S2';

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
      return;
    }

    const userPrompt = [
      `Act as a Lead ISA/IEC 62443-2-1 & ISO/IEC 27001 OT Cybersecurity Auditor simulating a pre-audit readiness check for audit "${auditCode}" (${body?.auditType || 'Technical Compliance Audit'}).`,
      `Scope: ${body?.auditScope || 'Full OT Asset Inventory, Vulnerability Management, and Governance Controls'}. Primary procedure focus: ${body?.procedureRef || 'IAGS-02 / IAGS-10'}.`,
      `Inspect every asset's 6 security gates, ERP/CMDB sync, SIEM logging status, open CVEs & SLA burn, PLC/UPS pentest exclusions, open action plans, and SIEM incident logs in the live workspace snapshot.`,
      `Produce: (1) overall readiness verdict, (2) 3–5 concrete predicted audit findings citing real asset tags and IAGS procedures, (3) 5–6 mandatory evidence artifacts with status, and (4) 3–4 realistic tough auditor interview questions with grounded answer guidance.`,
      `Write all prose fields in ${lang}.`,
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: userPrompt,
        system_instruction: buildSystemInstruction(locale, context),
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: AUDIT_READINESS_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty audit readiness response from Gemini API.' });
        return;
      }

      res.json({ auditReadiness: JSON.parse(rawText), model: MODEL_ID });
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Feature 3: AI Executive Committee Minute & Governance Briefing Synthesizer (IAGS-01)
  const COMMITTEE_BRIEF_SCHEMA = {
    type: 'object',
    properties: {
      quarterLabel: { type: 'string', description: 'Suggested committee quarter/cycle label.' },
      executiveSummary: {
        type: 'string',
        description: 'Concise 2-4 sentence executive governance minute summary referencing real KPIs, CVEs, and incidents.',
      },
      agendaHighlights: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            metricOrEvidence: { type: 'string' },
            procedureRef: { type: 'string' },
          },
          required: ['topic', 'metricOrEvidence', 'procedureRef'],
        },
      },
      keyDecisions: {
        type: 'array',
        items: { type: 'string' },
        description: '4-5 formal committee resolutions ready to be recorded in the official minute.',
      },
      risksRequiringSignOff: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            riskTitle: { type: 'string' },
            owner: { type: 'string' },
            targetDeadline: { type: 'string' },
            procedureRef: { type: 'string' },
          },
          required: ['riskTitle', 'owner', 'targetDeadline', 'procedureRef'],
        },
      },
    },
    required: [
      'quarterLabel',
      'executiveSummary',
      'agendaHighlights',
      'keyDecisions',
      'risksRequiringSignOff',
    ],
  };

  app.post('/api/ai/committee-brief', async (req: Request, res: Response) => {
    const body = req.body as {
      quarterHint?: string;
      previousMinutes?: unknown[];
      locale?: string;
      context?: WorkspaceContextPayload;
    };

    const locale = typeof body?.locale === 'string' ? body.locale : 'en';
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const lang = getLanguageName(locale);

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
      return;
    }

    const userPrompt = [
      `Synthesize an official Quarterly OT Governance Committee (IAGS-01) Executive Briefing and Formal Minute draft for cycle "${body?.quarterHint || 'Q4 2026'}".`,
      `Ground every figure, risk, and resolution strictly in the live workspace state: compliant vs. non-compliant assets, ERP/CMDB/AMP sync gaps, critical/high CVEs and SLA burn (e.g., SCADA-SRV-01, OWS-OP-012), active P1 SIEM incidents, escalated SecOps action plans, and continuity/decommissioning priorities.`,
      `Recent recorded committee minutes for continuity: ${JSON.stringify(body?.previousMinutes || []).slice(0, 2000)}`,
      `Write all prose fields in ${lang}, using formal executive governance tone suitable for 3-year audit retention under IAGS-01.`,
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: userPrompt,
        system_instruction: buildSystemInstruction(locale, context),
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: COMMITTEE_BRIEF_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty committee brief response from Gemini API.' });
        return;
      }

      res.json({ committeeBrief: JSON.parse(rawText), model: MODEL_ID });
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Feature 4: AI Proactive OT Insights & GMUD Creation Proposals (Assets + SIEM Logs + CVEs)
  const INSIGHTS_GMUD_SCHEMA = {
    type: 'object',
    properties: {
      riskPulseSummary: {
        type: 'string',
        description:
          '2-3 sentence executive synthesis of the current Cyber OT risk posture citing real assets, logs, and CVEs.',
      },
      insights: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            category: {
              type: 'string',
              enum: ['Asset Hardening', 'SIEM Anomaly', 'Vulnerability SLA', 'Compliance Gap'],
            },
            severity: { type: 'string', enum: ['Critical', 'High', 'Medium'] },
            title: { type: 'string' },
            evidenceSummary: { type: 'string' },
            impactedAssets: { type: 'array', items: { type: 'string' } },
            relatedLogIds: { type: 'array', items: { type: 'string' } },
            procedureRef: { type: 'string' },
            recommendedNextStep: { type: 'string' },
          },
          required: [
            'id',
            'category',
            'severity',
            'title',
            'evidenceSummary',
            'impactedAssets',
            'relatedLogIds',
            'procedureRef',
            'recommendedNextStep',
          ],
        },
      },
      gmudProposals: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            proposalCode: { type: 'string', description: 'Suggested GMUD/RDM draft code e.g. GMUD-2026-048.' },
            title: { type: 'string' },
            targetAssetTag: { type: 'string' },
            gmudType: {
              type: 'string',
              enum: ['Standard', 'Normal (OT-CAB)', 'Emergency'],
            },
            creationStrategy: {
              type: 'string',
              description:
                'Concrete guidance on HOW to structure and create this GMUD safely (e.g., phased staging off-line/stand-by, bundled outage, compensating IDMZ rule first).',
            },
            maintenanceWindow: { type: 'string' },
            rtoAlignment: { type: 'string' },
            preRequisites: { type: 'array', items: { type: 'string' } },
            procedureRefs: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'proposalCode',
            'title',
            'targetAssetTag',
            'gmudType',
            'creationStrategy',
            'maintenanceWindow',
            'rtoAlignment',
            'preRequisites',
            'procedureRefs',
          ],
        },
      },
    },
    required: ['riskPulseSummary', 'insights', 'gmudProposals'],
  };

  app.post('/api/ai/insights', async (req: Request, res: Response) => {
    const body = req.body as {
      scopeFilter?: string;
      locale?: string;
      context?: WorkspaceContextPayload;
    };

    const locale = typeof body?.locale === 'string' ? body.locale : 'pt';
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const lang = getLanguageName(locale);
    const scopeFilter =
      typeof body?.scopeFilter === 'string' && body.scopeFilter.trim()
        ? body.scopeFilter.trim()
        : 'All OT Assets & SIEM Logs';

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
      return;
    }

    const userPrompt = [
      `Analyze the live OT workspace snapshot (focus scope: "${scopeFilter}") by cross-referencing OT assets, their 6 security gates, SIEM/Firewall/PAM/PLC logs, open CVEs, action plans, and industrial plant topology.`,
      `Produce:`,
      `1) A sharp executive riskPulseSummary grounded in real asset tags and log IDs.`,
      `2) 4–5 prioritized operational insights correlating asset posture with SIEM logs, vulnerabilities, and IAGS procedures.`,
      `3) 3–4 actionable GMUD (Change Request / RDM) creation proposals explaining *how* the OT team should structure and open each GMUD safely (classification, staging strategy under IAGS-14, compensating controls, maintenance window, plant RTO alignment under IAGS-11, and pre-requisites under IAGS-03/IAGS-09).`,
      `Write all prose fields in ${lang}.`,
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: userPrompt,
        system_instruction: buildSystemInstruction(locale, context),
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: INSIGHTS_GMUD_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty structured insights response from Gemini API.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      res.json({
        insightsReport: {
          generatedAt: new Date().toISOString(),
          ...parsed,
        },
        model: MODEL_ID,
      });
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Feature 5: AI Periodic OT Asset Governance Report & Dispatch (Email Digest / Webhook / Markdown)
  const PERIODIC_REPORT_SCHEMA = {
    type: 'object',
    properties: {
      periodCovered: { type: 'string' },
      complianceHeadline: { type: 'string' },
      executiveBrief: { type: 'string' },
      kpiSnapshot: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            value: { type: 'string' },
            trendNote: { type: 'string' },
          },
          required: ['label', 'value', 'trendNote'],
        },
      },
      assetHighlights: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            assetTag: { type: 'string' },
            statusSummary: { type: 'string' },
            openRisks: { type: 'string' },
            recommendedAction: { type: 'string' },
            procedureRef: { type: 'string' },
          },
          required: ['assetTag', 'statusSummary', 'openRisks', 'recommendedAction', 'procedureRef'],
        },
      },
      upcomingGmuds: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            targetAssetTag: { type: 'string' },
            gmudSummary: { type: 'string' },
            priority: { type: 'string' },
          },
          required: ['targetAssetTag', 'gmudSummary', 'priority'],
        },
      },
      emailSubject: { type: 'string' },
      emailBodyPlainText: {
        type: 'string',
        description: 'Ready-to-send concise plain-text email digest body summarizing the periodic report.',
      },
    },
    required: [
      'periodCovered',
      'complianceHeadline',
      'executiveBrief',
      'kpiSnapshot',
      'assetHighlights',
      'upcomingGmuds',
      'emailSubject',
      'emailBodyPlainText',
    ],
  };

  function isSafeExternalWebhookUrl(rawUrl: string): boolean {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:') return false;
      const host = parsed.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host === '0.0.0.0' ||
        host === '::1' ||
        host.startsWith('127.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.') ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
        host.endsWith('.local') ||
        host.endsWith('.internal')
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  app.post('/api/ai/periodic-report', async (req: Request, res: Response) => {
    const body = req.body as {
      reportTitle?: string;
      cadence?: 'Daily' | 'Weekly' | 'Biweekly' | 'Monthly';
      scopeLabel?: string;
      recipients?: string[];
      webhookUrl?: string;
      locale?: string;
      context?: WorkspaceContextPayload;
    };

    const locale = typeof body?.locale === 'string' ? body.locale : 'pt';
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const lang = getLanguageName(locale);
    const reportTitle =
      typeof body?.reportTitle === 'string' && body.reportTitle.trim()
        ? body.reportTitle.trim()
        : 'Periodic OT Asset Governance Report';
    const cadence = body?.cadence || 'Weekly';
    const scopeLabel = body?.scopeLabel || 'All OT Assets';
    const recipients = Array.isArray(body?.recipients)
      ? body.recipients.filter((r) => typeof r === 'string' && r.trim().length > 0).slice(0, 15)
      : [];
    const webhookUrl = typeof body?.webhookUrl === 'string' ? body.webhookUrl.trim() : '';

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
      return;
    }

    const userPrompt = [
      `Generate a formal periodic OT Asset Governance & Cybersecurity Report titled "${reportTitle}" (Cadence: ${cadence}, Scope: ${scopeLabel}).`,
      `Recipients: ${recipients.length ? recipients.join(', ') : 'OT Governance Committee & Automation Leads'}.`,
      `Consolidate live asset compliance rates, ERP/CMDB sync status, SIEM telemetry coverage, open critical/high CVEs, active SIEM alerts, and upcoming GMUDs needed for the next ${cadence.toLowerCase()} cycle.`,
      `Highlight 4–6 priority assets with concrete status, open risks, recommended actions, and IAGS procedure references, plus 3–4 upcoming GMUDs and a crisp, ready-to-send email digest.`,
      `Write all prose fields in ${lang}.`,
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: userPrompt,
        system_instruction: buildSystemInstruction(locale, context),
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: PERIODIC_REPORT_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty periodic asset report response from Gemini API.' });
        return;
      }

      const generatedReport = {
        reportId: `RPT-${Date.now().toString(36).toUpperCase()}`,
        generatedAt: new Date().toISOString(),
        reportTitle,
        cadence,
        scopeLabel,
        recipients,
        ...(JSON.parse(rawText) as Record<string, unknown>),
      };

      let webhookDelivery: {
        attempted: boolean;
        ok?: boolean;
        statusCode?: number;
        message?: string;
      } = { attempted: false };

      if (webhookUrl) {
        if (!isSafeExternalWebhookUrl(webhookUrl)) {
          webhookDelivery = {
            attempted: true,
            ok: false,
            message: 'Webhook URL must be a public HTTPS endpoint.',
          };
        } else {
          try {
            const hookRes = await fetch(webhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                source: 'IAGS v2.0 Periodic Asset Report',
                report: generatedReport,
              }),
              signal: AbortSignal.timeout(8000),
            });
            webhookDelivery = {
              attempted: true,
              ok: hookRes.ok,
              statusCode: hookRes.status,
              message: hookRes.ok
                ? `Dispatched to webhook (HTTP ${hookRes.status}).`
                : `Webhook responded with HTTP ${hookRes.status}.`,
            };
          } catch (hookErr) {
            webhookDelivery = {
              attempted: true,
              ok: false,
              message:
                hookErr instanceof Error ? hookErr.message : 'Webhook delivery failed.',
            };
          }
        }
      }

      res.json({ report: generatedReport, webhookDelivery, model: MODEL_ID });
    } catch (err) {
      const parsed = extractApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IAGS v2.0 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start IAGS server:', err);
  process.exit(1);
});
