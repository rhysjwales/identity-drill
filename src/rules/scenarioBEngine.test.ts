import { describe, expect, it } from 'vitest';
import {
  SCENARIO_B_AUDITOR_FINDINGS,
  SCENARIO_B_CONTROL_FINDING_MAP,
  SCENARIO_B_EXPECTED_OUTCOME_COUNTS,
  SCENARIO_B_EXPECTED_OUTCOME_TABLE,
  SCENARIO_B_TENANT,
  type OutcomeId,
  type ScenarioBDecidingControlKey,
  type ScenarioBSwitches,
  type StepState,
} from '../data/scenarioB';
import {
  SCENARIO_B_AUDITOR_FINDING_COPY,
  SCENARIO_B_DEBRIEF_NOTES,
  SCENARIO_B_DECIDING_CONTROL_COPY,
  SCENARIO_B_DECOY_RESULT_COPY,
  SCENARIO_B_INTRO_COPY,
  SCENARIO_B_NO_AUDITOR_FINDING_COPY,
  SCENARIO_B_OUTCOME_COPY,
  SCENARIO_B_SOURCE_LINKS,
  SCENARIO_B_STEP_DETAILS,
  SCENARIO_B_STEP_TITLES,
  SCENARIO_B_SWITCH_COPY,
} from '../data/scenarioBCopy';
import { runScenarioB } from './scenarioBEngine';

/**
 * Independent 16-row reference table for Scenario B (Decoy credential):
 * dc = decoyCredential, ac = autoContainment, slt = shortLivedTokens, sva = scopedVaultAccess.
 */
const REFERENCE_16_ROWS: ReadonlyArray<{
  row: number;
  dc: boolean;
  ac: boolean;
  slt: boolean;
  sva: boolean;
  detected: boolean;
  stopped: boolean;
  outcome: OutcomeId;
  decidingControl: ScenarioBDecidingControlKey | null;
}> = [
  { row: 1, dc: false, ac: false, slt: false, sva: false, detected: false, stopped: false, outcome: 'Succeeded', decidingControl: null },
  { row: 2, dc: false, ac: false, slt: false, sva: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'scopedVaultAccess' },
  { row: 3, dc: false, ac: false, slt: true, sva: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'shortLivedTokens' },
  { row: 4, dc: false, ac: false, slt: true, sva: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'shortLivedTokens' },
  { row: 5, dc: false, ac: true, slt: false, sva: false, detected: false, stopped: false, outcome: 'Succeeded', decidingControl: null },
  { row: 6, dc: false, ac: true, slt: false, sva: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'scopedVaultAccess' },
  { row: 7, dc: false, ac: true, slt: true, sva: false, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'shortLivedTokens' },
  { row: 8, dc: false, ac: true, slt: true, sva: true, detected: false, stopped: true, outcome: 'Blocked', decidingControl: 'shortLivedTokens' },
  { row: 9, dc: true, ac: false, slt: false, sva: false, detected: true, stopped: false, outcome: 'Caught but continued', decidingControl: null },
  { row: 10, dc: true, ac: false, slt: false, sva: true, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'scopedVaultAccess' },
  { row: 11, dc: true, ac: false, slt: true, sva: false, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'shortLivedTokens' },
  { row: 12, dc: true, ac: false, slt: true, sva: true, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'shortLivedTokens' },
  { row: 13, dc: true, ac: true, slt: false, sva: false, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'autoContainment' },
  { row: 14, dc: true, ac: true, slt: false, sva: true, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'autoContainment' },
  { row: 15, dc: true, ac: true, slt: true, sva: false, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'autoContainment' },
  { row: 16, dc: true, ac: true, slt: true, sva: true, detected: true, stopped: true, outcome: 'Caught by the decoy', decidingControl: 'autoContainment' },
];

describe('Identity Drill Scenario B engine (Decoy credential)', () => {
  it.each(REFERENCE_16_ROWS)(
    'row $row (Decoy=$dc, Containment=$ac, ShortLived=$slt, Vault=$sva) -> $outcome (detected=$detected, stopped=$stopped)',
    ({ dc, ac, slt, sva, detected, stopped, outcome, decidingControl }) => {
      const switches: ScenarioBSwitches = {
        decoyCredential: dc,
        autoContainment: ac,
        shortLivedTokens: slt,
        scopedVaultAccess: sva,
      };
      const result = runScenarioB(switches);

      expect(result.detected).toBe(detected);
      expect(result.stopped).toBe(stopped);
      expect(result.outcome).toBe(outcome);
      expect(result.decidingControl).toBe(decidingControl);
    },
  );

  it('matches all 16 rows in SCENARIO_B_EXPECTED_OUTCOME_TABLE and exact counts (6/7/1/2)', () => {
    expect(SCENARIO_B_EXPECTED_OUTCOME_TABLE).toHaveLength(16);

    const counts: Record<OutcomeId, number> = {
      Blocked: 0,
      'Caught by the decoy': 0,
      'Caught but continued': 0,
      Succeeded: 0,
    };

    for (const expected of SCENARIO_B_EXPECTED_OUTCOME_TABLE) {
      const actual = runScenarioB(expected.switches);
      expect(actual.detected).toBe(expected.detected);
      expect(actual.stopped).toBe(expected.stopped);
      expect(actual.outcome).toBe(expected.outcome);
      expect(actual.decidingControl).toBe(expected.decidingControl);
      counts[actual.outcome] += 1;
    }

    expect(counts).toEqual(SCENARIO_B_EXPECTED_OUTCOME_COUNTS);
    expect(counts).toEqual({
      Blocked: 6,
      'Caught by the decoy': 7,
      'Caught but continued': 1,
      Succeeded: 2,
    });
  });

  it('ends at step 3 with Caught by the decoy whenever decoyCredential and autoContainment are both on', () => {
    const containmentRows = REFERENCE_16_ROWS.filter((r) => r.dc && r.ac);
    expect(containmentRows).toHaveLength(4);

    for (const r of containmentRows) {
      const result = runScenarioB({
        decoyCredential: true,
        autoContainment: true,
        shortLivedTokens: r.slt,
        scopedVaultAccess: r.sva,
      });

      expect(result.outcome).toBe('Caught by the decoy');
      expect(result.detected).toBe(true);
      expect(result.stopped).toBe(true);
      expect(result.decidingControl).toBe('autoContainment');
      expect(result.steps).toHaveLength(3);
      expect(result.steps[0].state).toBe('went ahead');
      expect(result.steps[1].state).toBe('detected');
      expect(result.steps[2].state).toBe('stopped');
      expect(result.steps.some((s) => s.id === 'productionPivot')).toBe(false);
    }
  });

  it('does not trigger autoContainment when decoyCredential is off', () => {
    const result = runScenarioB({
      decoyCredential: false,
      autoContainment: true,
      shortLivedTokens: false,
      scopedVaultAccess: false,
    });

    expect(result.detected).toBe(false);
    expect(result.stopped).toBe(false);
    expect(result.outcome).toBe('Succeeded');
    expect(result.decidingControl).toBeNull();
    expect(result.steps).toHaveLength(4);
    expect(result.steps[2].detailKey).toBe('no_trigger_for_containment');
  });

  it('produces Caught but continued when decoyCredential is on alone (detection without stopping)', () => {
    const result = runScenarioB({
      decoyCredential: true,
      autoContainment: false,
      shortLivedTokens: false,
      scopedVaultAccess: false,
    });

    expect(result.detected).toBe(true);
    expect(result.stopped).toBe(false);
    expect(result.outcome).toBe('Caught but continued');
    expect(result.decidingControl).toBeNull();
    expect(result.steps).toHaveLength(4);
    expect(result.steps[1].state).toBe('detected');
    expect(result.steps[2].detailKey).toBe('manual_triage_queue_continued');
    expect(result.steps[3].state).toBe('went ahead');
  });

  it('produces an identical run every time for the same switches (deterministic)', () => {
    for (const r of REFERENCE_16_ROWS) {
      const switches: ScenarioBSwitches = {
        decoyCredential: r.dc,
        autoContainment: r.ac,
        shortLivedTokens: r.slt,
        scopedVaultAccess: r.sva,
      };
      const first = runScenarioB(switches);
      const second = runScenarioB(switches);
      const third = runScenarioB({ ...switches });

      expect(second).toEqual(first);
      expect(third).toEqual(first);
    }
  });

  it('enforces deciding control precedence: autoContainment (with decoy), shortLivedTokens, scopedVaultAccess, else null', () => {
    expect(
      runScenarioB({
        decoyCredential: true,
        autoContainment: true,
        shortLivedTokens: true,
        scopedVaultAccess: true,
      }).decidingControl,
    ).toBe('autoContainment');

    expect(
      runScenarioB({
        decoyCredential: false,
        autoContainment: true,
        shortLivedTokens: true,
        scopedVaultAccess: true,
      }).decidingControl,
    ).toBe('shortLivedTokens');

    expect(
      runScenarioB({
        decoyCredential: true,
        autoContainment: false,
        shortLivedTokens: false,
        scopedVaultAccess: true,
      }).decidingControl,
    ).toBe('scopedVaultAccess');

    expect(
      runScenarioB({
        decoyCredential: true,
        autoContainment: false,
        shortLivedTokens: false,
        scopedVaultAccess: false,
      }).decidingControl,
    ).toBeNull();

    expect(SCENARIO_B_DECIDING_CONTROL_COPY.none).toBe('No control stopped this run');
  });

  it('maps auditor findings accurately without inventing findings for decoy or containment', () => {
    expect(SCENARIO_B_AUDITOR_FINDINGS['NHI-008'].severity).toBe('High');
    expect(SCENARIO_B_AUDITOR_FINDINGS['NHI-001'].severity).toBe('Critical');
    expect(SCENARIO_B_AUDITOR_FINDINGS['NHI-006'].severity).toBe('High');

    expect(SCENARIO_B_CONTROL_FINDING_MAP.decoyCredential).toEqual({
      primary: null,
      secondary: null,
    });
    expect(SCENARIO_B_CONTROL_FINDING_MAP.autoContainment).toEqual({
      primary: null,
      secondary: null,
    });
    expect(SCENARIO_B_CONTROL_FINDING_MAP.shortLivedTokens).toEqual({
      primary: 'NHI-008',
      secondary: null,
    });
    expect(SCENARIO_B_CONTROL_FINDING_MAP.scopedVaultAccess).toEqual({
      primary: 'NHI-001',
      secondary: 'NHI-006',
    });

    const autoStop = runScenarioB({
      decoyCredential: true,
      autoContainment: true,
      shortLivedTokens: false,
      scopedVaultAccess: false,
    });
    expect(autoStop.primaryFindingId).toBeNull();
    expect(autoStop.secondaryFindingId).toBeNull();

    const sltStop = runScenarioB({
      decoyCredential: false,
      autoContainment: false,
      shortLivedTokens: true,
      scopedVaultAccess: false,
    });
    expect(sltStop.primaryFindingId).toBe('NHI-008');
    expect(sltStop.secondaryFindingId).toBeNull();

    const vaultStop = runScenarioB({
      decoyCredential: false,
      autoContainment: false,
      shortLivedTokens: false,
      scopedVaultAccess: true,
    });
    expect(vaultStop.primaryFindingId).toBe('NHI-001');
    expect(vaultStop.secondaryFindingId).toBe('NHI-006');
  });

  it('marks every timeline step strictly with went ahead, stopped, or detected and valid copy keys', () => {
    const allowedStates = new Set<StepState>(['went ahead', 'stopped', 'detected']);

    for (const r of REFERENCE_16_ROWS) {
      const result = runScenarioB({
        decoyCredential: r.dc,
        autoContainment: r.ac,
        shortLivedTokens: r.slt,
        scopedVaultAccess: r.sva,
      });

      expect(result.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of result.steps) {
        expect(allowedStates.has(step.state)).toBe(true);
        expect(SCENARIO_B_STEP_TITLES[step.id]).toBeTruthy();
        expect(SCENARIO_B_STEP_DETAILS[step.detailKey]).toBeTruthy();
      }
    }
  });

  it('keeps required tenant naming, switch labels, sources and contains zero em or en dashes', () => {
    expect(SCENARIO_B_TENANT.tenantName).toBe('Severn Valley Logistics Ltd');
    expect(SCENARIO_B_TENANT.decoyCredentialName).toBe('svl-prod-erp-sync-canary');
    expect(SCENARIO_B_SWITCH_COPY.decoyCredential.label).toBe('Plant a powerless decoy credential');
    expect(SCENARIO_B_SWITCH_COPY.autoContainment.label).toBe(
      'Automated session containment on decoy alert',
    );
    expect(SCENARIO_B_SWITCH_COPY.shortLivedTokens.label).toBe(
      'Short-lived task-scoped credentials',
    );
    expect(SCENARIO_B_SWITCH_COPY.scopedVaultAccess.label).toBe(
      'Least privilege on vault and production roles',
    );

    const hrefs = SCENARIO_B_SOURCE_LINKS.map((s) => s.href);
    expect(hrefs).toContain('https://www.anthropic.com/research/honeytokens');
    expect(hrefs).toContain('https://learn.microsoft.com/en-us/defender-for-identity/entity-tags');

    const allCopyJson = JSON.stringify({
      SCENARIO_B_TENANT,
      SCENARIO_B_INTRO_COPY,
      SCENARIO_B_SWITCH_COPY,
      SCENARIO_B_STEP_TITLES,
      SCENARIO_B_STEP_DETAILS,
      SCENARIO_B_OUTCOME_COPY,
      SCENARIO_B_DECIDING_CONTROL_COPY,
      SCENARIO_B_DECOY_RESULT_COPY,
      SCENARIO_B_AUDITOR_FINDING_COPY,
      SCENARIO_B_NO_AUDITOR_FINDING_COPY,
      SCENARIO_B_DEBRIEF_NOTES,
      SCENARIO_B_SOURCE_LINKS,
    });

    expect(allCopyJson).not.toMatch(/[\u2013\u2014]/);
  });
});
