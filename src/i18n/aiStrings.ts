import { Locale } from './uiStrings';

export interface AiUiDictionary {
  headerBtnOpen: string;
  headerBtnClose: string;
  navLabel: string;
  navSubtitle: string;
  versionBadge: string;
  analyzeAssetBtn: string;
  correlateAssetLogsBtn: string;
  askAiAboutVuln: string;
  panel: {
    title: string;
    subtitle: string;
    contextLabel: string;
    focusedAssetLabel: string;
    clearChat: string;
    closePanel: string;
    emptyTitle: string;
    emptyBody: string;
    suggestionsTitle: string;
    inputPlaceholder: string;
    sendBtn: string;
    stopBtn: string;
    streamingLabel: string;
    disclaimer: string;
    suggestions: {
      label: string;
      prompt: string;
    }[];
  };
  lab: {
    title: string;
    subtitle: string;
    tabLogs: string;
    tabAssets: string;
    presetsTitle: string;
    selectPresetHint: string;
    searchLogsPlaceholder: string;
    allAssetsOption: string;
    allSeveritiesOption: string;
    allSourcesOption: string;
    selectedCountPrefix: string;
    correlateSelectedBtn: string;
    openInChatBtn: string;
    clearSelectionBtn: string;
    colTimestamp: string;
    colAsset: string;
    colSource: string;
    colSeverity: string;
    colEvent: string;
    colProcedures: string;
    noLogsMatch: string;
    selectAssetTitle: string;
    runAssetAnalysisBtn: string;
    assetSummaryGates: string;
    assetSummaryVulns: string;
    assetSummaryLogs: string;
    assetSummaryPlans: string;
    reportEmptyTitle: string;
    reportEmptyBody: string;
    reportLoadingTitle: string;
    reportLoadingBody: string;
    sectionSummary: string;
    sectionRootCause: string;
    sectionTimeline: string;
    sectionBlastRadius: string;
    sectionProcedures: string;
    sectionActions: string;
    riskLabel: string;
    followUpChatBtn: string;
    severityLabels: Record<'Critical' | 'High' | 'Medium' | 'Low', string>;
    priorityLabels: Record<'Immediate' | 'Short-Term' | 'Planned (CAB)', string>;
  };
}

export const AI_UI_STRINGS: Record<Locale, AiUiDictionary> = {
  pt: {
    headerBtnOpen: 'Analista IA',
    headerBtnClose: 'Fechar IA',
    navLabel: 'IA · Logs & Ativos',
    navSubtitle: 'Correlação SIEM e diagnóstico',
    versionBadge: 'v2.0',
    analyzeAssetBtn: 'Diagnosticar Ativo com IA',
    correlateAssetLogsBtn: 'Correlacionar Logs deste Ativo',
    askAiAboutVuln: 'Analisar Risco com IA',
    panel: {
      title: 'Analista IA IAGS',
      subtitle: 'Diagnóstico de ativos OT, correlação SIEM e governança',
      contextLabel: 'Contexto ativo',
      focusedAssetLabel: 'Ativo em foco',
      clearChat: 'Limpar conversa',
      closePanel: 'Recolher painel IA',
      emptyTitle: 'Inteligência contextual sobre o seu ambiente OT',
      emptyBody:
        'Consulte os 10 ativos do inventário, 14 eventos SIEM/Firewall/PAM/CLP, vulnerabilidades CVSS, planos de ação e as 15 normas IAGS em tempo real.',
      suggestionsTitle: 'Análises rápidas recomendadas',
      inputPlaceholder: 'Ex.: Correlacione os logs de OWS-OP-012 com CVE-2026-08912...',
      sendBtn: 'Enviar',
      stopBtn: 'Parar',
      streamingLabel: 'Analisando telemetria OT...',
      disclaimer:
        'Respostas baseadas exclusivamente nos dados do inventário, logs SIEM, topologia e normas IAGS carregados.',
      suggestions: [
        {
          label: 'Correlacionar incidente P1 de OWS-OP-012',
          prompt:
            'Correlacione todos os logs SIEM, Firewall e PAM ligados ao incidente de OWS-OP-012, indique a causa raiz provável, os ativos impactados e quais normas IAGS foram acionadas.',
        },
        {
          label: 'Diagnosticar desvio USB em EWS-ENG-004 → CLP-PROC-101',
          prompt:
            'Analise os detalhes do ativo EWS-ENG-004, correlacione os logs de mídia USB e upload não agendado em CLP-PROC-101, e detalhe os controles obrigatórios antes da próxima RDM.',
        },
        {
          label: 'Priorizar CVEs abertas e janela CAB de SCADA-SRV-01',
          prompt:
            'Priorize todas as vulnerabilidades CVEs abertas considerando consumo de SLA, exclusão de pentest em CLPs/Nobreaks e elabore um briefing executivo para o CAB sobre SCADA-SRV-01.',
        },
        {
          label: 'Auditar comissionamento pendente de IHM-LIN-207',
          prompt:
            'Verifique todos os gates de segurança pendentes e logs de NTP/Syslog/senha padrão de IHM-LIN-207 e gere um checklist de conformidade segundo IAGS-02 e IAGS-15.',
        },
      ],
    },
    lab: {
      title: 'Laboratório de Telemetria OT & Diagnóstico com IA',
      subtitle:
        'Correlacione logs SIEM, Firewall IDMZ, cofre PAM e auditorias de CLP diretamente com ativos, CVEs e normas IAGS-01 a IAGS-15.',
      tabLogs: 'Correlação de Logs SIEM',
      tabAssets: 'Diagnóstico Profundo de Ativos',
      presetsTitle: 'Cadeias de Correlação Detectadas',
      selectPresetHint: 'Clique em uma cadeia para selecionar seus eventos e executar correlação com IA',
      searchLogsPlaceholder: 'Filtrar por log ID, ativo, protocolo ou mensagem...',
      allAssetsOption: 'Todos os ativos',
      allSeveritiesOption: 'Todas severidades',
      allSourcesOption: 'Todas fontes',
      selectedCountPrefix: 'selecionados',
      correlateSelectedBtn: 'Correlacionar Logs com IA',
      openInChatBtn: 'Continuar no Chat IA',
      clearSelectionBtn: 'Limpar seleção',
      colTimestamp: 'Timestamp (UTC)',
      colAsset: 'Ativo OT',
      colSource: 'Fonte',
      colSeverity: 'Severidade',
      colEvent: 'Evento & Telemetria',
      colProcedures: 'Normas',
      noLogsMatch: 'Nenhum evento encontrado para os filtros aplicados.',
      selectAssetTitle: 'Selecione o Ativo OT para Diagnóstico IA',
      runAssetAnalysisBtn: 'Executar Diagnóstico IA do Ativo',
      assetSummaryGates: 'Gates Aprovados',
      assetSummaryVulns: 'CVEs Vinculadas',
      assetSummaryLogs: 'Logs SIEM',
      assetSummaryPlans: 'Planos de Ação',
      reportEmptyTitle: 'Relatório Analítico IA Pronto para Execução',
      reportEmptyBody:
        'Selecione uma cadeia de logs (ou marque eventos na tabela) e clique em "Correlacionar Logs com IA", ou mude para a aba de Diagnóstico de Ativos.',
      reportLoadingTitle: 'Correlacionando ativos, telemetria e normas IAGS...',
      reportLoadingBody:
        'Cruzando logs selecionados, status de hardening, CVEs abertas, topologia de plantas e requisitos ISA/IEC 62443.',
      sectionSummary: 'Resumo Executivo',
      sectionRootCause: 'Hipótese de Causa Raiz & Correlação Técnica',
      sectionTimeline: 'Evidências Correlacionadas',
      sectionBlastRadius: 'Análise de Raio de Impacto (Ativos & Plantas)',
      sectionProcedures: 'Procedimentos IAGS Acionados / Violados',
      sectionActions: 'Plano de Remediação Recomendado',
      riskLabel: 'Risco Avaliado',
      followUpChatBtn: 'Aprofundar no Chat IA',
      severityLabels: {
        Critical: 'Crítica',
        High: 'Alta',
        Medium: 'Média',
        Low: 'Baixa',
      },
      priorityLabels: {
        Immediate: 'Imediata',
        'Short-Term': 'Curto Prazo',
        'Planned (CAB)': 'Planejada (CAB)',
      },
    },
  },
  en: {
    headerBtnOpen: 'AI Analyst',
    headerBtnClose: 'Close AI',
    navLabel: 'AI · Logs & Assets',
    navSubtitle: 'SIEM correlation & diagnostics',
    versionBadge: 'v2.0',
    analyzeAssetBtn: 'Analyze Asset with AI',
    correlateAssetLogsBtn: 'Correlate Asset Logs',
    askAiAboutVuln: 'Analyze Risk with AI',
    panel: {
      title: 'IAGS AI Analyst',
      subtitle: 'OT asset diagnostics, SIEM correlation & governance',
      contextLabel: 'Active view',
      focusedAssetLabel: 'Focused asset',
      clearChat: 'Clear chat',
      closePanel: 'Collapse AI panel',
      emptyTitle: 'Context-aware intelligence across your OT environment',
      emptyBody:
        'Query all 10 OT inventory assets, 14 SIEM/Firewall/PAM/PLC logs, CVSS vulnerabilities, action plans, and all 15 IAGS normative procedures live.',
      suggestionsTitle: 'Recommended quick investigations',
      inputPlaceholder: 'e.g., Correlate OWS-OP-012 logs with CVE-2026-08912...',
      sendBtn: 'Send',
      stopBtn: 'Stop',
      streamingLabel: 'Analyzing OT telemetry...',
      disclaimer:
        'Grounded exclusively in the loaded OT asset inventory, SIEM telemetry logs, plant topology, and 15 IAGS procedures.',
      suggestions: [
        {
          label: 'Correlate P1 incident chain on OWS-OP-012',
          prompt:
            'Correlate all SIEM, Firewall, and PAM logs linked to the OWS-OP-012 incident, explain the likely root cause, impacted assets, and triggered IAGS procedures.',
        },
        {
          label: 'Diagnose USB hardening gap on EWS-ENG-004 → CLP-PROC-101',
          prompt:
            'Analyze asset EWS-ENG-004 details, correlate the USB media event and unscheduled logic read on CLP-PROC-101, and outline mandatory controls before the next RFC.',
        },
        {
          label: 'Prioritize open CVEs & draft SCADA-SRV-01 CAB brief',
          prompt:
            'Prioritize all open CVEs by SLA burn while respecting PLC/UPS active pentest exclusions, and draft an OT-CAB briefing for patching SCADA-SRV-01.',
        },
        {
          label: 'Audit pending commissioning on IHM-LIN-207',
          prompt:
            'Review all open security gates plus default-credential and NTP/Syslog gaps on IHM-LIN-207, and generate a cutover compliance checklist per IAGS-02 and IAGS-15.',
        },
      ],
    },
    lab: {
      title: 'OT Telemetry Lab & AI Diagnostics',
      subtitle:
        'Correlate SIEM, IDMZ Firewall, PAM vault, and PLC audit logs directly against OT assets, open CVEs, and procedures IAGS-01 through IAGS-15.',
      tabLogs: 'SIEM Log Correlation',
      tabAssets: 'Deep Asset Diagnostics',
      presetsTitle: 'Detected Correlation Chains',
      selectPresetHint: 'Click a chain to select its events and run AI correlation analysis',
      searchLogsPlaceholder: 'Filter by log ID, asset tag, protocol, or message...',
      allAssetsOption: 'All assets',
      allSeveritiesOption: 'All severities',
      allSourcesOption: 'All sources',
      selectedCountPrefix: 'selected',
      correlateSelectedBtn: 'Correlate Logs with AI',
      openInChatBtn: 'Continue in AI Chat',
      clearSelectionBtn: 'Clear selection',
      colTimestamp: 'Timestamp (UTC)',
      colAsset: 'OT Asset',
      colSource: 'Source',
      colSeverity: 'Severity',
      colEvent: 'Event & Telemetry',
      colProcedures: 'Procedures',
      noLogsMatch: 'No telemetry events match the active filters.',
      selectAssetTitle: 'Select Target OT Asset for AI Diagnosis',
      runAssetAnalysisBtn: 'Run AI Asset Diagnosis',
      assetSummaryGates: 'Gates Passed',
      assetSummaryVulns: 'Linked CVEs',
      assetSummaryLogs: 'SIEM Logs',
      assetSummaryPlans: 'Action Plans',
      reportEmptyTitle: 'AI Diagnostic Report Ready',
      reportEmptyBody:
        'Select a correlation chain (or check individual logs in the table) and click "Correlate Logs with AI", or switch to Deep Asset Diagnostics.',
      reportLoadingTitle: 'Correlating OT assets, telemetry & IAGS procedures...',
      reportLoadingBody:
        'Cross-referencing selected logs, security gates, open CVEs, plant blast-radius topology, and ISA/IEC 62443 controls.',
      sectionSummary: 'Executive Summary',
      sectionRootCause: 'Root Cause Hypothesis & Technical Correlation',
      sectionTimeline: 'Correlated Evidence',
      sectionBlastRadius: 'Blast-Radius Assessment (Assets & Plants)',
      sectionProcedures: 'Triggered / Violated IAGS Procedures',
      sectionActions: 'Recommended Remediation Plan',
      riskLabel: 'Assessed Risk',
      followUpChatBtn: 'Follow Up in AI Chat',
      severityLabels: {
        Critical: 'Critical',
        High: 'High',
        Medium: 'Medium',
        Low: 'Low',
      },
      priorityLabels: {
        Immediate: 'Immediate',
        'Short-Term': 'Short-Term',
        'Planned (CAB)': 'Planned (CAB)',
      },
    },
  },
  es: {
    headerBtnOpen: 'Analista IA',
    headerBtnClose: 'Cerrar IA',
    navLabel: 'IA · Logs y Activos',
    navSubtitle: 'Correlación SIEM y diagnóstico',
    versionBadge: 'v2.0',
    analyzeAssetBtn: 'Diagnosticar Activo con IA',
    correlateAssetLogsBtn: 'Correlacionar Logs del Activo',
    askAiAboutVuln: 'Analizar Riesgo con IA',
    panel: {
      title: 'Analista IA IAGS',
      subtitle: 'Diagnóstico de activos OT, correlación SIEM y gobernanza',
      contextLabel: 'Vista activa',
      focusedAssetLabel: 'Activo enfocado',
      clearChat: 'Limpiar chat',
      closePanel: 'Ocultar panel IA',
      emptyTitle: 'Inteligencia contextual sobre su entorno OT',
      emptyBody:
        'Consulte en vivo los 10 activos del inventario, 14 registros SIEM/Firewall/PAM/PLC, vulnerabilidades CVSS, planes de acción y las 15 normas IAGS.',
      suggestionsTitle: 'Investigaciones rápidas recomendadas',
      inputPlaceholder: 'Ej.: Correlacione los logs de OWS-OP-012 con CVE-2026-08912...',
      sendBtn: 'Enviar',
      stopBtn: 'Detener',
      streamingLabel: 'Analizando telemetría OT...',
      disclaimer:
        'Respuestas fundamentadas exclusivamente en el inventario OT, logs SIEM, topología de planta y las 15 normas IAGS cargadas.',
      suggestions: [
        {
          label: 'Correlacionar incidente P1 en OWS-OP-012',
          prompt:
            'Correlacione todos los logs SIEM, Firewall y PAM asociados al incidente de OWS-OP-012, indique la causa raíz probable, los activos impactados y las normas IAGS activadas.',
        },
        {
          label: 'Diagnosticar brecha USB en EWS-ENG-004 → CLP-PROC-101',
          prompt:
            'Analice los detalles de EWS-ENG-004, correlacione el evento de medio USB y la lectura no programada en CLP-PROC-101, y detalle los controles obligatorios antes de la próxima RFC.',
        },
        {
          label: 'Priorizar CVEs abiertas y briefing CAB para SCADA-SRV-01',
          prompt:
            'Priorice todas las CVEs abiertas por consumo de SLA respetando la exclusión de pentest en PLC/UPS, y redacte un resumen ejecutivo para el CAB sobre SCADA-SRV-01.',
        },
        {
          label: 'Auditar comisionamiento pendiente de IHM-LIN-207',
          prompt:
            'Revise las puertas de seguridad pendientes y brechas de clave predeterminada y NTP/Syslog en IHM-LIN-207, generando una lista de verificación según IAGS-02 e IAGS-15.',
        },
      ],
    },
    lab: {
      title: 'Laboratorio de Telemetría OT y Diagnóstico IA',
      subtitle:
        'Correlacione logs SIEM, Firewall IDMZ, bóveda PAM y auditorías de PLC directamente con activos OT, CVEs y procedimientos IAGS-01 a IAGS-15.',
      tabLogs: 'Correlación de Logs SIEM',
      tabAssets: 'Diagnóstico Profundo de Activos',
      presetsTitle: 'Cadenas de Correlación Detectadas',
      selectPresetHint: 'Haga clic en una cadena para seleccionar sus eventos y ejecutar correlación con IA',
      searchLogsPlaceholder: 'Filtrar por ID de log, activo, protocolo o mensaje...',
      allAssetsOption: 'Todos los activos',
      allSeveritiesOption: 'Todas las severidades',
      allSourcesOption: 'Todas las fuentes',
      selectedCountPrefix: 'seleccionados',
      correlateSelectedBtn: 'Correlacionar Logs con IA',
      openInChatBtn: 'Continuar en Chat IA',
      clearSelectionBtn: 'Limpiar selección',
      colTimestamp: 'Marca de Tiempo (UTC)',
      colAsset: 'Activo OT',
      colSource: 'Fuente',
      colSeverity: 'Severidad',
      colEvent: 'Evento y Telemetría',
      colProcedures: 'Normas',
      noLogsMatch: 'Ningún evento coincide con los filtros activos.',
      selectAssetTitle: 'Seleccione el Activo OT para Diagnóstico IA',
      runAssetAnalysisBtn: 'Ejecutar Diagnóstico IA del Activo',
      assetSummaryGates: 'Puertas Aprobadas',
      assetSummaryVulns: 'CVEs Vinculadas',
      assetSummaryLogs: 'Logs SIEM',
      assetSummaryPlans: 'Planes de Acción',
      reportEmptyTitle: 'Informe Analítico IA Listo',
      reportEmptyBody:
        'Seleccione una cadena de correlación (o marque eventos en la tabla) y pulse "Correlacionar Logs con IA", o cambie a Diagnóstico de Activos.',
      reportLoadingTitle: 'Correlacionando activos, telemetría y normas IAGS...',
      reportLoadingBody:
        'Cruzando registros seleccionados, puertas de seguridad, CVEs abiertas, topología de plantas y requisitos ISA/IEC 62443.',
      sectionSummary: 'Resumen Ejecutivo',
      sectionRootCause: 'Hipótesis de Causa Raíz y Correlación Técnica',
      sectionTimeline: 'Evidencias Correlacionadas',
      sectionBlastRadius: 'Evaluación de Radio de Impacto (Activos y Plantas)',
      sectionProcedures: 'Procedimientos IAGS Activados / Incumplidos',
      sectionActions: 'Plan de Remediación Recomendado',
      riskLabel: 'Riesgo Evaluado',
      followUpChatBtn: 'Profundizar en Chat IA',
      severityLabels: {
        Critical: 'Crítica',
        High: 'Alta',
        Medium: 'Media',
        Low: 'Baja',
      },
      priorityLabels: {
        Immediate: 'Inmediata',
        'Short-Term': 'Corto Plazo',
        'Planned (CAB)': 'Planificada (CAB)',
      },
    },
  },
};
