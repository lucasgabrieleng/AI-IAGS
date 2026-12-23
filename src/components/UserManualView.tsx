import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Check,
  Download,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { OtAsset, VulnerabilityItem } from '../data/governanceData';
import { OtLogEntry } from '../data/otLogsData';
import {
  MANUAL_DATA,
  ManualCategoryId,
  ManualDeepLinkTarget,
  ManualRoleId,
} from '../data/manualData';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedDomainMap } from '../i18n/dataTranslations';
import { getLocalizedProcedures } from '../i18n/procedureLocaleHelper';
import { CyberOtHeroFrame } from './CyberOtBackdrop';

interface UserManualViewProps {
  assets: OtAsset[];
  vulnerabilities: VulnerabilityItem[];
  logs: OtLogEntry[];
  isDark: boolean;
  onExecuteDeepLink: (target: ManualDeepLinkTarget) => void;
  onOpenProcedure: (code: string) => void;
}

const CHECKLIST_STORAGE_KEY = 'iags-v2-manual-checklist';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const UserManualView: React.FC<UserManualViewProps> = ({
  assets,
  vulnerabilities,
  logs,
  isDark,
  onExecuteDeepLink,
  onOpenProcedure,
}) => {
  const { locale } = useI18n();
  const bundle = MANUAL_DATA[locale];
  const ui = bundle.ui;

  const localizedProcedures = useMemo(() => getLocalizedProcedures(locale), [locale]);
  const localizedDomainMap = useMemo(() => getLocalizedDomainMap(locale), [locale]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ManualCategoryId>('all');
  const [activeRole, setActiveRole] = useState<ManualRoleId>('ciso');
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(completedSteps));
    } catch {
      // ignore storage errors
    }
  }, [completedSteps]);

  const liveMetrics = useMemo(() => {
    const compliant = assets.filter((a) => a.complianceStatus === 'Conforme').length;
    const openHighCves = vulnerabilities.filter(
      (v) =>
        (v.severity === 'Crítica' || v.severity === 'Alta') &&
        v.treatmentStep !== 'Mitigado / Concluído'
    ).length;
    const highLogs = logs.filter(
      (l) => l.severity === 'Critical' || l.severity === 'High'
    ).length;
    return {
      totalNorms: localizedProcedures.length,
      compliant,
      totalAssets: assets.length,
      openHighCves,
      highLogs,
    };
  }, [assets, vulnerabilities, logs, localizedProcedures.length]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bundle.chapters.filter((ch) => {
      if (selectedCategory !== 'all' && ch.category !== selectedCategory) return false;
      if (!q) return true;
      const haystack = [
        ch.number,
        ch.title,
        ch.subtitle,
        ch.summary,
        ...ch.highlights,
        ...ch.howToSteps,
        ...ch.relatedProcedures,
        ...ch.actions.map((a) => a.label),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [bundle.chapters, searchQuery, selectedCategory]);

  const currentPlaybook = useMemo(
    () => bundle.playbooks.find((p) => p.id === activeRole) || bundle.playbooks[0],
    [bundle.playbooks, activeRole]
  );

  const playbookCompletedCount = useMemo(
    () => currentPlaybook.steps.filter((s) => completedSteps[s.id]).length,
    [currentPlaybook, completedSteps]
  );

  const togglePlaybookStep = (stepId: string) => {
    setCompletedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const resetCurrentPlaybook = () => {
    setCompletedSteps((prev) => {
      const next = { ...prev };
      for (const s of currentPlaybook.steps) {
        delete next[s.id];
      }
      return next;
    });
  };

  const scrollToChapter = (id: string) => {
    const el = document.getElementById(`manual-ch-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDownloadStandaloneHtml = () => {
    const chaptersHtml = bundle.chapters
      .map(
        (ch) => `
      <section class="chapter" id="${escapeHtml(ch.id)}" data-category="${escapeHtml(ch.category)}">
        <div class="chapter-meta">${escapeHtml(ui.categories[ch.category])} · ${escapeHtml(
          ch.relatedProcedures.join(' / ')
        )}</div>
        <h2>${escapeHtml(ch.number)}. ${escapeHtml(ch.title)}</h2>
        <p class="chapter-sub">${escapeHtml(ch.subtitle)}</p>
        <p class="chapter-summary">${escapeHtml(ch.summary)}</p>
        <div class="two-col">
          <div>
            <h3>${escapeHtml(ui.highlightsTitle)}</h3>
            <ul>${ch.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
          </div>
          <div>
            <h3>${escapeHtml(ui.howToTitle)}</h3>
            <ol>${ch.howToSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
          </div>
        </div>
      </section>`
      )
      .join('\n');

    const playbooksHtml = bundle.playbooks
      .map(
        (pb) => `
      <div class="playbook-card">
        <h3>${escapeHtml(pb.label)}</h3>
        <p class="muted">${escapeHtml(pb.focus)}</p>
        <ol>${pb.steps
          .map(
            (s) =>
              `<li><strong>${escapeHtml(s.title)}</strong> — ${escapeHtml(s.detail)}</li>`
          )
          .join('')}</ol>
      </div>`
      )
      .join('\n');

    const procsHtml = localizedProcedures
      .map(
        (p) => `
      <tr>
        <td class="mono"><strong>${escapeHtml(p.code)}</strong></td>
        <td>${escapeHtml(p.shortTitle)}</td>
        <td>${escapeHtml(localizedDomainMap[p.domain]?.label || p.domain)}</td>
      </tr>`
      )
      .join('\n');

    const tocHtml = bundle.chapters
      .map(
        (ch) =>
          `<a href="#${escapeHtml(ch.id)}"><span class="mono">${escapeHtml(
            ch.number
          )}</span> ${escapeHtml(ch.title)}</a>`
      )
      .join('\n');

    const html = `<!doctype html>
<html lang="${locale === 'pt' ? 'pt-BR' : locale === 'es' ? 'es' : 'en'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(ui.heroTitle)}</title>
  <style>
    :root { --bg:#f4f7f9; --surface:#ffffff; --border:#d5e2ea; --text:#0f172a; --muted:#475569; --accent:#0f766e; }
    [data-theme="dark"] { --bg:#050b14; --surface:#081322; --border:#163147; --text:#f8fafc; --muted:#94a3b8; --accent:#22d3ee; }
    * { box-sizing:border-box; }
    html { scroll-behavior:smooth; }
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--text); line-height:1.6; }
    .mono { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; }
    header { position:sticky; top:0; z-index:20; background:var(--surface); border-bottom:1px solid var(--border); padding:14px 24px; display:flex; align-items:center; justify-content:space-between; gap:16px; }
    .brand { font-weight:700; font-size:15px; }
    .controls { display:flex; gap:10px; align-items:center; }
    input[type="search"] { padding:7px 12px; border:1px solid var(--border); background:var(--bg); color:var(--text); font-size:13px; width:260px; }
    button { padding:7px 12px; border:1px solid var(--border); background:var(--surface); color:var(--text); font-size:12px; font-weight:600; cursor:pointer; }
    .layout { max-width:1360px; margin:0 auto; display:grid; grid-template-columns:280px 1fr; gap:28px; padding:28px 24px 64px; }
    @media (max-width:920px) { .layout { grid-template-columns:1fr; } aside { position:static !important; } }
    aside { position:sticky; top:76px; align-self:start; border:1px solid var(--border); background:var(--surface); padding:18px; }
    aside h4 { margin:0 0 12px; font-size:12px; text-transform:uppercase; letter-spacing:0.06em; color:var(--muted); }
    aside a { display:block; padding:6px 0; color:var(--muted); text-decoration:none; font-size:13px; border-bottom:1px solid var(--border); }
    aside a:last-child { border-bottom:none; }
    aside a:hover { color:var(--accent); }
    .hero, .chapter, .playbook-card, .procs-box { border:1px solid var(--border); background:var(--surface); padding:24px; margin-bottom:20px; }
    .eyebrow { color:var(--accent); font-size:12px; font-weight:600; }
    h1 { margin:8px 0; font-size:26px; line-height:1.25; }
    h2 { margin:6px 0 4px; font-size:20px; }
    h3 { margin:14px 0 8px; font-size:14px; }
    .chapter-meta, .chapter-sub, .muted { color:var(--muted); font-size:13px; }
    .two-col { display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-top:16px; padding-top:16px; border-top:1px solid var(--border); }
    @media (max-width:720px) { .two-col { grid-template-columns:1fr; } }
    ul, ol { margin:0; padding-left:20px; font-size:14px; }
    li { margin-bottom:6px; }
    table { width:100%; border-collapse:collapse; font-size:13px; margin-top:12px; }
    th, td { text-align:left; padding:9px 10px; border-bottom:1px solid var(--border); }
  </style>
</head>
<body data-theme="${isDark ? 'dark' : 'light'}">
  <header>
    <div class="brand">IAGS v2.0 — ${escapeHtml(ui.navLabel)}</div>
    <div class="controls">
      <input id="q" type="search" placeholder="${escapeHtml(ui.searchPlaceholder)}" />
      <button id="themeBtn" type="button">Light / Dark</button>
      <button type="button" onclick="window.print()">Print / PDF</button>
    </div>
  </header>
  <div class="layout">
    <aside>
      <h4>${escapeHtml(ui.tocTitle)}</h4>
      ${tocHtml}
      <a href="#playbooks">→ ${escapeHtml(ui.playbooksTitle)}</a>
      <a href="#norms-table">→ ${escapeHtml(ui.proceduresIndexTitle)}</a>
    </aside>
    <main>
      <div class="hero">
        <div class="eyebrow mono">${escapeHtml(ui.eyebrow)}</div>
        <h1>${escapeHtml(ui.heroTitle)}</h1>
        <p class="muted">${escapeHtml(ui.heroSubtitle)}</p>
      </div>
      ${chaptersHtml}
      <section id="playbooks">
        <h2>${escapeHtml(ui.playbooksTitle)}</h2>
        ${playbooksHtml}
      </section>
      <section id="norms-table" class="procs-box">
        <h2>${escapeHtml(ui.proceduresIndexTitle)}</h2>
        <table>
          <thead><tr><th>Code</th><th>Procedure</th><th>Domain</th></tr></thead>
          <tbody>${procsHtml}</tbody>
        </table>
      </section>
    </main>
  </div>
  <script>
    const q = document.getElementById('q');
    const chapters = Array.from(document.querySelectorAll('.chapter'));
    q.addEventListener('input', () => {
      const term = q.value.trim().toLowerCase();
      chapters.forEach((el) => {
        el.style.display = !term || el.textContent.toLowerCase().includes(term) ? '' : 'none';
      });
    });
    document.getElementById('themeBtn').addEventListener('click', () => {
      document.body.dataset.theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    });
  </script>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IAGS-v2-Manual-${locale.toUpperCase()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const categoryOrder: ManualCategoryId[] = ['all', 'dashboard', 'ai', 'operations', 'governance'];

  return (
    <div className="space-y-6">
      {/* Manual Hero with Live Search, Category Filter & Quick Global Actions */}
      <CyberOtHeroFrame isDark={isDark}>
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0 max-w-3xl">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-cyan-400">
                {ui.eyebrow}
              </div>
              <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                {ui.heroTitle}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                {ui.heroSubtitle}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadStandaloneHtml}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                <Download className="h-3.5 w-3.5" />
                {ui.exportHtmlBtn}
              </button>
              <button
                type="button"
                onClick={() => onExecuteDeepLink({ type: 'procedures-drawer' })}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300/90 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-800 backdrop-blur-md transition-colors hover:border-teal-600 hover:text-teal-700 dark:border-cyan-500/25 dark:bg-[#081322]/90 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {ui.openNormsBtn}
              </button>
              <button
                type="button"
                onClick={() => onExecuteDeepLink({ type: 'ai-chat' })}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300/90 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-800 backdrop-blur-md transition-colors hover:border-teal-600 hover:text-teal-700 dark:border-cyan-500/25 dark:bg-[#081322]/90 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
              >
                <Bot className="h-3.5 w-3.5" />
                {ui.openAiBtn}
              </button>
            </div>
          </div>

          {/* Search & Category Filter Bar */}
          <div className="mt-5 flex flex-col gap-3 border-t border-slate-200/80 pt-4 dark:border-cyan-500/15 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ui.searchPlaceholder}
                className="w-full rounded-lg border border-slate-300/90 bg-white/95 py-2 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none dark:border-cyan-500/25 dark:bg-[#060f1d] dark:text-slate-100 dark:focus:border-cyan-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={ui.clearSearchBtn}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1 overflow-x-auto rounded-lg border border-slate-200/90 bg-white/85 p-1 dark:border-cyan-500/20 dark:bg-[#060f1d]/90">
              {categoryOrder.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                    }`}
                  >
                    {ui.categories[cat]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </CyberOtHeroFrame>

      {/* Live Workspace Orientation Strip (Dynamic Telemetry Deep-Links) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onExecuteDeepLink({ type: 'procedures-drawer' })}
          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3.5 text-left backdrop-blur-xl transition-colors hover:border-teal-500 dark:border-cyan-500/20 dark:bg-[#081322]/78 dark:hover:border-cyan-400/60"
        >
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{ui.liveNormsLabel}</div>
            <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
              {liveMetrics.totalNorms}
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-teal-700 dark:text-cyan-400" />
        </button>

        <button
          type="button"
          onClick={() => onExecuteDeepLink({ type: 'tab', tab: 'assets' })}
          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3.5 text-left backdrop-blur-xl transition-colors hover:border-teal-500 dark:border-cyan-500/20 dark:bg-[#081322]/78 dark:hover:border-cyan-400/60"
        >
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{ui.liveAssetsLabel}</div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
              {liveMetrics.compliant}/{liveMetrics.totalAssets}
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-teal-700 dark:text-cyan-400" />
        </button>

        <button
          type="button"
          onClick={() => onExecuteDeepLink({ type: 'tab', tab: 'compliance' })}
          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3.5 text-left backdrop-blur-xl transition-colors hover:border-teal-500 dark:border-cyan-500/20 dark:bg-[#081322]/78 dark:hover:border-cyan-400/60"
        >
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{ui.liveCvesLabel}</div>
            <div className="mt-1 font-mono text-xl font-bold text-amber-700 tabular-nums dark:text-amber-400">
              {liveMetrics.openHighCves}
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-teal-700 dark:text-cyan-400" />
        </button>

        <button
          type="button"
          onClick={() => onExecuteDeepLink({ type: 'tab', tab: 'ai-lab' })}
          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3.5 text-left backdrop-blur-xl transition-colors hover:border-teal-500 dark:border-cyan-500/20 dark:bg-[#081322]/78 dark:hover:border-cyan-400/60"
        >
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{ui.liveLogsLabel}</div>
            <div className="mt-1 font-mono text-xl font-bold text-red-700 tabular-nums dark:text-red-400">
              {liveMetrics.highLogs}
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-teal-700 dark:text-cyan-400" />
        </button>
      </div>

      {/* Interactive Role-Based Playbooks */}
      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78">
        <div className="flex flex-col gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-cyan-500/15 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {ui.playbooksTitle}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {ui.playbooksSubtitle}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1 overflow-x-auto rounded-lg border border-slate-200/90 bg-slate-50/90 p-1 dark:border-cyan-500/20 dark:bg-[#060f1d]/90">
            {bundle.playbooks.map((pb) => {
              const active = pb.id === currentPlaybook.id;
              return (
                <button
                  key={pb.id}
                  type="button"
                  onClick={() => setActiveRole(pb.id)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-teal-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                      : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {pb.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-slate-600 dark:text-slate-300">{currentPlaybook.focus}</p>
            <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
              <span className="font-semibold text-teal-700 dark:text-cyan-400">
                {playbookCompletedCount}/{currentPlaybook.steps.length} {ui.progressLabel}
              </span>
              {playbookCompletedCount > 0 && (
                <button
                  type="button"
                  onClick={resetCurrentPlaybook}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  {ui.resetChecklistBtn}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {currentPlaybook.steps.map((step, idx) => {
              const done = Boolean(completedSteps[step.id]);
              return (
                <div
                  key={step.id}
                  className={`flex flex-col justify-between gap-3 rounded-lg border p-4 transition-colors ${
                    done
                      ? 'border-emerald-300/80 bg-emerald-50/40 dark:border-emerald-700/60 dark:bg-emerald-950/25'
                      : 'border-slate-200/80 bg-slate-50/60 dark:border-cyan-500/15 dark:bg-[#060f1d]/65'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => togglePlaybookStep(step.id)}
                      aria-pressed={done}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        done
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-transparent hover:border-teal-600 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-cyan-400'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <div className="min-w-0">
                      <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                        0{idx + 1}
                      </div>
                      <h4
                        className={`text-xs font-bold leading-snug ${
                          done
                            ? 'text-slate-500 line-through dark:text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {step.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {step.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onExecuteDeepLink(step.action.target)}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-slate-300/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:border-teal-600 hover:bg-teal-50 dark:border-cyan-500/25 dark:bg-[#081322] dark:text-cyan-300 dark:hover:border-cyan-400 dark:hover:bg-cyan-500/10"
                    >
                      {step.action.label}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Two-Column Documentation Body */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sticky Chapter Index + Global Shortcuts */}
        <aside className="space-y-5 lg:col-span-3">
          <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78 lg:sticky lg:top-20">
            <h3 className="font-display text-xs font-bold text-slate-900 dark:text-white">
              {ui.tocTitle}
            </h3>
            <nav className="mt-3 divide-y divide-slate-100 dark:divide-cyan-500/10">
              {filteredChapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToChapter(ch.id)}
                  className="flex w-full items-start gap-2.5 py-2 text-left text-xs text-slate-600 transition-colors hover:text-teal-700 dark:text-slate-300 dark:hover:text-cyan-300"
                >
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-teal-700 tabular-nums dark:text-cyan-400">
                    {ch.number}
                  </span>
                  <span className="leading-snug">{ch.title}</span>
                </button>
              ))}
            </nav>

            <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-cyan-500/15">
              <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white">
                {ui.shortcutsTitle}
              </h4>
              <dl className="mt-2.5 space-y-2.5 text-xs">
                {ui.shortcuts.map((sc) => (
                  <div key={sc.key}>
                    <dt className="font-mono text-[11px] font-semibold text-teal-800 dark:text-cyan-300">
                      {sc.key}
                    </dt>
                    <dd className="mt-0.5 leading-snug text-slate-500 dark:text-slate-400">
                      {sc.desc}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </aside>

        {/* Dynamic Interactive Chapter Stream */}
        <div className="space-y-5 lg:col-span-9">
          {filteredChapters.length === 0 ? (
            <div className="rounded-xl border border-slate-200/80 bg-white/80 p-10 text-center backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {ui.noResultsTitle}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {ui.noResultsSub}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                {ui.clearSearchBtn}
              </button>
            </div>
          ) : (
            filteredChapters.map((ch) => (
              <article
                key={ch.id}
                id={`manual-ch-${ch.id}`}
                className="scroll-mt-24 rounded-xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl sm:p-6 dark:border-cyan-500/20 dark:bg-[#081322]/78"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-teal-700 dark:text-cyan-400">
                      {ui.categories[ch.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {ui.relatedNormsTitle}:{' '}
                      {ch.relatedProcedures.map((code, idx) => (
                        <React.Fragment key={code}>
                          {idx > 0 && ' / '}
                          <button
                            type="button"
                            onClick={() => onOpenProcedure(code)}
                            className="font-semibold text-slate-700 underline-offset-2 hover:text-teal-700 hover:underline dark:text-slate-200 dark:hover:text-cyan-300"
                          >
                            {code}
                          </button>
                        </React.Fragment>
                      ))}
                    </span>
                  </div>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {ch.number}. {ch.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {ch.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {ch.summary}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-200/80 pt-4 dark:border-cyan-500/15 md:grid-cols-2">
                  <div>
                    <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white">
                      {ui.highlightsTitle}
                    </h4>
                    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {ch.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-0.5 font-mono text-[11px] font-bold text-teal-700 dark:text-cyan-400">
                            •
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white">
                      {ui.howToTitle}
                    </h4>
                    <ol className="mt-2 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {ch.howToSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold text-slate-400 tabular-nums">
                            {idx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {/* Live Interactive Deep Links */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-4 dark:border-cyan-500/15">
                  <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {ui.quickActionsTitle}:
                  </span>
                  {ch.actions.map((act, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onExecuteDeepLink(act.target)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        act.primary
                          ? 'bg-teal-700 text-white hover:bg-teal-800 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400'
                          : 'border border-slate-300/90 bg-white text-slate-800 hover:border-teal-600 hover:text-teal-700 dark:border-cyan-500/25 dark:bg-[#060f1d] dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300'
                      }`}
                    >
                      {act.label}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {/* Quick Jump Grid to All 15 IAGS Normative Procedures */}
      <section className="rounded-xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/20 dark:bg-[#081322]/78">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {ui.proceduresIndexTitle}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {ui.proceduresIndexSubtitle}
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">IAGS-01 → IAGS-15</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {localizedProcedures.map((proc) => {
            const domain = localizedDomainMap[proc.domain];
            return (
              <button
                key={proc.code}
                type="button"
                onClick={() => onOpenProcedure(proc.code)}
                className="group flex items-start justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-left transition-colors hover:border-teal-600 hover:bg-white dark:border-cyan-500/15 dark:bg-[#060f1d]/70 dark:hover:border-cyan-400/60 dark:hover:bg-[#0b1b30]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="font-bold text-teal-700 dark:text-cyan-400">{proc.code}</span>
                    <span className="truncate text-slate-500 dark:text-slate-400">
                      {domain?.label}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    {proc.shortTitle}
                  </div>
                </div>
                <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 transition-colors group-hover:text-teal-700 dark:group-hover:text-cyan-400" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
