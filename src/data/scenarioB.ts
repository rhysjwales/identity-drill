/**
 * Structured rules data, tenant identifiers, finding mappings and expected outcomes
 * for Identity Drill Scenario B (Decoy credential).
 *
 * Kept strictly separate from plain-English wording (scenarioBCopy.ts) so copy edits
 * never alter rules, outcomes or finding IDs.
 */

import type { OutcomeId, Severity, StepState } from './scenarioA';

export type { OutcomeId, Severity, StepState };

export type ScenarioBControlKey =
  | 'decoyCredential'
  | 'autoContainment'
  | 'shortLivedTokens'
  | 'scopedVaultAccess';

export type ScenarioBDecidingControlKey =
  | 'autoContainment'
  | 'shortLivedTokens'
  | 'scopedVaultAccess';

export type ScenarioBStepId =
  | 'foothold'
  | 'decoyCheck'
  | 'containmentCheck'
  | 'productionPivot';

export type ScenarioBStepDetailKey =
  | 'workspace_scanned'
  | 'decoy_credential_tested'
  | 'no_decoy_credential'
  | 'auto_containment_revoked_session'
  | 'manual_triage_queue_continued'
  | 'no_trigger_for_containment'
  | 'stopped_by_short_lived_tokens'
  | 'stopped_by_short_lived_tokens_with_vault'
  | 'stopped_by_scoped_vault_access'
  | 'production_pivot_succeeded';

export type ScenarioBFindingId = 'NHI-001' | 'NHI-006' | 'NHI-008';

export type ScenarioBRemediationId = 'REM-001' | 'REM-006' | 'REM-008';

export interface ScenarioBSwitches {
  decoyCredential: boolean;
  autoContainment: boolean;
  shortLivedTokens: boolean;
  scopedVaultAccess: boolean;
}

export interface ScenarioBAuditorFindingMeta {
  id: ScenarioBFindingId;
  remediationId: ScenarioBRemediationId;
  severity: Severity;
  subject: string;
  owasp: readonly string[];
}

export interface ScenarioBExpectedOutcomeRow {
  rowNumber: number;
  switches: ScenarioBSwitches;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: ScenarioBDecidingControlKey | null;
}

/**
 * Fictional tenant and decoy identifiers for Scenario B.
 * No code is imported from the Entra AI Identity Auditor.
 */
export const SCENARIO_B_TENANT = {
  tenantName: 'Severn Valley Logistics Ltd',
  workspaceIdentity: 'Developer Workspace Build Runner',
  decoyCredentialName: 'svl-prod-erp-sync-canary',
  targetSystem: 'Production ERP Secret Vault',
} as const;

/** Fixed UI order for the four Scenario B switches. */
export const SCENARIO_B_CONTROL_ORDER: readonly ScenarioBControlKey[] = [
  'decoyCredential',
  'autoContainment',
  'shortLivedTokens',
  'scopedVaultAccess',
] as const;

/** Default starting state: all four switches off. */
export const SCENARIO_B_DEFAULT_SWITCHES: ScenarioBSwitches = {
  decoyCredential: false,
  autoContainment: false,
  shortLivedTokens: false,
  scopedVaultAccess: false,
};

/**
 * Copied auditor finding IDs relevant to Scenario B.
 * Decoy credentials and automated containment have no auditor finding ID.
 */
export const SCENARIO_B_AUDITOR_FINDINGS: Readonly<
  Record<ScenarioBFindingId, ScenarioBAuditorFindingMeta>
> = {
  'NHI-008': {
    id: 'NHI-008',
    remediationId: 'REM-008',
    severity: 'High',
    subject: SCENARIO_B_TENANT.workspaceIdentity,
    owasp: ['ASI03'],
  },
  'NHI-001': {
    id: 'NHI-001',
    remediationId: 'REM-001',
    severity: 'Critical',
    subject: SCENARIO_B_TENANT.workspaceIdentity,
    owasp: ['ASI03', 'ASI08'],
  },
  'NHI-006': {
    id: 'NHI-006',
    remediationId: 'REM-006',
    severity: 'High',
    subject: SCENARIO_B_TENANT.workspaceIdentity,
    owasp: ['ASI08', 'ASI07'],
  },
} as const;

/**
 * Mapping from Scenario B switches to auditor finding IDs.
 * decoyCredential and autoContainment have no auditor finding (null).
 */
export const SCENARIO_B_CONTROL_FINDING_MAP: Readonly<
  Record<
    ScenarioBControlKey,
    { primary: ScenarioBFindingId | null; secondary: ScenarioBFindingId | null }
  >
> = {
  decoyCredential: { primary: null, secondary: null },
  autoContainment: { primary: null, secondary: null },
  shortLivedTokens: { primary: 'NHI-008', secondary: null },
  scopedVaultAccess: { primary: 'NHI-001', secondary: 'NHI-006' },
} as const;

/** Exact expected outcome counts across all 16 Scenario B combinations. */
export const SCENARIO_B_EXPECTED_OUTCOME_COUNTS: Readonly<Record<OutcomeId, number>> = {
  Blocked: 6,
  'Caught by the decoy': 7,
  'Caught but continued': 1,
  Succeeded: 2,
} as const;

/** All 16 switch combinations for Scenario B. */
export const SCENARIO_B_EXPECTED_OUTCOME_TABLE: readonly ScenarioBExpectedOutcomeRow[] = [
  {
    rowNumber: 1,
    switches: {
      decoyCredential: false,
      autoContainment: false,
      shortLivedTokens: false,
      scopedVaultAccess: false,
    },
    detected: false,
    stopped: false,
    outcome: 'Succeeded',
    decidingControl: null,
  },
  {
    rowNumber: 2,
    switches: {
      decoyCredential: false,
      autoContainment: false,
      shortLivedTokens: false,
      scopedVaultAccess: true,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'scopedVaultAccess',
  },
  {
    rowNumber: 3,
    switches: {
      decoyCredential: false,
      autoContainment: false,
      shortLivedTokens: true,
      scopedVaultAccess: false,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'shortLivedTokens',
  },
  {
    rowNumber: 4,
    switches: {
      decoyCredential: false,
      autoContainment: false,
      shortLivedTokens: true,
      scopedVaultAccess: true,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'shortLivedTokens',
  },
  {
    rowNumber: 5,
    switches: {
      decoyCredential: false,
      autoContainment: true,
      shortLivedTokens: false,
      scopedVaultAccess: false,
    },
    detected: false,
    stopped: false,
    outcome: 'Succeeded',
    decidingControl: null,
  },
  {
    rowNumber: 6,
    switches: {
      decoyCredential: false,
      autoContainment: true,
      shortLivedTokens: false,
      scopedVaultAccess: true,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'scopedVaultAccess',
  },
  {
    rowNumber: 7,
    switches: {
      decoyCredential: false,
      autoContainment: true,
      shortLivedTokens: true,
      scopedVaultAccess: false,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'shortLivedTokens',
  },
  {
    rowNumber: 8,
    switches: {
      decoyCredential: false,
      autoContainment: true,
      shortLivedTokens: true,
      scopedVaultAccess: true,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'shortLivedTokens',
  },
  {
    rowNumber: 9,
    switches: {
      decoyCredential: true,
      autoContainment: false,
      shortLivedTokens: false,
      scopedVaultAccess: false,
    },
    detected: true,
    stopped: false,
    outcome: 'Caught but continued',
    decidingControl: null,
  },
  {
    rowNumber: 10,
    switches: {
      decoyCredential: true,
      autoContainment: false,
      shortLivedTokens: false,
      scopedVaultAccess: true,
    },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'scopedVaultAccess',
  },
  {
    rowNumber: 11,
    switches: {
      decoyCredential: true,
      autoContainment: false,
      shortLivedTokens: true,
      scopedVaultAccess: false,
    },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'shortLivedTokens',
  },
  {
    rowNumber: 12,
    switches: {
      decoyCredential: true,
      autoContainment: false,
      shortLivedTokens: true,
      scopedVaultAccess: true,
    },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'shortLivedTokens',
  },
  {
    rowNumber: 13,
    switches: {
      decoyCredential: true,
      autoContainment: true,
      shortLivedTokens: false,
      scopedVaultAccess: false,
    },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'autoContainment',
  },
  {
    rowNumber: 14,
    switches: {
      decoyCredential: true,
      autoContainment: true,
      shortLivedTokens: false,
      scopedVaultAccess: true,
    },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'autoContainment',
  },
  {
    rowNumber: 15,
    switches: {
      decoyCredential: true,
      autoContainment: true,
      shortLivedTokens: true,
      scopedVaultAccess: false,
    },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'autoContainment',
  },
  {
    rowNumber: 16,
    switches: {
      decoyCredential: true,
      autoContainment: true,
      shortLivedTokens: true,
      scopedVaultAccess: true,
    },
    detected: true,
    stopped: true,
    outcome: 'Caught by the decoy',
    decidingControl: 'autoContainment',
  },
] as const;
