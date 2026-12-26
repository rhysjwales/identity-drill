/**
 * Structured rules data, tenant identifiers and expected outcomes for
 * Identity Drill Scenario C (Short helpdesk reset opener).
 *
 * Kept strictly separate from plain-English wording (scenarioCCopy.ts) so copy edits
 * never alter rules or outcomes. No NHI finding IDs are invented for helpdesk social engineering.
 */

import type { OutcomeId, StepState } from './scenarioA';

export type { OutcomeId, StepState };

export type ScenarioCControlKey =
  | 'outOfBandCallback'
  | 'phishingResistantResetGate'
  | 'riskySignInAlert';

export type ScenarioCDecidingControlKey =
  | 'outOfBandCallback'
  | 'phishingResistantResetGate';

export type ScenarioCStepId =
  | 'callerPhonesHelpdesk'
  | 'identityVerification'
  | 'resetAndMfaGate'
  | 'postResetSignIn';

export type ScenarioCStepDetailKey =
  | 'caller_phones_with_urgency'
  | 'stopped_by_out_of_band_callback'
  | 'verification_passed_with_scraped_details'
  | 'stopped_by_phishing_resistant_reset_gate'
  | 'reset_and_mfa_completed_over_phone'
  | 'risky_sign_in_detected_no_revoke'
  | 'post_reset_sign_in_unnoticed';

export interface ScenarioCSwitches {
  outOfBandCallback: boolean;
  phishingResistantResetGate: boolean;
  riskySignInAlert: boolean;
}

export interface ScenarioCExpectedOutcomeRow {
  rowNumber: number;
  switches: ScenarioCSwitches;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: ScenarioCDecidingControlKey | null;
}

/** Fictional tenant and target role details for Scenario C. */
export const SCENARIO_C_TENANT = {
  tenantName: 'Severn Valley Logistics Ltd',
  impersonatedRole: 'Regional Depot Manager (elevated dispatch operations account)',
  requestedAction: 'Password reset and MFA re-registration onto a new phone',
  helpdeskGuardUrl: 'https://rhysj.wales/tools/entra-ai-identity-auditor/',
} as const;

/** Fixed UI order for the three Scenario C switches. */
export const SCENARIO_C_CONTROL_ORDER: readonly ScenarioCControlKey[] = [
  'outOfBandCallback',
  'phishingResistantResetGate',
  'riskySignInAlert',
] as const;

/** Default starting state: all three switches off. */
export const SCENARIO_C_DEFAULT_SWITCHES: ScenarioCSwitches = {
  outOfBandCallback: false,
  phishingResistantResetGate: false,
  riskySignInAlert: false,
};

/** Exact expected outcome counts across all 8 Scenario C combinations. */
export const SCENARIO_C_EXPECTED_OUTCOME_COUNTS: Readonly<Record<OutcomeId, number>> = {
  Blocked: 6,
  'Caught by the decoy': 0,
  'Caught but continued': 1,
  Succeeded: 1,
} as const;

/** All 8 switch combinations for Scenario C. */
export const SCENARIO_C_EXPECTED_OUTCOME_TABLE: readonly ScenarioCExpectedOutcomeRow[] = [
  {
    rowNumber: 1,
    switches: {
      outOfBandCallback: false,
      phishingResistantResetGate: false,
      riskySignInAlert: false,
    },
    detected: false,
    stopped: false,
    outcome: 'Succeeded',
    decidingControl: null,
  },
  {
    rowNumber: 2,
    switches: {
      outOfBandCallback: false,
      phishingResistantResetGate: false,
      riskySignInAlert: true,
    },
    detected: true,
    stopped: false,
    outcome: 'Caught but continued',
    decidingControl: null,
  },
  {
    rowNumber: 3,
    switches: {
      outOfBandCallback: false,
      phishingResistantResetGate: true,
      riskySignInAlert: false,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'phishingResistantResetGate',
  },
  {
    rowNumber: 4,
    switches: {
      outOfBandCallback: false,
      phishingResistantResetGate: true,
      riskySignInAlert: true,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'phishingResistantResetGate',
  },
  {
    rowNumber: 5,
    switches: {
      outOfBandCallback: true,
      phishingResistantResetGate: false,
      riskySignInAlert: false,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'outOfBandCallback',
  },
  {
    rowNumber: 6,
    switches: {
      outOfBandCallback: true,
      phishingResistantResetGate: false,
      riskySignInAlert: true,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'outOfBandCallback',
  },
  {
    rowNumber: 7,
    switches: {
      outOfBandCallback: true,
      phishingResistantResetGate: true,
      riskySignInAlert: false,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'outOfBandCallback',
  },
  {
    rowNumber: 8,
    switches: {
      outOfBandCallback: true,
      phishingResistantResetGate: true,
      riskySignInAlert: true,
    },
    detected: false,
    stopped: true,
    outcome: 'Blocked',
    decidingControl: 'outOfBandCallback',
  },
] as const;
