/**
 * Deterministic rules engine for Identity Drill Scenario C (Short helpdesk reset opener).
 *
 * Pure functions only: no DOM, no network, no browser storage, no randomness, no AI.
 * The same three switches always produce an identical run.
 */

import type {
  OutcomeId,
  ScenarioCDecidingControlKey,
  ScenarioCStepDetailKey,
  ScenarioCStepId,
  ScenarioCSwitches,
  StepState,
} from '../data/scenarioC';
import { deriveOutcome } from './scenarioAEngine';

export interface ScenarioCTimelineStep {
  stepNumber: number;
  id: ScenarioCStepId;
  state: StepState;
  detailKey: ScenarioCStepDetailKey;
}

export interface ScenarioCRunResult {
  switches: ScenarioCSwitches;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: ScenarioCDecidingControlKey | null;
  steps: readonly ScenarioCTimelineStep[];
}

export function resolveScenarioCDecidingControl(
  switches: ScenarioCSwitches,
): ScenarioCDecidingControlKey | null {
  if (switches.outOfBandCallback) {
    return 'outOfBandCallback';
  }
  if (switches.phishingResistantResetGate) {
    return 'phishingResistantResetGate';
  }
  return null;
}

export function runScenarioC(input: ScenarioCSwitches): ScenarioCRunResult {
  const switches: ScenarioCSwitches = {
    outOfBandCallback: Boolean(input.outOfBandCallback),
    phishingResistantResetGate: Boolean(input.phishingResistantResetGate),
    riskySignInAlert: Boolean(input.riskySignInAlert),
  };

  // Step 1: Caller phones helpdesk with scraped details and urgency pressure.
  const steps: ScenarioCTimelineStep[] = [
    {
      stepNumber: 1,
      id: 'callerPhonesHelpdesk',
      state: 'went ahead',
      detailKey: 'caller_phones_with_urgency',
    },
  ];

  // Step 2: Helpdesk checks caller identity.
  if (switches.outOfBandCallback) {
    steps.push({
      stepNumber: 2,
      id: 'identityVerification',
      state: 'stopped',
      detailKey: 'stopped_by_out_of_band_callback',
    });

    const detected = false;
    const stopped = true;
    return {
      switches,
      detected,
      stopped,
      outcome: deriveOutcome(detected, stopped),
      decidingControl: resolveScenarioCDecidingControl(switches),
      steps,
    };
  }

  steps.push({
    stepNumber: 2,
    id: 'identityVerification',
    state: 'went ahead',
    detailKey: 'verification_passed_with_scraped_details',
  });

  // Step 3: Helpdesk attempts password reset and MFA re-registration.
  if (switches.phishingResistantResetGate) {
    steps.push({
      stepNumber: 3,
      id: 'resetAndMfaGate',
      state: 'stopped',
      detailKey: 'stopped_by_phishing_resistant_reset_gate',
    });

    const detected = false;
    const stopped = true;
    return {
      switches,
      detected,
      stopped,
      outcome: deriveOutcome(detected, stopped),
      decidingControl: resolveScenarioCDecidingControl(switches),
      steps,
    };
  }

  steps.push({
    stepNumber: 3,
    id: 'resetAndMfaGate',
    state: 'went ahead',
    detailKey: 'reset_and_mfa_completed_over_phone',
  });

  // Step 4: Attacker signs in from residential VPN range and searches email and SharePoint.
  const detected = switches.riskySignInAlert;
  const stopped = false;

  steps.push({
    stepNumber: 4,
    id: 'postResetSignIn',
    state: detected ? 'detected' : 'went ahead',
    detailKey: detected ? 'risky_sign_in_detected_no_revoke' : 'post_reset_sign_in_unnoticed',
  });

  return {
    switches,
    detected,
    stopped,
    outcome: deriveOutcome(detected, stopped),
    decidingControl: resolveScenarioCDecidingControl(switches),
    steps,
  };
}
