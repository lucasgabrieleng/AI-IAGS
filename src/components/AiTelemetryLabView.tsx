import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  CheckSquare,
  Cpu,
  FileSearch,
  Loader2,
  MessageSquare,
  Radar,
  Search,
  Server,
  Square,
} from 'lucide-react';
import {
  ActionPlanItem,
  AuditRecord,
  OtAsset,
  SecurityGates,
  VulnerabilityItem,
} from '../data/governanceData';
import {
  LOG_CORRELATION_PRESETS,
  LogSeverity,
  LogSourceType,
  OtLogEntry,
} from '../data/otLogsData';
import { useI18n } from '../i18n/I18nContext';
import { AI_UI_STRINGS } from '../i18n/aiStrings';
import { localizeAsset } from '../i18n/dataTranslations';
import {
  buildWorkspaceContextPayload,
  requestStructuredAiAnalysis,
  StructuredAiAnalysis,
} from '../services/aiClient';

interface AiTelemetryLabViewProps {
  assets: OtAsset[];
  vulnerabilities: VulnerabilityItem[];
  actionPlans: ActionPlanItem[];
  audits: AuditRecord[];
  logs: OtLogEntry[];
  initialAssetTag?: string;
  onOpenProcedure: (code: string) => void;
  onHandOffToChat: (prompt: string, focusedAssetTag?: string) => void;
}

const SEVERITY_OPTIONS: LogSeverity[] = ['Critical', 'High', 'Medium', 'Low'];
const SOURCE_OPTIONS: LogSourceType[] = [
  'SIEM',
  'Firewall',
  'PAM',
  'PLC Audit',
  'Endpoint',
  'NTP / Syslog',
];

function getSeverityTextClass(severity: LogSeverity): string {
  switch (severity) {
    case 'Critical':
      return 'text-red-700 dark:text-red-400';
    case 'High':
      return 'text-amber-700 dark:text-amber-400';
    case 'Medium':
      return 'text-sky-700 dark:text-sky-400';
    case 'Low':
      return 'text-emerald-700 dark:text-emerald-400';
  }
}

function getPriorityTextClass(priority: 'Immediate' | 'Short-Term' | 'Planned (CAB)'): string {
  switch (priority) {
    case 'Immediate':
      return 'text-red-700 dark:text-red-400';
    case 'Short-Term':
      return 'text-amber-700 dark:text-amber-400';
    case 'Planned (CAB)':
      return 'text-blue-700 dark:text-sky-400';
  }
}

export const AiTelemetryLabView: React.FC<AiTelemetryLabViewProps> = ({
  assets,
  vulnerabilities,
  actionPlans,
  audits,
  logs,
  initialAssetTag,
  onOpenProcedure,
  onHandOffToChat,
}) => {
  const { locale, trEnum } = useI18n();
  const ai = AI_UI_STRINGS[locale];
  const lab = ai.lab;

  const [mode, setMode] = useState<'logs' | 'asset'>(initialAssetTag ? 'asset' : 'logs');
  const [search, setSearch] = useState('');
  const [assetFilter, setAssetFilter] = useState<string>(initialAssetTag || 'ALL');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | LogSeverity>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | LogSourceType>('ALL');
  const [selectedLogIds, setSelectedLogIds] = useState<string[]>([
    'LOG-001',
    'LOG-002',
    'LOG-003',
    'LOG-004',
  ]);
  const [activePresetId, setActivePresetId] = useState<string | null>('chain-ows-intrusion');
  const [selectedAssetTag, setSelectedAssetTag] = useState<string>(
    initialAssetTag || assets[0]?.tag || 'OWS-OP-012'
  );

  const [analysis, setAnalysis] = useState<StructuredAiAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialAssetTag) return;
    setSelectedAssetTag(initialAssetTag);
    setAssetFilter(initialAssetTag);
    const matchingLogs = logs
      .filter((l) => l.assetTag === initialAssetTag)
      .map((l) => l.id);
    if (matchingLogs.length > 0) {
      setSelectedLogIds(matchingLogs);
      setActivePresetId(null);
    }
  }, [initialAssetTag, logs]);

  const localizedAssets = useMemo(
    () => assets.map((a) => localizeAsset(a, locale)),
    [assets, locale]
  );

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((entry) => {
      if (assetFilter !== 'ALL' && entry.assetTag !== assetFilter) return false;
      if (severityFilter !== 'ALL' && entry.severity !== severityFilter) return false;
      if (sourceFilter !== 'ALL' && entry.sourceType !== sourceFilter) return false;
      if (!q) return true;
      return [
        entry.id,
        entry.assetTag,
        entry.sourceType,
        entry.eventCode,
        entry.protocol,
        entry.actorOrSource,
        entry.message[locale],
        entry.relatedProcedures.join(' '),
        entry.relatedRefs.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [logs, assetFilter, severityFilter, sourceFilter, search, locale]);

  const targetAsset = useMemo(
    () => localizedAssets.find((a) => a.tag === selectedAssetTag) || localizedAssets[0],
    [localizedAssets, selectedAssetTag]
  );

  const countPassedGates = (g: SecurityGates) => Object.values(g).filter(Boolean).length;

  const toggleLogSelection = (logId: string) => {
    setActivePresetId(null);
    setSelectedLogIds((prev) =>
      prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]
    );
  };

  const runLogCorrelation = async (overrideIds?: string[]) => {
    const idsToRun = overrideIds ?? selectedLogIds;
    if (idsToRun.length === 0) return;
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const context = buildWorkspaceContextPayload({
        activeView: 'AI Telemetry & Log Correlation Lab',
        locale,
        selectedLogIds: idsToRun,
        assets,
        vulnerabilities,
        actionPlans,
        audits,
        logs,
      });
      const result = await requestStructuredAiAnalysis({
        mode: 'logs',
        selectedLogIds: idsToRun,
        locale,
        context,
      });
      setAnalysis(result);
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Unable to correlate logs.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runAssetDiagnosis = async (tagToAnalyze?: string) => {
    const assetTag = tagToAnalyze || targetAsset?.tag;
    if (!assetTag) return;
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const context = buildWorkspaceContextPayload({
        activeView: 'AI Deep Asset Diagnostics',
        locale,
        focusedAssetTag: assetTag,
        assets,
        vulnerabilities,
        actionPlans,
        audits,
        logs,
      });
      const result = await requestStructuredAiAnalysis({
        mode: 'asset',
        targetAssetTag: assetTag,
        locale,
        context,
      });
      setAnalysis(result);
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Unable to analyze asset.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPreset = (presetId: string, presetLogIds: string[]) => {
    setActivePresetId(presetId);
    setAssetFilter('ALL');
    setSeverityFilter('ALL');
    setSourceFilter('ALL');
    setSearch('');
    setSelectedLogIds(presetLogIds);
    void runLogCorrelation(presetLogIds);
  };

  const handleOpenLogsInChat = () => {
    const ids = selectedLogIds.join(', ');
    const prompt =
      locale === 'pt'
        ? `Correlacione em detalhes os eventos SIEM selecionados (${ids}), explicando a linha do tempo, causa raiz, impacto operacional nas plantas e as ações obrigatórias segundo as normas IAGS.`
        : locale === 'es'
        ? `Correlacione en detalle los eventos SIEM seleccionados (${ids}), explicando la línea temporal, causa raíz, impacto operacional en las plantas y las acciones obligatorias según las normas IAGS.`
        : `Correlate the selected SIEM events (${ids}) in detail, explaining the attack or fault timeline, root cause, plant operational blast radius, and mandatory actions under IAGS procedures.`;
    onHandOffToChat(prompt);
  };

  const handleFollowUpReportInChat = () => {
    if (!analysis) return;
    const prompt =
      locale === 'pt'
        ? `Com base no relatório "${analysis.title}" (Risco: ${analysis.riskLevel}), ajude-me a preparar o checklist técnico e os critérios de aprovação para o CAB e o SOC Industrial.`
        : locale === 'es'
        ? `Con base en el informe "${analysis.title}" (Riesgo: ${analysis.riskLevel}), ayúdeme a preparar el checklist técnico y los criterios de aprobación para el CAB y el SOC Industrial.`
        : `Based on the diagnostic report "${analysis.title}" (Risk: ${analysis.riskLevel}), help me prepare the technical checklist and approval criteria for the OT-CAB and Industrial SOC.`;
    onHandOffToChat(prompt, mode === 'asset' ? targetAsset?.tag : undefined);
  };

  const assetStats = useMemo(() => {
    if (!targetAsset) {
      return { gates: 0, vulns: 0, logsCount: 0, plans: 0 };
    }
    return {
      gates: countPassedGates(targetAsset.gates),
      vulns: vulnerabilities.filter((v) => v.assetTag === targetAsset.tag).length,
      logsCount: logs.filter((l) => l.assetTag === targetAsset.tag).length,
      plans: actionPlans.filter((p) => p.assetTag === targetAsset.tag).length,
    };
  }, [targetAsset, vulnerabilities, logs, actionPlans]);

  return (
    <div className="space-y-5">
      {/* Header & Mode Switcher */}
      <div className="border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {lab.title}
              </h2>
              <span className="font-mono text-[11px] font-semibold text-blue-700 dark:text-sky-400">
                {ai.versionBadge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{lab.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('logs')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'logs'
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <Radar className="h-3.5 w-3.5" />
              {lab.tabLogs} ({logs.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('asset')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'asset'
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              {lab.tabAssets} ({assets.length})
            </button>
          </div>
        </div>
      </div>

      {/* MODE 1: SIEM LOG CORRELATION */}
      {mode === 'logs' && (
        <div className="space-y-5">
          {/* Correlation Chain Presets */}
          <div className="border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {lab.presetsTitle}
              </h3>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {lab.selectPresetHint}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {LOG_CORRELATION_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => handleSelectPreset(preset.id, preset.logIds)}
                    className={`border p-3.5 text-left transition-colors ${
                      selected
                        ? 'border-blue-600 bg-blue-50/50 dark:border-sky-500 dark:bg-blue-950/30'
                        : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
                      <span className={`font-semibold uppercase ${getSeverityTextClass(preset.severity)}`}>
                        {lab.severityLabels[preset.severity]}
                      </span>
                      <span className="text-slate-500 tabular-nums dark:text-slate-400">
                        {preset.logIds.length} logs · {preset.primaryAssets.join(', ')}
                      </span>
                    </div>
                    <div className="mt-1.5 font-display text-xs font-semibold text-slate-900 dark:text-white">
                      {preset.title[locale]}
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {preset.summary[locale]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Bar + Selectable SIEM Log Table */}
          <div className="border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-200 p-4 dark:border-slate-800">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={lab.searchLogsPlaceholder}
                  className="w-60 border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <select
                value={assetFilter}
                onChange={(e) => setAssetFilter(e.target.value)}
                className="border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="ALL">{lab.allAssetsOption}</option>
                {assets.map((a) => (
                  <option key={a.id} value={a.tag}>
                    {a.tag}
                  </option>
                ))}
              </select>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'ALL' | LogSeverity)}
                className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="ALL">{lab.allSeveritiesOption}</option>
                {SEVERITY_OPTIONS.map((sev) => (
                  <option key={sev} value={sev}>
                    {lab.severityLabels[sev]}
                  </option>
                ))}
              </select>

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value as 'ALL' | LogSourceType)}
                className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="ALL">{lab.allSourcesOption}</option>
                {SOURCE_OPTIONS.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>

              <div className="ml-auto flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-400">
                  {selectedLogIds.length} {lab.selectedCountPrefix}
                </span>
                {selectedLogIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLogIds([]);
                      setActivePresetId(null);
                    }}
                    className="border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {lab.clearSelectionBtn}
                  </button>
                )}
                <button
                  type="button"
                  disabled={selectedLogIds.length === 0 || isAnalyzing}
                  onClick={handleOpenLogsInChat}
                  className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-400"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {lab.openInChatBtn}
                </button>
                <button
                  type="button"
                  disabled={selectedLogIds.length === 0 || isAnalyzing}
                  onClick={() => void runLogCorrelation()}
                  className="inline-flex items-center gap-1.5 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {isAnalyzing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bot className="h-3.5 w-3.5" />
                  )}
                  {lab.correlateSelectedBtn}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                    <th className="w-10 px-3 py-2.5 text-center">#</th>
                    <th className="px-3 py-2.5">{lab.colTimestamp}</th>
                    <th className="px-3 py-2.5">{lab.colAsset}</th>
                    <th className="px-3 py-2.5">{lab.colSource}</th>
                    <th className="px-3 py-2.5">{lab.colSeverity}</th>
                    <th className="px-3 py-2.5">{lab.colEvent}</th>
                    <th className="px-3 py-2.5 text-right">{lab.colProcedures}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400"
                      >
                        {lab.noLogsMatch}
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((entry) => {
                      const checked = selectedLogIds.includes(entry.id);
                      return (
                        <tr
                          key={entry.id}
                          onClick={() => toggleLogSelection(entry.id)}
                          className={`cursor-pointer transition-colors ${
                            checked
                              ? 'bg-blue-50/60 dark:bg-blue-950/35'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="px-3 py-3 text-center">
                            {checked ? (
                              <CheckSquare className="mx-auto h-4 w-4 text-blue-600 dark:text-sky-400" />
                            ) : (
                              <Square className="mx-auto h-4 w-4 text-slate-400 dark:text-slate-600" />
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {entry.id}
                            </div>
                            <div>{entry.timestamp}</div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {entry.assetTag}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-slate-700 dark:text-slate-300">
                            <div className="font-medium">{entry.sourceType}</div>
                            <div className="font-mono text-[10.5px] text-slate-400">
                              {entry.eventCode}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] font-semibold">
                            <span className={getSeverityTextClass(entry.severity)}>
                              {lab.severityLabels[entry.severity]}
                            </span>
                          </td>
                          <td className="min-w-[280px] px-3 py-3">
                            <div className="text-xs leading-snug text-slate-800 dark:text-slate-200">
                              {entry.message[locale]}
                            </div>
                            <div className="mt-1 font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                              {entry.protocol} · {entry.actorOrSource}
                              {entry.relatedRefs.length > 0 && ` · ${entry.relatedRefs.join(', ')}`}
                            </div>
                          </td>
                          <td
                            className="whitespace-nowrap px-3 py-3 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex flex-wrap justify-end gap-1.5 font-mono text-[10.5px]">
                              {entry.relatedProcedures.map((code) => (
                                <button
                                  key={code}
                                  type="button"
                                  onClick={() => onOpenProcedure(code)}
                                  className="font-semibold text-blue-700 hover:underline dark:text-sky-400"
                                >
                                  {code}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: DEEP ASSET DIAGNOSTICS */}
      {mode === 'asset' && targetAsset && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Asset Picker List */}
          <div className="border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 xl:col-span-5">
            <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {lab.selectAssetTitle}
              </h3>
            </div>
            <div className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {localizedAssets.map((a) => {
                const selected = a.tag === targetAsset.tag;
                const passed = countPassedGates(a.gates);
                const logsCount = logs.filter((l) => l.assetTag === a.tag).length;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedAssetTag(a.tag)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                      selected
                        ? 'bg-blue-50/70 dark:bg-blue-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                          {a.tag}
                        </span>
                        <span
                          className={`font-mono text-[10.5px] font-semibold ${
                            a.complianceStatus === 'Conforme'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : a.complianceStatus === 'Incidente SI'
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {trEnum(a.complianceStatus)}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-400">
                        {a.name}
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      <div>{passed}/6 gates</div>
                      <div>{logsCount} logs</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Asset Telemetry Summary & Run Controls */}
          <div className="border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 xl:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-blue-700 dark:text-sky-400">
                  <Server className="h-3.5 w-3.5" />
                  <span className="font-semibold">{targetAsset.tag}</span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {targetAsset.firmwareOrVersion}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {targetAsset.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {targetAsset.siteZone} · {trEnum(targetAsset.assetClass)} ·{' '}
                  {trEnum(targetAsset.phase)} · {targetAsset.owner}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() =>
                    onHandOffToChat(
                      locale === 'pt'
                        ? `Analise em detalhes o ativo ${targetAsset.tag} (${targetAsset.name}), seus gates pendentes, CVEs abertas, logs SIEM vinculados e raio de impacto nas plantas.`
                        : locale === 'es'
                        ? `Analice en detalle el activo ${targetAsset.tag} (${targetAsset.name}), sus puertas pendientes, CVEs abiertas, logs SIEM vinculados y radio de impacto en plantas.`
                        : `Analyze asset ${targetAsset.tag} (${targetAsset.name}) in detail, including pending security gates, linked CVEs, SIEM logs, and plant blast radius.`,
                      targetAsset.tag
                    )
                  }
                  className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-400"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {lab.openInChatBtn}
                </button>
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void runAssetDiagnosis(targetAsset.tag)}
                  className="inline-flex items-center gap-1.5 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {isAnalyzing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bot className="h-3.5 w-3.5" />
                  )}
                  {lab.runAssetAnalysisBtn}
                </button>
              </div>
            </div>

            {/* 4 Key Asset Telemetry KPIs */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.assetSummaryGates}
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {assetStats.gates}/6
                </div>
              </div>
              <div className="border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.assetSummaryVulns}
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
                  {assetStats.vulns}
                </div>
              </div>
              <div className="border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.assetSummaryLogs}
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-blue-700 dark:text-sky-400">
                  {assetStats.logsCount}
                </div>
              </div>
              <div className="border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.assetSummaryPlans}
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {assetStats.plans}
                </div>
              </div>
            </div>

            {/* Linked Logs Preview for Selected Asset */}
            <div className="mt-4">
              <div className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {lab.assetSummaryLogs} · {targetAsset.tag}
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {logs.filter((l) => l.assetTag === targetAsset.tag).length === 0 ? (
                  <div className="px-3.5 py-4 text-xs text-slate-500 dark:text-slate-400">
                    {lab.noLogsMatch}
                  </div>
                ) : (
                  logs
                    .filter((l) => l.assetTag === targetAsset.tag)
                    .map((entry) => (
                      <div key={entry.id} className="px-3.5 py-2.5 text-xs">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {entry.id}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className="tabular-nums text-slate-500 dark:text-slate-400">
                            {entry.timestamp}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className={`font-semibold ${getSeverityTextClass(entry.severity)}`}>
                            {lab.severityLabels[entry.severity]}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {entry.sourceType}
                          </span>
                        </div>
                        <p className="mt-1 leading-snug text-slate-700 dark:text-slate-300">
                          {entry.message[locale]}
                        </p>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STRUCTURED AI DIAGNOSTIC REPORT PANEL */}
      <div className="border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {analysisError && (
          <div className="flex items-start gap-2.5 border-b border-red-200 bg-red-50 px-5 py-3.5 text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <span>{analysisError}</span>
          </div>
        )}

        {isAnalyzing ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-sky-400" />
            <h3 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
              {lab.reportLoadingTitle}
            </h3>
            <p className="mt-1 max-w-lg text-xs text-slate-500 dark:text-slate-400">
              {lab.reportLoadingBody}
            </p>
          </div>
        ) : !analysis ? (
          <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <FileSearch className="h-6 w-6 text-slate-400 dark:text-slate-500" />
            <h3 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
              {lab.reportEmptyTitle}
            </h3>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {lab.reportEmptyBody}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {/* Report Header */}
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {lab.riskLabel}:
                  </span>
                  <span
                    className={`font-bold uppercase ${getSeverityTextClass(analysis.riskLevel)}`}
                  >
                    {lab.severityLabels[analysis.riskLevel] || analysis.riskLevel}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                  {analysis.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleFollowUpReportInChat}
                className="inline-flex shrink-0 items-center gap-1.5 border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-400"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                {lab.followUpChatBtn}
              </button>
            </div>

            {/* Executive Summary + Root Cause */}
            <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-2">
              <div>
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.sectionSummary}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {analysis.executiveSummary}
                </p>
              </div>
              <div>
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.sectionRootCause}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {analysis.rootCauseHypothesis}
                </p>
              </div>
            </div>

            {/* Correlated Findings Timeline */}
            {analysis.correlatedFindings.length > 0 && (
              <div className="p-5">
                <h4 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.sectionTimeline}
                </h4>
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                        <th className="px-3 py-2">{lab.colTimestamp}</th>
                        <th className="px-3 py-2">{lab.colAsset}</th>
                        <th className="px-3 py-2">{lab.colSource}</th>
                        <th className="px-3 py-2">{lab.colEvent}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {analysis.correlatedFindings.map((item, idx) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                            {item.timestamp}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {item.assetTag}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                            {item.source}
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-200">
                            {item.detail}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Blast Radius & Triggered Procedures */}
            <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.sectionBlastRadius}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {analysis.blastRadiusNote}
                </p>
              </div>

              <div className="lg:col-span-7">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.sectionProcedures}
                </h4>
                <div className="mt-2 divide-y divide-slate-100 border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {analysis.triggeredProcedures.map((proc, idx) => (
                    <div
                      key={`${proc.code}-${idx}`}
                      className="flex items-start justify-between gap-3 px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onOpenProcedure(proc.code)}
                          className="inline-flex items-center gap-1 font-mono font-semibold text-blue-700 hover:underline dark:text-sky-400"
                        >
                          {proc.code}
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                        <p className="mt-0.5 text-slate-600 dark:text-slate-300">{proc.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommended Remediation Plan */}
            {analysis.recommendedActions.length > 0 && (
              <div className="p-5">
                <h4 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lab.sectionActions}
                </h4>
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                        <th className="px-3 py-2">
                          {locale === 'pt' ? 'Prioridade / SLA' : locale === 'es' ? 'Prioridad / SLA' : 'Priority / SLA'}
                        </th>
                        <th className="px-3 py-2">
                          {locale === 'pt' ? 'Responsável' : locale === 'es' ? 'Responsable' : 'Owner'}
                        </th>
                        <th className="px-3 py-2">
                          {locale === 'pt' ? 'Ação Recomendada' : locale === 'es' ? 'Acción Recomendada' : 'Recommended Action'}
                        </th>
                        <th className="px-3 py-2 text-right">{lab.colProcedures}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {analysis.recommendedActions.map((act, idx) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] font-semibold">
                            <span className={getPriorityTextClass(act.priority)}>
                              {lab.priorityLabels[act.priority] || act.priority}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                            {act.owner}
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-200">
                            {act.action}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono">
                            <button
                              type="button"
                              onClick={() => onOpenProcedure(act.procedureRef)}
                              className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline dark:text-sky-400"
                            >
                              {act.procedureRef}
                              <ArrowUpRight className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
