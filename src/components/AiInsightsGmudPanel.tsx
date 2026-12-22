import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  GitPullRequestDraft,
  Loader2,
  MessageSquare,
  Plus,
  Radar,
  ShieldAlert,
} from 'lucide-react';
import {
  ActionPlanItem,
  AuditRecord,
  OtAsset,
  VulnerabilityItem,
} from '../data/governanceData';
import { OtLogEntry } from '../data/otLogsData';
import { useI18n } from '../i18n/I18nContext';
import { AI_UI_STRINGS } from '../i18n/aiStrings';
import {
  AiGmudProposal,
  AiInsightsReport,
  buildWorkspaceContextPayload,
  requestAiInsightsAndGmuds,
} from '../services/aiClient';

interface AiInsightsGmudPanelProps {
  assets: OtAsset[];
  filteredAssets: OtAsset[];
  vulnerabilities: VulnerabilityItem[];
  actionPlans: ActionPlanItem[];
  audits: AuditRecord[];
  logs: OtLogEntry[];
  scopeLabel: string;
  onAddActionPlan: (plan: ActionPlanItem) => void;
  onOpenProcedure: (code: string) => void;
  onOpenAssetInLab: (assetTag: string) => void;
  onOpenAssetInSimulator: (assetTag: string) => void;
  onHandOffToChat: (prompt: string, assetTag?: string) => void;
}

export const AiInsightsGmudPanel: React.FC<AiInsightsGmudPanelProps> = ({
  assets,
  filteredAssets,
  vulnerabilities,
  actionPlans,
  audits,
  logs,
  scopeLabel,
  onAddActionPlan,
  onOpenProcedure,
  onOpenAssetInLab,
  onOpenAssetInSimulator,
  onHandOffToChat,
}) => {
  const { locale } = useI18n();
  const s = AI_UI_STRINGS[locale].insightsGmud;

  const [report, setReport] = useState<AiInsightsReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredCodes, setRegisteredCodes] = useState<Record<string, boolean>>({});

  const handleGenerate = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const targetAssets = filteredAssets.length > 0 ? filteredAssets : assets;
      const targetTags = new Set(targetAssets.map((a) => a.tag));
      const relevantLogs = logs.filter((l) => targetTags.has(l.assetTag));

      const context = buildWorkspaceContextPayload({
        activeView: 'Dynamic Cyber OT Dashboard — Proactive Insights & GMUD Engine',
        locale,
        assets: targetAssets,
        vulnerabilities,
        actionPlans,
        audits,
        logs: relevantLogs.length > 0 ? relevantLogs : logs,
      });

      const result = await requestAiInsightsAndGmuds({
        scopeFilter: scopeLabel,
        locale,
        context,
      });
      setReport(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate AI insights and GMUD proposals.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterGmud = (proposal: AiGmudProposal) => {
    if (registeredCodes[proposal.proposalCode]) return;
    const dueDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

    onAddActionPlan({
      id: `pa-gmud-${Date.now()}-${proposal.proposalCode}`,
      code: `PA-${proposal.proposalCode}`,
      title: `[${proposal.gmudType}] ${proposal.title}`,
      originProcedure: proposal.procedureRefs[0] || 'IAGS-03',
      assetTag: proposal.targetAssetTag,
      deviationType: 'Hardening Incompleto',
      rdmCode: proposal.proposalCode,
      owner: 'Engenharia de Automação / OT-CAB',
      dueDate,
      priority: proposal.gmudType === 'Standard' ? 'Média' : 'Alta',
      escalatedToSecOps: proposal.gmudType === 'Emergency',
      status: 'Em Execução (RDM)',
    });

    setRegisteredCodes((prev) => ({ ...prev, [proposal.proposalCode]: true }));
  };

  const severityTextClass = (sev: 'Critical' | 'High' | 'Medium') => {
    if (sev === 'Critical') return 'text-red-700 dark:text-red-400';
    if (sev === 'High') return 'text-amber-700 dark:text-amber-400';
    return 'text-blue-700 dark:text-sky-400';
  };

  const gmudTypeTextClass = (type: AiGmudProposal['gmudType']) => {
    if (type === 'Emergency') return 'text-red-700 dark:text-red-400';
    if (type === 'Normal (OT-CAB)') return 'text-amber-700 dark:text-amber-400';
    return 'text-emerald-700 dark:text-emerald-400';
  };

  return (
    <section className="border border-slate-200/90 bg-white/92 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/88">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            {s.sectionTitle}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {s.sectionSub}
          </p>
        </div>
        <button
          type="button"
          disabled={isLoading}
          onClick={() => void handleGenerate()}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Bot className="h-3.5 w-3.5" />
          )}
          <span>{isLoading ? s.generatingBtn : s.generateBtn}</span>
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2.5 border-b border-red-200 bg-red-50 px-5 py-3 text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-sky-400" />
          <h4 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
            {s.loadingTitle}
          </h4>
          <p className="mt-1 max-w-xl text-xs text-slate-500 dark:text-slate-400">
            {s.loadingSub}
          </p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !report && (
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <ShieldAlert className="h-6 w-6 text-slate-400 dark:text-slate-500" />
          <h4 className="mt-2.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
            {s.emptyTitle}
          </h4>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {s.emptyBody}
          </p>
        </div>
      )}

      {/* Populated Results */}
      {!isLoading && report && (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {/* Executive Risk Pulse */}
          <div className="bg-slate-50/80 px-5 py-4 dark:bg-slate-950/60">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[11px] font-semibold text-blue-700 dark:text-sky-400">
                {s.riskPulseTitle}
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {scopeLabel} · {report.generatedAt.slice(0, 19).replace('T', ' ')} UTC
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {report.riskPulseSummary}
            </p>
          </div>

          {/* 2-Column Split: Insights vs GMUD Creation Proposals */}
          <div className="grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Prioritized Insights from Assets & Logs */}
            <div className="p-5 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white">
                  {s.insightsColTitle}
                </h4>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {report.insights.length}
                </span>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/50">
                {report.insights.map((ins) => (
                  <div key={ins.id} className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono">
                        <span className={`font-semibold ${severityTextClass(ins.severity)}`}>
                          {s.severityLabels[ins.severity]}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-slate-600 dark:text-slate-400">
                          {s.categoryLabels[ins.category]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenProcedure(ins.procedureRef)}
                        className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-blue-700 hover:underline dark:text-sky-400"
                      >
                        {ins.procedureRef}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>

                    <h5 className="mt-1.5 font-display text-xs font-bold text-slate-900 dark:text-white">
                      {ins.title}
                    </h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {ins.evidenceSummary}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                      {ins.impactedAssets.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onOpenAssetInLab(tag)}
                          className="inline-flex items-center gap-1 font-mono font-semibold text-slate-800 hover:text-blue-700 hover:underline dark:text-slate-200 dark:hover:text-sky-400"
                        >
                          <Radar className="h-3 w-3 text-slate-400" />
                          {tag}
                        </button>
                      ))}
                      {ins.relatedLogIds.length > 0 && (
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          {ins.relatedLogIds.join(', ')}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 border-t border-slate-100 pt-2 text-[11.5px] text-slate-700 dark:border-slate-800/80 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {s.nextStepLabel}:{' '}
                      </span>
                      {ins.recommendedNextStep}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Proposed Ways to Structure & Create GMUDs */}
            <div className="p-5 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white">
                  {s.gmudColTitle}
                </h4>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {report.gmudProposals.length}
                </span>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/50">
                {report.gmudProposals.map((prop) => {
                  const isRegistered = Boolean(registeredCodes[prop.proposalCode]);
                  return (
                    <div key={prop.proposalCode} className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-blue-700 dark:text-sky-400">
                            {prop.proposalCode}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className={`font-semibold ${gmudTypeTextClass(prop.gmudType)}`}>
                            {prop.gmudType}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {prop.targetAssetTag}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {prop.procedureRefs.slice(0, 3).map((code) => (
                            <button
                              key={code}
                              type="button"
                              onClick={() => onOpenProcedure(code)}
                              className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline dark:text-sky-400"
                            >
                              {code}
                              <ArrowUpRight className="h-2.5 w-2.5" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <h5 className="mt-1.5 font-display text-xs font-bold text-slate-900 dark:text-white">
                        {prop.title}
                      </h5>

                      <div className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {s.strategyLabel}:{' '}
                        </span>
                        {prop.creationStrategy}
                      </div>

                      <div className="mt-2 grid grid-cols-1 gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 sm:grid-cols-2">
                        <div>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {s.windowLabel}:{' '}
                          </span>
                          <span className="font-mono">{prop.maintenanceWindow}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {s.rtoLabel}:{' '}
                          </span>
                          <span className="font-mono">{prop.rtoAlignment}</span>
                        </div>
                      </div>

                      {prop.preRequisites.length > 0 && (
                        <div className="mt-2.5">
                          <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            {s.prereqLabel}:
                          </div>
                          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11.5px] text-slate-600 dark:text-slate-400">
                            {prop.preRequisites.map((req, idx) => (
                              <li key={idx}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                        <button
                          type="button"
                          disabled={isRegistered}
                          onClick={() => handleRegisterGmud(prop)}
                          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors ${
                            isRegistered
                              ? 'bg-emerald-600'
                              : 'bg-blue-600 hover:bg-blue-700'
                          }`}
                        >
                          {isRegistered ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {s.registeredGmudBtn}
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              {s.registerGmudBtn}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenAssetInSimulator(prop.targetAssetTag)}
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-700 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-300"
                        >
                          <Activity className="h-3.5 w-3.5" />
                          {s.openSimulatorBtn}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onHandOffToChat(
                              locale === 'pt'
                                ? `Detalhe passo a passo como abrir e aprovar a GMUD ${prop.proposalCode} (${prop.title}) para o ativo ${prop.targetAssetTag}, incluindo evidências de homologação IAGS-14, janela PAM IAGS-09 e rollback IAGS-11.`
                                : locale === 'es'
                                ? `Detalle paso a paso cómo abrir y aprobar la GMUD ${prop.proposalCode} (${prop.title}) para el activo ${prop.targetAssetTag}, incluyendo homologación IAGS-14, ventana PAM IAGS-09 y rollback IAGS-11.`
                                : `Detail step by step how to structure and submit GMUD ${prop.proposalCode} (${prop.title}) for asset ${prop.targetAssetTag}, covering IAGS-14 staging evidence, IAGS-09 PAM window, and IAGS-11 rollback.`,
                              prop.targetAssetTag
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-500"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          {s.deepDiveChatBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
