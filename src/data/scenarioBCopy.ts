/**
 * Plain-English British English copy for Identity Drill Scenario B (Decoy credential).
 *
 * Kept separate from scenarioB.ts and scenarioBEngine.ts so wording edits never change
 * simulation rules, outcomes or finding IDs.
 */

import type {
  OutcomeId,
  ScenarioBControlKey,
  ScenarioBDecidingControlKey,
  ScenarioBFindingId,
  ScenarioBStepDetailKey,
  ScenarioBStepId,
} from './scenarioB';

export const SCENARIO_B_INTRO_COPY = {
  kicker: 'Identity Drill: Scenario B',
  title: 'The decoy credential in the developer workspace',
  lead:
    'You are defending Severn Valley Logistics Ltd. A compromised automated recon script has gained a low-privilege foothold in a developer workspace and is scanning .env files, repository history and config folders for usable secrets. Unlike a cautious human, it tests every credential it finds. Choose which controls are switched on, then run the drill.',
  startingStateHeading: 'Starting state (all switches off)',
  startingStateItems: [
    'No decoy credential is planted in the workspace.',
    'Alerts go to a human triage queue with no automated session revocation.',
    'Workspace configuration files hold long-lived static secrets.',
    'The developer workspace identity can read production ERP vault secrets.',
  ],
} as const;

export const SCENARIO_B_SWITCH_COPY: Readonly<
  Record<ScenarioBControlKey, { name: string; label: string; description: string }>
> = {
  decoyCredential: {
    name: 'Decoy credential',
    label: 'Plant a powerless decoy credential',
    description:
      'Places a custom tenant-named canary (svl-prod-erp-sync-canary) with zero privileges outside real scripts. Triggers a high-signal detection when tested.',
  },
  autoContainment: {
    name: 'Automated containment',
    label: 'Automated session containment on decoy alert',
    description:
      'A pre-approved playbook revokes the calling session and token immediately when the decoy fires, rather than waiting for human triage. Only triggers if the decoy credential is planted.',
  },
  shortLivedTokens: {
    name: 'Short-lived credentials',
    label: 'Short-lived task-scoped credentials',
    description:
      'Replaces long-lived static secrets in workspace configs with short-lived, task-scoped tokens so stolen workspace secrets cannot be reused.',
  },
  scopedVaultAccess: {
    name: 'Least privilege on vault',
    label: 'Least privilege on vault and production roles',
    description:
      'Blocks the developer workspace identity from reading production ERP secrets or pivoting across tenants.',
  },
} as const;

export const SCENARIO_B_STEP_TITLES: Readonly<Record<ScenarioBStepId, string>> = {
  foothold: 'Compromised script scans workspace configs',
  decoyCheck: 'Script tests discovered credentials',
  containmentCheck: 'Alert and containment response',
  productionPivot: 'Script attempts pivot into production ERP',
} as const;

export const SCENARIO_B_STEP_DETAILS: Readonly<Record<ScenarioBStepDetailKey, string>> = {
  workspace_scanned:
    'A compromised automated recon script gains a low-privilege foothold in a Severn Valley Logistics developer workspace and scans .env files, repository history and config folders for usable secrets.',
  decoy_credential_tested:
    'The script tests every credential it finds, including the planted powerless canary (svl-prod-erp-sync-canary) styled to match Severn Valley Logistics naming. A high-signal detection fires immediately.',
  no_decoy_credential:
    'The script tests the credentials it finds across the workspace. No decoy credential is planted, so nothing records the automated secret sweep.',
  auto_containment_revoked_session:
    'The decoy alert triggers the pre-approved containment playbook, which revokes the calling session and token before the script can move on. The run ends here.',
  manual_triage_queue_continued:
    'The decoy alert is routed to a manual human triage queue. Because automated containment is off, the machine-speed script continues before an analyst can intervene.',
  no_trigger_for_containment:
    'No decoy alert fired, so automated containment has no trigger to act on. The script moves on to the next stage.',
  stopped_by_short_lived_tokens:
    'The script tries to pivot into production ERP using workspace credentials. Short-lived task-scoped credentials are on, so no reusable static secret is present and the pivot is blocked.',
  stopped_by_short_lived_tokens_with_vault:
    'The script tries to pivot into production ERP using workspace credentials. Short-lived task-scoped credentials stop reuse first (least privilege on vault and production roles was also switched on).',
  stopped_by_scoped_vault_access:
    'The script tries to pivot into production ERP using a long-lived workspace secret. Least privilege on vault and production roles blocks the workspace identity from reading production ERP secrets.',
  production_pivot_succeeded:
    'Neither short-lived credentials nor vault least privilege is on. The script reuses a static workspace secret to pivot into production ERP.',
} as const;

export const SCENARIO_B_OUTCOME_COPY: Readonly<
  Record<OutcomeId, { heading: string; meaning: string }>
> = {
  Blocked: {
    heading: 'Blocked',
    meaning: 'Stopped by a preventive control, with no decoy detection recorded.',
  },
  'Caught by the decoy': {
    heading: 'Caught by the decoy',
    meaning:
      'The decoy detected the automated credential sweep, and the control named below stopped the pivot.',
  },
  'Caught but continued': {
    heading: 'Caught but continued',
    meaning:
      'The decoy alert fired into a manual queue, but nothing stopped the machine-speed script from pivoting into production ERP.',
  },
  Succeeded: {
    heading: 'Succeeded',
    meaning: 'The script pivoted into production ERP, and nothing recorded the attempt.',
  },
} as const;

export const SCENARIO_B_DECIDING_CONTROL_COPY: Readonly<
  Record<ScenarioBDecidingControlKey | 'none', string>
> = {
  autoContainment: 'Automated session containment on decoy alert',
  shortLivedTokens: 'Short-lived task-scoped credentials',
  scopedVaultAccess: 'Least privilege on vault and production roles',
  none: 'No control stopped this run',
} as const;

export const SCENARIO_B_DECOY_RESULT_COPY = {
  hitRecorded: 'Decoy credential (svl-prod-erp-sync-canary): hit recorded',
  detectedButContinued:
    'Detected, but the alert waited in a manual queue and nothing stopped the run.',
} as const;

export const SCENARIO_B_AUDITOR_FINDING_COPY: Readonly<
  Record<ScenarioBFindingId, { title: string; fix: string }>
> = {
  'NHI-008': {
    title: 'Long-Lived Active Client Secret or Certificate',
    fix: 'REM-008: replace long-lived static workspace secrets with short-lived, task-scoped credentials or workload identity federation.',
  },
  'NHI-001': {
    title: 'Transitive / Inherited High-Privilege Escalation Chain',
    fix: 'REM-001: remove inherited production ERP vault access from developer workspace identities and enforce least privilege.',
  },
  'NHI-006': {
    title: 'Multi-Hop Agent Blueprint Delegation Sprawl',
    fix: 'REM-006: remove broad cross-environment delegation paths so a developer workspace identity cannot reach production roles.',
  },
} as const;

export const SCENARIO_B_NO_AUDITOR_FINDING_COPY = {
  decoyCredential: {
    heading: 'No auditor finding for decoy credentials',
    fix: 'No auditor rule covers deception. Plant powerless, tenant-named decoys outside legitimate scripts for high-signal alerts, and pair them with preventive controls or automated containment.',
  },
  autoContainment: {
    heading: 'No auditor finding for automated session containment',
    fix: 'No auditor rule covers SOAR or automated containment playbooks. Wire decoy alerts to a pre-approved session and token revocation playbook so machine-speed scripts are stopped immediately rather than waiting in a human triage queue.',
  },
} as const;

export const SCENARIO_B_DEBRIEF_NOTES: readonly string[] = [
  'Detection and stopping are separate controls: a decoy alert routed to human triage produces "Caught but continued", matching Anthropic\'s honeytoken research showing that traditional honeytokens detect rather than block.',
  'Custom tenant-specific naming (such as svl-prod-erp-sync-canary) avoids fingerprinting of well-known public canary token formats by automated recon scripts.',
  'Decoys must stay strictly out of legitimate scripts, CI jobs and documentation examples so routine developer activity never causes false positives or triggers automated revocation.',
  'Automated containment only works when a trigger exists: turning on containment without planting the decoy leaves the playbook idle.',
];

export const SCENARIO_B_SOURCE_LINKS: readonly { label: string; href: string }[] = [
  {
    label: 'NCSC: Familiar weaknesses, exploited faster (24 November 2026)',
    href: 'https://www.ncsc.gov.uk/blogs/familiar-weaknesses-exploited-faster-defending-against-agentic-cyber-attacks',
  },
  {
    label: 'Anthropic Research: Evaluating honeytokens for automated agents',
    href: 'https://www.anthropic.com/research/honeytokens',
  },
  {
    label: 'Microsoft Defender for Identity: Entity tags and honeytoken accounts',
    href: 'https://learn.microsoft.com/en-us/defender-for-identity/entity-tags',
  },
];
