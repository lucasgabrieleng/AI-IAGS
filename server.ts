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
