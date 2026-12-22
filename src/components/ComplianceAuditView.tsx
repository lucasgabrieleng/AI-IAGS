import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Loader2,
  Plus,
  ShieldAlert,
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
import { localizeActionPlans, localizeAudits } from '../i18n/dataTranslations';
import {
  AiAuditReadiness,
  auditReadinessToMarkdown,
  buildWorkspaceContextPayload,
  requestAiAuditReadiness,
} from '../services/aiClient';

interface ComplianceAuditViewProps {
  assets: OtAsset[];
  audits: AuditRecord[];
  vulnerabilities: VulnerabilityItem[];
  actionPlans: ActionPlanItem[];
  logs: OtLogEntry[];
  onAdvanceVulnerability: (vulnId: string) => void;
  onUpdateActionStatus: (id: string, status: ActionPlanItem['status']) => void;
  onAddActionPlan: (plan: ActionPlanItem) => void;
  onAskAiAboutVuln?: (cve: string, assetTag: string) => void;
  onOpenProcedure: (code: string) => void;
}

const DEVIATION_OPTIONS: ActionPlanItem['deviationType'][] = [
  'Vulnerabilidade CVE',
  'Hardening Incompleto',
  'Divergência ERP/CMDB',
  'Software Não Licenciado',
  'Senha Padrão Pendente',
  'Desvio Segurança Física',
];

const NORM_CODES = ['IAGS-02', 'IAGS-08', 'IAGS-09', 'IAGS-10', 'IAGS-12', 'IAGS-13'] as const;

export const ComplianceAuditView: React.FC<ComplianceAuditViewProps> = ({
  assets,
  audits,
  vulnerabilities,
  actionPlans,
  logs,
  onAdvanceVulnerability,
  onUpdateActionStatus,
  onAddActionPlan,
  onAskAiAboutVuln,
  onOpenProcedure,
}) => {
  const { locale, t, trEnum } = useI18n();
  const ai = AI_UI_STRINGS[locale];
  const auditSim = ai.auditSim;
  const [subTab, setSubTab] = useState<'gvt' | 'actions' | 'audits'>('gvt');
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');
  const [assetTag, setAssetTag] = useState('SCADA-SRV-01');
  const [originProc, setOriginProc] = useState('IAGS-10');
  const [deviationType, setDeviationType] =
    useState<ActionPlanItem['deviationType']>('Vulnerabilidade CVE');
  const [rdmCode, setRdmCode] = useState('RDM-2026-0480');
  const [owner, setOwner] = useState('Eng. Lucas Nogueira');
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [escalate, setEscalate] = useState(false);

  const [auditReport, setAuditReport] = useState<AiAuditReadiness | null>(null);
  const [simulatingAuditCode, setSimulatingAuditCode] = useState<string | null>(null);
  const [auditSimError, setAuditSimError] = useState<string | null>(null);
  const [addedFindingKeys, setAddedFindingKeys] = useState<Record<string, boolean>>({});

  const localizedAudits = useMemo(() => localizeAudits(audits, locale), [audits, locale]);
  const localizedPlans = useMemo(
    () => localizeActionPlans(actionPlans, locale),
    [actionPlans, locale]
  );

  const handleRunAuditSimulation = async (aud: AuditRecord) => {
    if (simulatingAuditCode) return;
    setSubTab('audits');
    setSimulatingAuditCode(aud.code);
    setAuditSimError(null);
    setAddedFindingKeys({});
    try {
      const context = buildWorkspaceContextPayload({
        activeView: 'Compliance & Technical Audits',
        locale,
        assets,
        vulnerabilities,
        actionPlans,
        audits,
        logs,
      });
      const result = await requestAiAuditReadiness({
        auditCode: aud.code,
        auditType: trEnum(aud.type),
        auditScope: aud.scope,
        procedureRef: aud.procedureRef,
        locale,
        context,
      });
      setAuditReport(result);
    } catch (err) {
      setAuditSimError(
        err instanceof Error ? err.message : 'Unable to run AI audit readiness check.'
      );
    } finally {
      setSimulatingAuditCode(null);
    }
  };

  const handleExportAuditMd = () => {
    if (!auditReport) return;
    const blob = new Blob([auditReadinessToMarkdown(auditReport)], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IAGS-Audit-Readiness-${auditReport.auditCode}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddFindingAsPlan = (
    key: string,
    finding: AiAuditReadiness['predictedFindings'][number]
  ) => {
    if (addedFindingKeys[key]) return;
    const due = new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10);
    onAddActionPlan({
      id: `pa-aud-${Date.now()}-${key}`,
      code: `PA-2026-AUD-${String(actionPlans.length + 1).padStart(2, '0')}`,
      title: finding.title,
      originProcedure: finding.procedureRef || 'IAGS-02',
      assetTag: finding.assetTag || 'OT-GENERAL',
      deviationType: 'Hardening Incompleto',
      rdmCode: `RDM-2026-0${Math.floor(470 + Math.random() * 25)}`,
      owner: 'Automation & Cyber OT Team',
      dueDate: due,
      priority: finding.severity === 'Major NC' ? 'Alta' : 'Média',
      escalatedToSecOps: finding.severity === 'Major NC',
      status: 'Aberto',
    });
    setAddedFindingKeys((prev) => ({ ...prev, [key]: true }));
  };

  const handleCreateAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddActionPlan({
      id: `pa-${Date.now()}`,
      code: `PA-2026-${String(actionPlans.length + 10).padStart(2, '0')}`,
      title: title.trim(),
      originProcedure: originProc,
      assetTag: assetTag.trim().toUpperCase(),
      deviationType,
      rdmCode: rdmCode.trim().toUpperCase(),
      owner: owner.trim(),
      dueDate,
      priority: escalate ? 'Alta' : 'Média',
      escalatedToSecOps: escalate,
      status: 'Aberto',
    });
    setTitle('');
    setEscalate(false);
    setShowModal(false);
    setSubTab('actions');
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {t.compliance.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.compliance.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.compliance.newActionBtn}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSubTab('gvt')}
            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
              subTab === 'gvt'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {t.compliance.tabGvt} ({vulnerabilities.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('actions')}
            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
              subTab === 'actions'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {t.compliance.tabActions} ({actionPlans.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('audits')}
            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
              subTab === 'audits'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {t.compliance.tabAudits} ({audits.length})
          </button>
        </div>
      </div>

      {/* TAB 1: Vulnerabilities GVT */}
      {subTab === 'gvt' && (
        <div className="space-y-4">
          <div className="border border-blue-200 bg-blue-50/50 px-4 py-3 text-xs text-blue-950 dark:border-blue-900/70 dark:bg-blue-950/30 dark:text-sky-200">
            <strong>{t.compliance.safeSeqTitle}</strong> {t.compliance.safeSeqBody}{' '}
            <span className="font-mono">{t.compliance.safeSeqExcludedStrong}</span>{' '}
            {t.compliance.safeSeqExcludedRest}
          </div>

          <div className="overflow-x-auto border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                  <th className="px-4 py-2.5">{t.compliance.colCveAsset}</th>
                  <th className="px-3 py-2.5">{t.compliance.colSeverity}</th>
                  <th className="px-3 py-2.5">{t.compliance.colSla}</th>
                  <th className="px-3 py-2.5">{t.compliance.colTeam}</th>
                  <th className="px-3 py-2.5">{t.compliance.colStage}</th>
                  <th className="px-4 py-2.5 text-right">{t.compliance.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {vulnerabilities.map((v) => {
                  const pct = Math.min(100, Math.round((v.daysOpen / v.slaDays) * 100));
                  const done = v.treatmentStep === 'Mitigado / Concluído';
                  return (
                    <tr key={v.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {v.cve}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {v.assetTag} · {trEnum(v.assetClass)}
                          {v.tdiExcluded && (
                            <span className="ml-1.5 font-mono text-amber-700 dark:text-amber-400">
                              {t.compliance.tdiBadge}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono">
                        <span
                          className={`font-semibold ${
                            v.severity === 'Crítica'
                              ? 'text-red-700 dark:text-red-400'
                              : v.severity === 'Alta'
                              ? 'text-amber-700 dark:text-amber-400'
                              : v.severity === 'Média'
                              ? 'text-sky-700 dark:text-sky-400'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {trEnum(v.severity)}
                        </span>
                        <span className="ml-1.5 text-slate-500 tabular-nums dark:text-slate-400">
                          ({v.cvss.toFixed(1)})
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 bg-slate-100 dark:bg-slate-800">
                            <div
                              className={`h-full ${
                                done
                                  ? 'bg-emerald-600 dark:bg-emerald-500'
                                  : pct > 75
                                  ? 'bg-red-600 dark:bg-red-500'
                                  : pct > 50
                                  ? 'bg-amber-500'
                                  : 'bg-blue-600 dark:bg-sky-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
                            {v.daysOpen}d / {v.slaDays}d
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-slate-700 dark:text-slate-300">
                        {trEnum(v.ownerTeam)}
                      </td>
                      <td className="px-3 py-3">
                        <div
                          className={`font-medium ${
                            done
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {trEnum(v.treatmentStep)}
                        </div>
                        {v.rdmRef && (
                          <div className="font-mono text-[10px] text-slate-400">{v.rdmRef}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {onAskAiAboutVuln && (
                            <button
                              type="button"
                              onClick={() => onAskAiAboutVuln(v.cve, v.assetTag)}
                              title={ai.askAiAboutVuln}
                              className="inline-flex items-center gap-1 border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-sky-500 dark:hover:text-sky-400"
                            >
                              <Bot className="h-3 w-3" />
                              {locale === 'en' ? 'AI' : 'IA'}
                            </button>
                          )}
                          {done ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" /> {t.compliance.doneBadge}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAdvanceVulnerability(v.id)}
                              className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-400"
                            >
                              {t.compliance.advanceBtn}
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Action Plans */}
      {subTab === 'actions' && (
        <div className="divide-y divide-slate-200 border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {localizedPlans.map((plan) => (
            <div
              key={plan.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-blue-700 dark:text-sky-400">
                    {plan.code}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="font-mono text-slate-600 dark:text-slate-400">
                    {plan.originProcedure}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                    {plan.assetTag}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-slate-600 dark:text-slate-400">
                    {trEnum(plan.deviationType)}
                  </span>
                  {plan.escalatedToSecOps && (
                    <>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-red-700 dark:text-red-400">
                        <AlertOctagon className="h-3.5 w-3.5" />
                        {t.compliance.escalatedBadge}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {plan.title}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {locale === 'en' ? 'RFC' : 'RDM'}:{' '}
                    <strong className="font-mono text-slate-800 dark:text-slate-200">
                      {plan.rdmCode}
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    {t.compliance.ownerShort} {plan.owner}
                  </span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">
                    {t.compliance.dueLabel} {plan.dueDate}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <select
                  value={plan.status}
                  onChange={(e) =>
                    onUpdateActionStatus(plan.id, e.target.value as ActionPlanItem['status'])
                  }
                  className={`border px-2.5 py-1.5 text-xs font-semibold focus:outline-none ${
                    plan.status === 'Concluído'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : plan.status === 'Em Execução (RDM)'
                      ? 'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-sky-300'
                      : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  <option value="Aberto">{trEnum('Aberto')}</option>
                  <option value="Em Execução (RDM)">{trEnum('Em Execução (RDM)')}</option>
                  <option value="Concluído">{trEnum('Concluído')}</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Periodic Audits */}
      {subTab === 'audits' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {localizedAudits.map((aud) => (
            <div
              key={aud.id}
              className="border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-blue-700 dark:text-sky-400">
                  {aud.code}
                </span>
                <span
                  className={`font-mono font-semibold ${
                    aud.status === 'Concluída'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : aud.status === 'Em Andamento'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {trEnum(aud.status)}
                </span>
              </div>
              <h4 className="mt-1.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
                {trEnum(aud.type)}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {aud.scope}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center dark:border-slate-800">
                <div>
                  <div className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
                    {aud.assetsChecked}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {t.compliance.checkedLabel}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-base font-bold tabular-nums text-amber-700 dark:text-amber-400">
                    {aud.deviationsFound}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {t.compliance.deviationsLabel}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-base font-bold tabular-nums text-red-700 dark:text-red-400">
                    {aud.securityIncidents}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {t.compliance.secIncLabel}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <CalendarClock className="h-3.5 w-3.5" />
                  {aud.scheduledDate}
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  {aud.procedureRef}
                </span>
              </div>

              <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  disabled={Boolean(simulatingAuditCode)}
                  onClick={() => void handleRunAuditSimulation(aud)}
                  className="inline-flex w-full items-center justify-center gap-1.5 bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {simulatingAuditCode === aud.code ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bot className="h-3.5 w-3.5" />
                  )}
                  {simulatingAuditCode === aud.code ? auditSim.runningBtn : auditSim.runBtn}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Audit Readiness Simulator Dossier */}
      {subTab === 'audits' && (simulatingAuditCode || auditSimError || auditReport) && (
        <div className="border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {auditSimError && (
            <div className="flex items-start gap-2.5 border-b border-red-200 bg-red-50 px-5 py-3.5 text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <span>{auditSimError}</span>
            </div>
          )}

          {simulatingAuditCode ? (
            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-sky-400" />
              <h3 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
                {auditSim.loadingTitle}
              </h3>
              <p className="mt-1 max-w-xl text-xs text-slate-500 dark:text-slate-400">
                {auditSim.loadingSub}
              </p>
            </div>
          ) : (
            auditReport && (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {/* Header */}
                <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      <span className="font-bold text-blue-700 dark:text-sky-400">
                        {auditReport.auditCode}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {auditSim.verdictLabel}:
                      </span>
                      <span
                        className={`font-bold uppercase ${
                          auditReport.readinessVerdict === 'Ready'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : auditReport.readinessVerdict === 'Conditional'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {auditSim.verdictLabels[auditReport.readinessVerdict] ||
                          auditReport.readinessVerdict}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                      {auditSim.panelTitle}
                    </h3>
                    <p className="mt-2 max-w-4xl text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {auditReport.executiveOutlook}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportAuditMd}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {auditSim.exportMdBtn}
                  </button>
                </div>

                {/* Predicted Non-Conformities */}
                <div className="p-5">
                  <h4 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {auditSim.findingsTitle} ({auditReport.predictedFindings.length})
                  </h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                    {auditReport.predictedFindings.map((finding, idx) => {
                      const key = `${auditReport.auditCode}-${idx}`;
                      const added = Boolean(addedFindingKeys[key]);
                      return (
                        <div
                          key={key}
                          className="flex flex-col gap-3 p-4 lg:flex-row lg:items-start lg:justify-between"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                              <span
                                className={`font-bold uppercase ${
                                  finding.severity === 'Major NC'
                                    ? 'text-red-700 dark:text-red-400'
                                    : finding.severity === 'Minor NC'
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : 'text-sky-700 dark:text-sky-400'
                                }`}
                              >
                                {auditSim.findingSeverityLabels[finding.severity] || finding.severity}
                              </span>
                              <span className="text-slate-300 dark:text-slate-700">·</span>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {finding.assetTag}
                              </span>
                              <span className="text-slate-300 dark:text-slate-700">·</span>
                              <button
                                type="button"
                                onClick={() => onOpenProcedure(finding.procedureRef)}
                                className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline dark:text-sky-400"
                              >
                                {finding.procedureRef}
                                <ArrowUpRight className="h-3 w-3" />
                              </button>
                            </div>
                            <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                              {finding.title}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              <strong className="text-slate-800 dark:text-slate-200">
                                {auditSim.gapLabel}:
                              </strong>{' '}
                              {finding.evidenceGap}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              <strong className="text-slate-800 dark:text-slate-200">
                                {auditSim.actionLabel}:
                              </strong>{' '}
                              {finding.recommendedAction}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={added}
                            onClick={() => handleAddFindingAsPlan(key, finding)}
                            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              added
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-400'
                                : 'border-slate-300 bg-white text-slate-800 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-400'
                            }`}
                          >
                            {added ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {auditSim.addedActionPlanBtn}
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                {auditSim.addActionPlanBtn}
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Evidence Checklist Table */}
                <div className="p-5">
                  <h4 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {auditSim.evidenceTitle}
                  </h4>
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                          <th className="px-3 py-2">{auditSim.colArtifact}</th>
                          <th className="px-3 py-2">{auditSim.colSource}</th>
                          <th className="px-3 py-2">{auditSim.colOwner}</th>
                          <th className="px-3 py-2">{auditSim.colStatus}</th>
                          <th className="px-3 py-2 text-right">{auditSim.colProcedure}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {auditReport.evidenceChecklist.map((ev, idx) => (
                          <tr key={idx}>
                            <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                              {ev.artifact}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                              {ev.sourceSystem}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-slate-700 dark:text-slate-300">
                              {ev.owner}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] font-semibold">
                              <span
                                className={
                                  ev.status === 'Available'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : ev.status === 'Incomplete'
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : 'text-red-700 dark:text-red-400'
                                }
                              >
                                {auditSim.evidenceStatusLabels[ev.status] || ev.status}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono">
                              <button
                                type="button"
                                onClick={() => onOpenProcedure(ev.procedureRef)}
                                className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline dark:text-sky-400"
                              >
                                {ev.procedureRef}
                                <ArrowUpRight className="h-3 w-3" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mock Auditor Interview Q&A */}
                <div className="p-5">
                  <h4 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {auditSim.questionsTitle}
                  </h4>
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {auditReport.auditorQuestions.map((q, idx) => (
                      <div
                        key={idx}
                        className="border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                          <span>
                            {auditSim.targetRoleLabel}:{' '}
                            <strong className="text-slate-800 dark:text-slate-200">
                              {q.targetRole}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenProcedure(q.procedureRef)}
                            className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline dark:text-sky-400"
                          >
                            {q.procedureRef}
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="mt-2 font-display text-xs font-semibold text-slate-900 dark:text-white">
                          "{q.question}"
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          <strong className="text-slate-800 dark:text-slate-200">
                            {auditSim.recommendedAnswerLabel}:
                          </strong>{' '}
                          {q.recommendedResponse}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Modal: New Action Plan */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {t.compliance.modalTitle}
              </h4>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateAction} className="space-y-3.5 p-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.compliance.fieldCorrective}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.compliance.fieldCorrectivePlaceholder}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.compliance.fieldAsset}
                  </label>
                  <input
                    type="text"
                    required
                    value={assetTag}
                    onChange={(e) => setAssetTag(e.target.value)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.compliance.fieldOriginNorm}
                  </label>
                  <select
                    value={originProc}
                    onChange={(e) => setOriginProc(e.target.value)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {NORM_CODES.map((code) => (
                      <option key={code} value={code}>
                        {t.compliance.normOptions[code] ?? code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.compliance.fieldDeviation}
                  </label>
                  <select
                    value={deviationType}
                    onChange={(e) =>
                      setDeviationType(e.target.value as ActionPlanItem['deviationType'])
                    }
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {DEVIATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {trEnum(opt)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.compliance.fieldRdm}
                  </label>
                  <input
                    type="text"
                    required
                    value={rdmCode}
                    onChange={(e) => setRdmCode(e.target.value)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.compliance.fieldOwner}
                  </label>
                  <input
                    type="text"
                    required
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.compliance.fieldDue}
                  </label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 border border-red-200 bg-red-50/50 px-3 py-2 text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
                <input
                  type="checkbox"
                  checked={escalate}
                  onChange={(e) => setEscalate(e.target.checked)}
                />
                <ShieldAlert className="h-3.5 w-3.5 text-red-700 dark:text-red-400" />
                {t.compliance.escalateCheckbox}
              </label>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {t.compliance.cancel}
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {t.compliance.createBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
