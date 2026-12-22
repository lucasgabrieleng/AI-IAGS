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
