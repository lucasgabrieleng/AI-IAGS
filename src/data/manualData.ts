import { Locale } from '../i18n/uiStrings';

export type ManualCategoryId = 'all' | 'dashboard' | 'ai' | 'operations' | 'governance';

export type ManualRoleId = 'ciso' | 'soc' | 'engineer' | 'auditor';

export type ManualDeepLinkTarget =
  | {
      type: 'tab';
      tab: 'overview' | 'ai-lab' | 'simulator' | 'assets' | 'compliance' | 'studio' | 'governance';
      lens?: 'all' | 'insights' | 'reports' | 'analytics';
      assetTag?: string;
    }
  | { type: 'procedure'; code: string }
  | { type: 'ai-chat'; prompt?: string; assetTag?: string }
  | { type: 'procedures-drawer' };

export interface ManualLinkAction {
  label: string;
  target: ManualDeepLinkTarget;
  primary?: boolean;
}

export interface ManualChapter {
  id: string;
  number: string;
  category: Exclude<ManualCategoryId, 'all'>;
  title: string;
  subtitle: string;
  summary: string;
  highlights: string[];
  howToSteps: string[];
  relatedProcedures: string[];
  actions: ManualLinkAction[];
}

export interface RolePlaybookStep {
  id: string;
  title: string;
  detail: string;
  action: ManualLinkAction;
}

export interface RolePlaybook {
  id: ManualRoleId;
  label: string;
  focus: string;
  steps: RolePlaybookStep[];
}

export interface ManualUiCopy {
  navLabel: string;
  navSubtitle: string;
  eyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  exportHtmlBtn: string;
  openAiBtn: string;
  openNormsBtn: string;
  liveStripTitle: string;
  liveNormsLabel: string;
  liveAssetsLabel: string;
  liveCvesLabel: string;
  liveLogsLabel: string;
  tocTitle: string;
  categories: Record<ManualCategoryId, string>;
  playbooksTitle: string;
  playbooksSubtitle: string;
  progressLabel: string;
  resetChecklistBtn: string;
  highlightsTitle: string;
  howToTitle: string;
  relatedNormsTitle: string;
  quickActionsTitle: string;
  proceduresIndexTitle: string;
  proceduresIndexSubtitle: string;
  noResultsTitle: string;
  noResultsSub: string;
  clearSearchBtn: string;
  shortcutsTitle: string;
  shortcuts: { key: string; desc: string }[];
}

export interface LocalizedManualBundle {
  ui: ManualUiCopy;
  chapters: ManualChapter[];
  playbooks: RolePlaybook[];
}

export const MANUAL_DATA: Record<Locale, LocalizedManualBundle> = {
  pt: {
    ui: {
      navLabel: 'Manual Interativo',
      navSubtitle: 'Guia v2.0 & Atalhos',
      eyebrow: 'Documentação Operacional Viva · IAGS v2.0',
      heroTitle: 'Manual Dinâmico do IAGS — Cibersegurança & Governança OT',
      heroSubtitle:
        'Explore cada aba, gráfico dinâmico, motor de IA e norma IAGS com links diretos para o ambiente em tempo real. Pesquise módulos, siga trilhas práticas por perfil ou exporte a versão HTML navegável offline.',
      searchPlaceholder: 'Pesquisar módulos, gráficos, IA, GMUD, relatórios, RFC ou normas...',
      exportHtmlBtn: 'Baixar Manual HTML',
      openAiBtn: 'Abrir Analista IA',
      openNormsBtn: 'Abrir 15 Normas',
      liveStripTitle: 'Estado Atual do Ambiente (Clique para navegar)',
      liveNormsLabel: 'Normas IAGS',
      liveAssetsLabel: 'Ativos Conformes',
      liveCvesLabel: 'CVEs Críticas/Altas',
      liveLogsLabel: 'Logs SIEM High/Crit',
      tocTitle: 'Índice de Capítulos',
      categories: {
        all: 'Todos os Módulos',
        dashboard: 'Dashboard & Gráficos',
        ai: 'Inteligência Artificial',
        operations: 'Operação & Simulação',
        governance: 'Normas & Auditoria',
      },
      playbooksTitle: 'Trilhas Interativas por Perfil Operacional',
      playbooksSubtitle:
        'Escolha sua função para executar um roteiro guiado com links diretos às telas e acompanhamento de progresso salvo localmente.',
      progressLabel: 'concluídos',
      resetChecklistBtn: 'Reiniciar trilha',
      highlightsTitle: 'Principais Recursos',
      howToTitle: 'Como Utilizar na Prática',
      relatedNormsTitle: 'Normas Vinculadas',
      quickActionsTitle: 'Acesso Direto na Ferramenta',
      proceduresIndexTitle: 'Acesso Rápido às 15 Normas IAGS',
      proceduresIndexSubtitle:
        'Clique em qualquer código normativo abaixo para abrir imediatamente o procedimento completo, responsáveis RACI e mapa de correlação.',
      noResultsTitle: 'Nenhum capítulo corresponde à busca',
      noResultsSub: 'Ajuste o termo pesquisado ou limpe o filtro de categoria para ver todo o manual.',
      clearSearchBtn: 'Limpar busca',
      shortcutsTitle: 'Dicas de Navegação & Recursos Globais',
      shortcuts: [
        { key: 'Deck Superior', desc: 'Navegue pelas 8 áreas principais no topo com ícones Cyber OT e retorno rápido ao Dashboard.' },
        { key: 'Rail Direito', desc: 'Barra vertical ancorada à direita com 15 Normas, Insights, Relatórios IA, idioma e tema.' },
        { key: 'Gaveta 15 Normas', desc: 'Desliza pela direita para abrir IAGS-01 a IAGS-15 sem perder o contexto atual.' },
        { key: 'Esc', desc: 'Fecha instantaneamente mapas em tela cheia (Maximize) e modais abertos.' },
        { key: 'PT | EN | ES', desc: 'Alterna ao vivo interface, gráficos, logs SIEM, relatórios de IA e normas.' },
        { key: 'Light / Dark', desc: 'Alterna entre modo escritório claro e modo sala de controle OT 24/7.' },
      ],
    },
    chapters: [
      {
        id: 'dashboard-dynamic',
        number: '01',
        category: 'dashboard',
        title: 'Dashboard Executivo Dinâmico & Arquitetura Cyber OT',
        subtitle: 'Filtros globais ao vivo, lentes operacionais e mapa de postura por camada Purdue',
        summary:
          'O Dashboard Executivo v2.0 é o ponto central de comando do IAGS. Ele combina filtros instantâneos por Classe de Ativo e Status de Conformidade com quatro lentes de visualização (Visão Dinâmica, Insights IA & GMUDs, Relatórios Periódicos e Métricas & Comitê) sobre um fundo temático Cyber OT adaptativo.',
        highlights: [
          'KPIs executivos clicáveis que levam diretamente ao Estúdio de Interações, Inventário OT, CVEs e Lab de Telemetria.',
          'Barra de filtros ao vivo que recalcula automaticamente KPIs, gráficos dinâmicos, camadas Purdue e o escopo enviado à IA.',
          'Mapa Interativo da Arquitetura Purdue (Níveis 3.5 IDMZ, 3 SCADA, 2 IHM/Engenharia e 1 CLP/Remotas) com inspeção imediata de gates, CVEs e logs recentes.',
        ],
        howToSteps: [
          'Selecione uma Classe de Ativo ou filtre por "Com Pendências / Incidentes" no topo do Dashboard para isolar riscos críticos.',
          'Clique em qualquer ativo no Mapa Purdue para inspecionar seus 6 gates de segurança e os últimos eventos SIEM na lateral direita.',
          'Use os botões rápidos do ativo selecionado para perguntar à IA, abrir o Simulador de Impacto ou investigar seus logs no Lab.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-02', 'IAGS-15'],
        actions: [
          { label: 'Abrir Dashboard Dinâmico', target: { type: 'tab', tab: 'overview', lens: 'all' }, primary: true },
          { label: 'Abrir Métricas & Comitê', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
        ],
      },
      {
        id: 'dynamic-charts',
        number: '02',
        category: 'dashboard',
        title: 'Suíte de Gráficos Dinâmicos & Filtragem Cruzada',
        subtitle: 'Radar 6-Gates, Pulso 3M/6M/12M, CVEs/SIEM e Donut interativo',
        summary:
          'Os quatro módulos gráficos do Dashboard reagem em tempo real aos filtros ativos e permitem alternar perspectivas sem sair da tela, funcionando como um painel analítico de cibersegurança industrial.',
        highlights: [
          'Radar Vivo de Hardening & 6 Gates OT (alternável para Domínios IAGS) comparando a frota filtrada contra a meta normativa de 90% e destacando o gate mais frágil.',
          'Pulso Operacional OT com seletor de janela (3M, 6M, 12M), troca entre Gráfico de Área com gradiente e Barras, e chips clicáveis para ligar/desligar séries (Mudanças, Incidentes e SIEM).',
          'Alternância direta entre Vulnerabilidades por Janela SLA (IAGS-10) e Distribuição de Logs SIEM por Fonte (IAGS-15).',
          'Donut de Postura da Frota e Tabela de Classes com filtragem cruzada: clique em uma fatia ou em uma linha de classe para filtrar todo o Dashboard.',
        ],
        howToSteps: [
          'No card do Radar, alterne entre "Radar 6-Gates" e "Domínios IAGS" para comparar maturidade técnica vs. governança.',
          'No Pulso Operacional, alterne para "12M" e clique nos chips das séries para isolar apenas Incidentes OT ou Alertas SIEM.',
          'Clique em uma fatia do Donut ou em qualquer classe na tabela de ativos para aplicar filtragem cruzada instantânea.',
        ],
        relatedProcedures: ['IAGS-02', 'IAGS-03', 'IAGS-10', 'IAGS-15'],
        actions: [
          { label: 'Explorar Gráficos Dinâmicos', target: { type: 'tab', tab: 'overview', lens: 'analytics' }, primary: true },
          { label: 'Ver Inventário de Ativos', target: { type: 'tab', tab: 'assets' } },
        ],
      },
      {
        id: 'ai-insights-gmud',
        number: '03',
        category: 'ai',
        title: 'Motor de Insights Proativos (Ativos & Logs) + Propostas de GMUD',
        subtitle: 'Detecção inteligente de riscos e estruturação segura de mudanças (IAGS-03)',
        summary:
          'A IA correlaciona os ativos filtrados, gates reprovados, CVEs em aberto e logs SIEM para identificar riscos operacionais silenciosos e propor exatamente como abrir e estruturar cada GMUD / RDM dentro das regras do CAB de Automação.',
        highlights: [
          'Gera insights priorizados por severidade com evidências reais de ativos, portas/protocolos e logs correlacionados.',
          'Propõe planos de criação de GMUD classificando o tipo de mudança (Normal, Emergencial ou Padrão), janela de parada P6, pré-requisitos, gatilho de rollback e aprovadores CAB.',
          'Conversão com 1 clique: transforme qualquer proposta de GMUD diretamente em um Plano de Ação / RDM ativo no workspace.',
        ],
        howToSteps: [
          'Acesse a lente "Insights IA & GMUDs" no Dashboard (opcionalmente filtre antes uma classe específica de ativos).',
          'Clique em "Gerar Insights & Propostas de GMUD (IA)" para varrer o escopo ativo.',
          'Revise o passo a passo da GMUD recomendada e clique em "Criar Plano de Ação / RDM" ou leve o caso ao Simulador de Impacto.',
        ],
        relatedProcedures: ['IAGS-03', 'IAGS-10', 'IAGS-14', 'IAGS-15'],
        actions: [
          { label: 'Abrir Insights IA & GMUDs', target: { type: 'tab', tab: 'overview', lens: 'insights' }, primary: true },
          { label: 'Abrir Norma IAGS-03 (Mudanças)', target: { type: 'procedure', code: 'IAGS-03' } },
        ],
      },
      {
        id: 'ai-periodic-reports',
        number: '04',
        category: 'ai',
        title: 'Central de Relatórios Periódicos de Ativos (IA)',
        subtitle: 'Agendamento recorrente, geração sob demanda, e-mail digest, webhook HTTPS e exportação .md/.html',
        summary:
          'Permite programar e disparar relatórios executivos periódicos sobre a conformidade da frota OT, vulnerabilidades críticas, alertas SIEM e GMUDs previstas, garantindo visibilidade contínua para CISO, Engenharia e Operação.',
        highlights: [
          'Crie agendamentos personalizados por cadência (Diário, Semanal, Quinzenal ou Mensal) e escopo (Frota Completa, Apenas Não Conformes ou Críticos/Incidentes).',
          'Gere e dispare relatórios completos sob demanda com resumo executivo, destaques de conformidade, matriz de ativos críticos e próximos passos.',
          'Distribuição flexível: envie payload JSON/Markdown para Webhook HTTPS (Teams, Slack, ITSM), abra digest pronto de e-mail ou baixe em .md e .html pronto para impressão.',
        ],
        howToSteps: [
          'Abra "Relatórios Periódicos (IA)" pelo Dashboard ou pelo atalho "Relatórios IA" no rail direito.',
          'Clique em "+ Novo Agendamento" para definir destinatários, frequência, escopo e URL de webhook opcional.',
          'Use "Gerar & Enviar Agora (IA)" para produzir o dossiê imediatamente e visualizar o histórico de disparos.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-02', 'IAGS-10'],
        actions: [
          { label: 'Abrir Central de Relatórios IA', target: { type: 'tab', tab: 'overview', lens: 'reports' }, primary: true },
          { label: 'Abrir Norma IAGS-01 (Governança)', target: { type: 'procedure', code: 'IAGS-01' } },
        ],
      },
      {
        id: 'ai-analyst-telemetry',
        number: '05',
        category: 'ai',
        title: 'Analista IA Docked & Lab de Telemetria SIEM OT',
        subtitle: 'Chat contextual em streaming e correlação multi-fonte de logs industriais',
        summary:
          'Combine o painel lateral do Analista IA (disponível em todas as abas) com o Laboratório de Telemetria OT para investigar cadeias de incidentes envolvendo SIEM, Firewall IDMZ, Cofre PAM, Auditoria de CLP, Endpoint e NTP/Syslog.',
        highlights: [
          'Painel Analista IA ancorado à direita com respostas em streaming (SSE) e citações clicáveis de normas (IAGS-01 a IAGS-15) e tags de ativos.',
          'Lab de Telemetria com 4 cadeias pré-correlacionadas (movimentação lateral P1, upload não autorizado via USB no CLP, falhas de comissionamento IHM e patching/DRP do SCADA).',
          'Diagnóstico Profundo de Ativo gerando relatório estruturado com causa raiz, evidências cronológicas, raio de impacto Purdue e plano de remediação priorizado.',
        ],
        howToSteps: [
          'Clique em "Analista IA" no cabeçalho superior para abrir o copiloto sem sair da aba atual.',
          'Acesse "Telemetria IA" na barra superior para filtrar logs por ativo, severidade ou fonte e clicar em "Correlacionar com IA".',
          'Em qualquer relatório gerado, clique nos códigos IAGS ou tags de ativos para saltar diretamente à norma ou investigação.',
        ],
        relatedProcedures: ['IAGS-04', 'IAGS-08', 'IAGS-09', 'IAGS-15'],
        actions: [
          { label: 'Abrir Lab Telemetria SIEM', target: { type: 'tab', tab: 'ai-lab' }, primary: true },
          {
            label: 'Abrir Analista IA',
            target: {
              type: 'ai-chat',
              prompt: 'Faça um resumo executivo dos principais riscos OT abertos hoje e indique quais ativos exigem ação imediata.',
            },
          },
          { label: 'Investigar OWS-OP-012 no Lab', target: { type: 'tab', tab: 'ai-lab', assetTag: 'OWS-OP-012' } },
        ],
      },
      {
        id: 'impact-simulator-rfc',
        number: '06',
        category: 'operations',
        title: 'Simulador de Impacto de Mudanças & Gerador de RFC OT-CAB (IA)',
        subtitle: 'Análise de raio de explosão Purdue e pacote de rollback antes da intervenção',
        summary:
          'Antes de alterar lógica de CLP, aplicar patch em servidor SCADA ou ajustar regra de Firewall IDMZ, simule o impacto direto e em cascata sobre ativos conectados, plantas industriais e metas de RTO — e gere automaticamente o pacote completo de RFC & Rollback com IA.',
        highlights: [
          'Topologia industrial interativa em camadas Purdue com expansão para tela cheia (Maximize).',
          '5 tipos de intervenção simuláveis: Lógica/Firmware, Patch/Reboot, Energia/Parada, Rede/Firewall e Falha/Crise.',
          'Botão "Gerar RFC & Rollback (IA)" cria pacote pronto para OT-CAB com pré-requisitos, sequência segura de 5 etapas, critérios de rollback e exportação .md.',
        ],
        howToSteps: [
          'Abra "Simulador" na barra superior e escolha um ativo alvo (ex.: SCADA-SRV-01 ou CLP-PROC-101).',
          'Selecione o tipo de intervenção para visualizar ativos afetados, plantas impactadas e gates obrigatórios.',
          'Clique em "Gerar RFC & Rollback (IA)" para produzir o dossiê completo de mudança e criar o item no plano de ação.',
        ],
        relatedProcedures: ['IAGS-03', 'IAGS-11', 'IAGS-13', 'IAGS-14'],
        actions: [
          { label: 'Abrir Simulador de Impacto', target: { type: 'tab', tab: 'simulator' }, primary: true },
          { label: 'Simular SCADA-SRV-01', target: { type: 'tab', tab: 'simulator', assetTag: 'SCADA-SRV-01' } },
          { label: 'Simular CLP-PROC-101', target: { type: 'tab', tab: 'simulator', assetTag: 'CLP-PROC-101' } },
        ],
      },
      {
        id: 'assets-cmdb',
        number: '07',
        category: 'operations',
        title: 'Inventário de Ativos OT (CMDB) & 6 Gates de Segurança',
        subtitle: 'Ciclo de vida completo, conciliação ERP ↔ CMDB ↔ PGA e gatilhos de IA',
        summary:
          'Gerencia as 6 classes críticas de ativos industriais com controle interativo dos 6 gates obrigatórios de entrada em produção (Homologação, Troca de Senha Padrão, Hardening OT, Scan de Vulnerabilidade, Sincronismo ERP/CMDB e Logs no SIEM).',
        highlights: [
          'Alterne qualquer gate de segurança diretamente na tabela e veja o status de conformidade do ativo e os gráficos do Dashboard atualizarem em tempo real.',
          'Cadastre novos ativos industriais respeitando zona Purdue, criticidade e vínculo ERP/PGA.',
          'Cada ativo conta com botões rápidos para diagnóstico profundo no Analista IA ou correlação de logs no Lab SIEM.',
        ],
        howToSteps: [
          'Abra "Ativos OT" na barra superior e utilize a busca ou filtro por classe para localizar equipamentos.',
          'Marque ou desmarque gates de segurança durante o comissionamento para validar conformidade conforme IAGS-02.',
          'Use "Analisar com IA" em ativos não conformes (como IHM-LIN-207 ou EWS-ENG-004) para obter plano de regularização.',
        ],
        relatedProcedures: ['IAGS-02', 'IAGS-13', 'IAGS-14'],
        actions: [
          { label: 'Abrir Inventário OT (CMDB)', target: { type: 'tab', tab: 'assets' }, primary: true },
          { label: 'Abrir Norma IAGS-02 (Ativos)', target: { type: 'procedure', code: 'IAGS-02' } },
        ],
      },
      {
        id: 'compliance-audits',
        number: '08',
        category: 'governance',
        title: 'Vulnerabilidades (GVT), Patching Seguro & Simulador de Auditoria (IA)',
        subtitle: 'SLAs CVSS, fluxo seguro em 5 etapas, exclusão de pentest ativo e dossiê ISA/IEC 62443',
        summary:
          'Centraliza a gestão técnica de vulnerabilidades (IAGS-10), planos de ação/RDMs, perímetros físicos (IAGS-12), continuidade/DRP (IAGS-11) e o Simulador de Prontidão de Auditoria com IA.',
        highlights: [
          'Progressão segura de patches OT em 5 etapas: Homologação Fabricante → Teste Off-line → Stand-by → Produção (RDM) → Mitigado.',
          'Sinalização de proteção operacional: exclusão obrigatória de pentest ativo (TDI/TDE) em CLPs/Remotas e Nobreaks industriais.',
          'Simulador de Auditoria ISA/IEC 62443 (IA) calcula nota de prontidão (0–100), lista evidências faltantes, simula perguntas prováveis do auditor e exporta dossiê .md.',
        ],
        howToSteps: [
          'Acesse "Conformidade & Auditorias" e avance o estágio de remediação de uma CVE ou acione "IA" na linha para análise de risco.',
          'Atualize o status dos Planos de Ação e acompanhe itens escalados para Segurança da Informação.',
          'Clique em "Simular Auditoria (IA)" para gerar o relatório de prontidão normativa antes de auditorias internas ou externas.',
        ],
        relatedProcedures: ['IAGS-10', 'IAGS-11', 'IAGS-12'],
        actions: [
          { label: 'Abrir CVEs & Auditorias', target: { type: 'tab', tab: 'compliance' }, primary: true },
          { label: 'Abrir Norma IAGS-10 (GVT)', target: { type: 'procedure', code: 'IAGS-10' } },
        ],
      },
      {
        id: 'studio-governance-norms',
        number: '09',
        category: 'governance',
        title: 'Mapa de Interações, Matriz RACI, Comitê & 15 Normas IAGS',
        subtitle: 'Topologia animada entre procedimentos, governança de papéis e biblioteca normativa completa',
        summary:
          'Conecta toda a arquitetura normativa do IAGS: visualize fluxos animados entre os 15 procedimentos no Estúdio de Interações, consulte responsabilidades na Matriz RACI, sintetize atas trimestrais do Comitê com IA e acesse o texto integral de qualquer norma pela gaveta "15 Normas".',
        highlights: [
          'Estúdio de Interações com cenários animados ponta a ponta (Alerta SIEM até Recuperação, CVE Crítica até Patch em Planta, Desligamento de Terceiro e Falha de Infraestrutura).',
          'Matriz de Governança & Papéis RACI detalhando donos primários, aprovadores, executores e interfaces de cada norma.',
          'Gaveta deslizante "15 Normas" com busca instantânea, visualização estruturada de cada norma e exportação em Markdown (.md) individual ou compêndio completo.',
        ],
        howToSteps: [
          'Abra "Mapa de Interações" para simular um cenário operacional e ver a sequência exata de procedimentos acionados.',
          'Consulte "Governança & RACI" para verificar papéis e responsabilidades ou acesse "Métricas & Comitê" para sintetizar atas trimestrais com IA.',
          'Clique em "15 Normas" no rail direito para abrir qualquer procedimento (IAGS-01 a IAGS-15) ou baixar o compêndio completo.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-05', 'IAGS-06', 'IAGS-07'],
        actions: [
          { label: 'Abrir Mapa de Interações', target: { type: 'tab', tab: 'studio' }, primary: true },
          { label: 'Abrir Matriz RACI', target: { type: 'tab', tab: 'governance' } },
          { label: 'Abrir Gaveta 15 Normas', target: { type: 'procedures-drawer' } },
        ],
      },
    ],
    playbooks: [
      {
        id: 'ciso',
        label: 'CISO / Gestor OT',
        focus: 'Visão executiva, maturidade dos 6 gates, relatórios periódicos e comitê trimestral',
        steps: [
          {
            id: 'ciso-1',
            title: 'Avaliar Radar 6-Gates e Pulso Operacional 12M',
            detail: 'Identifique o gate mais frágil da frota e filtre ativos com pendências diretamente no Dashboard.',
            action: { label: 'Ir para Gráficos', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
          },
          {
            id: 'ciso-2',
            title: 'Revisar Insights Proativos & Propostas de GMUD',
            detail: 'Execute a varredura de IA para priorizar riscos críticos antes da reunião do CAB.',
            action: { label: 'Abrir Insights IA', target: { type: 'tab', tab: 'overview', lens: 'insights' } },
          },
          {
            id: 'ciso-3',
            title: 'Agendar e Disparar Relatório Periódico de Ativos',
            detail: 'Configure envio semanal/diário para diretoria ou exporte o dossiê executivo em HTML/Markdown.',
            action: { label: 'Abrir Relatórios IA', target: { type: 'tab', tab: 'overview', lens: 'reports' } },
          },
          {
            id: 'ciso-4',
            title: 'Sintetizar Ata do Comitê Trimestral com IA',
            detail: 'Gere a minuta executiva consolidando KPIs e itens escalados para retenção de 3 anos.',
            action: { label: 'Ir para Comitê', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
          },
        ],
      },
      {
        id: 'soc',
        label: 'Analista SOC / NOC',
        focus: 'Correlação SIEM, detecção lateral IDMZ/PAM e escalonamento IAGS-04 / IAGS-15',
        steps: [
          {
            id: 'soc-1',
            title: 'Inspecionar alertas High/Crit por camada Purdue',
            detail: 'Clique em OWS-OP-012 ou EWS-ENG-004 no Mapa Purdue para ver logs recentes e gates falhos.',
            action: { label: 'Abrir Mapa Purdue', target: { type: 'tab', tab: 'overview', lens: 'all' } },
          },
          {
            id: 'soc-2',
            title: 'Correlacionar cadeia de incidente no Lab SIEM',
            detail: 'Execute a correlação de IA nos eventos SIEM, Firewall, PAM e PLC Audit do ativo suspeito.',
            action: { label: 'Abrir Lab SIEM', target: { type: 'tab', tab: 'ai-lab', assetTag: 'OWS-OP-012' } },
          },
          {
            id: 'soc-3',
            title: 'Validar procedimento de resposta a incidentes',
            detail: 'Consulte SLAs de triagem, contenção e comunicação obrigatória em IAGS-04 e IAGS-15.',
            action: { label: 'Abrir IAGS-04', target: { type: 'procedure', code: 'IAGS-04' } },
          },
          {
            id: 'soc-4',
            title: 'Abrir investigação contextual no Analista IA',
            detail: 'Solicite hipótese de causa raiz e ações imediatas de contenção sem parar a produção.',
            action: {
              label: 'Consultar Analista IA',
              target: {
                type: 'ai-chat',
                assetTag: 'OWS-OP-012',
                prompt: 'Correlacione os logs críticos de OWS-OP-012 e indique as medidas imediatas de contenção segundo IAGS-04 e IAGS-15.',
              },
            },
          },
        ],
      },
      {
        id: 'engineer',
        label: 'Engenheiro de Automação',
        focus: 'Simulação de impacto antes de mudanças, RFC OT-CAB, comissionamento e patching seguro',
        steps: [
          {
            id: 'eng-1',
            title: 'Simular raio de impacto antes de abrir GMUD',
            detail: 'Selecione o CLP, SCADA ou Switch alvo para ver dependências de planta e RTO afetado.',
            action: { label: 'Abrir Simulador', target: { type: 'tab', tab: 'simulator', assetTag: 'SCADA-SRV-01' } },
          },
          {
            id: 'eng-2',
            title: 'Gerar pacote de RFC & Rollback com IA',
            detail: 'Produza checklist pré-mudança, janela P6 e plano de reversão aderente à IAGS-03.',
            action: { label: 'Abrir Simulador RFC', target: { type: 'tab', tab: 'simulator' } },
          },
          {
            id: 'eng-3',
            title: 'Validar os 6 gates no Inventário OT (CMDB)',
            detail: 'Garanta homologação, hardening, remoção de senha padrão e envio de logs ao SIEM.',
            action: { label: 'Abrir Inventário OT', target: { type: 'tab', tab: 'assets' } },
          },
          {
            id: 'eng-4',
            title: 'Seguir o fluxo seguro de patching em 5 etapas',
            detail: 'Avance homologação do fabricante, teste off-line e stand-by antes da produção.',
            action: { label: 'Abrir Patching/CVEs', target: { type: 'tab', tab: 'compliance' } },
          },
        ],
      },
      {
        id: 'auditor',
        label: 'Auditor ISA/IEC 62443',
        focus: 'Prontidão normativa, evidências controladas, RACI e exportação de procedimentos',
        steps: [
          {
            id: 'aud-1',
            title: 'Rodar Simulador de Prontidão de Auditoria (IA)',
            detail: 'Gere score de prontidão, lacunas de evidência e perguntas críticas prováveis.',
            action: { label: 'Abrir Simulador Auditoria', target: { type: 'tab', tab: 'compliance' } },
          },
          {
            id: 'aud-2',
            title: 'Verificar responsabilidades na Matriz RACI',
            detail: 'Audite donos primários, aprovadores e interfaces entre Automação, TI e SI.',
            action: { label: 'Abrir Matriz RACI', target: { type: 'tab', tab: 'governance' } },
          },
          {
            id: 'aud-3',
            title: 'Explorar fluxos integrados entre as 15 normas',
            detail: 'Valide entradas, saídas e controles cruzados no Mapa Interativo de Processos.',
            action: { label: 'Abrir Mapa Interações', target: { type: 'tab', tab: 'studio' } },
          },
          {
            id: 'aud-4',
            title: 'Consultar e exportar compêndio normativo (.md)',
            detail: 'Abra a gaveta 15 Normas para revisar textos completos e exportar para auditoria.',
            action: { label: 'Abrir 15 Normas', target: { type: 'procedures-drawer' } },
          },
        ],
      },
    ],
  },

  en: {
    ui: {
      navLabel: 'Interactive Manual',
      navSubtitle: 'v2.0 Guide & Shortcuts',
      eyebrow: 'Living Operational Documentation · IAGS v2.0',
      heroTitle: 'IAGS Dynamic User Manual — OT Cybersecurity & Governance',
      heroSubtitle:
        'Explore every tab, dynamic chart, AI engine, and IAGS procedure with live deep links straight into the workspace. Search modules, follow role-based playbooks, or export the standalone navigable HTML manual.',
      searchPlaceholder: 'Search modules, charts, AI, GMUD, reports, RFC, or procedures...',
      exportHtmlBtn: 'Download HTML Manual',
      openAiBtn: 'Open AI Analyst',
      openNormsBtn: 'Open 15 Norms',
      liveStripTitle: 'Live Workspace Snapshot (Click to jump)',
      liveNormsLabel: 'IAGS Procedures',
      liveAssetsLabel: 'Compliant Assets',
      liveCvesLabel: 'Critical/High CVEs',
      liveLogsLabel: 'High/Crit SIEM Logs',
      tocTitle: 'Chapter Index',
      categories: {
        all: 'All Modules',
        dashboard: 'Dashboard & Charts',
        ai: 'Artificial Intelligence',
        operations: 'Operations & Simulation',
        governance: 'Procedures & Audits',
      },
      playbooksTitle: 'Interactive Role-Based Playbooks',
      playbooksSubtitle:
        'Select your role to follow a guided operational workflow with direct workspace deep links and locally saved progress.',
      progressLabel: 'completed',
      resetChecklistBtn: 'Reset checklist',
      highlightsTitle: 'Key Capabilities',
      howToTitle: 'How to Use in Practice',
      relatedNormsTitle: 'Linked Procedures',
      quickActionsTitle: 'Direct Workspace Links',
      proceduresIndexTitle: 'Quick Jump to All 15 IAGS Procedures',
      proceduresIndexSubtitle:
        'Click any procedure code below to immediately open its full normative workspace, RACI ownership, and correlation map.',
      noResultsTitle: 'No manual chapters match your search',
      noResultsSub: 'Try a different keyword or reset the category filter to browse all chapters.',
      clearSearchBtn: 'Clear search',
      shortcutsTitle: 'Navigation Tips & Global Controls',
      shortcuts: [
        { key: 'Top Command Deck', desc: 'Jump across all 8 core modules from the top navigation deck with Cyber OT icons.' },
        { key: 'Right Utility Rail', desc: 'Collapsible right-edge dock for 15 Norms, AI Insights, Periodic Reports, locale, and theme.' },
        { key: '15 Norms Drawer', desc: 'Slides in from the right to open IAGS-01 through IAGS-15 without losing context.' },
        { key: 'Esc', desc: 'Instantly closes fullscreen graphs (Maximize) and open modal dialogs.' },
        { key: 'PT | EN | ES', desc: 'Switches UI, charts, SIEM telemetry logs, AI outputs, and procedures live.' },
        { key: 'Light / Dark', desc: 'Toggles between corporate daylight theme and 24/7 OT control-room dark mode.' },
      ],
    },
    chapters: [
      {
        id: 'dashboard-dynamic',
        number: '01',
        category: 'dashboard',
        title: 'Dynamic Executive Dashboard & Cyber OT Command Shell',
        subtitle: 'Live global filters, operational lenses, and Purdue-layer posture map',
        summary:
          'The v2.0 Executive Dashboard acts as the central OT command console, pairing live Asset Class and Compliance Status filters with four focused lenses (Dynamic Overview, AI Insights & GMUDs, Periodic Reports, and Analytics & Committee) over an adaptive Cyber OT backdrop.',
        highlights: [
          'Interactive KPI drill-down cards jumping straight into Interaction Studio, OT Asset Inventory, CVEs, and AI Telemetry Lab.',
          'Live filter bar recalculating KPIs, dynamic charts, Purdue layers, and AI analysis scope in real time.',
          'Interactive Purdue Architecture Map (Levels 3.5 IDMZ, 3 SCADA, 2 HMI/Engineering, 1 PLC/RTU) with instant asset gate, CVE, and SIEM log inspection.',
        ],
        howToSteps: [
          'Filter by Asset Class or "Pending / Incidents" at the top of the Dashboard to isolate exposed assets.',
          'Click any asset inside the Purdue Map to inspect its 6 security gates and latest SIEM events on the right panel.',
          'Use the rapid action buttons to ask AI, launch the Change Impact Simulator, or investigate logs in the Telemetry Lab.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-02', 'IAGS-15'],
        actions: [
          { label: 'Open Dynamic Dashboard', target: { type: 'tab', tab: 'overview', lens: 'all' }, primary: true },
          { label: 'Open Analytics & Committee', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
        ],
      },
      {
        id: 'dynamic-charts',
        number: '02',
        category: 'dashboard',
        title: 'Dynamic Interactive Charts & Cross-Filtering Suite',
        subtitle: '6-Gates Radar, 3M/6M/12M Pulse, CVEs/SIEM toggle, and clickable Fleet Donut',
        summary:
          'All four dashboard visualizations respond dynamically to active filters and support inline chart switching and click-to-cross-filter interaction.',
        highlights: [
          'Live 6-Gates OT Hardening Radar (toggleable to IAGS Domains ComposedChart) plotting current fleet adherence vs. the 90% target with weakest-gate callout.',
          'OT Operational Pulse with 3M/6M/12M timeframe switcher, gradient Area ↔ Bar toggle, and per-series chips showing period totals.',
          'Instant toggle between Vulnerability SLA Windows (IAGS-10) and SIEM Telemetry by Source (IAGS-15).',
          'Interactive Fleet Compliance Donut & 6-Class Table: click any donut slice or class row to cross-filter the entire dashboard.',
        ],
        howToSteps: [
          'Switch between "6-Gates Radar" and "IAGS Domains" to compare technical hardening against governance maturity.',
          'Select "12M" in the Operational Pulse and toggle series chips to isolate OT Incidents or SIEM Alerts.',
          'Click a Donut slice or Asset Class row to apply live cross-filtering across all dashboard metrics.',
        ],
        relatedProcedures: ['IAGS-02', 'IAGS-03', 'IAGS-10', 'IAGS-15'],
        actions: [
          { label: 'Explore Dynamic Charts', target: { type: 'tab', tab: 'overview', lens: 'analytics' }, primary: true },
          { label: 'Open OT Asset Inventory', target: { type: 'tab', tab: 'assets' } },
        ],
      },
      {
        id: 'ai-insights-gmud',
        number: '03',
        category: 'ai',
        title: 'Proactive AI Insights (Assets & Logs) + GMUD Creation Proposals',
        subtitle: 'Silent risk detection and structured OT-CAB change guidance (IAGS-03)',
        summary:
          'AI correlates filtered OT assets, failing gates, open CVEs, and SIEM logs to expose hidden risks and propose exact ways to structure and open each GMUD/RFC safely under OT-CAB governance.',
        highlights: [
          'Prioritized risk insights anchored to real asset tags, protocols, and SIEM log evidence.',
          'Structured GMUD proposals detailing change class (Normal, Emergency, Standard), P6 outage window, pre-checks, rollback trigger, and CAB approvers.',
          'One-click conversion turning any GMUD proposal into a tracked Action Plan / RDM item.',
        ],
        howToSteps: [
          'Switch to the "AI Insights & GMUDs" lens in the Dashboard (optionally apply class/status filters first).',
          'Click "Generate Insights & GMUD Proposals (AI)" to analyze the active scope.',
          'Review each GMUD blueprint and click "Create Action Plan / RDM" or open the target asset in the Impact Simulator.',
        ],
        relatedProcedures: ['IAGS-03', 'IAGS-10', 'IAGS-14', 'IAGS-15'],
        actions: [
          { label: 'Open AI Insights & GMUDs', target: { type: 'tab', tab: 'overview', lens: 'insights' }, primary: true },
          { label: 'Open IAGS-03 (Changes)', target: { type: 'procedure', code: 'IAGS-03' } },
        ],
      },
      {
        id: 'ai-periodic-reports',
        number: '04',
        category: 'ai',
        title: 'AI Periodic OT Asset Reports & Dispatch Center',
        subtitle: 'Recurring schedules, on-demand executive digests, HTTPS webhooks & .md/.html exports',
        summary:
          'Schedule and dispatch automated periodic governance reports covering OT fleet compliance, open CVEs, SIEM anomalies, and upcoming GMUDs for executive leadership and plant teams.',
        highlights: [
          'Configurable schedules by cadence (Daily, Weekly, Biweekly, Monthly) and asset scope (Full Fleet, Non-Compliant, or Critical/Incident).',
          'On-demand AI report synthesis with live KPIs, critical asset highlights, and recommended actions.',
          'Multi-channel delivery: HTTPS Webhook dispatch (Teams/Slack/ITSM), pre-filled email digest, and downloadable .md / print-ready .html packages.',
        ],
        howToSteps: [
          'Open "Periodic Reports (AI)" from the Dashboard lens bar or the right utility rail shortcut.',
          'Create or edit a schedule with recipients, cadence, scope, and optional webhook URL.',
          'Click "Generate & Dispatch Now (AI)" to build the report and inspect the dispatch history.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-02', 'IAGS-10'],
        actions: [
          { label: 'Open Periodic Reports Center', target: { type: 'tab', tab: 'overview', lens: 'reports' }, primary: true },
          { label: 'Open IAGS-01 (Governance)', target: { type: 'procedure', code: 'IAGS-01' } },
        ],
      },
      {
        id: 'ai-analyst-telemetry',
        number: '05',
        category: 'ai',
        title: 'Docked AI Analyst & OT Telemetry SIEM Lab',
        subtitle: 'Live-streaming contextual copilot and multi-source OT log correlation',
        summary:
          'Combine the docked right-hand AI Analyst with the OT Telemetry Lab to correlate SIEM, IDMZ Firewall, PAM Vault, PLC Audit, Endpoint, and NTP/Syslog events into structured diagnostic dossiers.',
        highlights: [
          'Docked SSE streaming AI Analyst accessible from any screen with clickable IAGS procedure links and asset tags.',
          '4 pre-correlated industrial incident and readiness chains plus multi-dimensional telemetry filters.',
          'Structured Deep Asset Diagnostics reporting risk level, root cause hypothesis, Purdue blast radius, and OT-CAB remediation plan.',
        ],
        howToSteps: [
          'Click "AI Analyst" in the top command header to open the streaming panel alongside any tab.',
          'Navigate to "AI · Logs & Assets" to filter logs or pick a pre-detected chain and run AI correlation.',
          'Click any procedure badge or asset tag in AI responses to jump straight to that artifact.',
        ],
        relatedProcedures: ['IAGS-04', 'IAGS-08', 'IAGS-09', 'IAGS-15'],
        actions: [
          { label: 'Open OT Telemetry Lab', target: { type: 'tab', tab: 'ai-lab' }, primary: true },
          {
            label: 'Open AI Analyst',
            target: {
              type: 'ai-chat',
              prompt: 'Summarize the highest-priority OT risks currently open across our assets and SIEM logs.',
            },
          },
          { label: 'Inspect OWS-OP-012 in Lab', target: { type: 'tab', tab: 'ai-lab', assetTag: 'OWS-OP-012' } },
        ],
      },
      {
        id: 'impact-simulator-rfc',
        number: '06',
        category: 'operations',
        title: 'Change Impact Simulator & AI OT-CAB RFC Generator',
        subtitle: 'Purdue blast-radius modeling and rollback package generation',
        summary:
          'Evaluate cascading operational impacts across connected PLCs, SCADA servers, switches, and plant areas before touching production equipment — then generate a complete AI OT-CAB RFC & Rollback package.',
        highlights: [
          'Interactive Purdue topology graph with fullscreen expansion (Maximize).',
          'Simulates 5 change scenarios: Logic/Firmware, Patch/Reboot, Power/Outage, Network/FW, and Failure/Crisis.',
          'One-click "Generate RFC & Rollback (AI)" creates pre-checks, P6 window requirements, rollback triggers, and .md export.',
        ],
        howToSteps: [
          'Open "Simulator" from the top navigation deck and pick a target OT asset (e.g., SCADA-SRV-01).',
          'Select the proposed change action to review impacted plants, RTO targets, and mandatory governance gates.',
          'Click "Generate RFC & Rollback (AI)" to assemble the change dossier ready for OT-CAB submission.',
        ],
        relatedProcedures: ['IAGS-03', 'IAGS-11', 'IAGS-13', 'IAGS-14'],
        actions: [
          { label: 'Open Impact Simulator', target: { type: 'tab', tab: 'simulator' }, primary: true },
          { label: 'Simulate SCADA-SRV-01', target: { type: 'tab', tab: 'simulator', assetTag: 'SCADA-SRV-01' } },
        ],
      },
      {
        id: 'assets-cmdb',
        number: '07',
        category: 'operations',
        title: 'OT Asset Inventory (CMDB) & 6 Security Gates',
        subtitle: 'Critical asset lifecycle, ERP ↔ CMDB ↔ PGA sync, and AI triggers',
        summary:
          'Tracks all 6 critical industrial asset classes with live interactive toggles for the 6 mandatory commissioning & hardening security gates.',
        highlights: [
          'Toggle any security gate directly in the inventory table and watch compliance metrics and dashboard charts recalculate immediately.',
          'Register new industrial assets with Purdue zone, criticality, and ERP/CMDB reconciliation.',
          'Launch Deep AI Diagnostics or SIEM Log Correlation directly from any asset row.',
        ],
        howToSteps: [
          'Open "OT Assets (CMDB)" and filter by class or search by asset tag.',
          'Toggle individual security gates to simulate commissioning completion under IAGS-02.',
          'Trigger "Analyze with AI" on non-compliant assets to generate an immediate remediation checklist.',
        ],
        relatedProcedures: ['IAGS-02', 'IAGS-13', 'IAGS-14'],
        actions: [
          { label: 'Open OT Asset Inventory', target: { type: 'tab', tab: 'assets' }, primary: true },
          { label: 'Open IAGS-02 (Assets)', target: { type: 'procedure', code: 'IAGS-02' } },
        ],
      },
      {
        id: 'compliance-audits',
        number: '08',
        category: 'governance',
        title: 'Vulnerabilities (TVM), Safe Patching & AI Audit Simulator',
        subtitle: 'CVSS SLAs, 5-stage OT patching, pentest exclusions & ISA/IEC 62443 readiness',
        summary:
          'Unifies vulnerability remediation tracking (IAGS-10), corrective action plans, physical security perimeters (IAGS-12), DRP continuity targets (IAGS-11), and the AI Audit Readiness Simulator.',
        highlights: [
          'Enforces safe 5-stage OT patching: Vendor Homologation → Off-line Lab → Stand-by → Production (RDM) → Mitigated.',
          'Preserves industrial safety exclusions (no active pentesting on PLCs/RTUs or Industrial UPS units).',
          'AI Audit Readiness Simulator scores readiness (0–100), identifies missing evidence, predicts auditor questions, and exports a .md dossier.',
        ],
        howToSteps: [
          'Open "Compliance & Audits" to advance CVE patching stages or click "AI" on any CVE row for tailored risk analysis.',
          'Track Action Plans and SecOps escalations across open RDMs.',
          'Run "Simulate Audit (AI)" ahead of internal or external ISA/IEC 62443 assessments.',
        ],
        relatedProcedures: ['IAGS-10', 'IAGS-11', 'IAGS-12'],
        actions: [
          { label: 'Open Vulns & Audits', target: { type: 'tab', tab: 'compliance' }, primary: true },
          { label: 'Open IAGS-10 (TVM)', target: { type: 'procedure', code: 'IAGS-10' } },
        ],
      },
      {
        id: 'studio-governance-norms',
        number: '09',
        category: 'governance',
        title: 'Interaction Studio, RACI Matrix, Committee & 15 IAGS Norms',
        subtitle: 'Animated inter-procedure flows, governance roles, and full normative library',
        summary:
          'Connects all 15 IAGS normative procedures into animated operational scenarios, a centralized RACI governance matrix, AI-assisted quarterly committee minutes, and the searchable 15 Norms slide-over drawer.',
        highlights: [
          'Animated end-to-end operational scenarios across IAGS-01 through IAGS-15 with fullscreen graph expansion.',
          'Centralized RACI matrix documenting primary owners, approvers, executing teams, and oversight committees.',
          'Searchable "15 Norms" slide-over drawer with per-procedure workspaces and one-click Markdown export.',
        ],
        howToSteps: [
          'Open "Interaction Studio" to replay operational scenarios and click any node to inspect that procedure.',
          'Use "Governance & RACI" to audit accountability across OT, IT, and Cybersecurity teams.',
          'Click "15 Norms" on the right utility rail to browse all procedures or export the full compendium.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-05', 'IAGS-06', 'IAGS-07'],
        actions: [
          { label: 'Open Interaction Studio', target: { type: 'tab', tab: 'studio' }, primary: true },
          { label: 'Open Governance Matrix', target: { type: 'tab', tab: 'governance' } },
          { label: 'Open 15 Norms Drawer', target: { type: 'procedures-drawer' } },
        ],
      },
    ],
    playbooks: [
      {
        id: 'ciso',
        label: 'CISO / OT Manager',
        focus: 'Executive posture, 6-gate radar, periodic asset reports, and quarterly committee minutes',
        steps: [
          {
            id: 'ciso-1',
            title: 'Review 6-Gates Radar & 12M Operational Pulse',
            detail: 'Spot the weakest hardening gate and cross-filter non-compliant classes directly on the Dashboard.',
            action: { label: 'Go to Charts', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
          },
          {
            id: 'ciso-2',
            title: 'Run Proactive AI Insights & GMUD Proposals',
            detail: 'Generate prioritized risk findings and safe GMUD recommendations ahead of CAB reviews.',
            action: { label: 'Open AI Insights', target: { type: 'tab', tab: 'overview', lens: 'insights' } },
          },
          {
            id: 'ciso-3',
            title: 'Schedule & Dispatch Periodic Asset Report',
            detail: 'Configure weekly/daily executive digests via webhook, email, or .html/.md export.',
            action: { label: 'Open Reports Center', target: { type: 'tab', tab: 'overview', lens: 'reports' } },
          },
          {
            id: 'ciso-4',
            title: 'Synthesize Quarterly Committee Minute (AI)',
            detail: 'Draft and archive a formal committee minute grounded in live workspace metrics.',
            action: { label: 'Go to Committee', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
          },
        ],
      },
      {
        id: 'soc',
        label: 'SOC / NOC Analyst',
        focus: 'SIEM correlation, IDMZ/PAM lateral detection, and IAGS-04 / IAGS-15 response',
        steps: [
          {
            id: 'soc-1',
            title: 'Inspect High/Crit alerts across Purdue layers',
            detail: 'Select OWS-OP-012 or EWS-ENG-004 in the Purdue Posture Map to inspect recent logs.',
            action: { label: 'Open Purdue Map', target: { type: 'tab', tab: 'overview', lens: 'all' } },
          },
          {
            id: 'soc-2',
            title: 'Correlate telemetry chain in OT Lab',
            detail: 'Run AI correlation across SIEM, Firewall, PAM, and PLC Audit events.',
            action: { label: 'Open Telemetry Lab', target: { type: 'tab', tab: 'ai-lab', assetTag: 'OWS-OP-012' } },
          },
          {
            id: 'soc-3',
            title: 'Verify incident response controls',
            detail: 'Check containment SLAs and escalation gates in IAGS-04 and IAGS-15.',
            action: { label: 'Open IAGS-04', target: { type: 'procedure', code: 'IAGS-04' } },
          },
          {
            id: 'soc-4',
            title: 'Hand off investigation to Docked AI Analyst',
            detail: 'Request safe OT containment actions preserving continuous industrial operations.',
            action: {
              label: 'Ask AI Analyst',
              target: {
                type: 'ai-chat',
                assetTag: 'OWS-OP-012',
                prompt: 'Correlate critical logs for OWS-OP-012 and recommend safe containment steps under IAGS-04 and IAGS-15.',
              },
            },
          },
        ],
      },
      {
        id: 'engineer',
        label: 'Automation Engineer',
        focus: 'Pre-change blast-radius simulation, OT-CAB RFC packages, commissioning, and safe patching',
        steps: [
          {
            id: 'eng-1',
            title: 'Simulate blast radius before opening an RFC',
            detail: 'Select the target PLC, SCADA, or switch to check affected plants and RTO targets.',
            action: { label: 'Open Simulator', target: { type: 'tab', tab: 'simulator', assetTag: 'SCADA-SRV-01' } },
          },
          {
            id: 'eng-2',
            title: 'Generate AI RFC & Rollback package',
            detail: 'Create pre-change checks, P6 outage criteria, and rollback triggers per IAGS-03.',
            action: { label: 'Generate RFC', target: { type: 'tab', tab: 'simulator' } },
          },
          {
            id: 'eng-3',
            title: 'Verify all 6 security gates in OT CMDB',
            detail: 'Confirm homologation, hardening, password rotation, and SIEM forwarding.',
            action: { label: 'Open OT Inventory', target: { type: 'tab', tab: 'assets' } },
          },
          {
            id: 'eng-4',
            title: 'Follow 5-stage safe OT patching workflow',
            detail: 'Advance vendor approval, off-line lab, and stand-by validation before production.',
            action: { label: 'Open Patching/CVEs', target: { type: 'tab', tab: 'compliance' } },
          },
        ],
      },
      {
        id: 'auditor',
        label: 'ISA/IEC 62443 Auditor',
        focus: 'Audit readiness scoring, controlled evidence, RACI verification, and normative export',
        steps: [
          {
            id: 'aud-1',
            title: 'Run AI Audit Readiness Simulator',
            detail: 'Review readiness score, missing evidence gaps, and likely auditor questions.',
            action: { label: 'Open Audit Simulator', target: { type: 'tab', tab: 'compliance' } },
          },
          {
            id: 'aud-2',
            title: 'Audit accountability in Governance Matrix',
            detail: 'Verify accountable owners, approvers, and executing roles across all domains.',
            action: { label: 'Open RACI Matrix', target: { type: 'tab', tab: 'governance' } },
          },
          {
            id: 'aud-3',
            title: 'Inspect cross-procedure workflow topology',
            detail: 'Verify inputs, outputs, and dependencies in Interaction Studio.',
            action: { label: 'Open Studio', target: { type: 'tab', tab: 'studio' } },
          },
          {
            id: 'aud-4',
            title: 'Export full 15-procedure compendium (.md)',
            detail: 'Open the 15 Norms drawer to review complete texts and download Markdown evidence.',
            action: { label: 'Open 15 Norms', target: { type: 'procedures-drawer' } },
          },
        ],
      },
    ],
  },

  es: {
    ui: {
      navLabel: 'Manual Interactivo',
      navSubtitle: 'Guía v2.0 y Atajos',
      eyebrow: 'Documentación Operacional Viva · IAGS v2.0',
      heroTitle: 'Manual Dinámico del IAGS — Ciberseguridad y Gobernanza OT',
      heroSubtitle:
        'Explore cada pestaña, gráfico dinámico, motor de IA y norma IAGS con enlaces directos al entorno en tiempo real. Busque módulos, siga rutas por perfil o descargue la versión HTML navegable offline.',
      searchPlaceholder: 'Buscar módulos, gráficos, IA, GMUD, reportes, RFC o normas...',
      exportHtmlBtn: 'Descargar Manual HTML',
      openAiBtn: 'Abrir Analista IA',
      openNormsBtn: 'Abrir 15 Normas',
      liveStripTitle: 'Estado Actual del Entorno (Clic para navegar)',
      liveNormsLabel: 'Normas IAGS',
      liveAssetsLabel: 'Activos Conformes',
      liveCvesLabel: 'CVEs Críticas/Altas',
      liveLogsLabel: 'Logs SIEM High/Crit',
      tocTitle: 'Índice de Capítulos',
      categories: {
        all: 'Todos los Módulos',
        dashboard: 'Dashboard y Gráficos',
        ai: 'Inteligencia Artificial',
        operations: 'Operación y Simulación',
        governance: 'Normas y Auditoría',
      },
      playbooksTitle: 'Rutas Interactivas por Perfil Operacional',
      playbooksSubtitle:
        'Elija su perfil para seguir una guía práctica con enlaces directos a cada vista y progreso guardado localmente.',
      progressLabel: 'completados',
      resetChecklistBtn: 'Reiniciar ruta',
      highlightsTitle: 'Capacidades Principales',
      howToTitle: 'Cómo Utilizar en la Práctica',
      relatedNormsTitle: 'Normas Vinculadas',
      quickActionsTitle: 'Acceso Directo en la Herramienta',
      proceduresIndexTitle: 'Acceso Rápido a las 15 Normas IAGS',
      proceduresIndexSubtitle:
        'Haga clic en cualquier código normativo para abrir inmediatamente el procedimiento completo, responsables RACI y mapa de correlación.',
      noResultsTitle: 'Ningún capítulo coincide con la búsqueda',
      noResultsSub: 'Pruebe con otro término o limpie el filtro de categoría para ver todo el manual.',
      clearSearchBtn: 'Limpiar búsqueda',
      shortcutsTitle: 'Consejos de Navegación y Controles Globales',
      shortcuts: [
        { key: 'Deck Superior', desc: 'Navegue por los 8 módulos principales en la barra superior con íconos Cyber OT.' },
        { key: 'Rail Derecho', desc: 'Barra vertical derecha colapsable con 15 Normas, Insights, Reportes IA, idioma y tema.' },
        { key: 'Gaveta 15 Normas', desc: 'Se desliza desde la derecha para abrir IAGS-01 a IAGS-15 sin perder el contexto.' },
        { key: 'Esc', desc: 'Cierra instantáneamente gráficos en pantalla completa (Maximize) y modales.' },
        { key: 'PT | EN | ES', desc: 'Cambia en vivo interfaz, gráficos, logs SIEM, salidas IA y normas.' },
        { key: 'Light / Dark', desc: 'Alterna entre modo oficina claro y sala de control OT 24/7.' },
      ],
    },
    chapters: [
      {
        id: 'dashboard-dynamic',
        number: '01',
        category: 'dashboard',
        title: 'Dashboard Ejecutivo Dinámico y Arquitectura Cyber OT',
        subtitle: 'Filtros globales en vivo, lentes operacionales y mapa de postura Purdue',
        summary:
          'El Dashboard Ejecutivo v2.0 centraliza la operación de ciberseguridad OT combinando filtros en vivo por Clase de Activo y Estado de Conformidad con cuatro lentes dedicadas sobre un fondo temático Cyber OT.',
        highlights: [
          'KPIs interactivos con navegación directa a Interacciones, Inventario OT, CVEs y Laboratorio de Telemetría.',
          'Barra de filtros en vivo que recalcula automáticamente KPIs, gráficos dinámicos, capas Purdue y alcance enviado a la IA.',
          'Mapa Interactivo de Capas Purdue (3.5 IDMZ, 3 SCADA, 2 HMI/Ingeniería, 1 PLC/RTU) con inspección inmediata de gates, CVEs y logs SIEM.',
        ],
        howToSteps: [
          'Filtre por Clase de Activo o por "Con Pendientes / Incidentes" en la parte superior del Dashboard.',
          'Haga clic en cualquier activo del Mapa Purdue para revisar sus 6 gates de seguridad y eventos SIEM.',
          'Use los botones rápidos del activo para consultar a la IA, simular impacto o abrir el Lab de Telemetría.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-02', 'IAGS-15'],
        actions: [
          { label: 'Abrir Dashboard Dinámico', target: { type: 'tab', tab: 'overview', lens: 'all' }, primary: true },
          { label: 'Abrir Métricas y Comité', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
        ],
      },
      {
        id: 'dynamic-charts',
        number: '02',
        category: 'dashboard',
        title: 'Suite de Gráficos Dinámicos y Filtrado Cruzado',
        subtitle: 'Radar 6-Gates, Pulso 3M/6M/12M, CVEs/SIEM y Donut interactivo',
        summary:
          'Los cuatro módulos gráficos del Dashboard reaccionan en tiempo real a los filtros activos y permiten alternar vistas analíticas y filtrar el panel con un clic.',
        highlights: [
          'Radar Vivo de Hardening y 6 Gates OT (alternable a Dominios IAGS) frente a la meta del 90% con alerta del gate más débil.',
          'Pulso Operacional OT con selector 3M/6M/12M, cambio entre Área con gradiente y Barras, y chips por serie.',
          'Alternancia entre Vulnerabilidades por SLA (IAGS-10) y Logs SIEM por Fuente (IAGS-15).',
          'Donut de Postura de Flota y Tabla de Clases con filtrado cruzado al hacer clic en cualquier segmento o fila.',
        ],
        howToSteps: [
          'Alterne entre "Radar 6-Gates" y "Dominios IAGS" para comparar postura técnica vs. gobernanza.',
          'Cambie la ventana a "12M" y active o desactive series en el Pulso Operacional.',
          'Haga clic en una porción del Donut o en una clase de activo para filtrar todo el Dashboard.',
        ],
        relatedProcedures: ['IAGS-02', 'IAGS-03', 'IAGS-10', 'IAGS-15'],
        actions: [
          { label: 'Explorar Gráficos Dinámicos', target: { type: 'tab', tab: 'overview', lens: 'analytics' }, primary: true },
          { label: 'Ver Inventario OT', target: { type: 'tab', tab: 'assets' } },
        ],
      },
      {
        id: 'ai-insights-gmud',
        number: '03',
        category: 'ai',
        title: 'Motor de Insights Proactivos (Activos y Logs) + Propuestas de GMUD',
        subtitle: 'Detección temprana de riesgos y estructuración segura de cambios (IAGS-03)',
        summary:
          'La IA cruza activos filtrados, gates reprobados, CVEs abiertas y logs SIEM para detectar riesgos ocultos y proponer cómo estructurar y abrir cada GMUD/RDM de forma segura.',
        highlights: [
          'Insights priorizados por severidad respaldados por tags de activos y evidencias SIEM.',
          'Propuestas de GMUD detallando tipo (Normal, Emergencia, Estándar), ventana P6, prerrequisitos, rollback y aprobadores CAB.',
          'Conversión en 1 clic a un Plan de Acción / RDM activo en el sistema.',
        ],
        howToSteps: [
          'Seleccione la lente "Insights IA y GMUDs" en el Dashboard.',
          'Ejecute "Generar Insights y Propuestas de GMUD (IA)".',
          'Revise cada propuesta y conviértala en Plan de Acción o ábrala en el Simulador de Impacto.',
        ],
        relatedProcedures: ['IAGS-03', 'IAGS-10', 'IAGS-14', 'IAGS-15'],
        actions: [
          { label: 'Abrir Insights IA y GMUDs', target: { type: 'tab', tab: 'overview', lens: 'insights' }, primary: true },
          { label: 'Abrir IAGS-03 (Cambios)', target: { type: 'procedure', code: 'IAGS-03' } },
        ],
      },
      {
        id: 'ai-periodic-reports',
        number: '04',
        category: 'ai',
        title: 'Central de Reportes Periódicos de Activos (IA)',
        subtitle: 'Programación recurrente, generación bajo demanda, webhook HTTPS y exportación .md/.html',
        summary:
          'Permite programar y enviar reportes ejecutivos periódicos sobre conformidad de activos OT, CVEs críticas, alertas SIEM y GMUDs previstas.',
        highlights: [
          'Programaciones configurables (Diario, Semanal, Quincenal, Mensual) por alcance de flota.',
          'Generación inmediata con IA e historial de envíos registrados.',
          'Envío por Webhook HTTPS, borrador de correo digest y descarga en .md y .html imprimible.',
        ],
        howToSteps: [
          'Abra "Reportes Periódicos (IA)" desde el Dashboard o el botón "Reportes IA" del encabezado.',
          'Cree una programación indicando destinatarios, frecuencia y URL de webhook opcional.',
          'Pulse "Generar y Enviar Ahora (IA)" para emitir el dossier ejecutivo.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-02', 'IAGS-10'],
        actions: [
          { label: 'Abrir Reportes Periódicos', target: { type: 'tab', tab: 'overview', lens: 'reports' }, primary: true },
          { label: 'Abrir IAGS-01 (Gobernanza)', target: { type: 'procedure', code: 'IAGS-01' } },
        ],
      },
      {
        id: 'ai-analyst-telemetry',
        number: '05',
        category: 'ai',
        title: 'Analista IA Anclado y Laboratorio de Telemetría SIEM OT',
        subtitle: 'Copiloto contextual en streaming y correlación multi-fuente de logs',
        summary:
          'Combine el panel lateral del Analista IA con el Laboratorio de Telemetría para correlacionar logs SIEM, Firewall IDMZ, PAM, Auditoría PLC, Endpoint y NTP/Syslog.',
        highlights: [
          'Panel Analista IA en streaming (SSE) con enlaces clicables a normas IAGS y tags de activos.',
          '4 cadenas de incidentes pre-correlacionadas y filtros avanzados por activo, severidad y fuente.',
          'Diagnóstico profundo estructurado con hipótesis de causa raíz, radio de impacto Purdue y plan de remediación.',
        ],
        howToSteps: [
          'Abra "Analista IA" desde el encabezado superior en cualquier momento.',
          'Ingrese a "IA · Logs y Activos" para correlacionar eventos o diagnosticar un activo específico.',
          'Haga clic en citas IAGS o tags para saltar directamente al detalle correspondiente.',
        ],
        relatedProcedures: ['IAGS-04', 'IAGS-08', 'IAGS-09', 'IAGS-15'],
        actions: [
          { label: 'Abrir Lab Telemetría SIEM', target: { type: 'tab', tab: 'ai-lab' }, primary: true },
          {
            label: 'Abrir Analista IA',
            target: {
              type: 'ai-chat',
              prompt: 'Resuma los principales riesgos OT abiertos actualmente y qué activos requieren acción inmediata.',
            },
          },
        ],
      },
      {
        id: 'impact-simulator-rfc',
        number: '06',
        category: 'operations',
        title: 'Simulador de Impacto de Cambios y Generador de RFC OT-CAB (IA)',
        subtitle: 'Modelado de propagación Purdue y paquete de rollback',
        summary:
          'Evalúe el impacto directo y en cascada sobre activos conectados, plantas y objetivos RTO antes de intervenir equipos industriales, generando el paquete completo de RFC y Rollback con IA.',
        highlights: [
          'Topología industrial interactiva con expansión a pantalla completa.',
          '5 escenarios de cambio simulables (Lógica/Firmware, Parche/Reinicio, Energía, Red/FW y Falla/Crisis).',
          'Generación con 1 clic de paquete RFC y Rollback listo para aprobación OT-CAB.',
        ],
        howToSteps: [
          'Abra "Simulador de Impacto" y seleccione el activo industrial objetivo.',
          'Elija la intervención para visualizar plantas afectadas y compuertas normativas.',
          'Pulse "Generar RFC y Rollback (IA)" para crear y exportar el paquete de cambio.',
        ],
        relatedProcedures: ['IAGS-03', 'IAGS-11', 'IAGS-13', 'IAGS-14'],
        actions: [
          { label: 'Abrir Simulador de Impacto', target: { type: 'tab', tab: 'simulator' }, primary: true },
          { label: 'Simular SCADA-SRV-01', target: { type: 'tab', tab: 'simulator', assetTag: 'SCADA-SRV-01' } },
        ],
      },
      {
        id: 'assets-cmdb',
        number: '07',
        category: 'operations',
        title: 'Inventario de Activos OT (CMDB) y 6 Gates de Seguridad',
        subtitle: 'Ciclo de vida, sincronización ERP ↔ CMDB ↔ PGA y disparadores de IA',
        summary:
          'Administra las 6 clases críticas de activos OT con control interactivo de los 6 gates de seguridad y sincronización en vivo con el Dashboard.',
        highlights: [
          'Active o desactive cada gate directamente en la tabla con recálculo inmediato de conformidad.',
          'Registro de nuevos activos con zona Purdue y criticidad operativa.',
          'Acceso directo a Diagnóstico IA y Correlación de Logs desde cada fila.',
        ],
        howToSteps: [
          'Abra "Activos OT (CMDB)" para revisar y filtrar los activos críticos.',
          'Actualice los 6 gates de comissionamiento según IAGS-02.',
          'Ejecute "Analizar con IA" en activos con desviaciones para planificar la remediación.',
        ],
        relatedProcedures: ['IAGS-02', 'IAGS-13', 'IAGS-14'],
        actions: [
          { label: 'Abrir Inventario OT', target: { type: 'tab', tab: 'assets' }, primary: true },
          { label: 'Abrir IAGS-02 (Activos)', target: { type: 'procedure', code: 'IAGS-02' } },
        ],
      },
      {
        id: 'compliance-audits',
        number: '08',
        category: 'governance',
        title: 'Vulnerabilidades (GVT), Parcheo Seguro y Simulador de Auditoría (IA)',
        subtitle: 'SLAs CVSS, flujo en 5 etapas, exclusión de pentest activo y dossier ISA/IEC 62443',
        summary:
          'Reúne gestión de vulnerabilidades (IAGS-10), planes de acción, seguridad física (IAGS-12), continuidad DRP (IAGS-11) y el Simulador de Preparación para Auditoría con IA.',
        highlights: [
          'Flujo seguro de parcheo OT en 5 etapas hasta producción controlada vía RDM.',
          'Protección operacional: exclusión de pentest activo en PLCs/RTUs y UPS industriales.',
          'Simulador de Auditoría IA con puntuación 0–100, brechas de evidencia y preguntas del auditor.',
        ],
        howToSteps: [
          'Abra "Conformidad y Auditorías" para avanzar etapas de parcheo o analizar una CVE con IA.',
          'Supervise Planes de Acción y escalamientos a Seguridad de la Información.',
          'Ejecute "Simular Auditoría (IA)" para preparar evidencias ISA/IEC 62443.',
        ],
        relatedProcedures: ['IAGS-10', 'IAGS-11', 'IAGS-12'],
        actions: [
          { label: 'Abrir CVEs y Auditorías', target: { type: 'tab', tab: 'compliance' }, primary: true },
          { label: 'Abrir IAGS-10 (GVT)', target: { type: 'procedure', code: 'IAGS-10' } },
        ],
      },
      {
        id: 'studio-governance-norms',
        number: '09',
        category: 'governance',
        title: 'Mapa de Interacciones, Matriz RACI, Comité y 15 Normas IAGS',
        subtitle: 'Flujos animados entre procedimientos, roles de gobernanza y biblioteca normativa',
        summary:
          'Integra los 15 procedimientos IAGS en escenarios animados, matriz RACI, actas trimestrales asistidas por IA y la gaveta deslizable de 15 Normas.',
        highlights: [
          'Escenarios animados de punta a punta con expansión a pantalla completa.',
          'Matriz RACI detallando dueños primarios, aprobadores y equipos ejecutores.',
          'Gaveta "15 Normas" con búsqueda rápida y exportación individual o completa en Markdown.',
        ],
        howToSteps: [
          'Abra "Mapa de Interacciones" para reproducir escenarios operacionales.',
          'Consulte "Gobernanza y RACI" para verificar responsabilidades normativas.',
          'Abra "15 Normas" para leer o exportar cualquier procedimiento.',
        ],
        relatedProcedures: ['IAGS-01', 'IAGS-05', 'IAGS-06', 'IAGS-07'],
        actions: [
          { label: 'Abrir Mapa de Interacciones', target: { type: 'tab', tab: 'studio' }, primary: true },
          { label: 'Abrir Matriz RACI', target: { type: 'tab', tab: 'governance' } },
          { label: 'Abrir Gaveta 15 Normas', target: { type: 'procedures-drawer' } },
        ],
      },
    ],
    playbooks: [
      {
        id: 'ciso',
        label: 'CISO / Gestor OT',
        focus: 'Postura ejecutiva, radar 6-gates, reportes periódicos y comité trimestral',
        steps: [
          {
            id: 'ciso-1',
            title: 'Evaluar Radar 6-Gates y Pulso 12M',
            detail: 'Identifique el gate más débil y aplique filtrado cruzado en el Dashboard.',
            action: { label: 'Ir a Gráficos', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
          },
          {
            id: 'ciso-2',
            title: 'Generar Insights Proactivos y Propuestas GMUD',
            detail: 'Priorice riesgos críticos con IA antes de la sesión del CAB.',
            action: { label: 'Abrir Insights IA', target: { type: 'tab', tab: 'overview', lens: 'insights' } },
          },
          {
            id: 'ciso-3',
            title: 'Programar y Enviar Reporte Periódico',
            detail: 'Configure digest semanal/diario o exporte en HTML/Markdown.',
            action: { label: 'Abrir Reportes IA', target: { type: 'tab', tab: 'overview', lens: 'reports' } },
          },
          {
            id: 'ciso-4',
            title: 'Sintetizar Acta Trimestral del Comité (IA)',
            detail: 'Genere el resumen ejecutivo y archívelo con retención normativa.',
            action: { label: 'Ir al Comité', target: { type: 'tab', tab: 'overview', lens: 'analytics' } },
          },
        ],
      },
      {
        id: 'soc',
        label: 'Analista SOC / NOC',
        focus: 'Correlación SIEM, detección lateral IDMZ/PAM y respuesta IAGS-04 / IAGS-15',
        steps: [
          {
            id: 'soc-1',
            title: 'Revisar alertas High/Crit por capa Purdue',
            detail: 'Seleccione OWS-OP-012 o EWS-ENG-004 en el Mapa Purdue.',
            action: { label: 'Abrir Mapa Purdue', target: { type: 'tab', tab: 'overview', lens: 'all' } },
          },
          {
            id: 'soc-2',
            title: 'Correlacionar cadena en Lab SIEM',
            detail: 'Ejecute correlación IA en logs SIEM, Firewall, PAM y PLC.',
            action: { label: 'Abrir Lab SIEM', target: { type: 'tab', tab: 'ai-lab', assetTag: 'OWS-OP-012' } },
          },
          {
            id: 'soc-3',
            title: 'Validar controles de respuesta a incidentes',
            detail: 'Consulte tiempos de contención en IAGS-04 y IAGS-15.',
            action: { label: 'Abrir IAGS-04', target: { type: 'procedure', code: 'IAGS-04' } },
          },
          {
            id: 'soc-4',
            title: 'Escalar consulta al Analista IA',
            detail: 'Solicite medidas seguras de contención sin detener la planta.',
            action: {
              label: 'Consultar IA',
              target: {
                type: 'ai-chat',
                assetTag: 'OWS-OP-012',
                prompt: 'Correlacione los logs críticos de OWS-OP-012 y sugiera acciones de contención bajo IAGS-04 y IAGS-15.',
              },
            },
          },
        ],
      },
      {
        id: 'engineer',
        label: 'Ingeniero de Automatización',
        focus: 'Simulación de impacto, paquetes RFC OT-CAB, comisionamiento y parcheo seguro',
        steps: [
          {
            id: 'eng-1',
            title: 'Simular impacto antes de abrir GMUD',
            detail: 'Seleccione el PLC o servidor SCADA para evaluar dependencias de planta.',
            action: { label: 'Abrir Simulador', target: { type: 'tab', tab: 'simulator', assetTag: 'SCADA-SRV-01' } },
          },
          {
            id: 'eng-2',
            title: 'Generar paquete RFC y Rollback con IA',
            detail: 'Obtenga checklist previo, ventana P6 y criterios de reversión.',
            action: { label: 'Generar RFC', target: { type: 'tab', tab: 'simulator' } },
          },
          {
            id: 'eng-3',
            title: 'Verificar los 6 gates en el CMDB OT',
            detail: 'Valide homologación, hardening, contraseñas y reenvío SIEM.',
            action: { label: 'Abrir Inventario OT', target: { type: 'tab', tab: 'assets' } },
          },
          {
            id: 'eng-4',
            title: 'Ejecutar parcheo seguro en 5 etapas',
            detail: 'Complete pruebas off-line y stand-by antes de pasar a producción.',
            action: { label: 'Abrir Parcheo/CVEs', target: { type: 'tab', tab: 'compliance' } },
          },
        ],
      },
      {
        id: 'auditor',
        label: 'Auditor ISA/IEC 62443',
        focus: 'Preparación de auditoría, evidencias controladas, matriz RACI y exportación',
        steps: [
          {
            id: 'aud-1',
            title: 'Ejecutar Simulador de Auditoría (IA)',
            detail: 'Evalúe puntaje de preparación y evidencias faltantes.',
            action: { label: 'Abrir Simulador', target: { type: 'tab', tab: 'compliance' } },
          },
          {
            id: 'aud-2',
            title: 'Revisar responsabilidades en Matriz RACI',
            detail: 'Verifique dueños primarios y aprobadores por dominio.',
            action: { label: 'Abrir Matriz RACI', target: { type: 'tab', tab: 'governance' } },
          },
          {
            id: 'aud-3',
            title: 'Analizar mapa de interacciones normativas',
            detail: 'Valide entradas y salidas entre los 15 procedimientos.',
            action: { label: 'Abrir Interacciones', target: { type: 'tab', tab: 'studio' } },
          },
          {
            id: 'aud-4',
            title: 'Exportar compendio de 15 normas (.md)',
            detail: 'Abra la gaveta 15 Normas para descargar la documentación completa.',
            action: { label: 'Abrir 15 Normas', target: { type: 'procedures-drawer' } },
          },
        ],
      },
    ],
  },
};
