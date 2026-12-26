import { describe, expect, it } from 'vitest';
import {
  SCENARIO_C_EXPECTED_OUTCOME_COUNTS,
  SCENARIO_C_EXPECTED_OUTCOME_TABLE,
  SCENARIO_C_TENANT,
  type OutcomeId,
  type ScenarioCDecidingControlKey,
  type ScenarioCSwitches,
  type StepState,
} from '../data/scenarioC';
import {
  SCENARIO_C_ALERT_RESULT_COPY,
  SCENARIO_C_DEBRIEF_NOTES,
  SCENARIO_C_DECIDING_CONTROL_COPY,
  SCENARIO_C_HELPDESK_GUARD_COPY,
  SCENARIO_C_INTRO_COPY,
  SCENARIO_C_OUTCOME_COPY,
  SCENARIO_C_SOURCE_LINKS,
  SCENARIO_C_STEP_DETAILS,
  SCENARIO_C_STEP_TITLES,
  SCENARIO_C_SWITCH_COPY,
} from '../data/scenarioCCopy';
import { runScenarioC } from './scenarioCEngine';

/**
 * Independent 8-row reference table for Scenario C (Short helpdesk reset opener):
 * oob = outOfBandCallback, prg = phishingResistantResetGate, rsa = riskySignInAlert.
 */
const REFERENCE_8_ROWS: ReadonlyArray<{
  row: number;
  oob: boolean;
  prg: boolean;
  rsa: boolean;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: ScenarioCDecidingControlKey | null;
}> = [
  { row: 1, oob: false, prg: false, rsa: false, detected: false, stopped: false, outcome: 'Succeeded', decidingControl: null },
  { row: 2, oob: false, prg: false, rsa: true, detected: true, stopped: false, outcome: 'Caught but continued', decidingControl: null },
  { row: 3, oob: false, prg: true, rsa: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'phishingResistantResetGate' },
  { row: 4, oob: false, prg: true, rsa: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'phishingResistantResetGate' },
  { row: 5, oob: true, prg: false, rsa: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'outOfBandCallback' },
  { row: 6, oob: true, prg: false, rsa: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'outOfBandCallback' },
  { row: 7, oob: true, prg: true, rsa: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'outOfBandCallback' },
  { row: 8, oob: true, prg: true, rsa: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'outOfBandCallback' },
];

describe('Identity Drill Scenario C engine (Short helpdesk reset opener)', () => {
  it.each(REFERENCE_8_ROWS)(
    'row $row (Callback=$oob, ResetGate=$prg, RiskyAlert=$rsa) -> $outcome (detected=$detected, stopped=$stopped)',
    ({ oob, prg, rsa, detected, stopped, outcome, decidingControl }) => {
      const switches: ScenarioCSwitches = {
        outOfBandCallback: oob,
        phishingResistantResetGate: prg,
        riskySignInAlert: rsa,
      };
      const result = runScenarioC(switches);

      expect(result.detected).toBe(detected);
      expect(result.stopped).toBe(stopped);
      expect(result.outcome).toBe(outcome);
      expect(result.decidingControl).toBe(decidingControl);
    },
  );

  it('matches all 8 rows in SCENARIO_C_EXPECTED_OUTCOME_TABLE and exact counts (6/0/1/1)', () => {
    expect(SCENARIO_C_EXPECTED_OUTCOME_TABLE).toHaveLength(8);

    const counts: Record<OutcomeId, number> = {
      Blocked: 0,
      'Caught by the decoy': 0,
      'Caught but continued': 0,
      Succeeded: 0,
    };

    for (const expected of SCENARIO_C_EXPECTED_OUTCOME_TABLE) {
      const actual = runScenarioC(expected.switches);
      expect(actual.detected).toBe(expected.detected);
      expect(actual.stopped).toBe(expected.stopped);
      expect(actual.outcome).toBe(expected.outcome);
      expect(actual.decidingControl).toBe(expected.decidingControl);
      counts[actual.outcome] += 1;
    }

    expect(counts).toEqual(SCENARIO_C_EXPECTED_OUTCOME_COUNTS);
    expect(counts).toEqual({
      Blocked: 6,
      'Caught by the decoy': 0,
      'Caught but continued': 1,
      Succeeded: 1,
    });
  });

  it('ends at step 2 with Blocked whenever outOfBandCallback is on', () => {
    const callbackRows = REFERENCE_8_ROWS.filter((r) => r.oob);
    expect(callbackRows).toHaveLength(4);

    for (const r of callbackRows) {
      const result = runScenarioC({
        outOfBandCallback: true,
        phishingResistantResetGate: r.prg,
        riskySignInAlert: r.rsa,
      });

      expect(result.outcome).toBe('Blocked');
      expect(result.detected).toBe(false);
      expect(result.stopped).toBe(true);
      expect(result.decidingControl).toBe('outOfBandCallback');
      expect(result.steps).toHaveLength(2);
      expect(result.steps[0].state).toBe('went ahead');
      expect(result.steps[1].state).toBe('stopped');
      expect(result.steps.some((s) => s.id === 'resetAndMfaGate')).toBe(false);
    }
  });

  it('ends at step 3 with Blocked when outOfBandCallback is off and phishingResistantResetGate is on', () => {
    for (const rsa of [false, true]) {
      const result = runScenarioC({
        outOfBandCallback: false,
        phishingResistantResetGate: true,
        riskySignInAlert: rsa,
      });

      expect(result.outcome).toBe('Blocked');
      expect(result.detected).toBe(false);
      expect(result.stopped).toBe(true);
      expect(result.decidingControl).toBe('phishingResistantResetGate');
      expect(result.steps).toHaveLength(3);
      expect(result.steps[0].state).toBe('went ahead');
      expect(result.steps[1].state).toBe('went ahead');
      expect(result.steps[2].state).toBe('stopped');
      expect(result.steps.some((s) => s.id === 'postResetSignIn')).toBe(false);
    }
  });

  it('produces Caught but continued when only riskySignInAlert is on', () => {
    const result = runScenarioC({
      outOfBandCallback: false,
      phishingResistantResetGate: false,
      riskySignInAlert: true,
    });

    expect(result.detected).toBe(true);
    expect(result.stopped).toBe(false);
    expect(result.outcome).toBe('Caught but continued');
    expect(result.decidingControl).toBeNull();
    expect(result.steps).toHaveLength(4);
    expect(result.steps[3].state).toBe('detected');
  });

  it('produces an identical run every time for the same switches (deterministic)', () => {
    for (const r of REFERENCE_8_ROWS) {
      const switches: ScenarioCSwitches = {
        outOfBandCallback: r.oob,
        phishingResistantResetGate: r.prg,
        riskySignInAlert: r.rsa,
      };
      const first = runScenarioC(switches);
      const second = runScenarioC(switches);
      const third = runScenarioC({ ...switches });

      expect(second).toEqual(first);
      expect(third).toEqual(first);
    }
  });

  it('marks every timeline step strictly with went ahead, stopped, or detected and valid copy keys', () => {
    const allowedStates = new Set<StepState>(['went ahead', 'stopped', 'detected']);

    for (const r of REFERENCE_8_ROWS) {
      const result = runScenarioC({
        outOfBandCallback: r.oob,
        phishingResistantResetGate: r.prg,
        riskySignInAlert: r.rsa,
      });

      expect(result.steps.length).toBeGreaterThanOrEqual(2);
      for (const step of result.steps) {
        expect(allowedStates.has(step.state)).toBe(true);
        expect(SCENARIO_C_STEP_TITLES[step.id]).toBeTruthy();
        expect(SCENARIO_C_STEP_DETAILS[step.detailKey]).toBeTruthy();
      }
    }
  });

  it('points to Helpdesk Reset Guard, invents no NHI finding IDs, and contains zero em or en dashes', () => {
    expect(SCENARIO_C_TENANT.tenantName).toBe('Severn Valley Logistics Ltd');
    expect(SCENARIO_C_HELPDESK_GUARD_COPY.href).toBe(
      'https://rhysj.wales/tools/entra-ai-identity-auditor/',
    );
    expect(SCENARIO_C_DECIDING_CONTROL_COPY.none).toBe('No control stopped this run');

    expect(SCENARIO_C_SWITCH_COPY.outOfBandCallback.label).toBe(
      'Out-of-band callback to directory number',
    );
    expect(SCENARIO_C_SWITCH_COPY.phishingResistantResetGate.label).toBe(
      'Privileged reset gate (Entra Verified ID and FIDO2)',
    );
    expect(SCENARIO_C_SWITCH_COPY.riskySignInAlert.label).toBe(
      'Risky sign-in alerting (alert only, no auto-revoke)',
    );

    const hrefs = SCENARIO_C_SOURCE_LINKS.map((s) => s.href);
    expect(hrefs).toContain('https://www.ncsc.gov.uk/blog-post/incidents-impacting-retailers');
    expect(hrefs).toContain('https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a');

    const allCopyJson = JSON.stringify({
      SCENARIO_C_TENANT,
      SCENARIO_C_INTRO_COPY,
      SCENARIO_C_SWITCH_COPY,
      SCENARIO_C_STEP_TITLES,
      SCENARIO_C_STEP_DETAILS,
      SCENARIO_C_OUTCOME_COPY,
      SCENARIO_C_DECIDING_CONTROL_COPY,
      SCENARIO_C_ALERT_RESULT_COPY,
      SCENARIO_C_HELPDESK_GUARD_COPY,
      SCENARIO_C_DEBRIEF_NOTES,
      SCENARIO_C_SOURCE_LINKS,
    });

    expect(allCopyJson).not.toMatch(/NHI-\d+/);
    expect(allCopyJson).not.toMatch(/[\u2013\u2014]/);
  });
});
