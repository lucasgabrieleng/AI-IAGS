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
  rfc: {
    generateBtn: string;
    generatingBtn: string;
    sectionTitle: string;
    categoryLabel: string;
    riskLabel: string;
    windowLabel: string;
    justificationTitle: string;
    preChecksTitle: string;
    executionTitle: string;
    rollbackTitle: string;
    rollbackTriggerLabel: string;
    commsTitle: string;
    proceduresTitle: string;
    colStep: string;
    colOwner: string;
    colDuration: string;
    colAction: string;
    colAudience: string;
    colTiming: string;
    colMessage: string;
    copyMdBtn: string;
    copiedLabel: string;
    downloadMdBtn: string;
    registerRfcBtn: string;
    registeredRfcBtn: string;
    loadingTitle: string;
    loadingSub: string;
  };
  auditSim: {
    runBtn: string;
    runningBtn: string;
    panelTitle: string;
    verdictLabel: string;
    outlookTitle: string;
    findingsTitle: string;
    evidenceTitle: string;
    questionsTitle: string;
    gapLabel: string;
    actionLabel: string;
    addActionPlanBtn: string;
    addedActionPlanBtn: string;
    colArtifact: string;
    colSource: string;
    colOwner: string;
    colStatus: string;
    colProcedure: string;
    targetRoleLabel: string;
    recommendedAnswerLabel: string;
    exportMdBtn: string;
    loadingTitle: string;
    loadingSub: string;
    verdictLabels: Record<'Ready' | 'Conditional' | 'At Risk', string>;
    findingSeverityLabels: Record<'Major NC' | 'Minor NC' | 'Observation', string>;
    evidenceStatusLabels: Record<'Available' | 'Incomplete' | 'Missing', string>;
  };
  committee: {
    draftBtn: string;
    draftingBtn: string;
    panelTitle: string;
    summaryTitle: string;
    agendaTitle: string;
    decisionsTitle: string;
    risksTitle: string;
    colTopic: string;
    colEvidence: string;
    colProcedure: string;
    colRisk: string;
    colOwner: string;
    colTarget: string;
    saveMinuteBtn: string;
    savedMinuteBtn: string;
    exportMdBtn: string;
    loadingTitle: string;
    loadingSub: string;
    closeBtn: string;
  };
  shell: {
    expandRail: string;
    collapseRail: string;
    proceduresDrawerBtn: string;
    proceduresDrawerTitle: string;
    proceduresDrawerSub: string;
    quickReportsBtn: string;
    cyberOtEdition: string;
  };
  dashboardV2: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    lensOverview: string;
    lensInsightsGmud: string;
    lensPeriodicReports: string;
    lensAnalyticsCommittee: string;
    filterAllClasses: string;
    filterAllStatus: string;
    filterNonCompliant: string;
    filterCompliant: string;
    resetFilters: string;
    purdueTitle: string;
    purdueSub: string;
    purdueSelectedAsset: string;
    purdueSelectHint: string;
    purdueOpenLab: string;
    purdueOpenSimulator: string;
    purdueAskAi: string;
    purdueGatesPassed: string;
    purdueOpenCves: string;
    purdueRecentLogs: string;
    purdueNoLogs: string;
    purdueLayer35: string;
    purdueLayer3: string;
    purdueLayer2: string;
    purdueLayer1: string;
  };
  insightsGmud: {
    sectionTitle: string;
    sectionSub: string;
    generateBtn: string;
    generatingBtn: string;
    emptyTitle: string;
    emptyBody: string;
    loadingTitle: string;
    loadingSub: string;
    riskPulseTitle: string;
    insightsColTitle: string;
    gmudColTitle: string;
    strategyLabel: string;
    windowLabel: string;
    rtoLabel: string;
    prereqLabel: string;
    registerGmudBtn: string;
    registeredGmudBtn: string;
    openSimulatorBtn: string;
    deepDiveChatBtn: string;
    nextStepLabel: string;
    categoryLabels: Record<
      'Asset Hardening' | 'SIEM Anomaly' | 'Vulnerability SLA' | 'Compliance Gap',
      string
    >;
    severityLabels: Record<'Critical' | 'High' | 'Medium', string>;
  };
  periodicReports: {
    sectionTitle: string;
    sectionSub: string;
    newScheduleBtn: string;
    runNowBtn: string;
    runningBtn: string;
    activeLabel: string;
    pausedLabel: string;
    togglePause: string;
    toggleResume: string;
    deleteSchedule: string;
    nextRunLabel: string;
    lastSentLabel: string;
    neverSent: string;
    recipientsLabel: string;
    scopeLabel: string;
    cadenceLabel: string;
    webhookLabel: string;
    historyTitle: string;
    historyEmpty: string;
    previewTitle: string;
    previewEmpty: string;
    openEmailClientBtn: string;
    downloadMdBtn: string;
    downloadHtmlBtn: string;
    copyEmailBtn: string;
    copiedLabel: string;
    kpiTitle: string;
    assetHighlightsTitle: string;
    upcomingGmudsTitle: string;
    emailDigestTitle: string;
    modalTitle: string;
    fieldTitle: string;
    fieldCadence: string;
    fieldTimeUtc: string;
    fieldScope: string;
    fieldRecipients: string;
    fieldWebhook: string;
    fieldWebhookPlaceholder: string;
    saveScheduleBtn: string;
    cancelBtn: string;
    cadenceLabels: Record<'Daily' | 'Weekly' | 'Biweekly' | 'Monthly', string>;
    scopeAllAssets: string;
    scopeNonCompliant: string;
    scopeCriticalOnly: string;
    dispatchedBadge: string;
  };
  chartsV2: {
    radarMode: string;
    domainsMode: string;
    radarTitle: string;
    radarSub: string;
    radarTargetSeries: string;
    radarLiveSeries: string;
    weakestGateLabel: string;
    gateLabels: {
      homologated: string;
      defaultPasswordsChanged: string;
      hardeningApplied: string;
      vulnerabilityScanOk: string;
      erpAndCmdbSynced: string;
      siemLogsEnabled: string;
    };
    opsAreaMode: string;
    opsBarMode: string;
    opsRange3m: string;
    opsRange6m: string;
    opsRange12m: string;
    opsTotalLabel: string;
    vulnLiveMode: string;
    siemSourceMode: string;
    siemSourceTitle: string;
    siemSourceSub: string;
    siemSourceLink: string;
    siemCritHigh: string;
    siemMedLow: string;
    avgSlaBurn: string;
    donutTitle: string;
    donutClickHint: string;
    donutCompliant: string;
    donutPending: string;
    donutIncident: string;
    clickRowHint: string;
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
    rfc: {
      generateBtn: 'Gerar Dossiê RDM & Rollback (IA)',
      generatingBtn: 'Elaborando RDM...',
      sectionTitle: 'Pacote Formal de Mudança (RDM / OT-CAB) & Plano de Rollback',
      categoryLabel: 'Categoria',
      riskLabel: 'Risco',
      windowLabel: 'Janela / Prioridade',
      justificationTitle: 'Justificativa Técnica & Escopo',
      preChecksTitle: 'Checklist Obrigatório Pré-Execução',
      executionTitle: 'Roteiro de Execução Passo a Passo',
      rollbackTitle: 'Plano de Contingência & Rollback (Respeito ao RTO)',
      rollbackTriggerLabel: 'Gatilho de Rollback',
      commsTitle: 'Plano de Comunicação às Partes Interessadas',
      proceduresTitle: 'Procedimentos IAGS Vinculados',
      colStep: 'Etapa',
      colOwner: 'Responsável',
      colDuration: 'Duração',
      colAction: 'Atividade Técnica',
      colAudience: 'Público / Área',
      colTiming: 'Momento',
      colMessage: 'Mensagem / Alinhamento',
      copyMdBtn: 'Copiar .md',
      copiedLabel: 'Copiado',
      downloadMdBtn: 'Baixar .md',
      registerRfcBtn: 'Registrar nos Planos de Ação (RDM)',
      registeredRfcBtn: 'RDM Registrada nos Planos',
      loadingTitle: 'Elaborando dossiê RDM, plano de testes e rollback OT...',
      loadingSub: 'Cruzando raio de impacto, RTO das plantas, CVEs abertas e controles do IAGS-03 / IAGS-11 / IAGS-14.',
    },
    auditSim: {
      runBtn: 'Simular Auditoria (IA)',
      runningBtn: 'Auditando...',
      panelTitle: 'Simulador de Prontidão para Auditoria OT & Dossiê de Evidências',
      verdictLabel: 'Parecer de Prontidão',
      outlookTitle: 'Panorama Executivo de Auditoria',
      findingsTitle: 'Não Conformidades Prováveis (Achados Previstos)',
      evidenceTitle: 'Checklist de Coleta de Evidências',
      questionsTitle: 'Simulação de Entrevista com Auditor (ISA/IEC 62443)',
      gapLabel: 'Lacuna de Evidência',
      actionLabel: 'Ação Corretiva Recomendada',
      addActionPlanBtn: 'Criar Plano de Ação',
      addedActionPlanBtn: 'Adicionado aos Planos',
      colArtifact: 'Evidência / Artefato',
      colSource: 'Sistema Fonte',
      colOwner: 'Responsável',
      colStatus: 'Prontidão',
      colProcedure: 'Norma',
      targetRoleLabel: 'Papel Entrevistado',
      recommendedAnswerLabel: 'Estratégia de Resposta Recomendada',
      exportMdBtn: 'Exportar Dossiê .md',
      loadingTitle: 'Executando auditoria simulada sobre inventário, gates, CVEs e logs...',
      loadingSub: 'Avaliando conformidade técnica segundo ISA/IEC 62443-2-1, ISO 27001 e procedimentos IAGS-01 a IAGS-15.',
      verdictLabels: {
        Ready: 'Pronto para Auditoria',
        Conditional: 'Aprovação Condicional',
        'At Risk': 'Em Risco de Não Conformidade',
      },
      findingSeverityLabels: {
        'Major NC': 'NC Maior',
        'Minor NC': 'NC Menor',
        Observation: 'Observação',
      },
      evidenceStatusLabels: {
        Available: 'Disponível',
        Incomplete: 'Incompleta',
        Missing: 'Ausente',
      },
    },
    committee: {
      draftBtn: 'Gerar Pauta & Ata Executiva (IA)',
      draftingBtn: 'Sintetizando Ata...',
      panelTitle: 'Rascunho de Pauta & Ata Executiva do Comitê OT (IAGS-01)',
      summaryTitle: 'Síntese Executiva do Ciclo',
      agendaTitle: 'Destaques de Pauta & Indicadores',
      decisionsTitle: 'Deliberações Formais Recomendadas para Ata',
      risksTitle: 'Riscos Críticos para Deliberação do Comitê',
      colTopic: 'Tópico de Pauta',
      colEvidence: 'Indicador / Evidência Atual',
      colProcedure: 'Norma',
      colRisk: 'Risco / Pendência',
      colOwner: 'Responsável',
      colTarget: 'Prazo Alvo',
      saveMinuteBtn: 'Salvar como Ata Oficial do Comitê',
      savedMinuteBtn: 'Ata Oficial Registrada',
      exportMdBtn: 'Exportar Briefing .md',
      loadingTitle: 'Consolidando KPIs, CVEs críticas, incidentes SIEM e escalações SecOps...',
      loadingSub: 'Estruturando pauta executiva e deliberações formais com retenção de 3 anos (IAGS-01).',
      closeBtn: 'Recolher',
    },
    shell: {
      expandRail: 'Expandir menu',
      collapseRail: 'Recolher menu',
      proceduresDrawerBtn: '15 Normas',
      proceduresDrawerTitle: 'Biblioteca Normativa IAGS (15 Procedimentos)',
      proceduresDrawerSub: 'Navegue rapidamente entre IAGS-01 e IAGS-15 ou exporte o compêndio completo.',
      quickReportsBtn: 'Relatórios IA',
      cyberOtEdition: 'IAGS 2.0 · Cyber OT Intelligence',
    },
    dashboardV2: {
      heroEyebrow: 'Centro de Comando Cyber OT · ISA/IEC 62443 & ISO 27001',
      heroTitle: 'Governança Dinâmica de Automação Industrial com IA',
      heroSubtitle:
        'Monitore postura por camada Purdue, obtenha insights proativos sobre ativos e logs SIEM, estruture GMUDs com segurança e automatize relatórios periódicos.',
      lensOverview: 'Visão Dinâmica',
      lensInsightsGmud: 'Insights IA & GMUDs',
      lensPeriodicReports: 'Relatórios Periódicos (IA)',
      lensAnalyticsCommittee: 'Métricas & Comitê',
      filterAllClasses: 'Todas as Classes',
      filterAllStatus: 'Todos os Status',
      filterNonCompliant: 'Com Pendências / Incidentes',
      filterCompliant: 'Apenas Conformes',
      resetFilters: 'Limpar filtros',
      purdueTitle: 'Mapa Vivo de Postura OT por Camada Purdue',
      purdueSub: 'Clique em qualquer ativo para inspecionar gates, CVEs, logs SIEM e disparar ações imediatas.',
      purdueSelectedAsset: 'Raio-X do Ativo Selecionado',
      purdueSelectHint: 'Selecione um ativo no mapa ao lado para detalhar telemetria e ações rápidas.',
      purdueOpenLab: 'Abrir no Lab SIEM',
      purdueOpenSimulator: 'Simular Impacto / GMUD',
      purdueAskAi: 'Analisar com IA',
      purdueGatesPassed: 'Gates de Segurança',
      purdueOpenCves: 'CVEs Abertas',
      purdueRecentLogs: 'Últimos Eventos SIEM / Firewall / PAM',
      purdueNoLogs: 'Sem alertas críticos recentes registrados para este ativo.',
      purdueLayer35: 'Camada 3.5 · Perímetro IDMZ & Rede',
      purdueLayer3: 'Camada 3 · Operações SCADA & Servidores',
      purdueLayer2: 'Camada 2 · Supervisão IHM & Engenharia',
      purdueLayer1: 'Camada 1 · Controle CLP, RTU & Energia',
    },
    insightsGmud: {
      sectionTitle: 'Motor de Insights Proativos (Ativos & Logs) + Propostas de GMUD',
      sectionSub:
        'A IA cruza postura dos ativos, logs SIEM e CVEs para detectar riscos silenciosos e propor exatamente como estruturar cada GMUD / RDM.',
      generateBtn: 'Gerar Insights & Propostas de GMUD (IA)',
      generatingBtn: 'Analisando ativos e logs...',
      emptyTitle: 'Inteligência Proativa pronta para varrer ativos e logs OT',
      emptyBody:
        'Clique no botão acima para que a IA correlacione os ativos filtrados, eventos SIEM e vulnerabilidades abertas, propondo caminhos seguros para abertura de GMUDs.',
      loadingTitle: 'Correlacionando inventário OT, logs SIEM e regras de mudança (IAGS-03)...',
      loadingSub: 'Identificando desvios de hardening, alertas correlacionados e estratégias de GMUD alinhadas ao RTO.',
      riskPulseTitle: 'Pulso Executivo de Risco Cyber OT',
      insightsColTitle: 'Insights Priorizados (Ativos & Logs)',
      gmudColTitle: 'Propostas de Como Criar e Estruturar GMUDs (IAGS-03)',
      strategyLabel: 'Estratégia recomendada para criação da GMUD',
      windowLabel: 'Janela sugerida',
      rtoLabel: 'Alinhamento de RTO',
      prereqLabel: 'Pré-requisitos antes de abrir a GMUD',
      registerGmudBtn: 'Registrar GMUD nos Planos',
      registeredGmudBtn: 'GMUD Registrada',
      openSimulatorBtn: 'Abrir no Simulador',
      deepDiveChatBtn: 'Aprofundar no Chat IA',
      nextStepLabel: 'Próxima ação recomendada',
      categoryLabels: {
        'Asset Hardening': 'Hardening de Ativos',
        'SIEM Anomaly': 'Anomalia SIEM / Log',
        'Vulnerability SLA': 'SLA de Vulnerabilidade',
        'Compliance Gap': 'Lacuna de Conformidade',
      },
      severityLabels: {
        Critical: 'Crítica',
        High: 'Alta',
        Medium: 'Média',
      },
    },
    periodicReports: {
      sectionTitle: 'Central de Relatórios Periódicos de Ativos (IA)',
      sectionSub:
        'Agende e dispare relatórios executivos automáticos sobre postura de ativos OT, CVEs e GMUDs previstas por e-mail digest, webhook HTTPS ou pacote .md/.html.',
      newScheduleBtn: 'Novo Agendamento',
      runNowBtn: 'Gerar & Enviar Agora (IA)',
      runningBtn: 'Gerando relatório...',
      activeLabel: 'Ativo',
      pausedLabel: 'Pausado',
      togglePause: 'Pausar',
      toggleResume: 'Ativar',
      deleteSchedule: 'Remover',
      nextRunLabel: 'Próximo envio',
      lastSentLabel: 'Último envio',
      neverSent: 'Ainda não enviado',
      recipientsLabel: 'Destinatários',
      scopeLabel: 'Escopo de ativos',
      cadenceLabel: 'Periodicidade',
      webhookLabel: 'Webhook',
      historyTitle: 'Histórico de Relatórios Disparados',
      historyEmpty: 'Nenhum relatório disparado ainda. Clique em "Gerar & Enviar Agora (IA)" em qualquer agendamento.',
      previewTitle: 'Visualização do Relatório Gerado pela IA',
      previewEmpty: 'Dispare um agendamento ou selecione um item no histórico para visualizar, enviar por e-mail ou baixar o relatório.',
      openEmailClientBtn: 'Enviar por E-mail',
      downloadMdBtn: 'Baixar .md',
      downloadHtmlBtn: 'Baixar .html',
      copyEmailBtn: 'Copiar Digest',
      copiedLabel: 'Copiado',
      kpiTitle: 'Indicadores Consolidados do Período',
      assetHighlightsTitle: 'Destaques por Ativo OT',
      upcomingGmudsTitle: 'GMUDs Recomendadas para o Próximo Ciclo',
      emailDigestTitle: 'Resumo Pronto para Envio por E-mail',
      modalTitle: 'Configurar Relatório Periódico de Ativos (IA)',
      fieldTitle: 'Nome do Relatório',
      fieldCadence: 'Frequência de Envio',
      fieldTimeUtc: 'Horário (UTC)',
      fieldScope: 'Filtro de Ativos',
      fieldRecipients: 'E-mails Destinatários (separados por vírgula)',
      fieldWebhook: 'Webhook HTTPS opcional (Teams / Slack / SIEM)',
      fieldWebhookPlaceholder: 'https://hooks.exemplo.com/ot-governance',
      saveScheduleBtn: 'Salvar Agendamento',
      cancelBtn: 'Cancelar',
      cadenceLabels: {
        Daily: 'Diário',
        Weekly: 'Semanal',
        Biweekly: 'Quinzenal',
        Monthly: 'Mensal',
      },
      scopeAllAssets: 'Todos os Ativos OT',
      scopeNonCompliant: 'Ativos Não Conformes / Com Alerta',
      scopeCriticalOnly: 'Apenas Criticidade Alta',
      dispatchedBadge: 'Disparado',
    },
    chartsV2: {
      radarMode: 'Radar 6-Gates',
      domainsMode: 'Domínios IAGS',
      radarTitle: 'Radar Vivo de Hardening & 6 Gates OT',
      radarSub: 'Aderência dinâmica sobre os ativos filtrados vs. meta normativa (90%)',
      radarTargetSeries: 'Meta (90%)',
      radarLiveSeries: 'Postura Atual (%)',
      weakestGateLabel: 'Ponto de atenção',
      gateLabels: {
        homologated: 'Homologação',
        defaultPasswordsChanged: 'Sem Senha Padrão',
        hardeningApplied: 'Hardening OT',
        vulnerabilityScanOk: 'Scan Vuln',
        erpAndCmdbSynced: 'ERP ↔ CMDB',
        siemLogsEnabled: 'Logs SIEM',
      },
      opsAreaMode: 'Área',
      opsBarMode: 'Barras',
      opsRange3m: '3M',
      opsRange6m: '6M',
      opsRange12m: '12M',
      opsTotalLabel: 'Total no período',
      vulnLiveMode: 'CVEs & SLA',
      siemSourceMode: 'Logs por Fonte',
      siemSourceTitle: 'Distribuição Dinâmica de Logs OT por Fonte',
      siemSourceSub: 'Eventos correlacionados no escopo ativo (Críticos/Altos vs. Médios/Baixos)',
      siemSourceLink: 'Abrir Lab SIEM',
      siemCritHigh: 'Crítico / Alto',
      siemMedLow: 'Médio / Baixo',
      avgSlaBurn: 'Consumo médio SLA',
      donutTitle: 'Postura da Frota',
      donutClickHint: 'Clique para filtrar',
      donutCompliant: 'Conforme',
      donutPending: 'Ação Pendente',
      donutIncident: 'Incidente SI',
      clickRowHint: 'Clique em uma classe para filtrar o dashboard',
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
    rfc: {
      generateBtn: 'Draft RFC & Rollback (AI)',
      generatingBtn: 'Drafting RFC...',
      sectionTitle: 'Formal OT-CAB Change Package (RFC) & Rollback Plan',
      categoryLabel: 'Category',
      riskLabel: 'Risk',
      windowLabel: 'Window / Priority',
      justificationTitle: 'Technical Justification & Scope',
      preChecksTitle: 'Mandatory Pre-Execution Checklist',
      executionTitle: 'Step-by-Step Execution Runbook',
      rollbackTitle: 'Contingency & Rollback Plan (RTO-Aligned)',
      rollbackTriggerLabel: 'Rollback Trigger',
      commsTitle: 'Stakeholder Communication Plan',
      proceduresTitle: 'Linked IAGS Procedures',
      colStep: 'Step',
      colOwner: 'Owner',
      colDuration: 'Duration',
      colAction: 'Technical Action',
      colAudience: 'Stakeholder / Area',
      colTiming: 'Timing',
      colMessage: 'Communication Summary',
      copyMdBtn: 'Copy .md',
      copiedLabel: 'Copied',
      downloadMdBtn: 'Download .md',
      registerRfcBtn: 'Register in Action Plans (RFC)',
      registeredRfcBtn: 'RFC Registered in Plans',
      loadingTitle: 'Drafting OT-CAB RFC, staging checklist, and rollback sequence...',
      loadingSub: 'Cross-referencing blast radius, plant RTOs, open CVEs, and IAGS-03 / IAGS-11 / IAGS-14 controls.',
    },
    auditSim: {
      runBtn: 'Simulate Audit (AI)',
      runningBtn: 'Simulating...',
      panelTitle: 'OT Audit Readiness Simulator & Evidence Dossier',
      verdictLabel: 'Readiness Verdict',
      outlookTitle: 'Executive Audit Outlook',
      findingsTitle: 'Predicted Non-Conformities (Likely Findings)',
      evidenceTitle: 'Evidence Collection Checklist',
      questionsTitle: 'Mock Auditor Interview Preparation (ISA/IEC 62443)',
      gapLabel: 'Evidence Gap',
      actionLabel: 'Recommended Corrective Action',
      addActionPlanBtn: 'Add to Action Plans',
      addedActionPlanBtn: 'Added to Action Plans',
      colArtifact: 'Evidence Artifact',
      colSource: 'Source System',
      colOwner: 'Owner',
      colStatus: 'Readiness',
      colProcedure: 'Procedure',
      targetRoleLabel: 'Interviewed Role',
      recommendedAnswerLabel: 'Recommended Grounded Response Strategy',
      exportMdBtn: 'Export Dossier .md',
      loadingTitle: 'Running simulated OT audit across assets, gates, CVEs, and SIEM logs...',
      loadingSub: 'Evaluating technical adherence against ISA/IEC 62443-2-1, ISO 27001, and IAGS-01 through IAGS-15.',
      verdictLabels: {
        Ready: 'Audit Ready',
        Conditional: 'Conditional Pass',
        'At Risk': 'At Risk of Findings',
      },
      findingSeverityLabels: {
        'Major NC': 'Major NC',
        'Minor NC': 'Minor NC',
        Observation: 'Observation',
      },
      evidenceStatusLabels: {
        Available: 'Available',
        Incomplete: 'Incomplete',
        Missing: 'Missing',
      },
    },
    committee: {
      draftBtn: 'Draft Executive Minute (AI)',
      draftingBtn: 'Drafting Minute...',
      panelTitle: 'AI Executive Governance Briefing & Committee Minute Draft (IAGS-01)',
      summaryTitle: 'Cycle Executive Summary',
      agendaTitle: 'Agenda Highlights & Live Evidence',
      decisionsTitle: 'Recommended Formal Committee Resolutions',
      risksTitle: 'Top Risks Requiring Committee Sign-Off',
      colTopic: 'Agenda Topic',
      colEvidence: 'Current Metric / Evidence',
      colProcedure: 'Procedure',
      colRisk: 'Risk / Escalation',
      colOwner: 'Owner',
      colTarget: 'Target Date',
      saveMinuteBtn: 'Save as Official Committee Minute',
      savedMinuteBtn: 'Official Minute Saved',
      exportMdBtn: 'Export Briefing .md',
      loadingTitle: 'Consolidating OT KPIs, critical CVEs, SIEM incidents, and SecOps escalations...',
      loadingSub: 'Synthesizing executive agenda and formal resolutions for 3-year audit retention (IAGS-01).',
      closeBtn: 'Dismiss',
    },
    shell: {
      expandRail: 'Expand navigation',
      collapseRail: 'Collapse navigation',
      proceduresDrawerBtn: '15 Procedures',
      proceduresDrawerTitle: 'IAGS Normative Library (15 Procedures)',
      proceduresDrawerSub: 'Jump directly to IAGS-01 through IAGS-15 or export the full compendium.',
      quickReportsBtn: 'AI Reports',
      cyberOtEdition: 'IAGS 2.0 · Cyber OT Intelligence',
    },
    dashboardV2: {
      heroEyebrow: 'Cyber OT Command Center · ISA/IEC 62443 & ISO 27001',
      heroTitle: 'Dynamic Industrial Automation Governance with AI',
      heroSubtitle:
        'Monitor Purdue-layer posture live, generate proactive insights from OT assets and SIEM logs, structure safe GMUD/RFC paths, and automate periodic asset reports.',
      lensOverview: 'Dynamic Overview',
      lensInsightsGmud: 'AI Insights & GMUDs',
      lensPeriodicReports: 'Periodic Reports (AI)',
      lensAnalyticsCommittee: 'Analytics & Committee',
      filterAllClasses: 'All Asset Classes',
      filterAllStatus: 'All Statuses',
      filterNonCompliant: 'Pending / Incident Only',
      filterCompliant: 'Compliant Only',
      resetFilters: 'Reset filters',
      purdueTitle: 'Live OT Security Posture by Purdue Layer',
      purdueSub: 'Select any asset to inspect security gates, open CVEs, recent SIEM logs, and launch rapid actions.',
      purdueSelectedAsset: 'Selected Asset Telemetry Snapshot',
      purdueSelectHint: 'Click an asset node on the left to inspect its live posture and jump into diagnostics.',
      purdueOpenLab: 'Open in SIEM Lab',
      purdueOpenSimulator: 'Simulate Impact / RFC',
      purdueAskAi: 'Analyze with AI',
      purdueGatesPassed: 'Security Gates',
      purdueOpenCves: 'Open CVEs',
      purdueRecentLogs: 'Recent SIEM / Firewall / PAM Events',
      purdueNoLogs: 'No recent critical alerts logged for this asset.',
      purdueLayer35: 'Layer 3.5 · IDMZ Perimeter & Network',
      purdueLayer3: 'Layer 3 · SCADA Operations & Servers',
      purdueLayer2: 'Layer 2 · HMI Supervision & Engineering',
      purdueLayer1: 'Layer 1 · PLC, RTU & Industrial Power',
    },
    insightsGmud: {
      sectionTitle: 'Proactive AI Insights (Assets & Logs) + GMUD Creation Proposals',
      sectionSub:
        'AI correlates OT asset gates, SIEM telemetry, and CVEs to surface hidden risks and recommend concrete strategies for creating each GMUD / RFC.',
      generateBtn: 'Generate Insights & GMUD Proposals (AI)',
      generatingBtn: 'Analyzing assets & logs...',
      emptyTitle: 'Proactive OT Intelligence Ready to Scan Fleet & SIEM Logs',
      emptyBody:
        'Run an AI sweep over the active asset filter, telemetry logs, and CVEs to uncover operational blind spots and receive structured GMUD creation pathways.',
      loadingTitle: 'Correlating OT inventory, SIEM logs, and change guardrails (IAGS-03)...',
      loadingSub: 'Identifying hardening drift, correlated SIEM anomalies, and RTO-aligned GMUD strategies.',
      riskPulseTitle: 'Executive Cyber OT Risk Pulse',
      insightsColTitle: 'Prioritized Insights (Assets & Logs)',
      gmudColTitle: 'Proposed Ways to Structure & Create GMUDs (IAGS-03)',
      strategyLabel: 'Recommended GMUD Creation Strategy',
      windowLabel: 'Suggested Window',
      rtoLabel: 'RTO Alignment',
      prereqLabel: 'Pre-Requisites Before Opening GMUD',
      registerGmudBtn: 'Register GMUD in Action Plans',
      registeredGmudBtn: 'GMUD Registered',
      openSimulatorBtn: 'Open in Simulator',
      deepDiveChatBtn: 'Follow Up in AI Chat',
      nextStepLabel: 'Recommended Next Step',
      categoryLabels: {
        'Asset Hardening': 'Asset Hardening',
        'SIEM Anomaly': 'SIEM / Log Anomaly',
        'Vulnerability SLA': 'Vulnerability SLA',
        'Compliance Gap': 'Compliance Gap',
      },
      severityLabels: {
        Critical: 'Critical',
        High: 'High',
        Medium: 'Medium',
      },
    },
    periodicReports: {
      sectionTitle: 'AI Periodic OT Asset Reports & Dispatch Center',
      sectionSub:
        'Schedule and send recurring executive OT asset posture digests covering compliance, CVEs, and upcoming GMUDs via email digest, HTTPS webhook, or .md/.html export.',
      newScheduleBtn: 'New Schedule',
      runNowBtn: 'Generate & Dispatch Now (AI)',
      runningBtn: 'Generating report...',
      activeLabel: 'Active',
      pausedLabel: 'Paused',
      togglePause: 'Pause',
      toggleResume: 'Resume',
      deleteSchedule: 'Remove',
      nextRunLabel: 'Next run',
      lastSentLabel: 'Last dispatched',
      neverSent: 'Not dispatched yet',
      recipientsLabel: 'Recipients',
      scopeLabel: 'Asset scope',
      cadenceLabel: 'Cadence',
      webhookLabel: 'Webhook',
      historyTitle: 'Dispatched Reports History',
      historyEmpty: 'No reports dispatched yet. Click "Generate & Dispatch Now (AI)" on any schedule.',
      previewTitle: 'AI-Generated Periodic Report Preview',
      previewEmpty: 'Run a schedule or select an entry from dispatch history to preview, email, or download the report.',
      openEmailClientBtn: 'Send via Email',
      downloadMdBtn: 'Download .md',
      downloadHtmlBtn: 'Download .html',
      copyEmailBtn: 'Copy Digest',
      copiedLabel: 'Copied',
      kpiTitle: 'Consolidated Period KPIs',
      assetHighlightsTitle: 'Priority OT Asset Highlights',
      upcomingGmudsTitle: 'Recommended GMUDs for Next Cycle',
      emailDigestTitle: 'Ready-to-Send Email Digest',
      modalTitle: 'Configure Periodic OT Asset Report (AI)',
      fieldTitle: 'Report Name',
      fieldCadence: 'Delivery Cadence',
      fieldTimeUtc: 'Delivery Time (UTC)',
      fieldScope: 'Asset Scope Filter',
      fieldRecipients: 'Recipient Emails (comma-separated)',
      fieldWebhook: 'Optional HTTPS Webhook (Teams / Slack / SIEM)',
      fieldWebhookPlaceholder: 'https://hooks.example.com/ot-governance',
      saveScheduleBtn: 'Save Schedule',
      cancelBtn: 'Cancel',
      cadenceLabels: {
        Daily: 'Daily',
        Weekly: 'Weekly',
        Biweekly: 'Biweekly',
        Monthly: 'Monthly',
      },
      scopeAllAssets: 'All OT Assets',
      scopeNonCompliant: 'Non-Compliant / Alert Assets',
      scopeCriticalOnly: 'High Criticality Only',
      dispatchedBadge: 'Dispatched',
    },
    chartsV2: {
      radarMode: '6-Gates Radar',
      domainsMode: 'IAGS Domains',
      radarTitle: 'Live OT Hardening & 6-Gates Radar',
      radarSub: 'Real-time adherence across filtered OT assets vs. 90% normative target',
      radarTargetSeries: 'Target (90%)',
      radarLiveSeries: 'Live Posture (%)',
      weakestGateLabel: 'Lowest adherence',
      gateLabels: {
        homologated: 'Homologated',
        defaultPasswordsChanged: 'No Default Pwd',
        hardeningApplied: 'OT Hardening',
        vulnerabilityScanOk: 'Vuln Scan',
        erpAndCmdbSynced: 'ERP ↔ CMDB',
        siemLogsEnabled: 'SIEM Logs',
      },
      opsAreaMode: 'Area',
      opsBarMode: 'Bars',
      opsRange3m: '3M',
      opsRange6m: '6M',
      opsRange12m: '12M',
      opsTotalLabel: 'Period total',
      vulnLiveMode: 'CVEs & SLA',
      siemSourceMode: 'Logs by Source',
      siemSourceTitle: 'Live OT Telemetry Distribution by Source',
      siemSourceSub: 'Correlated events in active scope (Critical/High vs. Medium/Low)',
      siemSourceLink: 'Open SIEM Lab',
      siemCritHigh: 'Critical / High',
      siemMedLow: 'Medium / Low',
      avgSlaBurn: 'Avg SLA burn',
      donutTitle: 'Fleet Posture',
      donutClickHint: 'Click slice to filter',
      donutCompliant: 'Compliant',
      donutPending: 'Pending Action',
      donutIncident: 'Security Incident',
      clickRowHint: 'Click any class row to cross-filter the dashboard',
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
    rfc: {
      generateBtn: 'Generar RFC y Rollback (IA)',
      generatingBtn: 'Elaborando RFC...',
      sectionTitle: 'Paquete Formal de Cambio (RFC / OT-CAB) y Plan de Rollback',
      categoryLabel: 'Categoría',
      riskLabel: 'Riesgo',
      windowLabel: 'Ventana / Prioridad',
      justificationTitle: 'Justificación Técnica y Alcance',
      preChecksTitle: 'Checklist Obligatorio Pre-Ejecución',
      executionTitle: 'Guía de Ejecución Paso a Paso',
      rollbackTitle: 'Plan de Contingencia y Rollback (Alineado al RTO)',
      rollbackTriggerLabel: 'Disparador de Rollback',
      commsTitle: 'Plan de Comunicación a Partes Interesadas',
      proceduresTitle: 'Procedimientos IAGS Aplicables',
      colStep: 'Paso',
      colOwner: 'Responsable',
      colDuration: 'Duración',
      colAction: 'Actividad Técnica',
      colAudience: 'Público / Área',
      colTiming: 'Momento',
      colMessage: 'Resumen de Comunicación',
      copyMdBtn: 'Copiar .md',
      copiedLabel: 'Copiado',
      downloadMdBtn: 'Descargar .md',
      registerRfcBtn: 'Registrar en Planes de Acción (RFC)',
      registeredRfcBtn: 'RFC Registrada en Planes',
      loadingTitle: 'Elaborando expediente RFC, checklist previo y secuencia de rollback...',
      loadingSub: 'Cruzando radio de impacto, RTO de plantas, CVEs abiertas y controles IAGS-03 / IAGS-11 / IAGS-14.',
    },
    auditSim: {
      runBtn: 'Simular Auditoría (IA)',
      runningBtn: 'Simulando...',
      panelTitle: 'Simulador de Preparación de Auditoría OT y Dossier de Evidencias',
      verdictLabel: 'Dictamen de Preparación',
      outlookTitle: 'Panorama Ejecutivo de Auditoría',
      findingsTitle: 'No Conformidades Probables (Hallazgos Previstos)',
      evidenceTitle: 'Lista de Verificación de Evidencias',
      questionsTitle: 'Preparación de Entrevista con Auditor (ISA/IEC 62443)',
      gapLabel: 'Brecha de Evidencia',
      actionLabel: 'Acción Correctiva Recomendada',
      addActionPlanBtn: 'Crear Plan de Acción',
      addedActionPlanBtn: 'Agregado a Planes',
      colArtifact: 'Evidencia / Artefacto',
      colSource: 'Sistema Fuente',
      colOwner: 'Responsable',
      colStatus: 'Estado',
      colProcedure: 'Norma',
      targetRoleLabel: 'Rol Entrevistado',
      recommendedAnswerLabel: 'Estrategia de Respuesta Recomendada',
      exportMdBtn: 'Exportar Dossier .md',
      loadingTitle: 'Ejecutando auditoría simulada sobre inventario, puertas, CVEs y logs...',
      loadingSub: 'Evaluando cumplimiento técnico frente a ISA/IEC 62443-2-1, ISO 27001 y normas IAGS-01 a IAGS-15.',
      verdictLabels: {
        Ready: 'Listo para Auditoría',
        Conditional: 'Aprobación Condicional',
        'At Risk': 'En Riesgo de Hallazgos',
      },
      findingSeverityLabels: {
        'Major NC': 'NC Mayor',
        'Minor NC': 'NC Menor',
        Observation: 'Observación',
      },
      evidenceStatusLabels: {
        Available: 'Disponible',
        Incomplete: 'Incompleta',
        Missing: 'Ausente',
      },
    },
    committee: {
      draftBtn: 'Generar Acta Ejecutiva (IA)',
      draftingBtn: 'Sintetizando Acta...',
      panelTitle: 'Borrador de Agenda y Acta Ejecutiva del Comité OT (IAGS-01)',
      summaryTitle: 'Síntesis Ejecutiva del Ciclo',
      agendaTitle: 'Puntos de Agenda e Indicadores Clave',
      decisionsTitle: 'Resoluciones Formales Recomendadas para Acta',
      risksTitle: 'Riesgos Críticos para Aprobación del Comité',
      colTopic: 'Tema de Agenda',
      colEvidence: 'Métrica / Evidencia Actual',
      colProcedure: 'Norma',
      colRisk: 'Riesgo / Escalamiento',
      colOwner: 'Responsable',
      colTarget: 'Fecha Objetivo',
      saveMinuteBtn: 'Guardar como Acta Oficial del Comité',
      savedMinuteBtn: 'Acta Oficial Guardada',
      exportMdBtn: 'Exportar Briefing .md',
      loadingTitle: 'Consolidando KPIs OT, CVEs críticas, incidentes SIEM y escalamientos SecOps...',
      loadingSub: 'Estructurando agenda ejecutiva y resoluciones formales con retención de 3 años (IAGS-01).',
      closeBtn: 'Cerrar',
    },
    shell: {
      expandRail: 'Expandir menú',
      collapseRail: 'Contraer menú',
      proceduresDrawerBtn: '15 Normas',
      proceduresDrawerTitle: 'Biblioteca Normativa IAGS (15 Procedimientos)',
      proceduresDrawerSub: 'Navegue directamente entre IAGS-01 e IAGS-15 o exporte el compendio completo.',
      quickReportsBtn: 'Informes IA',
      cyberOtEdition: 'IAGS 2.0 · Inteligencia Cyber OT',
    },
    dashboardV2: {
      heroEyebrow: 'Centro de Comando Cyber OT · ISA/IEC 62443 e ISO 27001',
      heroTitle: 'Gobernanza Dinámica de Automatización Industrial con IA',
      heroSubtitle:
        'Supervise la postura por capa Purdue, obtenga insights proactivos de activos y logs SIEM, estructure GMUDs seguras y automatice informes periódicos.',
      lensOverview: 'Vista Dinámica',
      lensInsightsGmud: 'Insights IA y GMUDs',
      lensPeriodicReports: 'Informes Periódicos (IA)',
      lensAnalyticsCommittee: 'Métricas y Comité',
      filterAllClasses: 'Todas las Clases',
      filterAllStatus: 'Todos los Estados',
      filterNonCompliant: 'Con Pendientes / Incidentes',
      filterCompliant: 'Solo Conformes',
      resetFilters: 'Limpiar filtros',
      purdueTitle: 'Mapa Vivo de Postura OT por Capa Purdue',
      purdueSub: 'Seleccione cualquier activo para revisar puertas, CVEs, logs SIEM y acciones rápidas.',
      purdueSelectedAsset: 'Radiografía del Activo Seleccionado',
      purdueSelectHint: 'Seleccione un activo a la izquierda para inspeccionar su postura y telemetría.',
      purdueOpenLab: 'Abrir en Lab SIEM',
      purdueOpenSimulator: 'Simular Impacto / GMUD',
      purdueAskAi: 'Analizar con IA',
      purdueGatesPassed: 'Puertas de Seguridad',
      purdueOpenCves: 'CVEs Abiertas',
      purdueRecentLogs: 'Últimos Eventos SIEM / Firewall / PAM',
      purdueNoLogs: 'Sin alertas críticas recientes para este activo.',
      purdueLayer35: 'Capa 3.5 · Perímetro IDMZ y Red',
      purdueLayer3: 'Capa 3 · Operaciones SCADA y Servidores',
      purdueLayer2: 'Capa 2 · Supervisión HMI e Ingeniería',
      purdueLayer1: 'Capa 1 · Control PLC, RTU y Energía',
    },
    insightsGmud: {
      sectionTitle: 'Motor de Insights Proactivos (Activos y Logs) + Propuestas de GMUD',
      sectionSub:
        'La IA cruza el estado de los activos, logs SIEM y CVEs para detectar riesgos ocultos y proponer cómo estructurar cada GMUD / RFC.',
      generateBtn: 'Generar Insights y Propuestas GMUD (IA)',
      generatingBtn: 'Analizando activos y logs...',
      emptyTitle: 'Inteligencia Proactiva lista para analizar activos y logs OT',
      emptyBody:
        'Ejecute un análisis IA sobre el filtro actual de activos, logs SIEM y CVEs para descubrir brechas y recibir estrategias concretas de creación de GMUD.',
      loadingTitle: 'Correlacionando inventario OT, logs SIEM y reglas de cambio (IAGS-03)...',
      loadingSub: 'Identificando brechas de hardening, anomalías SIEM y estrategias de GMUD alineadas al RTO.',
      riskPulseTitle: 'Pulso Ejecutivo de Riesgo Cyber OT',
      insightsColTitle: 'Insights Priorizados (Activos y Logs)',
      gmudColTitle: 'Propuestas para Crear y Estructurar GMUDs (IAGS-03)',
      strategyLabel: 'Estrategia recomendada para crear la GMUD',
      windowLabel: 'Ventana sugerida',
      rtoLabel: 'Alineación de RTO',
      prereqLabel: 'Prerrequisitos antes de abrir la GMUD',
      registerGmudBtn: 'Registrar GMUD en Planes',
      registeredGmudBtn: 'GMUD Registrada',
      openSimulatorBtn: 'Abrir en Simulador',
      deepDiveChatBtn: 'Profundizar en Chat IA',
      nextStepLabel: 'Siguiente acción recomendada',
      categoryLabels: {
        'Asset Hardening': 'Hardening de Activos',
        'SIEM Anomaly': 'Anomalía SIEM / Log',
        'Vulnerability SLA': 'SLA de Vulnerabilidad',
        'Compliance Gap': 'Brecha de Cumplimiento',
      },
      severityLabels: {
        Critical: 'Crítica',
        High: 'Alta',
        Medium: 'Media',
      },
    },
    periodicReports: {
      sectionTitle: 'Centro de Informes Periódicos de Activos (IA)',
      sectionSub:
        'Programe y envíe informes ejecutivos recurrentes sobre postura de activos OT, CVEs y GMUDs previstas por correo, webhook HTTPS o descarga .md/.html.',
      newScheduleBtn: 'Nueva Programación',
      runNowBtn: 'Generar y Enviar Ahora (IA)',
      runningBtn: 'Generando informe...',
      activeLabel: 'Activo',
      pausedLabel: 'Pausado',
      togglePause: 'Pausar',
      toggleResume: 'Activar',
      deleteSchedule: 'Eliminar',
      nextRunLabel: 'Próximo envío',
      lastSentLabel: 'Último envío',
      neverSent: 'Aún no enviado',
      recipientsLabel: 'Destinatarios',
      scopeLabel: 'Alcance de activos',
      cadenceLabel: 'Frecuencia',
      webhookLabel: 'Webhook',
      historyTitle: 'Historial de Informes Enviados',
      historyEmpty: 'Aún no se han enviado informes. Pulse "Generar y Enviar Ahora (IA)" en cualquier programación.',
      previewTitle: 'Vista Previa del Informe Generado por IA',
      previewEmpty: 'Ejecute una programación o seleccione un informe del historial para previsualizar, enviar o descargar.',
      openEmailClientBtn: 'Enviar por Correo',
      downloadMdBtn: 'Descargar .md',
      downloadHtmlBtn: 'Descargar .html',
      copyEmailBtn: 'Copiar Resumen',
      copiedLabel: 'Copiado',
      kpiTitle: 'Indicadores Consolidados del Período',
      assetHighlightsTitle: 'Destacados por Activo OT',
      upcomingGmudsTitle: 'GMUDs Recomendadas para el Próximo Ciclo',
      emailDigestTitle: 'Resumen Listo para Envío por Correo',
      modalTitle: 'Configurar Informe Periódico de Activos (IA)',
      fieldTitle: 'Nombre del Informe',
      fieldCadence: 'Frecuencia de Envío',
      fieldTimeUtc: 'Hora (UTC)',
      fieldScope: 'Filtro de Activos',
      fieldRecipients: 'Correos Destinatarios (separados por coma)',
      fieldWebhook: 'Webhook HTTPS opcional (Teams / Slack / SIEM)',
      fieldWebhookPlaceholder: 'https://hooks.ejemplo.com/ot-governance',
      saveScheduleBtn: 'Guardar Programación',
      cancelBtn: 'Cancelar',
      cadenceLabels: {
        Daily: 'Diario',
        Weekly: 'Semanal',
        Biweekly: 'Quincenal',
        Monthly: 'Mensual',
      },
      scopeAllAssets: 'Todos los Activos OT',
      scopeNonCompliant: 'Activos No Conformes / Con Alerta',
      scopeCriticalOnly: 'Solo Criticidad Alta',
      dispatchedBadge: 'Enviado',
    },
    chartsV2: {
      radarMode: 'Radar 6-Puertas',
      domainsMode: 'Dominios IAGS',
      radarTitle: 'Radar Vivo de Hardening y 6 Puertas OT',
      radarSub: 'Adherencia en vivo sobre los activos filtrados frente a la meta (90%)',
      radarTargetSeries: 'Meta (90%)',
      radarLiveSeries: 'Postura Actual (%)',
      weakestGateLabel: 'Menor adherencia',
      gateLabels: {
        homologated: 'Homologación',
        defaultPasswordsChanged: 'Sin Clave Base',
        hardeningApplied: 'Hardening OT',
        vulnerabilityScanOk: 'Escaneo Vuln',
        erpAndCmdbSynced: 'ERP ↔ CMDB',
        siemLogsEnabled: 'Logs SIEM',
      },
      opsAreaMode: 'Área',
      opsBarMode: 'Barras',
      opsRange3m: '3M',
      opsRange6m: '6M',
      opsRange12m: '12M',
      opsTotalLabel: 'Total del período',
      vulnLiveMode: 'CVEs y SLA',
      siemSourceMode: 'Logs por Fuente',
      siemSourceTitle: 'Distribución Dinámica de Logs OT por Fuente',
      siemSourceSub: 'Eventos correlacionados en el alcance activo (Críticos/Altos vs. Medios/Bajos)',
      siemSourceLink: 'Abrir Lab SIEM',
      siemCritHigh: 'Crítico / Alto',
      siemMedLow: 'Medio / Bajo',
      avgSlaBurn: 'Consumo medio SLA',
      donutTitle: 'Postura de Flota',
      donutClickHint: 'Clic para filtrar',
      donutCompliant: 'Conforme',
      donutPending: 'Acción Pendiente',
      donutIncident: 'Incidente SI',
      clickRowHint: 'Haga clic en una clase para filtrar el panel',
    },
  },
};
