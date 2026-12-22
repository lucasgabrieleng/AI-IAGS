export type LogSourceType =
  | 'SIEM'
  | 'Firewall'
  | 'PAM'
  | 'PLC Audit'
  | 'Endpoint'
  | 'NTP / Syslog';

export type LogSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export interface OtLogEntry {
  id: string;
  timestamp: string;
  assetTag: string;
  sourceType: LogSourceType;
  severity: LogSeverity;
  eventCode: string;
  protocol: string;
  actorOrSource: string;
  message: {
    pt: string;
    en: string;
    es: string;
  };
  correlationChainId: string;
  relatedProcedures: string[];
  relatedRefs: string[];
}

export interface LogCorrelationPreset {
  id: string;
  severity: LogSeverity;
  logIds: string[];
  primaryAssets: string[];
  title: {
    pt: string;
    en: string;
    es: string;
  };
  summary: {
    pt: string;
    en: string;
    es: string;
  };
}

export const INITIAL_OT_LOGS: OtLogEntry[] = [
  // Chain 1: OWS-OP-012 Unlicensed Remote Tool -> Lateral Attempt -> SCADA-SRV-01 PAM Anomaly
  {
    id: 'LOG-001',
    timestamp: '2026-11-24 02:14:08 UTC',
    assetTag: 'OWS-OP-012',
    sourceType: 'Endpoint',
    severity: 'Critical',
    eventCode: 'EDR-4410',
    protocol: 'Local Process',
    actorOrSource: 'op_norte_03 (Console Norte)',
    message: {
      pt: 'Execução de utilitário de acesso remoto não homologado (portable_rdp_tunnel.exe) detectada em OWS-OP-012; hardening de bloqueio de aplicação ausente.',
      en: 'Unapproved remote-access utility execution (portable_rdp_tunnel.exe) detected on OWS-OP-012; application allowlisting hardening is incomplete.',
      es: 'Ejecución de utilidad de acceso remoto no homologada (portable_rdp_tunnel.exe) detectada en OWS-OP-012; hardening de lista blanca incompleto.',
    },
    correlationChainId: 'chain-ows-intrusion',
    relatedProcedures: ['IAGS-02', 'IAGS-14', 'IAGS-10', 'IAGS-04'],
    relatedRefs: ['PA-2026-08-02', 'RDM-2026-0428', 'CVE-2026-08912'],
  },
  {
    id: 'LOG-002',
    timestamp: '2026-11-24 02:15:42 UTC',
    assetTag: 'FW-DMZ-OT01',
    sourceType: 'Firewall',
    severity: 'High',
    eventCode: 'FW-DENY-445',
    protocol: 'TCP/445 · TCP/3389',
    actorOrSource: '10.42.20.12 (OWS-OP-012) → IDMZ',
    message: {
      pt: 'Regra de segmentação IDMZ bloqueou 14 tentativas de conexão lateral SMB/RDP originadas de OWS-OP-012 para sub-rede de servidores OT-N3.',
      en: 'IDMZ segmentation policy blocked 14 lateral SMB/RDP connection attempts originating from OWS-OP-012 toward OT-N3 server subnet.',
      es: 'Política de segmentación IDMZ bloqueó 14 intentos de conexión lateral SMB/RDP desde OWS-OP-012 hacia la subred de servidores OT-N3.',
    },
    correlationChainId: 'chain-ows-intrusion',
    relatedProcedures: ['IAGS-15', 'IAGS-04', 'IAGS-10'],
    relatedRefs: ['PA-2026-08-02', 'CVE-2026-08912'],
  },
  {
    id: 'LOG-003',
    timestamp: '2026-11-24 02:17:19 UTC',
    assetTag: 'SCADA-SRV-01',
    sourceType: 'PAM',
    severity: 'Critical',
    eventCode: 'PAM-AUTH-902',
    protocol: 'HTTPS / WinRM',
    actorOrSource: 'svc_maint_ot (fora de janela)',
    message: {
      pt: 'Tentativa de autenticação privilegiada fora de janela aprovada (sem RDM ativa) contra SCADA-SRV-01 a partir da zona de OWS-OP-012; sessão bloqueada pelo cofre PAM.',
      en: 'Out-of-window privileged authentication attempt (no active RFC) against SCADA-SRV-01 from OWS-OP-012 zone; session blocked by PAM vault.',
      es: 'Intento de autenticación privilegiada fuera de ventana aprobada (sin RFC activa) contra SCADA-SRV-01 desde la zona de OWS-OP-012; sesión bloqueada por bóveda PAM.',
    },
    correlationChainId: 'chain-ows-intrusion',
    relatedProcedures: ['IAGS-09', 'IAGS-15', 'IAGS-04', 'IAGS-03'],
    relatedRefs: ['CVE-2026-11428', 'PA-2026-08-02'],
  },
  {
    id: 'LOG-004',
    timestamp: '2026-11-24 02:18:01 UTC',
    assetTag: 'OWS-OP-012',
    sourceType: 'SIEM',
    severity: 'Critical',
    eventCode: 'SIEM-CORR-P1',
    protocol: 'Syslog TLS / NTP',
    actorOrSource: 'SOC Industrial 24x7',
    message: {
      pt: 'Regra de correlação SOC disparada: Execução não homologada + Varredura IDMZ + Tentativa PAM em < 4 min. Incidente SI escalado (IAGS-04 / IAGS-15).',
      en: 'SOC correlation rule triggered: Unapproved binary + IDMZ lateral probe + PAM anomaly within 4 min. Security Incident escalated (IAGS-04 / IAGS-15).',
      es: 'Regla de correlación SOC activada: Binario no homologado + Sondeo lateral IDMZ + Anomalía PAM en < 4 min. Incidente SI escalado (IAGS-04 / IAGS-15).',
    },
    correlationChainId: 'chain-ows-intrusion',
    relatedProcedures: ['IAGS-15', 'IAGS-04', 'IAGS-09', 'IAGS-03'],
    relatedRefs: ['PA-2026-08-02', 'RDM-2026-0428'],
  },

  // Chain 2: EWS-ENG-004 Missing USB Hardening -> Unscheduled PLC Read on CLP-PROC-101
  {
    id: 'LOG-005',
    timestamp: '2026-11-23 15:42:11 UTC',
    assetTag: 'EWS-ENG-004',
    sourceType: 'Endpoint',
    severity: 'High',
    eventCode: 'USB-STOR-204',
    protocol: 'USB Mass Storage',
    actorOrSource: 'terc_integrador_09',
    message: {
      pt: 'Dispositivo USB de armazenamento montado em EWS-ENG-004 sem quarentena de mídia removível; política de bloqueio USB pendente de hardening (PA-2026-08-01).',
      en: 'USB mass-storage device mounted on EWS-ENG-004 without removable media kiosk scan; USB port blocking policy pending hardening (PA-2026-08-01).',
      es: 'Dispositivo USB de almacenamiento montado en EWS-ENG-004 sin escaneo en quiosco; política de bloqueo USB pendiente de hardening (PA-2026-08-01).',
    },
    correlationChainId: 'chain-ews-plc',
    relatedProcedures: ['IAGS-10', 'IAGS-13', 'IAGS-08'],
    relatedRefs: ['PA-2026-08-01', 'RDM-2026-0412'],
  },
  {
    id: 'LOG-006',
    timestamp: '2026-11-23 15:46:33 UTC',
    assetTag: 'CLP-PROC-101',
    sourceType: 'PLC Audit',
    severity: 'High',
    eventCode: 'PLC-PRJ-UPLOAD',
    protocol: 'EtherNet/IP · TCP/44818',
    actorOrSource: '10.42.20.04 (EWS-ENG-004)',
    message: {
      pt: 'Leitura/Upload de projeto de lógica iniciado em CLP-PROC-101 a partir de EWS-ENG-004 sem check-out registrado no repositório de versionamento nem RDM vinculada.',
      en: 'Logic project upload/read initiated on CLP-PROC-101 from EWS-ENG-004 without exclusive source-code check-out or linked RFC.',
      es: 'Lectura/carga de proyecto lógico iniciada en CLP-PROC-101 desde EWS-ENG-004 sin check-out en control de versiones ni RFC vinculada.',
    },
    correlationChainId: 'chain-ews-plc',
    relatedProcedures: ['IAGS-03', 'IAGS-08', 'IAGS-15'],
    relatedRefs: ['PA-2026-08-01', 'CVE-2026-03119'],
  },
  {
    id: 'LOG-007',
    timestamp: '2026-11-23 15:47:05 UTC',
    assetTag: 'SW-CORE-OT02',
    sourceType: 'SIEM',
    severity: 'Medium',
    eventCode: 'NET-SPAN-881',
    protocol: 'CIP / EtherNet/IP',
    actorOrSource: 'VLAN-OT-N2 → VLAN-OT-N1',
    message: {
      pt: 'Sensor passivo em SW-CORE-OT02 registrou sessão de engenharia não agendada entre EWS-ENG-004 e CLP-PROC-101 fora da janela P6.',
      en: 'Passive SPAN sensor on SW-CORE-OT02 logged unscheduled engineering session between EWS-ENG-004 and CLP-PROC-101 outside P6 maintenance window.',
      es: 'Sensor pasivo SPAN en SW-CORE-OT02 registró sesión de ingeniería no programada entre EWS-ENG-004 y CLP-PROC-101 fuera de la ventana P6.',
    },
    correlationChainId: 'chain-ews-plc',
    relatedProcedures: ['IAGS-15', 'IAGS-03', 'IAGS-08'],
    relatedRefs: ['CVE-2025-44102', 'PA-2026-08-01'],
  },

  // Chain 3: IHM-LIN-207 Commissioning Gaps (Default Password + Missing SIEM + NTP Drift)
  {
    id: 'LOG-008',
    timestamp: '2026-11-22 19:08:50 UTC',
    assetTag: 'IHM-LIN-207',
    sourceType: 'PAM',
    severity: 'High',
    eventCode: 'AUTH-DEF-103',
    protocol: 'Local HMI Auth',
    actorOrSource: 'integrator_default',
    message: {
      pt: 'Login efetuado com credencial padrão de fábrica/integrador no painel IHM-LIN-207 durante comissionamento; gate de troca de senha padrão ainda não concluído.',
      en: 'Login using factory/integrator default credential observed on IHM-LIN-207 during commissioning; default password change security gate still open.',
      es: 'Inicio de sesión con credencial predeterminada de integrador detectado en IHM-LIN-207 durante comisionamiento; puerta de cambio de clave aún abierta.',
    },
    correlationChainId: 'chain-ihm-commissioning',
    relatedProcedures: ['IAGS-02', 'IAGS-08', 'IAGS-09'],
    relatedRefs: ['PA-2026-10-03', 'RDM-2026-0459'],
  },
  {
    id: 'LOG-009',
    timestamp: '2026-11-22 19:15:00 UTC',
    assetTag: 'IHM-LIN-207',
    sourceType: 'NTP / Syslog',
    severity: 'Medium',
    eventCode: 'SIEM-SILENT-09',
    protocol: 'UDP/514 · NTP/123',
    actorOrSource: 'Coletor SIEM OT',
    message: {
      pt: 'Ausência de encaminhamento Syslog para o SIEM e desvio de relógio NTP (+47s) em IHM-LIN-207; ativo não sincronizado no CMDB/PGA.',
      en: 'Missing Syslog forwarding to SIEM and NTP clock drift (+47s) detected for IHM-LIN-207; asset not yet reconciled in CMDB/AMP.',
      es: 'Falta de envío Syslog al SIEM y desfase de reloj NTP (+47s) en IHM-LIN-207; activo aún sin conciliar en CMDB/PGA.',
    },
    correlationChainId: 'chain-ihm-commissioning',
    relatedProcedures: ['IAGS-15', 'IAGS-02', 'IAGS-11'],
    relatedRefs: ['PA-2026-10-03', 'RDM-2026-0459'],
  },
  {
    id: 'LOG-010',
    timestamp: '2026-11-22 19:22:14 UTC',
    assetTag: 'CLP-PROC-101',
    sourceType: 'PLC Audit',
    severity: 'Medium',
    eventCode: 'PLC-HMI-POLL',
    protocol: 'EtherNet/IP',
    actorOrSource: 'IHM-LIN-207 (Área Utilidades)',
    message: {
      pt: 'Novo cliente IHM-LIN-207 iniciou escrita de setpoints em malha auxiliar de CLP-PROC-101 antes da aprovação final de entrada em produção (IAGS-02).',
      en: 'New client IHM-LIN-207 began writing setpoints to auxiliary loop on CLP-PROC-101 prior to final production cutover sign-off (IAGS-02).',
      es: 'Nuevo cliente IHM-LIN-207 comenzó escritura de setpoints en lazo auxiliar de CLP-PROC-101 antes de la aprobación final de entrada en producción (IAGS-02).',
    },
    correlationChainId: 'chain-ihm-commissioning',
    relatedProcedures: ['IAGS-02', 'IAGS-03', 'IAGS-14'],
    relatedRefs: ['PA-2026-10-03', 'RDM-2026-0459'],
  },

  // Chain 4: SCADA-SRV-01 Critical CVE Patching + Redundancy / DRP Readiness
  {
    id: 'LOG-011',
    timestamp: '2026-11-21 11:05:22 UTC',
    assetTag: 'SCADA-SRV-01',
    sourceType: 'SIEM',
    severity: 'High',
    eventCode: 'TVM-SLA-WARN',
    protocol: 'Vulnerability Scanner (Passive)',
    actorOrSource: 'GVT / TVM Engine',
    message: {
      pt: 'CVE-2026-11428 (CVSS 9.4) em SCADA-SRV-01 atingiu 38/60 dias de SLA; patch validado em nó Stand-by aguardando janela CAB P6 (RDM-2026-0441).',
      en: 'CVE-2026-11428 (CVSS 9.4) on SCADA-SRV-01 reached 38/60 SLA days; patch verified on Stand-by node awaiting P6 OT-CAB window (RDM-2026-0441).',
      es: 'CVE-2026-11428 (CVSS 9.4) en SCADA-SRV-01 alcanzó 38/60 días de SLA; parche validado en nodo Stand-by esperando ventana CAB P6 (RDM-2026-0441).',
    },
    correlationChainId: 'chain-scada-resilience',
    relatedProcedures: ['IAGS-10', 'IAGS-03', 'IAGS-14', 'IAGS-11'],
    relatedRefs: ['CVE-2026-11428', 'RDM-2026-0441'],
  },
  {
    id: 'LOG-012',
    timestamp: '2026-11-21 11:18:40 UTC',
    assetTag: 'HIST-OT-001',
    sourceType: 'NTP / Syslog',
    severity: 'Low',
    eventCode: 'HIST-REPL-OK',
    protocol: 'OPC-UA / TLS',
    actorOrSource: 'FW-DMZ-OT01 Replicator',
    message: {
      pt: 'Snapshot pré-patch do historiador HIST-OT-001 replicado com sucesso via FW-DMZ-OT01 (RPO < 5 min validado para rollback de SCADA-SRV-01).',
      en: 'Pre-patch snapshot of historian HIST-OT-001 replicated cleanly through FW-DMZ-OT01 (RPO < 5 min verified for SCADA-SRV-01 rollback).',
      es: 'Instantánea previa al parche del historiador HIST-OT-001 replicada con éxito vía FW-DMZ-OT01 (RPO < 5 min validado para rollback de SCADA-SRV-01).',
    },
    correlationChainId: 'chain-scada-resilience',
    relatedProcedures: ['IAGS-11', 'IAGS-03', 'IAGS-15'],
    relatedRefs: ['RDM-2026-0441'],
  },
  {
    id: 'LOG-013',
    timestamp: '2026-11-20 08:30:12 UTC',
    assetTag: 'UPS-IND-009',
    sourceType: 'NTP / Syslog',
    severity: 'Low',
    eventCode: 'UPS-DIAG-OK',
    protocol: 'SNMPv3 / Syslog',
    actorOrSource: 'Subestação Elétrica 01',
    message: {
      pt: 'Autoteste de baterias do UPS-IND-009 concluído (autonomia 42 min sob carga nominal). Ativo mantido excluído de TDI/TDE ativo (IAGS-10).',
      en: 'Battery self-test on UPS-IND-009 passed (42 min autonomy at nominal load). Asset remains flagged excluded from active pentests (IAGS-10).',
      es: 'Autoprueba de baterías en UPS-IND-009 aprobada (autonomía de 42 min a carga nominal). Activo excluido de pruebas de intrusión activas (IAGS-10).',
    },
    correlationChainId: 'chain-scada-resilience',
    relatedProcedures: ['IAGS-13', 'IAGS-10', 'IAGS-11'],
    relatedRefs: ['CVE-2025-21890'],
  },
  {
    id: 'LOG-014',
    timestamp: '2026-11-19 21:54:09 UTC',
    assetTag: 'CLP-LEG-042',
    sourceType: 'Firewall',
    severity: 'Medium',
    eventCode: 'FW-LEG-WARN',
    protocol: 'Modbus TCP/502',
    actorOrSource: 'Unidade Auxiliar → SCADA-SRV-01',
    message: {
      pt: 'Tráfego legado não criptografado ainda ativo em CLP-LEG-042 (fase Descontinuação); baixa definitiva e sanitização de memória pendentes em RDM-2026-0463.',
      en: 'Unencrypted legacy polling still active from CLP-LEG-042 (Decommissioning phase); final CMDB retirement and secure memory wipe pending in RDM-2026-0463.',
      es: 'Tráfico legado sin cifrar aún activo en CLP-LEG-042 (fase Descontinuación); baja definitiva en CMDB y borrado seguro pendientes en RDM-2026-0463.',
    },
    correlationChainId: 'chain-scada-resilience',
    relatedProcedures: ['IAGS-02', 'IAGS-13', 'IAGS-03'],
    relatedRefs: ['PA-2026-11-04', 'RDM-2026-0463'],
  },
];

export const LOG_CORRELATION_PRESETS: LogCorrelationPreset[] = [
  {
    id: 'chain-ows-intrusion',
    severity: 'Critical',
    logIds: ['LOG-001', 'LOG-002', 'LOG-003', 'LOG-004'],
    primaryAssets: ['OWS-OP-012', 'FW-DMZ-OT01', 'SCADA-SRV-01'],
    title: {
      pt: 'Cadeia P1: Software Não Homologado → Sonda IDMZ → Anomalia PAM',
      en: 'P1 Chain: Unapproved Tool → IDMZ Lateral Probe → PAM Anomaly',
      es: 'Cadena P1: Software No Homologado → Sondeo IDMZ → Anomalía PAM',
    },
    summary: {
      pt: 'Correlaciona incidente ativo em OWS-OP-012, bloqueio no firewall FW-DMZ-OT01 e tentativa privilegiada em SCADA-SRV-01.',
      en: 'Correlates active incident on OWS-OP-012, FW-DMZ-OT01 lateral block, and out-of-window PAM attempt on SCADA-SRV-01.',
      es: 'Correlaciona incidente activo en OWS-OP-012, bloqueo en FW-DMZ-OT01 e intento privilegiado en SCADA-SRV-01.',
    },
  },
  {
    id: 'chain-ews-plc',
    severity: 'High',
    logIds: ['LOG-005', 'LOG-006', 'LOG-007'],
    primaryAssets: ['EWS-ENG-004', 'CLP-PROC-101', 'SW-CORE-OT02'],
    title: {
      pt: 'Cadeia Alta: Mídia USB em Engenharia → Upload CLP Sem RDM',
      en: 'High Chain: Engineering USB Media → Unscheduled PLC Logic Read',
      es: 'Cadena Alta: Medio USB en Ingeniería → Lectura PLC Sin RFC',
    },
    summary: {
      pt: 'Liga o desvio de hardening USB em EWS-ENG-004 (PA-2026-08-01) à leitura não agendada de CLP-PROC-101.',
      en: 'Links USB hardening gap on EWS-ENG-004 (PA-2026-08-01) with unscheduled logic upload from CLP-PROC-101.',
      es: 'Vincula la brecha de hardening USB en EWS-ENG-004 (PA-2026-08-01) con la lectura no programada de CLP-PROC-101.',
    },
  },
  {
    id: 'chain-ihm-commissioning',
    severity: 'High',
    logIds: ['LOG-008', 'LOG-009', 'LOG-010'],
    primaryAssets: ['IHM-LIN-207', 'CLP-PROC-101'],
    title: {
      pt: 'Comissionamento Irregular: Senha Padrão + Sem SIEM/NTP em IHM',
      en: 'Commissioning Gap: Default Credential + Missing SIEM/NTP on HMI',
      es: 'Comisionamiento Irregular: Clave Predeterminada + Sin SIEM/NTP en IHM',
    },
    summary: {
      pt: 'Evidencia entrada prematura da IHM-LIN-207 interagindo com CLP-PROC-101 sem conclusão dos 6 gates do IAGS-02.',
      en: 'Shows premature production interaction by IHM-LIN-207 with CLP-PROC-101 before passing all 6 IAGS-02 security gates.',
      es: 'Evidencia interacción prematura de IHM-LIN-207 con CLP-PROC-101 antes de completar las 6 puertas de IAGS-02.',
    },
  },
  {
    id: 'chain-scada-resilience',
    severity: 'Medium',
    logIds: ['LOG-011', 'LOG-012', 'LOG-013', 'LOG-014'],
    primaryAssets: ['SCADA-SRV-01', 'HIST-OT-001', 'UPS-IND-009', 'CLP-LEG-042'],
    title: {
      pt: 'Prontidão CAB & Resiliência: Patch SCADA + DRP + Descontinuação',
      en: 'CAB & Resilience Readiness: SCADA Patch + DRP + Legacy Retirement',
      es: 'Preparación CAB y Resiliencia: Parche SCADA + DRP + Retiro Legado',
    },
    summary: {
      pt: 'Consolida SLA crítico CVE-2026-11428, prontidão de rollback HIST-OT-001, autonomia UPS e baixa pendente CLP-LEG-042.',
      en: 'Consolidates critical CVE-2026-11428 SLA, HIST-OT-001 rollback readiness, UPS autonomy, and pending CLP-LEG-042 retirement.',
      es: 'Consolida SLA crítico CVE-2026-11428, rollback de HIST-OT-001, autonomía UPS y retiro pendiente de CLP-LEG-042.',
    },
  },
];
