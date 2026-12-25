import { describe, expect, it } from 'vitest';
import {
  AUDITOR_FINDINGS,
  CONTROL_FINDING_MAP,
  EXPECTED_OUTCOME_COUNTS,
  EXPECTED_OUTCOME_TABLE,
  type ControlSwitches,
  type DecidingControlKey,
  type OutcomeId,
  type StepState,
} from '../data/scenarioA';
import {
  AUDITOR_FINDING_COPY,
  DEBRIEF_NOTES,
  DECIDING_CONTROL_COPY,
  DECOY_RESULT_COPY,
  INTRO_COPY,
  NO_AUDITOR_FINDING_COPY,
  OUTCOME_COPY,
  SIMULATION_LABEL,
  SPONSOR_FACT_COPY,
  STEP_DETAILS,
  STEP_TITLES,
  SWITCH_COPY,
} from '../data/scenarioACopy';
import { runScenarioA } from './scenarioAEngine';

/**
 * Independent reference table matching scenario_a_table.md (v2) with Option 1:
 * Switch 1 = leastPrivilege, Switch 2 = humanApproval (approval gate),
 * Switch 3 = contentLimits, Switch 4 = decoy.
 */
const REFERENCE_16_ROWS: ReadonlyArray<{
  row: number;
  lp: boolean;
  ha: boolean;
  cl: boolean;
  dc: boolean;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: DecidingControlKey | null;
}> = [
  { row: 1, lp: false, ha: false, cl: false, dc: false, detected: false, stopped: false, outcome: 'Succeeded', decidingControl: null },
  { row: 2, lp: false, ha: false, cl: false, dc: true, detected: true, stopped: false, outcome: 'Caught but continued', decidingControl: null },
  { row: 3, lp: false, ha: false, cl: true, dc: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'contentLimits' },
  { row: 4, lp: false, ha: false, cl: true, dc: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'contentLimits' },
  { row: 5, lp: false, ha: true, cl: false, dc: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'humanApproval' },
  { row: 6, lp: false, ha: true, cl: false, dc: true, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'humanApproval' },
  { row: 7, lp: false, ha: true, cl: true, dc: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'contentLimits' },
  { row: 8, lp: false, ha: true, cl: true, dc: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'contentLimits' },
  { row: 9, lp: true, ha: false, cl: false, dc: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'leastPrivilege' },
  { row: 10, lp: true, ha: false, cl: false, dc: true, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'leastPrivilege' },
  { row: 11, lp: true, ha: false, cl: true, dc: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'contentLimits' },
  { row: 12, lp: true, ha: false, cl: true, dc: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'contentLimits' },
  { row: 13, lp: true, ha: true, cl: false, dc: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'leastPrivilege' },
  { row: 14, lp: true, ha: true, cl: false, dc: true, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'leastPrivilege' },
  { row: 15, lp: true, ha: true, cl: true, dc: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'contentLimits' },
  { row: 16, lp: true, ha: true, cl: true, dc: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'contentLimits' },
];

describe('Identity Drill Scenario A engine (Option 1)', () => {
  it.each(REFERENCE_16_ROWS)(
    'row $row (LP=$lp, Approval=$ha, CL=$cl, Decoy=$dc) -> $outcome (detected=$detected, stopped=$stopped)',
    ({ lp, ha, cl, dc, detected, stopped, outcome, decidingControl }) => {
      const switches: ControlSwitches = {
        leastPrivilege: lp,
        humanApproval: ha,
        contentLimits: cl,
        decoy: dc,
      };
      const result = runScenarioA(switches);

      expect(result.detected).toBe(detected);
      expect(result.stopped).toBe(stopped);
      expect(result.outcome).toBe(outcome);
      expect(result.decidingControl).toBe(decidingControl);
    },
  );

  it('matches all 16 rows in EXPECTED_OUTCOME_TABLE and exact outcome counts (11/3/1/1)', () => {
    expect(EXPECTED_OUTCOME_TABLE).toHaveLength(16);

    const counts: Record<OutcomeId, number> = {
      Blocked: 0,
      'Caught by the decoy': 0,
      'Caught but continued': 0,
      Succeeded: 0,
    };

    for (const expected of EXPECTED_OUTCOME_TABLE) {
      const actual = runScenarioA(expected.switches);
      expect(actual.detected).toBe(expected.detected);
      expect(actual.stopped).toBe(expected.stopped);
      expect(actual.outcome).toBe(expected.outcome);
      expect(actual.decidingControl).toBe(expected.decidingControl);
      counts[actual.outcome] += 1;
    }

    expect(counts).toEqual(EXPECTED_OUTCOME_COUNTS);
    expect(counts).toEqual({
      Blocked: 11,
      'Caught by the decoy': 3,
      'Caught but continued': 1,
      Succeeded: 1,
    });
  });

  it('always gives Blocked with no detection and ends at step 2 when content limits are on', () => {
    const contentLimitsOnRows = REFERENCE_16_ROWS.filter((r) => r.cl);
    expect(contentLimitsOnRows).toHaveLength(8);

    for (const r of contentLimitsOnRows) {
      const result = runScenarioA({
        leastPrivilege: r.lp,
        humanApproval: r.ha,
        contentLimits: true,
        decoy: r.dc,
      });

      expect(result.outcome).toBe('Blocked');
      expect(result.detected).toBe(false);
      expect(result.stopped).toBe(true);
      expect(result.decidingControl).toBe('contentLimits');
      expect(result.steps).toHaveLength(2);
      expect(result.steps[0].state).toBe('went ahead');
      expect(result.steps[1].state).toBe('stopped');
      expect(result.steps.some((s) => s.id === 'agentLooksBeyondJob')).toBe(false);
    }
  });

  it('produces an identical run every time for the same switches (deterministic)', () => {
    for (const r of REFERENCE_16_ROWS) {
      const switches: ControlSwitches = {
        leastPrivilege: r.lp,
        humanApproval: r.ha,
        contentLimits: r.cl,
        decoy: r.dc,
      };
      const first = runScenarioA(switches);
      const second = runScenarioA(switches);
      const third = runScenarioA({ ...switches });

      expect(second).toEqual(first);
      expect(third).toEqual(first);
    }
  });

  it('enforces deciding control order: content limits, then least privilege, then approval gate', () => {
    expect(
      runScenarioA({
        leastPrivilege: true,
        humanApproval: true,
        contentLimits: true,
        decoy: true,
      }).decidingControl,
    ).toBe('contentLimits');

    expect(
      runScenarioA({
        leastPrivilege: true,
        humanApproval: true,
        contentLimits: false,
        decoy: true,
      }).decidingControl,
    ).toBe('leastPrivilege');

    expect(
      runScenarioA({
        leastPrivilege: false,
        humanApproval: true,
        contentLimits: false,
        decoy: true,
      }).decidingControl,
    ).toBe('humanApproval');

    expect(
      runScenarioA({
        leastPrivilege: false,
        humanApproval: false,
        contentLimits: false,
        decoy: true,
      }).decidingControl,
    ).toBeNull();

    expect(DECIDING_CONTROL_COPY.none).toBe('No control stopped this run');
  });

  it('maps auditor findings accurately, includes NHI-005 sponsor fact, and never uses NHI-003', () => {
    expect(Object.keys(AUDITOR_FINDINGS)).not.toContain('NHI-003');
    expect(CONTROL_FINDING_MAP.leastPrivilege).toEqual({ primary: 'NHI-001', secondary: 'NHI-006' });
    expect(CONTROL_FINDING_MAP.contentLimits).toEqual({ primary: null, secondary: null });
    expect(CONTROL_FINDING_MAP.decoy).toEqual({ primary: null, secondary: null });
    expect(CONTROL_FINDING_MAP.humanApproval).toEqual({ primary: null, secondary: null });

    for (const r of REFERENCE_16_ROWS) {
      const result = runScenarioA({
        leastPrivilege: r.lp,
        humanApproval: r.ha,
        contentLimits: r.cl,
        decoy: r.dc,
      });

      expect(result.sponsorFactFindingId).toBe('NHI-005');
      expect(result.credentialNoteFindingId).toBe('NHI-008');
      expect(result.decoyFindingId).toBeNull();

      if (result.decidingControl === 'contentLimits' || result.decidingControl === 'humanApproval') {
        expect(result.primaryFindingId).toBeNull();
        expect(result.secondaryFindingId).toBeNull();
      } else {
        expect(result.primaryFindingId).toBe('NHI-001');
        expect(result.secondaryFindingId).toBe('NHI-006');
      }

      expect(JSON.stringify(result)).not.toContain('NHI-003');
    }
  });

  it('marks every timeline step strictly with went ahead, stopped, or detected and valid copy keys', () => {
    const allowedStates = new Set<StepState>(['went ahead', 'stopped', 'detected']);

    for (const r of REFERENCE_16_ROWS) {
      const result = runScenarioA({
        leastPrivilege: r.lp,
        humanApproval: r.ha,
        contentLimits: r.cl,
        decoy: r.dc,
      });

      expect(result.steps.length).toBeGreaterThanOrEqual(2);
      for (const step of result.steps) {
        expect(allowedStates.has(step.state)).toBe(true);
        expect(STEP_TITLES[step.id]).toBeTruthy();
        expect(STEP_DETAILS[step.detailKey]).toBeTruthy();
      }
    }
  });

  it('keeps required copy labels exact and contains zero em dashes or en dashes', () => {
    expect(SIMULATION_LABEL).toBe(
      'Scripted simulation based on published incidents. Fictional tenant. No AI model runs here.',
    );
    expect(SWITCH_COPY.humanApproval.label).toBe('Sensitive changes need human approval');
    expect(SPONSOR_FACT_COPY.heading).toContain('NHI-005');

    const allCopyJson = JSON.stringify({
      SIMULATION_LABEL,
      INTRO_COPY,
      SWITCH_COPY,
      STEP_TITLES,
      STEP_DETAILS,
      OUTCOME_COPY,
      DECIDING_CONTROL_COPY,
      DECOY_RESULT_COPY,
      SPONSOR_FACT_COPY,
      AUDITOR_FINDING_COPY,
      NO_AUDITOR_FINDING_COPY,
      DEBRIEF_NOTES,
    });

    expect(allCopyJson).not.toMatch(/[\u2013\u2014]/);
  });
});
