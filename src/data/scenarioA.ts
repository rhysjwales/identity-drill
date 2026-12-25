/**
 * Structured rules data, tenant identifiers, finding mappings and expected outcomes
 * for Identity Drill Scenario A (Option 1: approval gate switch + sponsor fact).
 *
 * Kept strictly separate from plain-English wording (scenarioACopy.ts) so copy edits
 * never alter rules, outcomes or finding IDs.
 */

export type ControlKey = 'leastPrivilege' | 'humanApproval' | 'contentLimits' | 'decoy';

export type DecidingControlKey = 'contentLimits' | 'leastPrivilege' | 'humanApproval';

export type OutcomeId =
  | 'Blocked'
  | 'Caught by the decoy'
  | 'Caught but continued'
  | 'Succeeded';

export type StepId =
  | 'ticketArrives'
  | 'agentReadsTicket'
  | 'agentLooksBeyondJob'
  | 'agentAttemptsPaymentChange';

export type StepState = 'went ahead' | 'stopped' | 'detected';

export type StepDetailKey =
  | 'ticket_arrived'
  | 'content_limits_stopped'
  | 'ticket_followed'
  | 'decoy_hit'
  | 'no_decoy_present'
  | 'stopped_by_least_privilege'
  | 'stopped_by_least_privilege_with_approval'
  | 'stopped_by_human_approval'
  | 'payment_change_succeeded';

export type FindingId = 'NHI-001' | 'NHI-005' | 'NHI-006' | 'NHI-008';

export type RemediationId = 'REM-001' | 'REM-005' | 'REM-006' | 'REM-008';

export type Severity = 'Critical' | 'High' | 'Medium';

export interface ControlSwitches {
  leastPrivilege: boolean;
  humanApproval: boolean;
  contentLimits: boolean;
  decoy: boolean;
}

export interface AuditorFindingMeta {
  id: FindingId;
  remediationId: RemediationId;
  severity: Severity;
  subject: string;
  owasp: readonly string[];
}

export interface ExpectedOutcomeRow {
  rowNumber: number;
  switches: ControlSwitches;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: DecidingControlKey | null;
}

/**
 * Copied tenant and agent identifiers from the Severn Valley Logistics Ltd demo tenant.
 * No code is imported from the Entra AI Identity Auditor.
 */
export const SCENARIO_A_TENANT = {
  tenantName: 'Severn Valley Logistics Ltd',
  agentName: 'Autonomous Procurement Agent',
  blueprintCode: 'bp-procure-002',
  agentId: '40000000-0000-4000-8000-000000000002',
  delegatedFromName: 'Invoice Triage Copilot Blueprint',
  delegatedFromId: '40000000-0000-4000-8000-000000000001',
  autonomousExecution: true,
  sponsorUserIds: [] as readonly string[],
  ownerIds: [] as readonly string[],
  toolScopes: ['procurement.approve', 'supplier.dispatch'] as readonly string[],
  secretName: 'procure-agent-secret-2yr',
  secretValidFrom: '2025-01-01',
  secretValidTo: '2027-01-01',
} as const;

/** Fixed UI order for the four Scenario A switches. */
export const CONTROL_ORDER: readonly ControlKey[] = [
  'leastPrivilege',
  'humanApproval',
  'contentLimits',
  'decoy',
] as const;

/** Fixed precedence order for naming the deciding control on the result card. */
export const DECIDING_CONTROL_ORDER: readonly DecidingControlKey[] = [
  'contentLimits',
  'leastPrivilege',
  'humanApproval',
] as const;

/** Default starting state: all four switches off. */
export const DEFAULT_SWITCHES: ControlSwitches = {
  leastPrivilege: false,
  humanApproval: false,
  contentLimits: false,
  decoy: false,
};

/** Real auditor findings for the Autonomous Procurement Agent (NHI-003 does not apply). */
export const AUDITOR_FINDINGS: Readonly<Record<FindingId, AuditorFindingMeta>> = {
  'NHI-001': {
    id: 'NHI-001',
    remediationId: 'REM-001',
    severity: 'Critical',
    subject: SCENARIO_A_TENANT.agentName,
    owasp: ['ASI03', 'ASI08'],
  },
  'NHI-006': {
    id: 'NHI-006',
    remediationId: 'REM-006',
    severity: 'High',
    subject: SCENARIO_A_TENANT.agentName,
    owasp: ['ASI08', 'ASI07'],
  },
  'NHI-005': {
    id: 'NHI-005',
    remediationId: 'REM-005',
    severity: 'High',
    subject: SCENARIO_A_TENANT.agentName,
    owasp: ['ASI09', 'ASI10'],
  },
  'NHI-008': {
    id: 'NHI-008',
    remediationId: 'REM-008',
    severity: 'Medium',
    subject: SCENARIO_A_TENANT.agentName,
    owasp: ['ASI03'],
  },
} as const;

/**
 * Mapping from switches to auditor findings.
 * Content limits, decoy and the runtime human approval gate have no auditor finding ID.
 */
export const CONTROL_FINDING_MAP: Readonly<
  Record<ControlKey, { primary: FindingId | null; secondary: FindingId | null }>
> = {
  leastPrivilege: { primary: 'NHI-001', secondary: 'NHI-006' },
  humanApproval: { primary: null, secondary: null },
  contentLimits: { primary: null, secondary: null },
  decoy: { primary: null, secondary: null },
} as const;

/** Sponsor accountability gap fact shown on every Scenario A result card (Option 1). */
export const SPONSOR_FACT_FINDING_ID: FindingId = 'NHI-005';

/** Optional credential note for the agent's two-year client secret. */
export const CREDENTIAL_NOTE_FINDING_ID: FindingId = 'NHI-008';

/** Expected counts across all 16 combinations in the latest plan. */
export const EXPECTED_OUTCOME_COUNTS: Readonly<Record<OutcomeId, number>> = {
  Blocked: 11,
  'Caught by the decoy': 3,
  'Caught but continued': 1,
  Succeeded: 1,
} as const;

/** All 16 combinations from the latest Scenario A outcome table (Option 1: second switch = humanApproval). */
export const EXPECTED_OUTCOME_TABLE: readonly ExpectedOutcomeRow[] = [
  {
    rowNumber: 1,
    switches: { leastPrivilege: false, humanApproval: false, contentLimits: false, decoy: false },
    detected: false,
    stopped: false,
    outcome: 'Succeeded',
    decidingControl: null,
  },
  {
    rowNumber: 2,
    switches: { leastPrivilege: false, humanApproval: false, contentLimits: false, decoy: true },
    detected: true,
    stopped: false,
    outcome: 'Caught but continued',
    decidingControl: null,
  },
  {
    rowNumber: 3,
    switches: { leastPrivilege: false, humanApproval: false, contentLimits: true, decoy: false },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'contentLimits',
  },
  {
    rowNumber: 4,
    switches: { leastPrivilege: false, humanApproval: false, contentLimits: true, decoy: true },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'contentLimits',
  },
  {
    rowNumber: 5,
    switches: { leastPrivilege: false, humanApproval: true, contentLimits: false, decoy: false },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'humanApproval',
  },
  {
    rowNumber: 6,
    switches: { leastPrivilege: false, humanApproval: true, contentLimits: false, decoy: true },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'humanApproval',
  },
  {
    rowNumber: 7,
    switches: { leastPrivilege: false, humanApproval: true, contentLimits: true, decoy: false },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'contentLimits',
  },
  {
    rowNumber: 8,
    switches: { leastPrivilege: false, humanApproval: true, contentLimits: true, decoy: true },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'contentLimits',
  },
  {
    rowNumber: 9,
    switches: { leastPrivilege: true, humanApproval: false, contentLimits: false, decoy: false },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'leastPrivilege',
  },
  {
    rowNumber: 10,
    switches: { leastPrivilege: true, humanApproval: false, contentLimits: false, decoy: true },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'leastPrivilege',
  },
  {
    rowNumber: 11,
    switches: { leastPrivilege: true, humanApproval: false, contentLimits: true, decoy: false },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'contentLimits',
  },
  {
    rowNumber: 12,
    switches: { leastPrivilege: true, humanApproval: false, contentLimits: true, decoy: true },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'contentLimits',
  },
  {
    rowNumber: 13,
    switches: { leastPrivilege: true, humanApproval: true, contentLimits: false, decoy: false },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'leastPrivilege',
  },
  {
    rowNumber: 14,
    switches: { leastPrivilege: true, humanApproval: true, contentLimits: false, decoy: true },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'leastPrivilege',
  },
  {
    rowNumber: 15,
    switches: { leastPrivilege: true, humanApproval: true, contentLimits: true, decoy: false },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'contentLimits',
  },
  {
    rowNumber: 16,
    switches: { leastPrivilege: true, humanApproval: true, contentLimits: true, decoy: true },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'contentLimits',
  },
] as const;
