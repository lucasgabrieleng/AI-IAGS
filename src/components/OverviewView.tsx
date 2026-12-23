import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  Layers,
  Loader2,
  Plus,
  Radar,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ActionPlanItem,
  ASSET_CLASSES,
  AuditRecord,
  CommitteeMinute,
  OtAsset,
  VulnerabilityItem,
} from '../data/governanceData';
import { OtLogEntry } from '../data/otLogsData';
import { ALL_PROCEDURES, GOVERNANCE_DOMAINS } from '../data/procedures';
import { useI18n } from '../i18n/I18nContext';
import { AI_UI_STRINGS } from '../i18n/aiStrings';
import { localizeAsset, localizeMinutes } from '../i18n/dataTranslations';
import {
  AiCommitteeBrief,
  buildWorkspaceContextPayload,
  committeeBriefToMarkdown,
  requestAiCommitteeBrief,
} from '../services/aiClient';
import { CyberOtHeroFrame } from './CyberOtBackdrop';
import { AiInsightsGmudPanel } from './AiInsightsGmudPanel';
import { DynamicDashboardCharts } from './DynamicDashboardCharts';
import { PeriodicReportsPanel } from './PeriodicReportsPanel';

export type DashboardLens = 'all' | 'insights' | 'reports' | 'analytics';

interface OverviewViewProps {
  assets: OtAsset[];
  vulnerabilities: VulnerabilityItem[];
  actionPlans: ActionPlanItem[];
  audits: AuditRecord[];
  logs: OtLogEntry[];
  minutes: CommitteeMinute[];
  isDark: boolean;
  initialLens?: DashboardLens;
  onAddMinute: (minute: CommitteeMinute) => void;
  onAddActionPlan: (plan: ActionPlanItem) => void;
  onOpenProcedure: (code: string) => void;
  onOpenAssetInLab: (assetTag: string) => void;
  onOpenAssetInSimulator: (assetTag: string) => void;
  onAnalyzeAssetWithAi: (assetTag: string) => void;
  onHandOffToChat: (prompt: string, assetTag?: string) => void;
  onNavigate: (
    tab: 'overview' | 'studio' | 'simulator' | 'assets' | 'ai-lab' | 'compliance' | 'governance'
  ) => void;
}

type PurdueLayerKey = 'L35' | 'L3' | 'L2' | 'L1';

function mapAssetToPurdueLayer(asset: OtAsset): PurdueLayerKey {
  const cls = asset.assetClass.toLowerCase();
  const tag = asset.tag.toUpperCase();
  if (cls.includes('rede') || tag.startsWith('FW-') || tag.startsWith('SW-')) return 'L35';
  if (cls.includes('servidor') || cls.includes('scada') || tag.startsWith('SCADA') || tag.startsWith('HIST')) {
    return 'L3';
  }
  if (cls.includes('ihm') || cls.includes('esta') || tag.startsWith('IHM') || tag.startsWith('OWS') || tag.startsWith('EWS')) {
    return 'L2';
  }
  return 'L1';
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  assets,
  vulnerabilities,
  actionPlans,
  audits,
  logs,
  minutes,
  isDark,
  initialLens,
  onAddMinute,
  onAddActionPlan,
  onOpenProcedure,
  onOpenAssetInLab,
  onOpenAssetInSimulator,
  onAnalyzeAssetWithAi,
  onHandOffToChat,
  onNavigate,
}) => {
  const { locale, t, trEnum } = useI18n();
  const ai = AI_UI_STRINGS[locale];
  const commStrings = ai.committee;
  const dashV2 = ai.dashboardV2;

  const [activeLens, setActiveLens] = useState<DashboardLens>(initialLens || 'all');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'NON_COMPLIANT' | 'COMPLIANT'>('ALL');
  const [selectedAssetTag, setSelectedAssetTag] = useState<string>(assets[0]?.tag || 'SCADA-SRV-01');

  const [showMinuteModal, setShowMinuteModal] = useState(false);
  const [quarter, setQuarter] = useState(t.overview.modalQuarterDefault);
  const [participants, setParticipants] = useState('14');
  const [summary, setSummary] = useState('');
  const [decision, setDecision] = useState('');

  const [committeeBrief, setCommitteeBrief] = useState<AiCommitteeBrief | null>(null);
  const [isDraftingBrief, setIsDraftingBrief] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);
  const [briefSaved, setBriefSaved] = useState(false);

  useEffect(() => {
    if (initialLens) {
      setActiveLens(initialLens);
    }
  }, [initialLens]);

  const localizedMinutes = useMemo(() => localizeMinutes(minutes, locale), [minutes, locale]);

  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      if (classFilter !== 'ALL' && a.assetClass !== classFilter) return false;
      if (statusFilter === 'COMPLIANT' && a.complianceStatus !== 'Conforme') return false;
      if (statusFilter === 'NON_COMPLIANT' && a.complianceStatus === 'Conforme') return false;
      return true;
    });
  }, [assets, classFilter, statusFilter]);

  const activeScopeLabel = useMemo(() => {
    const classPart = classFilter === 'ALL' ? dashV2.filterAllClasses : trEnum(classFilter);
    const statusPart =
      statusFilter === 'ALL'
        ? dashV2.filterAllStatus
        : statusFilter === 'COMPLIANT'
        ? dashV2.filterCompliant
        : dashV2.filterNonCompliant;
    return `${classPart} · ${statusPart}`;
  }, [classFilter, statusFilter, dashV2, trEnum]);

  const purdueGroups = useMemo(() => {
    const groups: Record<PurdueLayerKey, OtAsset[]> = {
      L35: [],
      L3: [],
      L2: [],
      L1: [],
    };
    for (const a of filteredAssets) {
      groups[mapAssetToPurdueLayer(a)].push(a);
    }
    return groups;
  }, [filteredAssets]);

  const selectedAsset = useMemo(() => {
    const found =
      filteredAssets.find((a) => a.tag === selectedAssetTag) ||
      filteredAssets[0] ||
      assets[0] ||
      null;
    return found ? localizeAsset(found, locale) : null;
  }, [filteredAssets, assets, selectedAssetTag, locale]);

  const selectedAssetVulns = useMemo(() => {
    if (!selectedAsset) return [];
    return vulnerabilities.filter(
      (v) => v.assetTag === selectedAsset.tag && v.treatmentStep !== 'Mitigado / Concluído'
    );
  }, [selectedAsset, vulnerabilities]);

  const selectedAssetLogs = useMemo(() => {
    if (!selectedAsset) return [];
    return logs.filter((l) => l.assetTag === selectedAsset.tag).slice(0, 4);
  }, [selectedAsset, logs]);

  const metrics = useMemo(() => {
    const scope = filteredAssets.length > 0 ? filteredAssets : assets;
    const scopeTags = new Set(scope.map((a) => a.tag));
    const compliantAssets = scope.filter((a) => a.complianceStatus === 'Conforme').length;
    const complianceRate = scope.length ? Math.round((compliantAssets / scope.length) * 100) : 0;
    const pgaSynced = scope.filter((a) => a.inPga && a.gates.erpAndCmdbSynced).length;
    const openHighVulns = vulnerabilities.filter(
      (v) =>
        scopeTags.has(v.assetTag) &&
        (v.severity === 'Crítica' || v.severity === 'Alta') &&
        v.treatmentStep !== 'Mitigado / Concluído'
    ).length;
    const criticalLogs = logs.filter(
      (l) => scopeTags.has(l.assetTag) && (l.severity === 'Critical' || l.severity === 'High')
    ).length;
    const openActions = actionPlans.filter((p) => p.status !== 'Concluído').length;
    const secOpsEscalations = actionPlans.filter(
      (p) => p.escalatedToSecOps && p.status !== 'Concluído'
    ).length;

    return {
      scopeCount: scope.length,
      compliantAssets,
      complianceRate,
      pgaSynced,
      openHighVulns,
      criticalLogs,
      openActions,
      secOpsEscalations,
    };
  }, [assets, filteredAssets, vulnerabilities, actionPlans, logs]);

  const classBreakdown = useMemo(() => {
    const statusScoped = assets.filter((a) => {
      if (statusFilter === 'COMPLIANT' && a.complianceStatus !== 'Conforme') return false;
      if (statusFilter === 'NON_COMPLIANT' && a.complianceStatus === 'Conforme') return false;
      return true;
    });
    const source = statusScoped.length > 0 ? statusScoped : assets;
    return ASSET_CLASSES.map((cls) => {
      const items = source.filter((a) => a.assetClass === cls);
      const ok = items.filter((a) => a.complianceStatus === 'Conforme').length;
      const synced = items.filter((a) => a.gates.erpAndCmdbSynced).length;
      const siem = items.filter((a) => a.gates.siemLogsEnabled).length;
      return {
        assetClass: cls,
        total: items.length,
        compliant: ok,
        synced,
        siem,
        pct: items.length ? Math.round((ok / items.length) * 100) : 0,
      };
    }).filter((row) => row.total > 0);
  }, [assets, statusFilter]);

  const handleSaveMinute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const year = today.slice(0, 4);
    const nextSeq = `${year}/${String(minutes.length + 1).padStart(2, '0')}`;
    const retentionYear = Number(year) + 3;

    onAddMinute({
      id: `ata-${Date.now()}`,
      sequence: nextSeq,
      date: today,
      quarter: quarter.trim() || t.overview.modalQuarterDefault,
      participantsCount: Math.max(1, Number(participants) || 10),
      summary: summary.trim(),
      keyDecisions: decision.trim()
        ? decision
            .split('\n')
            .map((d) => d.trim())
            .filter(Boolean)
        : [t.overview.modalDefaultDecision],
      retentionUntil: `${retentionYear}-${today.slice(5)} ${t.overview.retentionSuffix}`,
    });

    setSummary('');
    setDecision('');
    setShowMinuteModal(false);
  };

  const handleDraftCommitteeBrief = async () => {
    if (isDraftingBrief) return;
    setIsDraftingBrief(true);
    setBriefError(null);
    setBriefSaved(false);
    try {
      const context = buildWorkspaceContextPayload({
        activeView: 'Executive Dashboard & Committee Governance',
        locale,
        assets,
        vulnerabilities,
        actionPlans,
        audits,
        logs,
      });
      const brief = await requestAiCommitteeBrief({
        quarterHint: t.overview.modalQuarterDefault,
        previousMinutes: localizedMinutes.slice(0, 3).map((m) => ({
          sequence: m.sequence,
          quarter: m.quarter,
          summary: m.summary,
        })),
        locale,
        context,
      });
      setCommitteeBrief(brief);
    } catch (err) {
      setBriefError(
        err instanceof Error ? err.message : 'Unable to generate executive committee brief.'
      );
    } finally {
      setIsDraftingBrief(false);
    }
  };

  const handleSaveBriefAsMinute = () => {
    if (!committeeBrief || briefSaved) return;
    const today = new Date().toISOString().slice(0, 10);
    const year = today.slice(0, 4);
    const nextSeq = `${year}/${String(minutes.length + 1).padStart(2, '0')}`;
    const retentionYear = Number(year) + 3;

    onAddMinute({
      id: `ata-ai-${Date.now()}`,
      sequence: nextSeq,
      date: today,
      quarter: committeeBrief.quarterLabel || t.overview.modalQuarterDefault,
      participantsCount: 14,
      summary: committeeBrief.executiveSummary,
      keyDecisions: committeeBrief.keyDecisions,
      retentionUntil: `${retentionYear}-${today.slice(5)} ${t.overview.retentionSuffix}`,
    });
    setBriefSaved(true);
  };

  const handleExportBriefMd = () => {
    if (!committeeBrief) return;
    const blob = new Blob([committeeBriefToMarkdown(committeeBrief)], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IAGS-Committee-Brief-${committeeBrief.quarterLabel.replace(/[^a-z0-9]+/gi, '-')}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilter = classFilter !== 'ALL' || statusFilter !== 'ALL';

  const layerLabels: { key: PurdueLayerKey; label: string }[] = [
    { key: 'L35', label: dashV2.purdueLayer35 },
    { key: 'L3', label: dashV2.purdueLayer3 },
    { key: 'L2', label: dashV2.purdueLayer2 },
    { key: 'L1', label: dashV2.purdueLayer1 },
  ];

  const lensTabs: { id: DashboardLens; label: string }[] = [
    { id: 'all', label: dashV2.lensOverview },
    { id: 'insights', label: dashV2.lensInsightsGmud },
    { id: 'reports', label: dashV2.lensPeriodicReports },
    { id: 'analytics', label: dashV2.lensAnalyticsCommittee },
  ];

  return (
    <div className="space-y-6">
      {/* v2.0 Asymmetric Cyber OT Command Deck: Hero Showcase (8 cols) + 2x2 Live Telemetry Grid (4 cols) */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <CyberOtHeroFrame isDark={isDark} className="h-full">
            <div className="flex h-full flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="font-mono text-[11px] font-semibold text-teal-700 dark:text-cyan-400">
                  {dashV2.heroEyebrow}
                </div>
                <h2 className="mt-1.5 max-w-xl font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  {dashV2.heroTitle}
                </h2>
                <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                  {dashV2.heroSubtitle}
                </p>

                {/* Interactive Dashboard Lens Switcher (strict single-line tabs) */}
                <div
                  role="tablist"
                  className="mt-4 inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-slate-300/80 bg-white/85 p-1 backdrop-blur-md dark:border-cyan-500/25 dark:bg-slate-950/80"
                >
                  {lensTabs.map((tab) => {
                    const active = activeLens === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveLens(tab.id)}
                        className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                            : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Dynamic Filter Bar */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-300/70 pt-3.5 dark:border-cyan-500/20">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slate-600 dark:text-slate-300">
                    <Filter className="h-3.5 w-3.5 text-teal-700 dark:text-cyan-400" />
                    {filteredAssets.length}/{assets.length} OT
                  </span>

                  <select
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    aria-label={dashV2.filterAllClasses}
                    className="rounded-lg border border-slate-300 bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100 dark:focus:border-cyan-400"
                  >
                    <option value="ALL">{dashV2.filterAllClasses}</option>
                    {ASSET_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        {trEnum(cls)}
                      </option>
                    ))}
                  </select>

                  <div className="inline-flex rounded-lg border border-slate-300 bg-white/95 p-0.5 dark:border-slate-700 dark:bg-slate-900/95">
                    {(
                      [
                        { id: 'ALL', label: dashV2.filterAllStatus },
                        { id: 'NON_COMPLIANT', label: dashV2.filterNonCompliant },
                        { id: 'COMPLIANT', label: dashV2.filterCompliant },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setStatusFilter(opt.id)}
                        className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          statusFilter === opt.id
                            ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setClassFilter('ALL');
                        setStatusFilter('ALL');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-cyan-400"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {dashV2.resetFilters}
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-700 tabular-nums dark:text-slate-300">
                  <span>SIEM High/Crit: {metrics.criticalLogs}</span>
                  <span className="text-slate-400 dark:text-slate-600">·</span>
                  <span>ERP/CMDB: {metrics.pgaSynced}/{metrics.scopeCount}</span>
                </div>
              </div>
            </div>
          </CyberOtHeroFrame>
        </div>

        {/* Right 2x2 Frosted Telemetry KPI Deck */}
        <div className="grid grid-cols-2 gap-3 xl:col-span-4">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="flex flex-col justify-between rounded-xl border border-slate-300/80 bg-white/80 p-4 text-left backdrop-blur-xl transition-colors hover:border-teal-600 dark:border-cyan-500/20 dark:bg-[#081322]/78 dark:hover:border-cyan-400"
          >
            <div className="flex items-start justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium leading-tight">{t.overview.kpiNormsTitle}</span>
              <FileText className="h-4 w-4 shrink-0 text-teal-700 dark:text-cyan-400" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {ALL_PROCEDURES.length}
              </span>
              <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                {t.overview.kpiNormsBadge}
              </span>
            </div>
            <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              {GOVERNANCE_DOMAINS.length} {t.overview.kpiNormsFooter}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('assets')}
            className="flex flex-col justify-between rounded-xl border border-slate-300/80 bg-white/80 p-4 text-left backdrop-blur-xl transition-colors hover:border-teal-600 dark:border-cyan-500/20 dark:bg-[#081322]/78 dark:hover:border-cyan-400"
          >
            <div className="flex items-start justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium leading-tight">{t.overview.kpiAssetsTitle}</span>
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700 dark:text-cyan-400" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {metrics.complianceRate}%
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {metrics.compliantAssets}/{metrics.scopeCount}
              </span>
            </div>
            <p className="text-[11px] leading-snug text-slate-500 tabular-nums dark:text-slate-400">
              {metrics.pgaSynced}/{metrics.scopeCount} {t.overview.kpiAssetsSynced}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('compliance')}
            className="flex flex-col justify-between rounded-xl border border-slate-300/80 bg-white/80 p-4 text-left backdrop-blur-xl transition-colors hover:border-teal-600 dark:border-cyan-500/20 dark:bg-[#081322]/78 dark:hover:border-cyan-400"
          >
            <div className="flex items-start justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium leading-tight">{t.overview.kpiVulnsTitle}</span>
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {metrics.openHighVulns}
              </span>
              <span className="font-mono text-[11px] text-amber-700 dark:text-amber-400">
                {t.overview.kpiVulnsBadge}
              </span>
            </div>
            <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              {t.overview.kpiVulnsFooter}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ai-lab')}
            className="flex flex-col justify-between rounded-xl border border-slate-300/80 bg-white/80 p-4 text-left backdrop-blur-xl transition-colors hover:border-teal-600 dark:border-cyan-500/20 dark:bg-[#081322]/78 dark:hover:border-cyan-400"
          >
            <div className="flex items-start justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium leading-tight">{t.overview.kpiActionsTitle}</span>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {metrics.openActions}
              </span>
              <span className="font-mono text-[11px] text-red-700 tabular-nums dark:text-red-400">
                {metrics.secOpsEscalations} {t.overview.kpiActionsEscalated}
              </span>
            </div>
            <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              {t.overview.kpiActionsFooter}
            </p>
          </button>
        </div>
      </div>

      {/* Dynamic Interactive Charts Suite (Reactive to Filters & Cross-Filterable) */}
      {(activeLens === 'all' || activeLens === 'analytics') && (
        <DynamicDashboardCharts
          assets={assets}
          filteredAssets={filteredAssets}
          vulnerabilities={vulnerabilities}
          logs={logs}
          classBreakdown={classBreakdown}
          classFilter={classFilter}
          statusFilter={statusFilter}
          isDark={isDark}
          onSelectClassFilter={setClassFilter}
          onSelectStatusFilter={setStatusFilter}
          onNavigate={onNavigate}
        />
      )}

      {/* Live Purdue Layer OT Security Posture Interactive Map (shown in Dynamic Overview) */}
      {activeLens === 'all' && (
        <section className="overflow-hidden rounded-xl border border-slate-300/80 bg-white/80 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78">
          <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {dashV2.purdueTitle}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {dashV2.purdueSub}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              <Layers className="h-3.5 w-3.5" />
              <span>ISA-95 / Purdue Model</span>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Interactive Purdue Layers */}
            <div className="divide-y divide-slate-200 dark:divide-slate-800 lg:col-span-7">
              {layerLabels.map((layer) => {
                const layerAssets = purdueGroups[layer.key];
                return (
                  <div key={layer.key} className="p-4">
                    <div className="mb-2.5 flex items-center justify-between text-[11px] font-mono">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {layer.label}
                      </span>
                      <span className="text-slate-400 tabular-nums">{layerAssets.length}</span>
                    </div>

                    {layerAssets.length === 0 ? (
                      <div className="text-xs text-slate-400 dark:text-slate-500">—</div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                        {layerAssets.map((asset) => {
                          const gateCount = Object.values(asset.gates).filter(Boolean).length;
                          const assetCves = vulnerabilities.filter(
                            (v) =>
                              v.assetTag === asset.tag &&
                              v.treatmentStep !== 'Mitigado / Concluído'
                          ).length;
                          const isSelected = selectedAsset?.tag === asset.tag;
                          const statusColor =
                            asset.complianceStatus === 'Conforme'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : asset.complianceStatus === 'Incidente SI'
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-amber-700 dark:text-amber-400';

                          return (
                            <button
                              key={asset.id}
                              type="button"
                              onClick={() => setSelectedAssetTag(asset.tag)}
                              className={`border p-2.5 text-left transition-colors ${
                                isSelected
                                  ? 'border-blue-600 bg-blue-50/70 dark:border-sky-400 dark:bg-sky-950/40'
                                  : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-600'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 font-mono text-[11px]">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {asset.tag}
                                </span>
                                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                                  {gateCount}/6
                                </span>
                              </div>
                              <div className="mt-1 truncate text-[11px] text-slate-600 dark:text-slate-300">
                                {trEnum(asset.assetClass)}
                              </div>
                              <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-mono">
                                <span className={`font-semibold ${statusColor}`}>
                                  {trEnum(asset.complianceStatus)}
                                </span>
                                {assetCves > 0 && (
                                  <span className="text-amber-700 tabular-nums dark:text-amber-400">
                                    {assetCves} CVE
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right: Selected Asset Telemetry Snapshot */}
            <div className="bg-slate-50/70 p-5 dark:bg-slate-950/50 lg:col-span-5">
              <div className="font-mono text-[10.5px] font-semibold text-blue-700 dark:text-sky-400">
                {dashV2.purdueSelectedAsset}
              </div>

              {!selectedAsset ? (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  {dashV2.purdueSelectHint}
                </p>
              ) : (
                <div className="mt-2.5 space-y-4">
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-mono text-base font-bold text-slate-900 dark:text-white">
                        {selectedAsset.tag}
                      </h4>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {selectedAsset.siteZone}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {selectedAsset.name} · {selectedAsset.firmwareOrVersion} · {trEnum(selectedAsset.assetClass)}
                    </p>
                  </div>

                  {/* Quick Metrics */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {dashV2.purdueGatesPassed}
                      </div>
                      <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                        {Object.values(selectedAsset.gates).filter(Boolean).length}/6
                      </div>
                    </div>
                    <div className="border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {dashV2.purdueOpenCves}
                      </div>
                      <div className="mt-1 font-mono text-lg font-bold text-amber-700 tabular-nums dark:text-amber-400">
                        {selectedAssetVulns.length}
                      </div>
                    </div>
                  </div>

                  {/* Recent Logs for Selected Asset */}
                  <div>
                    <div className="mb-1.5 font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                      {dashV2.purdueRecentLogs}
                    </div>
                    {selectedAssetLogs.length === 0 ? (
                      <div className="border border-slate-200 bg-white p-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                        {dashV2.purdueNoLogs}
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                        {selectedAssetLogs.map((log) => (
                          <div key={log.id} className="p-2.5 text-xs">
                            <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
                              <span
                                className={`font-semibold ${
                                  log.severity === 'Critical'
                                    ? 'text-red-700 dark:text-red-400'
                                    : log.severity === 'High'
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : 'text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                {log.id} · {log.sourceType} · {log.severity}
                              </span>
                              <span className="text-slate-400 tabular-nums">
                                {log.timestamp.slice(11, 19)}
                              </span>
                            </div>
                            <p className="mt-1 text-[11.5px] leading-snug text-slate-700 dark:text-slate-300">
                              {log.message[locale]}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Direct Rapid Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onAnalyzeAssetWithAi(selectedAsset.tag)}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      {dashV2.purdueAskAi}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAssetInSimulator(selectedAsset.tag)}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:text-sky-300"
                    >
                      <Activity className="h-3.5 w-3.5" />
                      {dashV2.purdueOpenSimulator}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAssetInLab(selectedAsset.tag)}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-500"
                    >
                      <Radar className="h-3.5 w-3.5" />
                      {dashV2.purdueOpenLab}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Proactive AI Insights (Assets & Logs) + GMUD Creation Proposals */}
      {(activeLens === 'all' || activeLens === 'insights') && (
        <AiInsightsGmudPanel
          assets={assets}
          filteredAssets={filteredAssets}
          vulnerabilities={vulnerabilities}
          actionPlans={actionPlans}
          audits={audits}
          logs={logs}
          scopeLabel={activeScopeLabel}
          onAddActionPlan={onAddActionPlan}
          onOpenProcedure={onOpenProcedure}
          onOpenAssetInLab={onOpenAssetInLab}
          onOpenAssetInSimulator={onOpenAssetInSimulator}
          onHandOffToChat={onHandOffToChat}
        />
      )}

      {/* AI Periodic OT Asset Reports & Dispatch Scheduler */}
      {(activeLens === 'all' || activeLens === 'reports') && (
        <PeriodicReportsPanel
          assets={assets}
          vulnerabilities={vulnerabilities}
          actionPlans={actionPlans}
          audits={audits}
          logs={logs}
          onOpenProcedure={onOpenProcedure}
        />
      )}

      {/* Quarterly IAGS Committee Minutes + AI Executive Minute Synthesizer */}
      {(activeLens === 'all' || activeLens === 'analytics') && (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-300/80 bg-white/80 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  {t.overview.minutesTitle}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t.overview.minutesSub}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isDraftingBrief}
                  onClick={() => void handleDraftCommitteeBrief()}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-blue-600 hover:text-blue-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:text-sky-400"
                >
                  {isDraftingBrief ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bot className="h-3.5 w-3.5" />
                  )}
                  {isDraftingBrief ? commStrings.draftingBtn : commStrings.draftBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuarter(t.overview.modalQuarterDefault);
                    setShowMinuteModal(true);
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.overview.registerMinute}
                </button>
              </div>
            </div>

            {/* AI Synthesized Executive Committee Briefing & Formal Minute Draft */}
            {(isDraftingBrief || briefError || committeeBrief) && (
              <div className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60">
                {briefError && (
                  <div className="flex items-start gap-2.5 border-b border-red-200 bg-red-50 px-5 py-3 text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                    <span>{briefError}</span>
                  </div>
                )}

                {isDraftingBrief ? (
                  <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-sky-400" />
                    <h4 className="mt-2.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {commStrings.loadingTitle}
                    </h4>
                    <p className="mt-1 max-w-xl text-xs text-slate-500 dark:text-slate-400">
                      {commStrings.loadingSub}
                    </p>
                  </div>
                ) : (
                  committeeBrief && (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      <div className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="font-mono text-[11px] font-semibold text-blue-700 dark:text-sky-400">
                            {committeeBrief.quarterLabel} · IAGS-01
                          </div>
                          <h4 className="mt-0.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                            {commStrings.panelTitle}
                          </h4>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleExportBriefMd}
                            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {commStrings.exportMdBtn}
                          </button>
                          <button
                            type="button"
                            disabled={briefSaved}
                            onClick={handleSaveBriefAsMinute}
                            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                              briefSaved
                                ? 'bg-emerald-600'
                                : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                          >
                            {briefSaved ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {commStrings.savedMinuteBtn}
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                {commStrings.saveMinuteBtn}
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setCommitteeBrief(null)}
                            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                            {commStrings.closeBtn}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 px-5 py-4 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {commStrings.summaryTitle}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                            {committeeBrief.executiveSummary}
                          </p>
                        </div>

                        <div className="lg:col-span-7">
                          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {commStrings.decisionsTitle}
                          </div>
                          <ol className="mt-1.5 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                            {committeeBrief.keyDecisions.map((dec, idx) => (
                              <li key={idx}>{dec}</li>
                            ))}
                          </ol>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 px-5 py-4 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                          <div className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {commStrings.agendaTitle}
                          </div>
                          <div className="overflow-x-auto border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                                  <th className="px-3 py-2">{commStrings.colTopic}</th>
                                  <th className="px-3 py-2">{commStrings.colEvidence}</th>
                                  <th className="px-3 py-2 text-right">
                                    {commStrings.colProcedure}
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {committeeBrief.agendaHighlights.map((item, idx) => (
                                  <tr key={idx}>
                                    <td className="px-3 py-2 font-semibold text-slate-900 dark:text-slate-100">
                                      {item.topic}
                                    </td>
                                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                                      {item.metricOrEvidence}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2 text-right font-mono">
                                      <button
                                        type="button"
                                        onClick={() => onOpenProcedure(item.procedureRef)}
                                        className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline dark:text-sky-400"
                                      >
                                        {item.procedureRef}
                                        <ArrowUpRight className="h-3 w-3" />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="lg:col-span-5">
                          <div className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {commStrings.risksTitle}
                          </div>
                          <div className="overflow-x-auto border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                                  <th className="px-3 py-2">{commStrings.colRisk}</th>
                                  <th className="px-3 py-2">{commStrings.colOwner}</th>
                                  <th className="px-3 py-2 text-right">{commStrings.colTarget}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {committeeBrief.risksRequiringSignOff.map((rk, idx) => (
                                  <tr key={idx}>
                                    <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                                      <div>{rk.riskTitle}</div>
                                      <button
                                        type="button"
                                        onClick={() => onOpenProcedure(rk.procedureRef)}
                                        className="mt-0.5 inline-flex items-center gap-0.5 font-mono text-[10.5px] font-semibold text-blue-700 hover:underline dark:text-sky-400"
                                      >
                                        {rk.procedureRef}
                                        <ArrowUpRight className="h-2.5 w-2.5" />
                                      </button>
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2 text-slate-600 dark:text-slate-300">
                                      {rk.owner}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2 text-right font-mono text-[11px] tabular-nums text-amber-700 dark:text-amber-400">
                                      {rk.targetDeadline}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {localizedMinutes.map((min) => (
                <div key={min.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-blue-700 dark:text-sky-400">
                        {t.overview.minutePrefix} {min.sequence}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {min.quarter}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="inline-flex items-center gap-1 font-mono text-slate-500 tabular-nums dark:text-slate-400">
                        <Calendar className="h-3 w-3" />
                        {min.date}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="text-slate-500 tabular-nums dark:text-slate-400">
                        {min.participantsCount} {t.overview.participantsWord}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {t.overview.retentionPrefix} {min.retentionUntil}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {min.summary}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-400">
                    {min.keyDecisions.map((dec, idx) => (
                      <li key={idx}>{dec}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Modal: Register New Committee Minute */}
      {showMinuteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {t.overview.modalTitle}
              </h4>
              <button
                type="button"
                onClick={() => setShowMinuteModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMinute} className="space-y-4 p-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.overview.modalQuarter}
                  </label>
                  <input
                    type="text"
                    required
                    value={quarter}
                    onChange={(e) => setQuarter(e.target.value)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.overview.modalParticipants}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={participants}
                    onChange={(e) => setParticipants(e.target.value)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.overview.modalSummary}
                </label>
                <textarea
                  rows={3}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder={t.overview.modalSummaryPlaceholder}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.overview.modalDecisions}
                </label>
                <textarea
                  rows={3}
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                  placeholder={t.overview.modalDecisionsPlaceholder}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowMinuteModal(false)}
                  className="border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {t.overview.modalCancel}
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {t.overview.modalSave}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
