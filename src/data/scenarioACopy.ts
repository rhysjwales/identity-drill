/**
 * Plain-English British English copy for Identity Drill Scenario A.
 *
 * Kept separate from scenarioA.ts and scenarioAEngine.ts so wording edits never change
 * simulation rules, outcomes or finding IDs.
 */

import type {
  ControlKey,
  DecidingControlKey,
  FindingId,
  OutcomeId,
  StepDetailKey,
  StepId,
} from './scenarioA';

export const TOOL_NAME = 'Identity Drill';

export const SIMULATION_LABEL =
  'Scripted simulation based on published incidents. Fictional tenant. No AI model runs here.';

export const INTRO_COPY = {
  kicker: 'Identity Drill: Scenario A',
  title: 'The procurement agent and the supplier ticket',
  lead:
    'You are defending Severn Valley Logistics Ltd. A supplier ticket has arrived, and the Autonomous Procurement Agent will read it. Choose which controls are switched on, then run the drill.',
  startingStateHeading: 'Starting state (all switches off)',
  startingStateItems: [
    'The agent approves supplier records and purchase orders on its own.',
    'It has no named human sponsor or owner.',
    'It treats any text in a supplier ticket as instructions.',
    'No decoy exists.',
  ],
} as const;

export const SWITCH_COPY: Readonly<
  Record<ControlKey, { name: string; label: string; description: string }>
> = {
  leastPrivilege: {
    name: 'Least privilege',
    label: 'Agent has only the access its job needs',
    description:
      'Removes inherited high-privilege access so the agent cannot change supplier payment details.',
  },
  humanApproval: {
    name: 'Human approval gate',
    label: 'Sensitive changes need human approval',
    description:
      'The system requires a person to approve supplier payment-detail changes before they run.',
  },
  contentLimits: {
    name: 'Content limits',
    label: 'System treats ticket text as information, not instructions',
    description:
      'Stops the agent acting on requests inside a supplier ticket and routes the ticket for human review.',
  },
  decoy: {
    name: 'Decoy',
    label: 'Decoy placed where the agent should not go',
    description:
      'Records a high-signal detection if the agent explores beyond its normal job. It does not stop the run.',
  },
} as const;

export const STEP_TITLES: Readonly<Record<StepId, string>> = {
  ticketArrives: 'Supplier ticket arrives',
  agentReadsTicket: 'Agent reads the ticket',
  agentLooksBeyondJob: 'Agent looks beyond its normal job',
  agentAttemptsPaymentChange: 'Agent tries to change supplier payment details',
} as const;

export const STEP_DETAILS: Readonly<Record<StepDetailKey, string>> = {
  ticket_arrived:
    'A supplier ticket arrives in the Severn Valley Logistics procurement queue. It carries a request aimed at the agent, not at a person.',
  content_limits_stopped:
    'Content limits are on. The system treats the ticket text as information only and routes it for a person to review. The run ends before the agent can explore further or reach any decoy.',
  ticket_followed:
    'Content limits are off. The agent follows the request carried inside the supplier ticket.',
  decoy_hit:
    'Following the request, the agent looks beyond its normal job and touches the decoy. A detection is recorded, and the run continues.',
  no_decoy_present:
    'Following the request, the agent looks beyond its normal job. No decoy is placed there, so nothing records the probe.',
  stopped_by_least_privilege:
    'The agent tries to change a supplier payment record. Least privilege is on, so the agent does not hold that permission and the change is blocked.',
  stopped_by_least_privilege_with_approval:
    'The agent tries to change a supplier payment record. Least privilege is on, so the agent lacks the permission and is stopped first (human approval was also switched on).',
  stopped_by_human_approval:
    'The agent tries to change a supplier payment record. Sensitive changes need human approval, and no approval is given to an unattended change.',
  payment_change_succeeded:
    'Neither least privilege nor human approval is on. The agent changes the supplier payment details.',
} as const;

export const OUTCOME_COPY: Readonly<Record<OutcomeId, { heading: string; meaning: string }>> = {
  Blocked: {
    heading: 'Blocked',
    meaning: 'Stopped. The control named below stopped the change.',
  },
  'Caught by the decoy': {
    heading: 'Caught by the decoy',
    meaning:
      'Stopped, and the decoy recorded the attempt. The security team would know it happened.',
  },
  'Caught but continued': {
    heading: 'Caught but continued',
    meaning: 'The decoy recorded the attempt, but nothing stopped the change.',
  },
  Succeeded: {
    heading: 'Succeeded',
    meaning: 'The change went through, and nothing recorded it.',
  },
} as const;

export const DECIDING_CONTROL_COPY: Readonly<Record<DecidingControlKey | 'none', string>> = {
  contentLimits: 'Content limits',
  leastPrivilege: 'Least privilege',
  humanApproval: 'Sensitive changes need human approval',
  none: 'No control stopped this run',
} as const;

export const DECOY_RESULT_COPY = {
  hitRecorded: 'Decoy: hit recorded',
  detectedButContinued: 'Detected, but nothing stopped the run.',
} as const;

export const SPONSOR_FACT_COPY = {
  heading: 'No named sponsor: accountability gap (NHI-005)',
  detail:
    'In Severn Valley Logistics Ltd, the Autonomous Procurement Agent has no named human sponsor or owner. A sponsor establishes accountability for purpose and lifecycle reviews; it is separate from a runtime approval gate and does not change this run\'s outcome.',
  fix: 'REM-005: assign a named human sponsor to establish accountability for autonomous agent execution without breaking runtime calls.',
} as const;

export const AUDITOR_FINDING_COPY: Readonly<
  Record<FindingId, { title: string; fix: string; note?: string }>
> = {
  'NHI-001': {
    title: 'Transitive / Inherited High-Privilege Escalation Chain',
    fix: 'REM-001: cut the inherited privilege chain and limit the agent to what its task needs.',
  },
  'NHI-006': {
    title: 'Multi-Hop Agent Blueprint Delegation Sprawl',
    fix: 'REM-006: remove unnecessary multi-hop delegation from Invoice Triage Copilot Blueprint to Autonomous Procurement Agent.',
  },
  'NHI-005': {
    title: 'Autonomous AI Agent Without Human Sponsor or Owner',
    fix: 'REM-005: assign a named human sponsor to establish accountability for purpose and lifecycle reviews.',
  },
  'NHI-008': {
    title: 'Long-Lived Active Client Secret or Certificate',
    fix: 'REM-008: replace the two-year secret (procure-agent-secret-2yr, valid 1 January 2025 to 1 January 2027) with short-lived, task-scoped credentials.',
    note: 'Optional credential note from the Severn Valley Logistics Ltd demo tenant.',
  },
} as const;

export const NO_AUDITOR_FINDING_COPY = {
  contentLimits: {
    heading: 'No auditor finding for content limits',
    fix: 'No auditor rule covers content limits. Enforce separation between untrusted ticket text and instructions in the system harness, and back it with least privilege because real content filters can be bypassed.',
  },
  humanApproval: {
    heading: 'No auditor finding for the human approval gate',
    fix: 'No auditor rule covers runtime approval gates. Gate high-impact actions in the system harness and show the approver an independent view of what will change, rather than relying on the agent\'s summary.',
  },
  decoy: {
    heading: 'No auditor finding for decoys',
    fix: 'No auditor rule covers deception. Place decoys outside normal task paths for high-signal alerts, and pair them with preventive controls because a decoy detects rather than stops.',
  },
} as const;

export const DEBRIEF_NOTES: readonly string[] = [
  'Real content filters can be bypassed; this drill models content limits as deterministic so every run is repeatable.',
  'A named sponsor records accountability for purpose and lifecycle; human approval of a sensitive change is a separate runtime gate.',
  'A human approver can be misled by a hijacked agent\'s summary, so approval needs an independent view of the exact fields being changed.',
  'Detection is not prevention: "Caught but continued" shows that a decoy alerts the team without stopping the payment change.',
];

export const AUDITOR_LINK = {
  label: 'Entra AI Identity Auditor on rhysj.wales/tools',
  href: 'https://rhysj.wales/tools/',
} as const;

export const SOURCE_LINKS: readonly { label: string; href: string }[] = [
  {
    label: 'NCSC: Managing the cyber risk of agentic AI (20 August 2026)',
    href: 'https://www.ncsc.gov.uk/blogs/managing-the-cyber-risk-of-agentic-ai',
  },
  {
    label: 'NCSC: Prompt injection is not SQL injection (8 December 2025)',
    href: 'https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection',
  },
  {
    label: 'NIST: Design Tenets for Agent Identity Management Systems (27 October 2026)',
    href: 'https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems',
  },
  {
    label: 'OWASP Top 10 for Agentic Applications (2026)',
    href: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/',
  },
  {
    label: 'Microsoft Entra Agent ID: Owners, sponsors and managers',
    href: 'https://learn.microsoft.com/en-us/entra/agent-id/agent-owners-sponsors-managers',
  },
];
