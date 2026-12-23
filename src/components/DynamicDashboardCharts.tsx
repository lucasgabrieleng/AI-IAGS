import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OtAsset, SecurityGates, VulnerabilityItem } from '../data/governanceData';
import { OtLogEntry } from '../data/otLogsData';
import { useI18n } from '../i18n/I18nContext';
import { AI_UI_STRINGS } from '../i18n/aiStrings';
import {
  getLocalizedDomainMaturity,
  getLocalizedMonthlyOperations,
  getLocalizedVulnSlaChart,
} from '../i18n/dataTranslations';

interface ClassBreakdownRow {
  assetClass: string;
  total: number;
  compliant: number;
  synced: number;
  siem: number;
  pct: number;
}

interface DynamicDashboardChartsProps {
  assets: OtAsset[];
  filteredAssets: OtAsset[];
  vulnerabilities: VulnerabilityItem[];
  logs: OtLogEntry[];
  classBreakdown: ClassBreakdownRow[];
  classFilter: string;
  statusFilter: 'ALL' | 'NON_COMPLIANT' | 'COMPLIANT';
  isDark: boolean;
  onSelectClassFilter: (assetClass: string) => void;
  onSelectStatusFilter: (status: 'ALL' | 'NON_COMPLIANT' | 'COMPLIANT') => void;
  onNavigate: (
    tab: 'overview' | 'studio' | 'simulator' | 'assets' | 'ai-lab' | 'compliance' | 'governance'
  ) => void;
}

const GATE_KEYS: (keyof SecurityGates)[] = [
  'homologated',
  'defaultPasswordsChanged',
  'hardeningApplied',
  'vulnerabilityScanOk',
  'erpAndCmdbSynced',
  'siemLogsEnabled',
];

export const DynamicDashboardCharts: React.FC<DynamicDashboardChartsProps> = ({
  assets,
  filteredAssets,
  vulnerabilities,
  logs,
  classBreakdown,
  classFilter,
  statusFilter,
  isDark,
  onSelectClassFilter,
  onSelectStatusFilter,
  onNavigate,
}) => {
  const { locale, t, trEnum } = useI18n();
  const c = AI_UI_STRINGS[locale].chartsV2;

  // Interactive chart controls
  const [postureChartMode, setPostureChartMode] = useState<'radar' | 'domains'>('radar');
  const [opsChartStyle, setOpsChartStyle] = useState<'area' | 'bar'>('area');
  const [opsRange, setOpsRange] = useState<'3M' | '6M' | '12M'>('6M');
  const [visibleOpsSeries, setVisibleOpsSeries] = useState({
    mudancas: true,
    incidentes: true,
    alertasSiem: true,
  });
  const [riskChartMode, setRiskChartMode] = useState<'vulns' | 'siem'>('vulns');

  const domainChartData = useMemo(() => getLocalizedDomainMaturity(locale), [locale]);
  const baseOpsData = useMemo(() => getLocalizedMonthlyOperations(locale), [locale]);
  const baseVulnData = useMemo(() => getLocalizedVulnSlaChart(locale), [locale]);

  const activeScopeAssets = filteredAssets.length > 0 ? filteredAssets : assets;

  // 1. Live 6-Gates Radar Dataset (reacts dynamically to filteredAssets & gate toggles!)
  const gatesRadarData = useMemo(() => {
    const total = activeScopeAssets.length || 1;
    return GATE_KEYS.map((key) => {
      const passed = activeScopeAssets.filter((a) => a.gates[key]).length;
      const pct = Math.round((passed / total) * 100);
      return {
        gateKey: key,
        gate: c.gateLabels[key],
        atual: pct,
        meta: 90,
        passed,
        total,
      };
    });
  }, [activeScopeAssets, c.gateLabels]);

  const weakestGate = useMemo(() => {
    return [...gatesRadarData].sort((a, b) => a.atual - b.atual)[0];
  }, [gatesRadarData]);

  // 2. Dynamic Operations Timeline (3M / 6M / 12M window)
  const opsTimelineData = useMemo(() => {
    if (opsRange === '3M') return baseOpsData.slice(-3);
    if (opsRange === '6M') return baseOpsData;
    // Synthesize prior 6 months cleanly for 12M executive view
    const priorPrefix =
      locale === 'pt'
        ? ['Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai']
        : locale === 'es'
        ? ['Dic', 'Ene', 'Feb', 'Mar', 'Abr', 'May']
        : ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];
    const priorMonths = priorPrefix.map((mes, idx) => ({
      mes,
      mudancas: Math.max(8, (baseOpsData[idx]?.mudancas ?? 14) - 3 + (idx % 2)),
      incidentes: Math.max(1, (baseOpsData[idx]?.incidentes ?? 3) + (idx % 3 === 0 ? 1 : 0)),
      alertasSiem: Math.max(6, (baseOpsData[idx]?.alertasSiem ?? 12) - 2 + (idx % 3)),
    }));
    return [...priorMonths, ...baseOpsData];
  }, [baseOpsData, opsRange, locale]);

  const opsTotals = useMemo(() => {
    return opsTimelineData.reduce(
      (acc, row) => ({
        mudancas: acc.mudancas + row.mudancas,
        incidentes: acc.incidentes + row.incidentes,
        alertasSiem: acc.alertasSiem + row.alertasSiem,
      }),
      { mudancas: 0, incidentes: 0, alertasSiem: 0 }
    );
  }, [opsTimelineData]);

  // 3A. Live Vulnerability SLA Dataset (cross-filtered by activeScopeAssets)
  const liveVulnData = useMemo(() => {
    const scopeTags = new Set(activeScopeAssets.map((a) => a.tag));
    const scopedVulns = vulnerabilities.filter((v) => scopeTags.has(v.assetTag));
    const severities: { key: VulnerabilityItem['severity']; labelIdx: number }[] = [
      { key: 'Crítica', labelIdx: 0 },
      { key: 'Alta', labelIdx: 1 },
      { key: 'Média', labelIdx: 2 },
      { key: 'Baixa', labelIdx: 3 },
    ];

    return severities.map(({ key, labelIdx }) => {
      const matches = scopedVulns.filter((v) => v.severity === key);
      const liveOpen = matches.filter((v) => v.treatmentStep !== 'Mitigado / Concluído').length;
      const liveClosed = matches.filter((v) => v.treatmentStep === 'Mitigado / Concluído').length;
      const base = baseVulnData[labelIdx];
      const avgBurn = matches.length
        ? Math.round(
            matches.reduce((sum, v) => sum + Math.min(100, (v.daysOpen / v.slaDays) * 100), 0) /
              matches.length
          )
        : 0;
      return {
        severidade: base?.severidade || key,
        abertas: classFilter === 'ALL' && statusFilter === 'ALL' ? base?.abertas ?? liveOpen : liveOpen,
        remediadas:
          classFilter === 'ALL' && statusFilter === 'ALL'
            ? (base?.remediadas ?? 0) + liveClosed
            : liveClosed,
        avgBurn,
      };
    });
  }, [activeScopeAssets, vulnerabilities, baseVulnData, classFilter, statusFilter]);

  // 3B. Live SIEM Logs by Source Dataset (cross-filtered by activeScopeAssets)
  const siemBySourceData = useMemo(() => {
    const scopeTags = new Set(activeScopeAssets.map((a) => a.tag));
    const scopedLogs = logs.filter((l) => scopeTags.has(l.assetTag));
    const sourceMap = new Map<string, { source: string; critHigh: number; medLow: number }>();

    for (const log of scopedLogs) {
      const entry = sourceMap.get(log.sourceType) || {
        source: log.sourceType,
        critHigh: 0,
        medLow: 0,
      };
      if (log.severity === 'Critical' || log.severity === 'High') {
        entry.critHigh += 1;
      } else {
        entry.medLow += 1;
      }
      sourceMap.set(log.sourceType, entry);
    }

    return Array.from(sourceMap.values()).sort(
      (a, b) => b.critHigh + b.medLow - (a.critHigh + a.medLow)
    );
  }, [activeScopeAssets, logs]);

  // 4. Live Fleet Posture Donut Data (clickable slices cross-filter Dashboard!)
  const complianceDonutData = useMemo(() => {
    const compliant = activeScopeAssets.filter((a) => a.complianceStatus === 'Conforme').length;
    const pending = activeScopeAssets.filter((a) => a.complianceStatus === 'Ação Pendente').length;
    const incident = activeScopeAssets.filter((a) => a.complianceStatus === 'Incidente SI').length;
    return [
      {
        name: c.donutCompliant,
        value: compliant,
        color: '#10b981',
        filterTarget: 'COMPLIANT' as const,
      },
      {
        name: c.donutPending,
        value: pending,
        color: '#f59e0b',
        filterTarget: 'NON_COMPLIANT' as const,
      },
      {
        name: c.donutIncident,
        value: incident,
        color: '#ef4444',
        filterTarget: 'NON_COMPLIANT' as const,
      },
    ].filter((d) => d.value > 0);
  }, [activeScopeAssets, c]);

  const compliancePct = useMemo(() => {
    const ok = activeScopeAssets.filter((a) => a.complianceStatus === 'Conforme').length;
    return activeScopeAssets.length ? Math.round((ok / activeScopeAssets.length) * 100) : 0;
  }, [activeScopeAssets]);

  const chartColors = useMemo(
    () => ({
      grid: isDark ? '#1e293b' : '#e2e8f0',
      polarGrid: isDark ? '#334155' : '#cbd5e1',
      axis: isDark ? '#334155' : '#cbd5e1',
      tick: isDark ? '#94a3b8' : '#475569',
      tickMuted: isDark ? '#94a3b8' : '#64748b',
      metaLine: isDark ? '#38bdf8' : '#0f172a',
      tooltipBg: isDark ? '#0b1220' : '#ffffff',
      tooltipBorder: isDark ? '#334155' : '#cbd5e1',
      tooltipText: isDark ? '#f1f5f9' : '#0f172a',
    }),
    [isDark]
  );

  const toggleOpsSeries = (key: keyof typeof visibleOpsSeries) => {
    setVisibleOpsSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Ensure at least one series remains visible
      if (!next.mudancas && !next.incidentes && !next.alertasSiem) return prev;
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Row 1: Dynamic 6-Gates Radar / Domain Maturity + Interactive Operations Timeline */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Card 1: 6-Gates Live Radar <-> IAGS Domains ComposedChart */}
        <div className="rounded-xl border border-slate-300/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78">
          <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {postureChartMode === 'radar' ? c.radarTitle : t.overview.chartDomainTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {postureChartMode === 'radar' ? c.radarSub : t.overview.chartDomainSub}
              </p>
            </div>
            <div className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-950/80">
              <button
                type="button"
                onClick={() => setPostureChartMode('radar')}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  postureChartMode === 'radar'
                    ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {c.radarMode}
              </button>
              <button
                type="button"
                onClick={() => setPostureChartMode('domains')}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  postureChartMode === 'domains'
                    ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {c.domainsMode}
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {postureChartMode === 'radar' ? (
                <RadarChart cx="50%" cy="50%" outerRadius="74%" data={gatesRadarData}>
                  <PolarGrid stroke={chartColors.polarGrid} />
                  <PolarAngleAxis
                    dataKey="gate"
                    tick={{ fontSize: 11, fill: chartColors.tick }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: chartColors.tickMuted }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 2,
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      color: chartColors.tooltipText,
                      fontSize: 12,
                    }}
                    formatter={(value: unknown) => [`${value}%`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: chartColors.tick }} />
                  <Radar
                    name={c.radarTargetSeries}
                    dataKey="meta"
                    stroke={isDark ? '#64748b' : '#94a3b8'}
                    fill={isDark ? '#64748b' : '#cbd5e1'}
                    fillOpacity={0.12}
                    strokeDasharray="4 4"
                    animationDuration={300}
                  />
                  <Radar
                    name={c.radarLiveSeries}
                    dataKey="atual"
                    stroke={isDark ? '#22d3ee' : '#0f766e'}
                    fill={isDark ? '#06b6d4' : '#0d9488'}
                    fillOpacity={isDark ? 0.34 : 0.26}
                    strokeWidth={2}
                    animationDuration={300}
                  />
                </RadarChart>
              ) : (
                <ComposedChart
                  data={domainChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={chartColors.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="domain"
                    tick={{ fontSize: 11, fill: chartColors.tick }}
                    axisLine={{ stroke: chartColors.axis }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: chartColors.tickMuted }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 2,
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      color: chartColors.tooltipText,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: chartColors.tick }} />
                  <ReferenceLine
                    y={90}
                    stroke={isDark ? '#38bdf8' : '#0f172a'}
                    strokeDasharray="3 3"
                    strokeOpacity={0.5}
                  />
                  <Bar
                    dataKey="conformidade"
                    name={t.overview.chartDomainBar}
                    fill="#3b82f6"
                    barSize={28}
                    radius={[2, 2, 0, 0]}
                    className="cursor-pointer"
                    onClick={() => onNavigate('studio')}
                  >
                    {domainChartData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          entry.conformidade >= 90
                            ? '#10b981'
                            : entry.conformidade >= 80
                            ? '#3b82f6'
                            : '#f59e0b'
                        }
                      />
                    ))}
                  </Bar>
                  <Line
                    type="monotone"
                    dataKey="meta"
                    name={t.overview.chartDomainLine}
                    stroke={chartColors.metaLine}
                    strokeWidth={2}
                    dot={{ r: 3, fill: chartColors.metaLine }}
                  />
                </ComposedChart>
              )}
            </ResponsiveContainer>
          </div>

          {weakestGate && postureChartMode === 'radar' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400">
                {c.weakestGateLabel}:{' '}
                <strong className="font-mono text-amber-700 tabular-nums dark:text-amber-400">
                  {weakestGate.gate} ({weakestGate.atual}% · {weakestGate.passed}/
                  {weakestGate.total})
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('assets')}
                className="font-semibold text-teal-700 hover:underline dark:text-cyan-400"
              >
                {t.overview.classTableLink}
              </button>
            </div>
          )}
        </div>

        {/* Card 2: Interactive OT Telemetry & Operations Timeline */}
        <div className="rounded-xl border border-slate-300/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78">
          <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {t.overview.chartOpsTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.overview.chartOpsSub}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Timeframe Switcher */}
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-950/80">
                {(
                  [
                    { id: '3M', label: c.opsRange3m },
                    { id: '6M', label: c.opsRange6m },
                    { id: '12M', label: c.opsRange12m },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setOpsRange(r.id)}
                    className={`rounded-md px-2 py-1 font-mono text-[10.5px] font-semibold transition-colors ${
                      opsRange === r.id
                        ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {/* Chart Style Toggle */}
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-950/80">
                <button
                  type="button"
                  onClick={() => setOpsChartStyle('area')}
                  className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition-colors ${
                    opsChartStyle === 'area'
                      ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {c.opsAreaMode}
                </button>
                <button
                  type="button"
                  onClick={() => setOpsChartStyle('bar')}
                  className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition-colors ${
                    opsChartStyle === 'bar'
                      ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {c.opsBarMode}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Series Filter Toggles */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  {
                    key: 'mudancas' as const,
                    label: t.overview.chartOpsChanges,
                    total: opsTotals.mudancas,
                    accent: 'text-sky-600 dark:text-sky-400',
                  },
                  {
                    key: 'incidentes' as const,
                    label: t.overview.chartOpsIncidents,
                    total: opsTotals.incidentes,
                    accent: 'text-amber-600 dark:text-amber-400',
                  },
                  {
                    key: 'alertasSiem' as const,
                    label: t.overview.chartOpsSiem,
                    total: opsTotals.alertasSiem,
                    accent: 'text-emerald-600 dark:text-emerald-400',
                  },
                ]
              ).map((series) => {
                const enabled = visibleOpsSeries[series.key];
                return (
                  <button
                    key={series.key}
                    type="button"
                    onClick={() => toggleOpsSeries(series.key)}
                    className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-medium transition-colors ${
                      enabled
                        ? 'border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600'
                    }`}
                  >
                    <span>{series.label}</span>
                    <span className={`font-mono font-semibold tabular-nums ${enabled ? series.accent : ''}`}>
                      {series.total}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[10.5px] text-slate-400">{c.opsTotalLabel}</span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {opsChartStyle === 'area' ? (
                <AreaChart
                  data={opsTimelineData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gradMudancas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={isDark ? 0.42 : 0.38} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="gradIncidentes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={isDark ? 0.38 : 0.34} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="gradSiem" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={isDark ? 0.38 : 0.34} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={chartColors.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    tick={{ fontSize: 11, fill: chartColors.tick }}
                    axisLine={{ stroke: chartColors.axis }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: chartColors.tickMuted }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 2,
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      color: chartColors.tooltipText,
                      fontSize: 12,
                    }}
                  />
                  {visibleOpsSeries.mudancas && (
                    <Area
                      type="monotone"
                      dataKey="mudancas"
                      name={t.overview.chartOpsChanges}
                      stroke="#0ea5e9"
                      fill="url(#gradMudancas)"
                      strokeWidth={2}
                      animationDuration={450}
                      activeDot={{ r: 4 }}
                    />
                  )}
                  {visibleOpsSeries.incidentes && (
                    <Area
                      type="monotone"
                      dataKey="incidentes"
                      name={t.overview.chartOpsIncidents}
                      stroke="#f59e0b"
                      fill="url(#gradIncidentes)"
                      strokeWidth={2}
                      animationDuration={450}
                      activeDot={{ r: 4 }}
                    />
                  )}
                  {visibleOpsSeries.alertasSiem && (
                    <Area
                      type="monotone"
                      dataKey="alertasSiem"
                      name={t.overview.chartOpsSiem}
                      stroke="#10b981"
                      fill="url(#gradSiem)"
                      strokeWidth={2}
                      animationDuration={450}
                      activeDot={{ r: 4 }}
                    />
                  )}
                </AreaChart>
              ) : (
                <BarChart
                  data={opsTimelineData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={chartColors.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    tick={{ fontSize: 11, fill: chartColors.tick }}
                    axisLine={{ stroke: chartColors.axis }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: chartColors.tickMuted }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 2,
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      color: chartColors.tooltipText,
                      fontSize: 12,
                    }}
                  />
                  {visibleOpsSeries.mudancas && (
                    <Bar
                      dataKey="mudancas"
                      name={t.overview.chartOpsChanges}
                      fill="#0ea5e9"
                      radius={[2, 2, 0, 0]}
                    />
                  )}
                  {visibleOpsSeries.incidentes && (
                    <Bar
                      dataKey="incidentes"
                      name={t.overview.chartOpsIncidents}
                      fill="#f59e0b"
                      radius={[2, 2, 0, 0]}
                    />
                  )}
                  {visibleOpsSeries.alertasSiem && (
                    <Bar
                      dataKey="alertasSiem"
                      name={t.overview.chartOpsSiem}
                      fill="#10b981"
                      radius={[2, 2, 0, 0]}
                    />
                  )}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Live CVEs / SIEM Source Chart + Live Compliance Donut & Class Reconciliation */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Card 3: Live Vulnerability SLA <-> SIEM Source Distribution */}
        <div className="rounded-xl border border-slate-300/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78 lg:col-span-5">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {riskChartMode === 'vulns' ? t.overview.chartVulnTitle : c.siemSourceTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {riskChartMode === 'vulns' ? t.overview.chartVulnSub : c.siemSourceSub}
              </p>
            </div>
            <div className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-950/80">
              <button
                type="button"
                onClick={() => setRiskChartMode('vulns')}
                className={`whitespace-nowrap rounded-md px-2 py-1 text-[10.5px] font-semibold transition-colors ${
                  riskChartMode === 'vulns'
                    ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {c.vulnLiveMode}
              </button>
              <button
                type="button"
                onClick={() => setRiskChartMode('siem')}
                className={`whitespace-nowrap rounded-md px-2 py-1 text-[10.5px] font-semibold transition-colors ${
                  riskChartMode === 'siem'
                    ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {c.siemSourceMode}
              </button>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {riskChartMode === 'vulns' ? (
                <BarChart
                  data={liveVulnData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={chartColors.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="severidade"
                    tick={{ fontSize: 10.5, fill: chartColors.tick }}
                    axisLine={{ stroke: chartColors.axis }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: chartColors.tickMuted }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 2,
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      color: chartColors.tooltipText,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: chartColors.tick }} />
                  <Bar
                    dataKey="remediadas"
                    name={t.overview.chartVulnRemediated}
                    fill="#10b981"
                    barSize={20}
                    radius={[2, 2, 0, 0]}
                    className="cursor-pointer"
                    onClick={() => onNavigate('compliance')}
                  />
                  <Bar
                    dataKey="abertas"
                    name={t.overview.chartVulnOpen}
                    fill="#f59e0b"
                    barSize={20}
                    radius={[2, 2, 0, 0]}
                    className="cursor-pointer"
                    onClick={() => onNavigate('compliance')}
                  />
                </BarChart>
              ) : (
                <BarChart
                  data={siemBySourceData}
                  layout="vertical"
                  margin={{ top: 4, right: 14, left: 10, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={chartColors.grid}
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: chartColors.tickMuted }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="source"
                    width={78}
                    tick={{ fontSize: 10.5, fill: chartColors.tick }}
                    axisLine={{ stroke: chartColors.axis }}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 2,
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      color: chartColors.tooltipText,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: chartColors.tick }} />
                  <Bar
                    dataKey="critHigh"
                    stackId="logs"
                    name={c.siemCritHigh}
                    fill="#ef4444"
                    barSize={16}
                    className="cursor-pointer"
                    onClick={() => onNavigate('ai-lab')}
                  />
                  <Bar
                    dataKey="medLow"
                    stackId="logs"
                    name={c.siemMedLow}
                    fill="#38bdf8"
                    barSize={16}
                    radius={[0, 2, 2, 0]}
                    className="cursor-pointer"
                    onClick={() => onNavigate('ai-lab')}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="mt-2 flex items-center justify-end border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate(riskChartMode === 'vulns' ? 'compliance' : 'ai-lab')}
              className="font-semibold text-teal-700 hover:underline dark:text-cyan-400"
            >
              {riskChartMode === 'vulns' ? t.overview.chartVulnLink : c.siemSourceLink}
            </button>
          </div>
        </div>

        {/* Card 4: Live Compliance Donut + Cross-Filtering Asset Class Table */}
        <div className="rounded-xl border border-slate-300/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {t.overview.classTableTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {c.clickRowHint}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assets')}
              className="text-xs font-semibold text-teal-700 hover:underline dark:text-cyan-400"
            >
              {t.overview.classTableLink}
            </button>
          </div>

          <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
            {/* Live Interactive Compliance Donut */}
            <div className="flex flex-col items-center justify-center md:col-span-4">
              <div className="relative h-44 w-full max-w-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 2,
                        backgroundColor: chartColors.tooltipBg,
                        borderColor: chartColors.tooltipBorder,
                        color: chartColors.tooltipText,
                        fontSize: 12,
                      }}
                    />
                    <Pie
                      data={complianceDonutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={70}
                      paddingAngle={2}
                      stroke="none"
                      className="cursor-pointer"
                      onClick={(_, index) => {
                        const target = complianceDonutData[index]?.filterTarget;
                        if (!target) return;
                        onSelectStatusFilter(statusFilter === target ? 'ALL' : target);
                      }}
                    >
                      {complianceDonutData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                    {compliancePct}%
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {c.donutTitle}
                  </span>
                </div>
              </div>
              <div className="mt-1 text-center text-[10.5px] text-slate-500 dark:text-slate-400">
                {c.donutClickHint}
              </div>
            </div>

            {/* Interactive Cross-Filterable Class Breakdown Table */}
            <div className="overflow-x-auto md:col-span-8">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-3">{t.overview.colAssetClass}</th>
                    <th className="px-2 py-2 text-right">{t.overview.colTotal}</th>
                    <th className="px-2 py-2 text-right">{t.overview.colErpCmdb}</th>
                    <th className="px-2 py-2 text-right">{t.overview.colSiemLogs}</th>
                    <th className="pl-3 py-2 text-right">{t.overview.colCompliance}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {classBreakdown.map((row) => {
                    const isActiveClass = classFilter === row.assetClass;
                    return (
                      <tr
                        key={row.assetClass}
                        onClick={() =>
                          onSelectClassFilter(isActiveClass ? 'ALL' : row.assetClass)
                        }
                        className={`cursor-pointer transition-colors ${
                          isActiveClass
                            ? 'bg-blue-50/80 dark:bg-sky-950/50'
                            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                          {trEnum(row.assetClass)}
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {row.total}
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {row.synced}/{row.total}
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {row.siem}/{row.total}
                        </td>
                        <td className="pl-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <div className="h-1.5 w-14 bg-slate-100 dark:bg-slate-800">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  row.pct === 100
                                    ? 'bg-emerald-600 dark:bg-emerald-500'
                                    : row.pct >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-red-600 dark:bg-red-500'
                                }`}
                                style={{ width: `${row.pct}%` }}
                              />
                            </div>
                            <span className="w-9 font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                              {row.pct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
