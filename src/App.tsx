import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookText,
  Compass,
  Cpu,
  Crosshair,
  Download,
  HardDrive,
  Menu,
  Moon,
  Network,
  PanelRightClose,
  PanelRightOpen,
  Scale,
  ScrollText,
  Search,
  Send,
  ShieldAlert,
  Sun,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import {
  ActionPlanItem,
  CommitteeMinute,
  INITIAL_ACTION_PLANS,
  INITIAL_ASSETS,
  INITIAL_AUDITS,
  INITIAL_MINUTES,
  INITIAL_VULNERABILITIES,
  OtAsset,
  SecurityGates,
  VulnerabilityItem,
} from './data/governanceData';
import { IagsLogo } from './components/IagsLogo';
import { DashboardLens, OverviewView } from './components/OverviewView';
import { InteractionStudioView } from './components/InteractionStudioView';
import { ImpactSimulatorView } from './components/ImpactSimulatorView';
import { AssetInventoryView } from './components/AssetInventoryView';
import { ComplianceAuditView } from './components/ComplianceAuditView';
import { GovernanceMatrixView } from './components/GovernanceMatrixView';
import { ProcedureDetailView } from './components/ProcedureDetailView';
import { AiAnalystPanel } from './components/AiAnalystPanel';
import { AiTelemetryLabView } from './components/AiTelemetryLabView';
import { CyberOtBackdrop } from './components/CyberOtBackdrop';
import { UserManualView } from './components/UserManualView';
import { MANUAL_DATA, ManualDeepLinkTarget } from './data/manualData';
import { INITIAL_OT_LOGS } from './data/otLogsData';
import {
  AiChatMessage,
  buildWorkspaceContextPayload,
  streamAiChat,
} from './services/aiClient';
import { useI18n } from './i18n/I18nContext';
import { AI_UI_STRINGS } from './i18n/aiStrings';
import { LOCALE_OPTIONS } from './i18n/uiStrings';
import { getLocalizedDomainMap } from './i18n/dataTranslations';
import {
  getLocalizedProcedureMap,
  getLocalizedProcedures,
  localizedAllProceduresToMarkdown,
} from './i18n/procedureLocaleHelper';

type TabId =
  | 'overview'
  | 'studio'
  | 'simulator'
  | 'assets'
  | 'ai-lab'
  | 'compliance'
  | 'governance'
  | 'manual'
  | 'procedure';

type ThemeMode = 'light' | 'dark';

/**
 * Brand-new Cyber OT icon language for v2.0 Top Command Deck
 */
const NAV_ICONS: Record<
  Exclude<TabId, 'procedure'>,
  React.ComponentType<{ className?: string }>
> = {
  overview: Compass,
  'ai-lab': Crosshair,
  simulator: Cpu,
  assets: HardDrive,
  compliance: ShieldAlert,
  studio: Network,
  governance: Scale,
  manual: BookText,
};

const NAV_ORDER: Exclude<TabId, 'procedure'>[] = [
  'overview',
  'ai-lab',
  'simulator',
  'assets',
  'compliance',
  'studio',
  'governance',
  'manual',
];

const PATCH_SEQUENCE: VulnerabilityItem['treatmentStep'][] = [
  'Homologação Fabricante',
  'Teste Off-line',
  'Aplicação Stand-by',
  'Produção (RDM)',
  'Mitigado / Concluído',
];

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem('iags-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

export default function App() {
  const { locale, setLocale, t } = useI18n();
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [dashboardLens, setDashboardLens] = useState<DashboardLens>('all');
  const [rightDockExpanded, setRightDockExpanded] = useState(false);
  const [proceduresDrawerOpen, setProceduresDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProcedureCode, setSelectedProcedureCode] = useState<string>('IAGS-01');
  const [sidebarProcFilter, setSidebarProcFilter] = useState<string>('');

  const [assets, setAssets] = useState<OtAsset[]>(INITIAL_ASSETS);
  const [vulnerabilities, setVulnerabilities] = useState<VulnerabilityItem[]>(
    INITIAL_VULNERABILITIES
  );
  const [actionPlans, setActionPlans] = useState<ActionPlanItem[]>(INITIAL_ACTION_PLANS);
  const [minutes, setMinutes] = useState<CommitteeMinute[]>(INITIAL_MINUTES);

  // IAGS v2.0 AI Analyst, Simulator & Telemetry Lab state
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [focusedAssetTag, setFocusedAssetTag] = useState<string | undefined>(undefined);
  const [aiLabAssetTag, setAiLabAssetTag] = useState<string | undefined>(undefined);
  const [simulatorAssetTag, setSimulatorAssetTag] = useState<string | undefined>(undefined);
  const [chatMessages, setChatMessages] = useState<AiChatMessage[]>([]);
  const [isAiStreaming, setIsAiStreaming] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const isDark = theme === 'dark';
  const aiStrings = AI_UI_STRINGS[locale];

  const localizedProcedures = useMemo(() => getLocalizedProcedures(locale), [locale]);
  const localizedProcMap = useMemo(() => getLocalizedProcedureMap(locale), [locale]);
  const localizedDomainMap = useMemo(() => getLocalizedDomainMap(locale), [locale]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('iags-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [isDark, theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenProcedure = (code: string) => {
    setSelectedProcedureCode(code);
    setActiveTab('procedure');
    setProceduresDrawerOpen(false);
    setMobileMenuOpen(false);
  };

  const handleExportAllProcedures = () => {
    const blob = new Blob([localizedAllProceduresToMarkdown(locale)], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = t.markdown.compendiumFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleToggleAssetGate = (assetId: string, gate: keyof SecurityGates) => {
    setAssets((prev) =>
      prev.map((asset) => {
        if (asset.id !== assetId) return asset;
        const nextGates: SecurityGates = {
          ...asset.gates,
          [gate]: !asset.gates[gate],
        };
        const allOk = Object.values(nextGates).every(Boolean);
        return {
          ...asset,
          gates: nextGates,
          inPga: nextGates.erpAndCmdbSynced ? true : asset.inPga,
          complianceStatus: allOk
            ? 'Conforme'
            : asset.complianceStatus === 'Incidente SI'
            ? 'Incidente SI'
            : 'Ação Pendente',
        };
      })
    );
  };

  const handleAddAsset = (asset: OtAsset) => {
    setAssets((prev) => [asset, ...prev]);
  };

  const handleAdvanceVulnerability = (vulnId: string) => {
    setVulnerabilities((prev) =>
      prev.map((v) => {
        if (v.id !== vulnId) return v;
        const idx = PATCH_SEQUENCE.indexOf(v.treatmentStep);
        const nextStep =
          idx >= 0 && idx < PATCH_SEQUENCE.length - 1
            ? PATCH_SEQUENCE[idx + 1]
            : 'Mitigado / Concluído';
        return {
          ...v,
          treatmentStep: nextStep,
          rdmRef:
            nextStep === 'Produção (RDM)' && !v.rdmRef
              ? `RDM-2026-0${Math.floor(460 + Math.random() * 35)}`
              : v.rdmRef,
        };
      })
    );
  };

  const handleUpdateActionStatus = (id: string, status: ActionPlanItem['status']) => {
    setActionPlans((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const handleAddActionPlan = (plan: ActionPlanItem) => {
    setActionPlans((prev) => [plan, ...prev]);
  };

  const handleAddMinute = (minute: CommitteeMinute) => {
    setMinutes((prev) => [minute, ...prev]);
  };

  const filteredSidebarProcedures = localizedProcedures.filter((p) => {
    const q = sidebarProcFilter.trim().toLowerCase();
    if (!q) return true;
    return `${p.code} ${p.shortTitle} ${p.title}`.toLowerCase().includes(q);
  });

  const activeProcedure = localizedProcMap[selectedProcedureCode] || localizedProcedures[0];

  const getNavMeta = (navId: Exclude<TabId, 'procedure'>) => {
    if (navId === 'ai-lab') {
      return { label: aiStrings.navLabel, subtitle: aiStrings.navSubtitle };
    }
    if (navId === 'manual') {
      return {
        label: MANUAL_DATA[locale].ui.navLabel,
        subtitle: MANUAL_DATA[locale].ui.navSubtitle,
      };
    }
    return t.nav[navId];
  };

  // Concise single-line labels for the Top Command Navigation Deck
  const getCompactNavLabel = (navId: Exclude<TabId, 'procedure'>): string => {
    const labels: Record<typeof locale, Record<Exclude<TabId, 'procedure'>, string>> = {
      pt: {
        overview: 'Dashboard',
        'ai-lab': 'Telemetria IA',
        simulator: 'Simulador',
        assets: 'Ativos OT',
        compliance: 'CVEs & Audit',
        studio: 'Interações',
        governance: 'RACI',
        manual: 'Manual',
      },
      en: {
        overview: 'Dashboard',
        'ai-lab': 'AI Telemetry',
        simulator: 'Simulator',
        assets: 'OT Assets',
        compliance: 'CVEs & Audit',
        studio: 'Interactions',
        governance: 'RACI',
        manual: 'Manual',
      },
      es: {
        overview: 'Dashboard',
        'ai-lab': 'Telemetría IA',
        simulator: 'Simulador',
        assets: 'Activos OT',
        compliance: 'CVEs y Audit',
        studio: 'Interacciones',
        governance: 'RACI',
        manual: 'Manual',
      },
    };
    return labels[locale][navId];
  };

  const headerTitle =
    activeTab === 'procedure'
      ? `${activeProcedure.code} — ${activeProcedure.shortTitle}`
      : getNavMeta(activeTab).label;

  const knownAssetTags = useMemo(() => assets.map((a) => a.tag), [assets]);

  const formatNowTime = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 8);
  };

  const handleStopAiStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsAiStreaming(false);
  };

  const handleClearAiChat = () => {
    handleStopAiStreaming();
    setChatMessages([]);
    setAiError(null);
  };

  const handleSendAiMessage = async (text: string, overrideAssetTag?: string) => {
    const cleanText = text.trim();
    if (!cleanText || isAiStreaming) return;

    const effectiveAsset = overrideAssetTag !== undefined ? overrideAssetTag : focusedAssetTag;
    if (overrideAssetTag !== undefined) {
      setFocusedAssetTag(overrideAssetTag);
    }

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: cleanText,
      timestamp: formatNowTime(),
    };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantPlaceholder: AiChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      timestamp: formatNowTime(),
    };

    const historyForApi = [
      ...chatMessages
        .filter((m) => !m.error && m.text.trim().length > 0)
        .map((m) => ({ role: m.role, text: m.text })),
      { role: 'user' as const, text: cleanText },
    ];

    setChatMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setIsAiStreaming(true);
    setAiError(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const context = buildWorkspaceContextPayload({
        activeView: headerTitle,
        locale,
        focusedAssetTag: effectiveAsset,
        assets,
        vulnerabilities,
        actionPlans,
        audits: INITIAL_AUDITS,
        logs: INITIAL_OT_LOGS,
      });

      await streamAiChat({
        messages: historyForApi,
        locale,
        context,
        signal: controller.signal,
        onDelta: (chunk) => {
          setChatMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + chunk } : m))
          );
        },
      });
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        setChatMessages((prev) =>
          prev.filter((m) => !(m.id === assistantId && m.text.trim() === ''))
        );
      } else {
        const message = err instanceof Error ? err.message : 'Unable to reach AI Analyst.';
        setAiError(message);
        setChatMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, text: message, error: true } : m
          )
        );
      }
    } finally {
      abortControllerRef.current = null;
      setIsAiStreaming(false);
    }
  };

  const handleHandOffToChat = (prompt: string, assetTag?: string) => {
    setAiPanelOpen(true);
    void handleSendAiMessage(prompt, assetTag);
  };

  const handleAnalyzeAssetWithAi = (assetTag: string) => {
    const prompt =
      locale === 'pt'
        ? `Analise o ativo ${assetTag} em detalhes: verifique os 6 gates de segurança, CVEs vinculadas, logs SIEM/Firewall/PAM recentes, planos de ação e o raio de impacto nas plantas industriais.`
        : locale === 'es'
        ? `Analice el activo ${assetTag} en detalle: revise las 6 puertas de seguridad, CVEs vinculadas, logs SIEM/Firewall/PAM recientes, planes de acción y el radio de impacto en las plantas industriales.`
        : `Analyze OT asset ${assetTag} in detail: review its 6 security gates, linked CVEs, recent SIEM/Firewall/PAM logs, action plans, and operational blast radius across industrial plants.`;
    handleHandOffToChat(prompt, assetTag);
  };

  const handleOpenAssetInLab = (assetTag: string) => {
    setAiLabAssetTag(assetTag);
    setActiveTab('ai-lab');
    setMobileMenuOpen(false);
  };

  const handleOpenAssetInSimulator = (assetTag: string) => {
    setSimulatorAssetTag(assetTag);
    setActiveTab('simulator');
    setMobileMenuOpen(false);
  };

  const handleOpenInsightsLens = () => {
    setDashboardLens('insights');
    setActiveTab('overview');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPeriodicReports = () => {
    setDashboardLens('reports');
    setActiveTab('overview');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExecuteManualDeepLink = (target: ManualDeepLinkTarget) => {
    setMobileMenuOpen(false);
    if (target.type === 'procedures-drawer') {
      setProceduresDrawerOpen(true);
      return;
    }
    if (target.type === 'procedure') {
      handleOpenProcedure(target.code);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target.type === 'ai-chat') {
      if (target.prompt) {
        handleHandOffToChat(target.prompt, target.assetTag);
      } else {
        if (target.assetTag) setFocusedAssetTag(target.assetTag);
        setAiPanelOpen(true);
      }
      return;
    }
    if (target.tab === 'overview') {
      setDashboardLens(target.lens || 'all');
    } else if (target.tab === 'ai-lab' && target.assetTag) {
      setAiLabAssetTag(target.assetTag);
    } else if (target.tab === 'simulator' && target.assetTag) {
      setSimulatorAssetTag(target.assetTag);
    }
    setActiveTab(target.tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskAiAboutVuln = (cve: string, assetTag: string) => {
    const prompt =
      locale === 'pt'
        ? `Avalie o risco da vulnerabilidade ${cve} no ativo ${assetTag}, correlacione com os logs SIEM existentes, valide regras de exclusão TDI/TDE e indique a sequência segura de remediação e aprovação CAB (IAGS-10 / IAGS-03).`
        : locale === 'es'
        ? `Evalúe el riesgo de la vulnerabilidad ${cve} en el activo ${assetTag}, correlacione con los logs SIEM existentes, valide reglas de exclusión de pentest e indique la secuencia segura de remediación y aprobación CAB (IAGS-10 / IAGS-03).`
        : `Assess the risk of vulnerability ${cve} on asset ${assetTag}, correlate with existing SIEM logs, verify active pentest exclusion rules, and outline the safe patch sequence and OT-CAB criteria (IAGS-10 / IAGS-03).`;
    handleHandOffToChat(prompt, assetTag);
  };

  const renderProceduresList = () => (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {aiStrings.shell.proceduresDrawerTitle}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {aiStrings.shell.proceduresDrawerSub}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportAllProcedures}
            title={t.sidebar.exportAllTitle}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-teal-700 hover:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-400"
          >
            <Download className="h-3.5 w-3.5" />
            .md
          </button>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={sidebarProcFilter}
            onChange={(e) => setSidebarProcFilter(e.target.value)}
            placeholder={t.sidebar.filterPlaceholder}
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400"
          />
        </div>
      </div>

      <div className="flex-1 space-y-0.5 overflow-y-auto p-2.5">
        {filteredSidebarProcedures.map((proc) => {
          const active = activeTab === 'procedure' && selectedProcedureCode === proc.code;
          const dom = localizedDomainMap[proc.domain];
          return (
            <button
              key={proc.code}
              type="button"
              onClick={() => handleOpenProcedure(proc.code)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors ${
                active
                  ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-xs"
                style={{ backgroundColor: active ? (isDark ? '#020617' : '#ffffff') : dom.accentHex }}
              />
              <span
                className={`shrink-0 font-mono text-[11px] font-semibold ${
                  active ? 'opacity-90' : 'text-teal-700 dark:text-cyan-400'
                }`}
              >
                {proc.code}
              </span>
              <span className="truncate text-xs font-medium">{proc.shortTitle}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Right rail utility items (distinct Cyber OT icon set & repositioned to RIGHT edge)
  const rightDockUtilities = [
    {
      id: 'norms',
      icon: ScrollText,
      label: aiStrings.shell.proceduresDrawerBtn,
      sub: 'IAGS-01 → IAGS-15',
      active: activeTab === 'procedure' || proceduresDrawerOpen,
      onClick: () => setProceduresDrawerOpen((prev) => !prev),
    },
    {
      id: 'insights',
      icon: Zap,
      label: locale === 'pt' ? 'Insights & GMUDs' : locale === 'es' ? 'Insights y GMUDs' : 'Insights & GMUDs',
      sub: locale === 'pt' ? 'Propostas IA' : locale === 'es' ? 'Propuestas IA' : 'AI Proposals',
      active: activeTab === 'overview' && dashboardLens === 'insights',
      onClick: handleOpenInsightsLens,
    },
    {
      id: 'reports',
      icon: Send,
      label: aiStrings.shell.quickReportsBtn,
      sub: locale === 'pt' ? 'Envio Periódico' : locale === 'es' ? 'Envío Periódico' : 'Scheduled Dispatch',
      active: activeTab === 'overview' && dashboardLens === 'reports',
      onClick: handleOpenPeriodicReports,
    },
    {
      id: 'manual',
      icon: BookText,
      label: MANUAL_DATA[locale].ui.navLabel,
      sub: MANUAL_DATA[locale].ui.navSubtitle,
      active: activeTab === 'manual',
      onClick: () => {
        setActiveTab('manual');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'export',
      icon: Download,
      label: locale === 'pt' ? 'Exportar Normas' : locale === 'es' ? 'Exportar Normas' : 'Export Norms',
      sub: 'Markdown (.md)',
      active: false,
      onClick: handleExportAllProcedures,
    },
  ];

  return (
    <div className="relative min-h-screen bg-slate-100 text-slate-900 transition-colors duration-200 dark:bg-[#030913] dark:text-slate-100">
      {/* v2.0 Full-Viewport Modern Cyber OT Backdrop */}
      <CyberOtBackdrop isDark={isDark} />

      {/* v2.0 Top Command Bar (Brand + Horizontal Primary Navigation + AI Analyst CTA) */}
      <header className="sticky top-0 z-30 border-b border-slate-300/75 bg-white/82 backdrop-blur-xl transition-colors duration-200 dark:border-cyan-500/20 dark:bg-[#06101e]/84">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand Lockup */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-300 p-1.5 text-slate-700 dark:border-slate-700 dark:text-slate-200 lg:hidden"
              aria-label={t.openNavAria}
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setDashboardLens('all');
                setActiveTab('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label={t.backToDashboardAria}
              className="flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
            >
              <IagsLogo variant="mark" size="md" />
              <div className="hidden sm:block">
                <div className="font-display text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-white">
                  IAGS <span className="font-mono text-xs text-teal-700 dark:text-cyan-400">2.0</span>
                </div>
                <div className="font-mono text-[10px] text-slate-500 whitespace-nowrap dark:text-slate-400">
                  Cyber OT Command
                </div>
              </div>
            </button>
          </div>

          {/* Zone 2: Horizontal Top Module Navigation Deck (Repositioned from Left Sidebar!) */}
          <nav
            aria-label="Primary Workspace Navigation"
            className="hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto lg:flex"
          >
            {NAV_ORDER.map((navId) => {
              const Icon = NAV_ICONS[navId];
              const active = activeTab === navId;
              return (
                <button
                  key={navId}
                  type="button"
                  onClick={() => {
                    if (navId === 'overview') setDashboardLens('all');
                    setActiveTab(navId);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-teal-700/10 text-teal-800 dark:bg-cyan-500/15 dark:text-cyan-300'
                      : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active
                        ? 'text-teal-700 dark:text-cyan-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span>{getCompactNavLabel(navId)}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 -bottom-[13px] h-0.5 bg-teal-700 dark:bg-cyan-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Command Action (AI Analyst) */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Mobile-only Theme + Norms shortcuts */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? t.switchToLightAria : t.switchToDarkAria}
              className="inline-flex shrink-0 items-center rounded-lg border border-slate-300 bg-white/90 p-2 text-slate-700 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 lg:hidden"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setAiPanelOpen((prev) => !prev)}
              aria-expanded={aiPanelOpen}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                aiPanelOpen
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                  : 'bg-teal-700 text-white hover:bg-teal-800 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400'
              }`}
            >
              <Terminal className="h-3.5 w-3.5 shrink-0" />
              <span>{aiPanelOpen ? aiStrings.headerBtnClose : aiStrings.headerBtnOpen}</span>
            </button>
          </div>
        </div>
      </header>

      {/* NEW v2.0 Right-Edge Floating Cyber OT Command Rail (Repositioned from Left to Right!) */}
      {!aiPanelOpen && (
        <aside
          aria-label="Cyber OT Utility Rail"
          className={`fixed bottom-0 right-0 top-16 z-20 hidden flex-col border-l border-slate-300/75 bg-white/82 backdrop-blur-xl transition-[width] duration-200 dark:border-cyan-500/20 dark:bg-[#06101e]/84 lg:flex ${
            rightDockExpanded ? 'w-60' : 'w-[68px]'
          }`}
        >
          {/* Utility Quick Launchers */}
          <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
            {rightDockUtilities.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={rightDockExpanded ? undefined : `${item.label} — ${item.sub}`}
                  onClick={item.onClick}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors ${
                    rightDockExpanded ? 'justify-start' : 'justify-center'
                  } ${
                    item.active
                      ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                      : 'text-slate-600 hover:bg-slate-200/75 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-cyan-500/15 dark:hover:text-cyan-300'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {rightDockExpanded && (
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold leading-tight">
                        {item.label}
                      </div>
                      <div
                        className={`mt-0.5 truncate font-mono text-[10px] leading-tight ${
                          item.active
                            ? 'opacity-85'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.sub}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Controls: Locale Switcher + Light/Dark Theme + Expand/Collapse */}
          <div className="space-y-2 border-t border-slate-200/80 p-2.5 dark:border-slate-800/80">
            {/* Compact Locale Switcher */}
            <div
              role="group"
              aria-label={t.languageLabel}
              className={`grid gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950/80 ${
                rightDockExpanded ? 'grid-cols-3' : 'grid-cols-1'
              }`}
            >
              {LOCALE_OPTIONS.map((opt) => {
                const selected = locale === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLocale(opt.id)}
                    aria-pressed={selected}
                    title={opt.label}
                    className={`rounded-md py-1 font-mono text-[10.5px] font-semibold transition-colors ${
                      selected
                        ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {opt.code}
                  </button>
                );
              })}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? t.switchToLightAria : t.switchToDarkAria}
              title={isDark ? t.themeLight : t.themeDark}
              className={`flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white/90 px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-cyan-400 ${
                rightDockExpanded ? 'justify-start' : 'justify-center'
              }`}
            >
              {isDark ? (
                <Sun className="h-4 w-4 shrink-0 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 shrink-0 text-teal-700" />
              )}
              {rightDockExpanded && (
                <span className="truncate">{isDark ? t.themeLight : t.themeDark}</span>
              )}
            </button>

            {/* Expand / Collapse Right Rail */}
            <button
              type="button"
              onClick={() => setRightDockExpanded((prev) => !prev)}
              title={rightDockExpanded ? aiStrings.shell.collapseRail : aiStrings.shell.expandRail}
              className={`flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-2.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white ${
                rightDockExpanded ? 'justify-start' : 'justify-center'
              }`}
            >
              {rightDockExpanded ? (
                <>
                  <PanelRightClose className="h-4 w-4 shrink-0" />
                  <span className="truncate">{aiStrings.shell.collapseRail}</span>
                </>
              ) : (
                <PanelRightOpen className="h-4 w-4 shrink-0" />
              )}
            </button>
          </div>
        </aside>
      )}

      {/* Slide-Over Normative Procedures Library Drawer (Opens from RIGHT side!) */}
      {proceduresDrawerOpen && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setProceduresDrawerOpen(false)}
          />
          <div
            className={`relative z-50 flex h-full w-80 max-w-[90vw] flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-cyan-500/25 dark:bg-[#081322] ${
              !aiPanelOpen ? (rightDockExpanded ? 'lg:mr-60' : 'lg:mr-[68px]') : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <span className="font-mono text-[11px] font-semibold text-teal-700 dark:text-cyan-400">
                IAGS-01 · IAGS-15
              </span>
              <button
                type="button"
                onClick={() => setProceduresDrawerOpen(false)}
                aria-label={t.closeNavAria}
                className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderProceduresList()}
            <div className="border-t border-slate-200 px-4 py-2.5 text-[10.5px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <p className="font-mono leading-snug">{t.sidebar.standardsFooter}</p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-80 max-w-[88vw] flex-col bg-white shadow-xl dark:bg-[#081322]">
            <div className="flex items-center gap-2 border-b border-slate-200 p-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setDashboardLens('all');
                  setActiveTab('overview');
                  setMobileMenuOpen(false);
                }}
                aria-label={t.backToDashboardAria}
                className="flex-1 text-left focus:outline-none"
              >
                <IagsLogo variant="full" />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.closeNavAria}
                className="shrink-0 self-start rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-slate-200 p-2.5 dark:border-slate-800">
              <div className="space-y-0.5">
                {NAV_ORDER.map((navId) => {
                  const Icon = NAV_ICONS[navId];
                  const active = activeTab === navId;
                  const navMeta = getNavMeta(navId);
                  return (
                    <button
                      key={navId}
                      type="button"
                      onClick={() => {
                        if (navId === 'overview') setDashboardLens('all');
                        setActiveTab(navId);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold ${
                        active
                          ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{navMeta.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-1 border-t border-slate-200 pt-2.5 dark:border-slate-800">
                {LOCALE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLocale(opt.id)}
                    className={`flex-1 rounded-md py-1 font-mono text-xs font-semibold ${
                      locale === opt.id
                        ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {opt.code}
                  </button>
                ))}
              </div>
            </div>

            {renderProceduresList()}
          </div>
        </div>
      )}

      {/* Main Content Canvas (Balanced cleanly against Right Utility Rail / AI Panel) */}
      <div
        className={`relative z-10 transition-[padding] duration-200 ${
          aiPanelOpen
            ? 'xl:pr-[420px]'
            : rightDockExpanded
            ? 'lg:pr-60'
            : 'lg:pr-[68px]'
        }`}
      >
        <main className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6">
          {/* Subtle Contextual View Breadcrumb for non-Overview tabs */}
          {activeTab !== 'overview' && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2 font-mono">
                <button
                  type="button"
                  onClick={() => {
                    setDashboardLens('all');
                    setActiveTab('overview');
                  }}
                  className="font-semibold text-teal-700 hover:underline dark:text-cyan-400"
                >
                  IAGS 2.0
                </button>
                <span aria-hidden="true">/</span>
                <h1 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {headerTitle}
                </h1>
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewView
              assets={assets}
              vulnerabilities={vulnerabilities}
              actionPlans={actionPlans}
              audits={INITIAL_AUDITS}
              logs={INITIAL_OT_LOGS}
              minutes={minutes}
              isDark={isDark}
              initialLens={dashboardLens}
              onAddMinute={handleAddMinute}
              onAddActionPlan={handleAddActionPlan}
              onOpenProcedure={handleOpenProcedure}
              onOpenAssetInLab={handleOpenAssetInLab}
              onOpenAssetInSimulator={handleOpenAssetInSimulator}
              onAnalyzeAssetWithAi={handleAnalyzeAssetWithAi}
              onHandOffToChat={handleHandOffToChat}
              onNavigate={(tab) => {
                if (tab === 'overview') setDashboardLens('all');
                setActiveTab(tab);
              }}
            />
          )}

          {activeTab === 'studio' && (
            <InteractionStudioView
              isDark={isDark}
              onOpenProcedure={handleOpenProcedure}
            />
          )}

          {activeTab === 'simulator' && (
            <ImpactSimulatorView
              assets={assets}
              vulnerabilities={vulnerabilities}
              actionPlans={actionPlans}
              audits={INITIAL_AUDITS}
              logs={INITIAL_OT_LOGS}
              isDark={isDark}
              initialAssetTag={simulatorAssetTag}
              onOpenProcedure={handleOpenProcedure}
              onAddActionPlan={handleAddActionPlan}
            />
          )}

          {activeTab === 'procedure' && (
            <ProcedureDetailView
              procedure={activeProcedure}
              isDark={isDark}
              onNavigateToProcedure={handleOpenProcedure}
            />
          )}

          {activeTab === 'assets' && (
            <AssetInventoryView
              assets={assets}
              onToggleGate={handleToggleAssetGate}
              onAddAsset={handleAddAsset}
              onAnalyzeAssetWithAi={handleAnalyzeAssetWithAi}
              onCorrelateAssetLogs={handleOpenAssetInLab}
            />
          )}

          {activeTab === 'ai-lab' && (
            <AiTelemetryLabView
              assets={assets}
              vulnerabilities={vulnerabilities}
              actionPlans={actionPlans}
              audits={INITIAL_AUDITS}
              logs={INITIAL_OT_LOGS}
              initialAssetTag={aiLabAssetTag}
              onOpenProcedure={handleOpenProcedure}
              onHandOffToChat={handleHandOffToChat}
            />
          )}

          {activeTab === 'compliance' && (
            <ComplianceAuditView
              assets={assets}
              audits={INITIAL_AUDITS}
              vulnerabilities={vulnerabilities}
              actionPlans={actionPlans}
              logs={INITIAL_OT_LOGS}
              onAdvanceVulnerability={handleAdvanceVulnerability}
              onUpdateActionStatus={handleUpdateActionStatus}
              onAddActionPlan={handleAddActionPlan}
              onAskAiAboutVuln={handleAskAiAboutVuln}
              onOpenProcedure={handleOpenProcedure}
            />
          )}

          {activeTab === 'governance' && (
            <GovernanceMatrixView onOpenProcedure={handleOpenProcedure} />
          )}

          {activeTab === 'manual' && (
            <UserManualView
              assets={assets}
              vulnerabilities={vulnerabilities}
              logs={INITIAL_OT_LOGS}
              isDark={isDark}
              onExecuteDeepLink={handleExecuteManualDeepLink}
              onOpenProcedure={handleOpenProcedure}
            />
          )}
        </main>
      </div>

      {/* Docked Right-Hand IAGS AI Analyst Panel */}
      <AiAnalystPanel
        isOpen={aiPanelOpen}
        onClose={() => setAiPanelOpen(false)}
        messages={chatMessages}
        isStreaming={isAiStreaming}
        error={aiError}
        activeViewLabel={headerTitle}
        focusedAssetTag={focusedAssetTag}
        knownAssetTags={knownAssetTags}
        onClearFocusedAsset={() => setFocusedAssetTag(undefined)}
        onSendMessage={(text) => void handleSendAiMessage(text)}
        onStopStreaming={handleStopAiStreaming}
        onClearChat={handleClearAiChat}
        onOpenProcedure={handleOpenProcedure}
        onOpenAssetInLab={handleOpenAssetInLab}
      />
    </div>
  );
}
