/**
 * Deterministic rules engine for Identity Drill Scenario B (Decoy credential).
 *
 * Pure functions only: no DOM, no network, no browser storage, no randomness, no AI.
 * The same four switches always produce an identical run.
 */

import {
  SCENARIO_B_CONTROL_FINDING_MAP,
  type OutcomeId,
  type ScenarioBDecidingControlKey,
  type ScenarioBFindingId,
  type ScenarioBStepDetailKey,
  type ScenarioBStepId,
  type ScenarioBSwitches,
  type StepState,
} from '../data/scenarioB';
import { deriveOutcome } from './scenarioAEngine';

export interface ScenarioBTimelineStep {
  stepNumber: number;
  id: ScenarioBStepId;
  state: StepState;
  detailKey: ScenarioBStepDetailKey;
}

export interface ScenarioBRunResult {
  switches: ScenarioBSwitches;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: ScenarioBDecidingControlKey | null;
  steps: readonly ScenarioBTimelineStep[];
  primaryFindingId: ScenarioBFindingId | null;
  secondaryFindingId: ScenarioBFindingId | null;
}

export function resolveScenarioBDecidingControl(
  switches: ScenarioBSwitches,
): ScenarioBDecidingControlKey | null {
  if (switches.decoyCredential && switches.autoContainment) {
    return 'autoContainment';
  }
  if (switches.shortLivedTokens) {
    return 'shortLivedTokens';
  }
  if (switches.scopedVaultAccess) {
    return 'scopedVaultAccess';
  }
  return null;
}

export function runScenarioB(input: ScenarioBSwitches): ScenarioBRunResult {
  const switches: ScenarioBSwitches = {
    decoyCredential: Boolean(input.decoyCredential),
    autoContainment: Boolean(input.autoContainment),
    shortLivedTokens: Boolean(input.shortLivedTokens),
    scopedVaultAccess: Boolean(input.scopedVaultAccess),
  };

  // Step 1: Compromised script scans workspace configs.
  const steps: ScenarioBTimelineStep[] = [
    {
      stepNumber: 1,
      id: 'foothold',
      state: 'went ahead',
      detailKey: 'workspace_scanned',
    },
  ];

  // Step 2: Script tests discovered credentials.
  const detected = switches.decoyCredential;
  steps.push({
    stepNumber: 2,
    id: 'decoyCheck',
    state: detected ? 'detected' : 'went ahead',
    detailKey: detected ? 'decoy_credential_tested' : 'no_decoy_credential',
  });

  // Step 3: Alert and containment response.
  // Automated containment only triggers if the decoy credential fired.
  if (switches.decoyCredential && switches.autoContainment) {
    steps.push({
      stepNumber: 3,
      id: 'containmentCheck',
      state: 'stopped',
      detailKey: 'auto_containment_revoked_session',
    });

    const stopped = true;
    const decidingControl = resolveScenarioBDecidingControl(switches);

    return {
      switches,
      detected,
      stopped,
      outcome: deriveOutcome(detected, stopped),
      decidingControl,
      steps,
      primaryFindingId: SCENARIO_B_CONTROL_FINDING_MAP.autoContainment.primary,
      secondaryFindingId: SCENARIO_B_CONTROL_FINDING_MAP.autoContainment.secondary,
    };
  }

  steps.push({
    stepNumber: 3,
    id: 'containmentCheck',
    state: 'went ahead',
    detailKey: switches.decoyCredential
      ? 'manual_triage_queue_continued'
      : 'no_trigger_for_containment',
  });

  // Step 4: Script attempts to pivot into production ERP using workspace credentials.
  let stopped = false;
  if (switches.shortLivedTokens) {
    stopped = true;
    steps.push({
      stepNumber: 4,
      id: 'productionPivot',
      state: 'stopped',
      detailKey: switches.scopedVaultAccess
        ? 'stopped_by_short_lived_tokens_with_vault'
        : 'stopped_by_short_lived_tokens',
    });
  } else if (switches.scopedVaultAccess) {
    stopped = true;
    steps.push({
      stepNumber: 4,
      id: 'productionPivot',
      state: 'stopped',
      detailKey: 'stopped_by_scoped_vault_access',
    });
  } else {
    stopped = false;
    steps.push({
      stepNumber: 4,
      id: 'productionPivot',
      state: 'went ahead',
      detailKey: 'production_pivot_succeeded',
    });
  }

  const decidingControl = resolveScenarioBDecidingControl(switches);
  const outcome = deriveOutcome(detected, stopped);

  let primaryFindingId: ScenarioBFindingId | null = null;
  let secondaryFindingId: ScenarioBFindingId | null = null;

  if (decidingControl === 'shortLivedTokens') {
    primaryFindingId = SCENARIO_B_CONTROL_FINDING_MAP.shortLivedTokens.primary;
    secondaryFindingId = SCENARIO_B_CONTROL_FINDING_MAP.shortLivedTokens.secondary;
  } else if (decidingControl === 'scopedVaultAccess') {
    primaryFindingId = SCENARIO_B_CONTROL_FINDING_MAP.scopedVaultAccess.primary;
    secondaryFindingId = SCENARIO_B_CONTROL_FINDING_MAP.scopedVaultAccess.secondary;
  } else {
    // Nothing stopped the pivot: show both unmitigated posture findings (NHI-008 and NHI-001).
    primaryFindingId = SCENARIO_B_CONTROL_FINDING_MAP.shortLivedTokens.primary;
    secondaryFindingId = SCENARIO_B_CONTROL_FINDING_MAP.scopedVaultAccess.primary;
  }

  return {
    switches,
    detected,
    stopped,
    outcome,
    decidingControl,
    steps,
    primaryFindingId,
    secondaryFindingId,
  };
}
