import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarClock,
  Check,
  Copy,
  Download,
  FileCode2,
  Loader2,
  Mail,
  Pause,
  Play,
  Plus,
  Send,
  Trash2,
  X,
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
  buildWorkspaceContextPayload,
  DispatchedReportRecord,
  periodicReportToHtml,
  periodicReportToMarkdown,
  PeriodicReportSchedule,
  ReportCadence,
  requestAiPeriodicReport,
} from '../services/aiClient';

interface PeriodicReportsPanelProps {
  assets: OtAsset[];
  vulnerabilities: VulnerabilityItem[];
  actionPlans: ActionPlanItem[];
  audits: AuditRecord[];
  logs: OtLogEntry[];
  onOpenProcedure: (code: string) => void;
}

const SCHEDULES_STORAGE_KEY = 'iags-v2-periodic-report-schedules';
const HISTORY_STORAGE_KEY = 'iags-v2-periodic-report-history';

function computeNextRunIso(cadence: ReportCadence, timeUtc: string): string {
  const now = new Date();
  const [hh, mm] = (timeUtc || '08:00').split(':').map((n) => Number(n) || 0);
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hh, mm, 0)
  );

  const daysToAdd =
    cadence === 'Daily' ? 1 : cadence === 'Weekly' ? 7 : cadence === 'Biweekly' ? 14 : 30;
  if (next.getTime() <= now.getTime()) {
    next.setUTCDate(next.getUTCDate() + daysToAdd);
  }
  return next.toISOString();
}

function getDefaultSchedules(): PeriodicReportSchedule[] {
  return [
    {
      id: 'sched-weekly-fleet',
      title: 'Relatório Semanal de Conformidade OT — Frota Completa',
      cadence: 'Weekly',
      deliveryTimeUtc: '08:00',
      scopeLabel: 'All OT Assets',
      assetFilter: 'all',
      recipients: ['ot-governance@plant.ind', 'ciso-office@plant.ind'],
      active: true,
      nextRunAt: computeNextRunIso('Weekly', '08:00'),
    },
    {
      id: 'sched-daily-alerts',
      title: 'Boletim Diário de Ativos Não Conformes & Alertas SIEM',
      cadence: 'Daily',
      deliveryTimeUtc: '07:00',
      scopeLabel: 'Non-Compliant / Alert Assets',
      assetFilter: 'non-compliant',
      recipients: ['soc-ot@plant.ind', 'automation-lead@plant.ind'],
      active: true,
      nextRunAt: computeNextRunIso('Daily', '07:00'),
    },
  ];
}

function loadSchedules(): PeriodicReportSchedule[] {
  if (typeof window === 'undefined') return getDefaultSchedules();
  try {
    const raw = window.localStorage.getItem(SCHEDULES_STORAGE_KEY);
    if (!raw) return getDefaultSchedules();
    const parsed = JSON.parse(raw) as PeriodicReportSchedule[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : getDefaultSchedules();
  } catch {
    return getDefaultSchedules();
  }
}

function loadHistory(): DispatchedReportRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DispatchedReportRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const PeriodicReportsPanel: React.FC<PeriodicReportsPanelProps> = ({
  assets,
  vulnerabilities,
  actionPlans,
  audits,
  logs,
  onOpenProcedure,
}) => {
  const { locale } = useI18n();
  const s = AI_UI_STRINGS[locale].periodicReports;

  const [schedules, setSchedules] = useState<PeriodicReportSchedule[]>(loadSchedules);
  const [history, setHistory] = useState<DispatchedReportRecord[]>(loadHistory);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(
    () => loadHistory()[0]?.id ?? null
  );
  const [runningScheduleId, setRunningScheduleId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal state for creating a new schedule
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCadence, setNewCadence] = useState<ReportCadence>('Weekly');
  const [newTimeUtc, setNewTimeUtc] = useState('08:00');
  const [newAssetFilter, setNewAssetFilter] = useState<'all' | 'non-compliant' | 'critical'>('all');
  const [newRecipients, setNewRecipients] = useState('ot-governance@plant.ind, secops@plant.ind');
  const [newWebhookUrl, setNewWebhookUrl] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(schedules));
    } catch {
      // ignore storage errors
    }
  }, [schedules]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 12)));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  const activeRecord = useMemo(() => {
    if (!history.length) return null;
    return history.find((h) => h.id === selectedRecordId) || history[0];
  }, [history, selectedRecordId]);

  const getScopeDisplayLabel = (filterKey: string) => {
    if (filterKey === 'non-compliant') return s.scopeNonCompliant;
    if (filterKey === 'critical') return s.scopeCriticalOnly;
    return s.scopeAllAssets;
  };

  const filterAssetsForSchedule = (filterKey: string): OtAsset[] => {
    if (filterKey === 'non-compliant') {
      const subset = assets.filter((a) => a.complianceStatus !== 'Conforme');
      return subset.length > 0 ? subset : assets;
    }
    if (filterKey === 'critical') {
      const subset = assets.filter((a) => a.criticality === 'Alta');
      return subset.length > 0 ? subset : assets;
    }
    return assets;
  };

  const handleRunScheduleNow = async (schedule: PeriodicReportSchedule) => {
    if (runningScheduleId) return;
    setRunningScheduleId(schedule.id);
    setError(null);

    try {
      const scopedAssets = filterAssetsForSchedule(schedule.assetFilter);
      const scopedTags = new Set(scopedAssets.map((a) => a.tag));
      const scopedLogs = logs.filter((l) => scopedTags.has(l.assetTag));

      const context = buildWorkspaceContextPayload({
        activeView: `Periodic OT Asset Report — ${schedule.title}`,
        locale,
        assets: scopedAssets,
        vulnerabilities,
        actionPlans,
        audits,
        logs: scopedLogs.length > 0 ? scopedLogs : logs,
      });

      const { report, webhookDelivery } = await requestAiPeriodicReport({
        reportTitle: schedule.title,
        cadence: schedule.cadence,
        scopeLabel: getScopeDisplayLabel(schedule.assetFilter),
        recipients: schedule.recipients,
        webhookUrl: schedule.webhookUrl,
        locale,
        context,
      });

      const nowIso = new Date().toISOString();
      const record: DispatchedReportRecord = {
        id: report.reportId,
        scheduleId: schedule.id,
        report,
        webhookDelivery,
        dispatchedAt: nowIso,
      };

      setHistory((prev) => [record, ...prev]);
      setSelectedRecordId(record.id);
      setSchedules((prev) =>
        prev.map((item) =>
          item.id === schedule.id
            ? {
                ...item,
                lastSentAt: nowIso,
                nextRunAt: computeNextRunIso(item.cadence, item.deliveryTimeUtc),
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate and dispatch periodic asset report.'
      );
    } finally {
      setRunningScheduleId(null);
    }
  };

  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const recipientList = newRecipients
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const created: PeriodicReportSchedule = {
      id: `sched-${Date.now()}`,
      title: newTitle.trim(),
      cadence: newCadence,
      deliveryTimeUtc: newTimeUtc || '08:00',
      scopeLabel: getScopeDisplayLabel(newAssetFilter),
      assetFilter: newAssetFilter,
      recipients: recipientList.length ? recipientList : ['ot-governance@plant.ind'],
      webhookUrl: newWebhookUrl.trim() || undefined,
      active: true,
      nextRunAt: computeNextRunIso(newCadence, newTimeUtc || '08:00'),
    };

    setSchedules((prev) => [created, ...prev]);
    setNewTitle('');
    setNewWebhookUrl('');
    setShowModal(false);
  };

  const handleToggleActive = (id: string) => {
    setSchedules((prev) =>
      prev.map((item) => (item.id === id ? { ...item, active: !item.active } : item))
    );
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDownloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyDigest = async (rec: DispatchedReportRecord) => {
    try {
      await navigator.clipboard.writeText(
        `${rec.report.emailSubject}\n\n${rec.report.emailBodyPlainText}`
      );
      setCopiedId(rec.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const buildMailtoHref = (rec: DispatchedReportRecord) => {
    const to = encodeURIComponent(rec.report.recipients.join(','));
    const subject = encodeURIComponent(rec.report.emailSubject);
    const body = encodeURIComponent(rec.report.emailBodyPlainText);
    return `mailto:${to}?subject=${subject}&body=${body}`;
  };

  return (
    <section className="border border-slate-200/90 bg-white/92 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/88">
      {/* Section Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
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
          onClick={() => setShowModal(true)}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{s.newScheduleBtn}</span>
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 border-b border-red-200 bg-red-50 px-5 py-3 text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Active Schedules Grid */}
      <div className="divide-y divide-slate-200 border-b border-slate-200 dark:divide-slate-800 dark:border-slate-800">
        {schedules.map((sched) => {
          const isRunning = runningScheduleId === sched.id;
          return (
            <div
              key={sched.id}
              className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span
                    className={`font-semibold ${
                      sched.active
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {sched.active ? s.activeLabel : s.pausedLabel}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-blue-700 dark:text-sky-400">
                    {s.cadenceLabels[sched.cadence]} ({sched.deliveryTimeUtc} UTC)
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {getScopeDisplayLabel(sched.assetFilter)}
                  </span>
                </div>

                <h4 className="mt-1 font-display text-xs font-bold text-slate-900 dark:text-white">
                  {sched.title}
                </h4>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    <strong className="font-medium text-slate-700 dark:text-slate-300">
                      {s.recipientsLabel}:
                    </strong>{' '}
                    {sched.recipients.join(', ')}
                  </span>
                  <span className="font-mono tabular-nums">
                    {s.nextRunLabel}: {sched.nextRunAt.slice(0, 16).replace('T', ' ')} UTC
                  </span>
                  <span className="font-mono tabular-nums">
                    {s.lastSentLabel}:{' '}
                    {sched.lastSentAt
                      ? `${sched.lastSentAt.slice(0, 16).replace('T', ' ')} UTC`
                      : s.neverSent}
                  </span>
                  {sched.webhookUrl && (
                    <span className="font-mono text-blue-700 dark:text-sky-400">
                      {s.webhookLabel}: HTTPS
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={Boolean(runningScheduleId)}
                  onClick={() => void handleRunScheduleNow(sched)}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                  {isRunning ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>{isRunning ? s.runningBtn : s.runNowBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleActive(sched.id)}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {sched.active ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      {s.togglePause}
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      {s.toggleResume}
                    </>
                  )}
                </button>

                {schedules.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteSchedule(sched.id)}
                    aria-label={s.deleteSchedule}
                    className="inline-flex shrink-0 items-center border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-red-800 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* History + Live Report Preview Split */}
      <div className="grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Dispatch History */}
        <div className="p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white">
              {s.historyTitle}
            </h4>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              {history.length}
            </span>
          </div>

          {history.length === 0 ? (
            <div className="border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
              {s.historyEmpty}
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/50">
              {history.map((rec) => {
                const selected = activeRecord?.id === rec.id;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedRecordId(rec.id)}
                    className={`block w-full p-3.5 text-left transition-colors ${
                      selected
                        ? 'bg-slate-900 text-white dark:bg-blue-600/20 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
                      <span
                        className={
                          selected
                            ? 'font-semibold text-sky-300 dark:text-sky-400'
                            : 'font-semibold text-blue-700 dark:text-sky-400'
                        }
                      >
                        {rec.report.reportId}
                      </span>
                      <span
                        className={
                          selected
                            ? 'text-emerald-300 dark:text-emerald-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {s.dispatchedBadge}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-xs font-semibold">
                      {rec.report.reportTitle}
                    </div>
                    <div
                      className={`mt-1 font-mono text-[10.5px] tabular-nums ${
                        selected ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {rec.dispatchedAt.slice(0, 19).replace('T', ' ')} UTC ·{' '}
                      {s.cadenceLabels[rec.report.cadence]}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Report Preview & Delivery Controls */}
        <div className="p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white">
              {s.previewTitle}
            </h4>
            {activeRecord && (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={buildMailtoHref(activeRecord)}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-slate-900 px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {s.openEmailClientBtn}
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyDigest(activeRecord)}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {copiedId === activeRecord.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      {s.copiedLabel}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {s.copyEmailBtn}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(
                      periodicReportToMarkdown(activeRecord.report),
                      `${activeRecord.report.reportId}.md`,
                      'text/markdown;charset=utf-8'
                    )
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  {s.downloadMdBtn}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(
                      periodicReportToHtml(activeRecord.report),
                      `${activeRecord.report.reportId}.html`,
                      'text/html;charset=utf-8'
                    )
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  {s.downloadHtmlBtn}
                </button>
              </div>
            )}
          </div>

          {!activeRecord ? (
            <div className="flex flex-col items-center justify-center border border-slate-200 bg-slate-50/70 px-6 py-10 text-center dark:border-slate-800 dark:bg-slate-950/50">
              <CalendarClock className="h-6 w-6 text-slate-400 dark:text-slate-500" />
              <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {s.previewEmpty}
              </p>
            </div>
          ) : (
            <div className="space-y-4 border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-blue-700 dark:text-sky-400">
                    {activeRecord.report.reportId}
                  </span>
                  <span>·</span>
                  <span>{activeRecord.report.periodCovered}</span>
                  <span>·</span>
                  <span>{activeRecord.report.scopeLabel}</span>
                </div>
                <h5 className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                  {activeRecord.report.complianceHeadline}
                </h5>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeRecord.report.executiveBrief}
                </p>

                {activeRecord.webhookDelivery.attempted && (
                  <div
                    className={`mt-2 font-mono text-[11px] ${
                      activeRecord.webhookDelivery.ok
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    Webhook: {activeRecord.webhookDelivery.message}
                  </div>
                )}
              </div>

              {/* KPI Snapshot */}
              <div>
                <div className="mb-2 font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {s.kpiTitle}
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {activeRecord.report.kpiSnapshot.map((k, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/70"
                    >
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {k.label}
                      </div>
                      <div className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums dark:text-white">
                        {k.value}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-slate-600 dark:text-slate-300">
                        {k.trendNote}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Asset Highlights */}
              <div>
                <div className="mb-2 font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {s.assetHighlightsTitle}
                </div>
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                        <th className="px-3 py-2">Asset</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2">Risks & Action</th>
                        <th className="px-3 py-2 text-right">Ref</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeRecord.report.assetHighlights.map((a, idx) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-slate-900 dark:text-white">
                            {a.assetTag}
                          </td>
                          <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                            {a.statusSummary}
                          </td>
                          <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                            <div className="text-slate-800 dark:text-slate-200">{a.openRisks}</div>
                            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {a.recommendedAction}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-right font-mono">
                            <button
                              type="button"
                              onClick={() => onOpenProcedure(a.procedureRef)}
                              className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline dark:text-sky-400"
                            >
                              {a.procedureRef}
                              <ArrowUpRight className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Upcoming GMUDs */}
              {activeRecord.report.upcomingGmuds.length > 0 && (
                <div>
                  <div className="mb-2 font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                    {s.upcomingGmudsTitle}
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                    {activeRecord.report.upcomingGmuds.map((g, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-mono font-semibold text-slate-900 dark:text-white">
                            {g.targetAssetTag}
                          </span>
                          <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
                          <span className="text-slate-700 dark:text-slate-300">
                            {g.gmudSummary}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                          {g.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Plain-text Email Digest */}
              <div>
                <div className="mb-1.5 font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {s.emailDigestTitle}
                </div>
                <div className="border border-slate-200 bg-slate-50 p-3 font-mono text-[11.5px] leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <div className="mb-2 font-semibold text-slate-900 dark:text-white">
                    {activeRecord.report.emailSubject}
                  </div>
                  <div className="whitespace-pre-wrap">
                    {activeRecord.report.emailBodyPlainText}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create Periodic Report Schedule */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {s.modalTitle}
              </h4>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSchedule} className="space-y-4 p-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {s.fieldTitle}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex.: Relatório Quinzenal de Ativos Críticos OT"
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {s.fieldCadence}
                  </label>
                  <select
                    value={newCadence}
                    onChange={(e) => setNewCadence(e.target.value as ReportCadence)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="Daily">{s.cadenceLabels.Daily}</option>
                    <option value="Weekly">{s.cadenceLabels.Weekly}</option>
                    <option value="Biweekly">{s.cadenceLabels.Biweekly}</option>
                    <option value="Monthly">{s.cadenceLabels.Monthly}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {s.fieldTimeUtc}
                  </label>
                  <input
                    type="time"
                    required
                    value={newTimeUtc}
                    onChange={(e) => setNewTimeUtc(e.target.value)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {s.fieldScope}
                </label>
                <select
                  value={newAssetFilter}
                  onChange={(e) =>
                    setNewAssetFilter(e.target.value as 'all' | 'non-compliant' | 'critical')
                  }
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="all">{s.scopeAllAssets}</option>
                  <option value="non-compliant">{s.scopeNonCompliant}</option>
                  <option value="critical">{s.scopeCriticalOnly}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {s.fieldRecipients}
                </label>
                <input
                  type="text"
                  required
                  value={newRecipients}
                  onChange={(e) => setNewRecipients(e.target.value)}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {s.fieldWebhook}
                </label>
                <input
                  type="url"
                  value={newWebhookUrl}
                  onChange={(e) => setNewWebhookUrl(e.target.value)}
                  placeholder={s.fieldWebhookPlaceholder}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {s.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {s.saveScheduleBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
