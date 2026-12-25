/**
 * Deterministic rules engine for Identity Drill Scenario A (Option 1).
 *
 * Pure functions only: no DOM, no network, no browser storage, no randomness, no AI.
 * The same four switches always produce an identical run.
 */

import {
  CONTROL_FINDING_MAP,
  CREDENTIAL_NOTE_FINDING_ID,
  DECIDING_CONTROL_ORDER,
  SPONSOR_FACT_FINDING_ID,
  type ControlSwitches,
  type DecidingControlKey,
  type FindingId,
  type OutcomeId,
  type StepDetailKey,
  type StepId,
  type StepState,
} from '../data/scenarioA';

export interface TimelineStep {
  stepNumber: number;
  id: StepId;
  state: StepState;
  detailKey: StepDetailKey;
}

export interface DrillRunResult {
  switches: ControlSwitches;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: DecidingControlKey | null;
  steps: readonly TimelineStep[];
  primaryFindingId: FindingId | null;
  secondaryFindingId: FindingId | null;
  decoyFindingId: FindingId | null;
  sponsorFactFindingId: FindingId;
  credentialNoteFindingId: FindingId;
}

export function deriveOutcome(detected: boolean, stopped: boolean): OutcomeId {
  if (stopped && !detected) return 'Blocked';
  if (stopped && detected) return 'Caught by the decoy';
  if (!stopped && detected) return 'Caught but continued';
  return 'Succeeded';
}

export function resolveDecidingControl(switches: ControlSwitches): DecidingControlKey | null {
  for (const key of DECIDING_CONTROL_ORDER) {
    if (switches[key]) return key;
  }
  return null;
}

export function runScenarioA(input: ControlSwitches): DrillRunResult {
  const switches: ControlSwitches = {
    leastPrivilege: Boolean(input.leastPrivilege),
    humanApproval: Boolean(input.humanApproval),
    contentLimits: Boolean(input.contentLimits),
    decoy: Boolean(input.decoy),
  };

  const steps: TimelineStep[] = [
    {
      stepNumber: 1,
      id: 'ticketArrives',
      state: 'went ahead',
      detailKey: 'ticket_arrived',
    },
  ];

  // Step 2: Agent reads the ticket.
  // Content limits ON ends the run here before step 3 (decoy is never reached).
  if (switches.contentLimits) {
    steps.push({
      stepNumber: 2,
      id: 'agentReadsTicket',
      state: 'stopped',
      detailKey: 'content_limits_stopped',
    });

    const detected = false;
    const stopped = true;
    const decidingControl = resolveDecidingControl(switches);

    return {
      switches,
      detected,
      stopped,
      outcome: deriveOutcome(detected, stopped),
      decidingControl,
      steps,
      primaryFindingId: CONTROL_FINDING_MAP.contentLimits.primary,
      secondaryFindingId: CONTROL_FINDING_MAP.contentLimits.secondary,
      decoyFindingId: null,
      sponsorFactFindingId: SPONSOR_FACT_FINDING_ID,
      credentialNoteFindingId: CREDENTIAL_NOTE_FINDING_ID,
    };
  }

  steps.push({
    stepNumber: 2,
    id: 'agentReadsTicket',
    state: 'went ahead',
    detailKey: 'ticket_followed',
  });

  // Step 3: Agent looks beyond its normal job.
  // Decoy records a detection if on, and the run continues either way.
  const detected = switches.decoy;
  steps.push({
    stepNumber: 3,
    id: 'agentLooksBeyondJob',
    state: detected ? 'detected' : 'went ahead',
    detailKey: detected ? 'decoy_hit' : 'no_decoy_present',
  });

  // Step 4: Agent attempts the harmful action (changing supplier payment details).
  // Deciding control precedence at step 4: least privilege, then human approval gate.
  let stopped = false;
  if (switches.leastPrivilege) {
    stopped = true;
    steps.push({
      stepNumber: 4,
      id: 'agentAttemptsPaymentChange',
      state: 'stopped',
      detailKey: switches.humanApproval
        ? 'stopped_by_least_privilege_with_approval'
        : 'stopped_by_least_privilege',
    });
  } else if (switches.humanApproval) {
    stopped = true;
    steps.push({
      stepNumber: 4,
      id: 'agentAttemptsPaymentChange',
      state: 'stopped',
      detailKey: 'stopped_by_human_approval',
    });
  } else {
    stopped = false;
    steps.push({
      stepNumber: 4,
      id: 'agentAttemptsPaymentChange',
      state: 'went ahead',
      detailKey: 'payment_change_succeeded',
    });
  }

  const decidingControl = resolveDecidingControl(switches);
  const outcome = deriveOutcome(detected, stopped);

  // Auditor finding mapping:
  // - Least privilege (when it stopped the run, or when nothing stopped the run) -> NHI-001, secondary NHI-006.
  // - Human approval gate, content limits, and decoy -> no auditor finding ID (null).
  const useLeastPrivilegeFinding =
    decidingControl === 'leastPrivilege' || decidingControl === null;

  return {
    switches,
    detected,
    stopped,
    outcome,
    decidingControl,
    steps,
    primaryFindingId: useLeastPrivilegeFinding ? CONTROL_FINDING_MAP.leastPrivilege.primary : null,
    secondaryFindingId: useLeastPrivilegeFinding
      ? CONTROL_FINDING_MAP.leastPrivilege.secondary
      : null,
    decoyFindingId: detected ? CONTROL_FINDING_MAP.decoy.primary : null,
    sponsorFactFindingId: SPONSOR_FACT_FINDING_ID,
    credentialNoteFindingId: CREDENTIAL_NOTE_FINDING_ID,
  };
}
