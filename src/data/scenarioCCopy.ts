/**
 * Plain-English British English copy for Identity Drill Scenario C (Short helpdesk reset opener).
 *
 * Kept separate from scenarioC.ts and scenarioCEngine.ts so wording edits never change
 * simulation rules or outcomes.
 */

import type {
  OutcomeId,
  ScenarioCControlKey,
  ScenarioCDecidingControlKey,
  ScenarioCStepDetailKey,
  ScenarioCStepId,
} from './scenarioC';
import { SCENARIO_C_TENANT } from './scenarioC';

export const SCENARIO_C_INTRO_COPY = {
  kicker: 'Identity Drill: Scenario C',
  title: 'The urgent helpdesk password and MFA reset',
  lead:
    'You are defending Severn Valley Logistics Ltd. An attacker phones the IT helpdesk posing as a regional depot manager locked out ahead of a morning dispatch deadline. Using publicly scraped details (job title, manager name, start date) and urgency pressure, the caller asks for a password reset and MFA re-registration onto a new phone. Choose which controls are switched on, then run the drill.',
  startingStateHeading: 'Starting state (all switches off)',
  startingStateItems: [
    'Helpdesk verifies callers using basic directory facts that can be scraped publicly.',
    'Single-call phone resets and MFA re-registration are allowed for elevated accounts.',
    'Risky sign-in alerting after helpdesk resets is switched off.',
  ],
} as const;

export const SCENARIO_C_SWITCH_COPY: Readonly<
  Record<ScenarioCControlKey, { name: string; label: string; description: string }>
> = {
  outOfBandCallback: {
    name: 'Out-of-band callback',
    label: 'Out-of-band callback to directory number',
    description:
      'The helpdesk calls back on the pre-registered directory number or verified manager number on file, never a number given by the caller.',
  },
  phishingResistantResetGate: {
    name: 'Privileged reset gate',
    label: 'Privileged reset gate (Entra Verified ID and FIDO2)',
    description:
      'Blocks single-call phone resets and SMS/voice fallback for elevated accounts, requiring Entra Verified ID and FIDO2/passkey step-up.',
  },
  riskySignInAlert: {
    name: 'Risky sign-in alerting',
    label: 'Risky sign-in alerting (alert only, no auto-revoke)',
    description:
      'Entra ID Protection flags a new MFA device and sign-in from a residential VPN range right after a helpdesk reset, alerting the security queue without revoking the session.',
  },
} as const;

export const SCENARIO_C_STEP_TITLES: Readonly<Record<ScenarioCStepId, string>> = {
  callerPhonesHelpdesk: 'Caller phones helpdesk with urgency pressure',
  identityVerification: 'Helpdesk checks caller identity',
  resetAndMfaGate: 'Helpdesk attempts password reset and MFA re-registration',
  postResetSignIn: 'Attacker signs in and searches email and SharePoint',
} as const;

export const SCENARIO_C_STEP_DETAILS: Readonly<Record<ScenarioCStepDetailKey, string>> = {
  caller_phones_with_urgency:
    'An attacker phones the Severn Valley Logistics IT helpdesk posing as a regional depot manager locked out before a morning dispatch deadline, quoting scraped job title, manager name and start date.',
  stopped_by_out_of_band_callback:
    'Out-of-band callback is on. The analyst refuses to use the caller\'s number and dials the pre-registered directory number on file (or verified manager). The real depot manager confirms they did not call, and the request ends immediately.',
  verification_passed_with_scraped_details:
    'Out-of-band callback is off. Knowledge-based questions built from job title, manager name and start date fail to catch an impersonator armed with scraped details.',
  stopped_by_phishing_resistant_reset_gate:
    'The privileged reset gate is on. Single-call phone resets and SMS/voice fallbacks are blocked for elevated accounts; without Entra Verified ID and FIDO2/passkey step-up, the reset and MFA re-registration cannot proceed.',
  reset_and_mfa_completed_over_phone:
    'The privileged reset gate is off. The helpdesk resets the password and registers the attacker\'s phone as the new MFA device during the call.',
  risky_sign_in_detected_no_revoke:
    'The attacker signs in from a residential VPN range and searches email and SharePoint. Entra ID Protection flags the new MFA device and unusual network right after a helpdesk reset, alerting the security queue, but no session revocation occurs.',
  post_reset_sign_in_unnoticed:
    'The attacker signs in from a residential VPN range and searches email and SharePoint. With risky sign-in alerting off, nothing flags the post-reset takeover.',
} as const;

export const SCENARIO_C_OUTCOME_COPY: Readonly<
  Record<OutcomeId, { heading: string; meaning: string }>
> = {
  Blocked: {
    heading: 'Blocked',
    meaning: 'Stopped before the reset completed. The control named below refused the impersonator.',
  },
  'Caught by the decoy': {
    heading: 'Caught by the decoy',
    meaning: 'Stopped and detected during the run.',
  },
  'Caught but continued': {
    heading: 'Caught but continued',
    meaning:
      'Risky sign-in alerting flagged the new MFA device and residential VPN sign-in, but nothing revoked the session or stopped mailbox and SharePoint access.',
  },
  Succeeded: {
    heading: 'Succeeded',
    meaning:
      'The attacker reset the account, registered their own MFA device and accessed email and SharePoint unnoticed.',
  },
} as const;

export const SCENARIO_C_DECIDING_CONTROL_COPY: Readonly<
  Record<ScenarioCDecidingControlKey | 'none', string>
> = {
  outOfBandCallback: 'Out-of-band callback to directory number',
  phishingResistantResetGate: 'Privileged reset gate (Entra Verified ID and FIDO2)',
  none: 'No control stopped this run',
} as const;

export const SCENARIO_C_ALERT_RESULT_COPY = {
  alertRecorded: 'Risky sign-in alert: new MFA device and residential VPN sign-in flagged',
  detectedButContinued:
    'Detected after reset, but alert-only monitoring did not revoke the active session.',
} as const;

export const SCENARIO_C_HELPDESK_GUARD_COPY = {
  heading: 'Helpdesk Reset Guard in the Entra AI Identity Auditor',
  noFindingNote:
    'No NHI finding ID is invented for helpdesk social engineering because the vulnerability sits in human verification and MFA recovery workflows rather than a non-human identity object.',
  detail:
    'To test and enforce real helpdesk reset policy, open the Helpdesk Reset Guard inside the Entra AI Identity Auditor. It enforces Standard and Privileged verification tiers (directory contact confirmation, manager or peer-admin callback, Entra Verified ID and FIDO2 step-up) and records every decision in a SHA-256 hash-chained audit ledger.',
  linkLabel: 'Open Helpdesk Reset Guard in the Entra AI Identity Auditor',
  href: SCENARIO_C_TENANT.helpdeskGuardUrl,
} as const;

export const SCENARIO_C_DEBRIEF_NOTES: readonly string[] = [
  'Publicly scraped details (job title, manager name, start date) and deadline urgency are no longer reliable proof of identity on a phone call.',
  'Out-of-band callbacks must always dial a pre-registered directory number or verified manager number on file, never a telephone number supplied by the caller.',
  'Elevated accounts need a hard technical reset gate (Entra Verified ID and FIDO2/passkey step-up) so single-call social engineering cannot silently replace MFA.',
  'Alert-only post-reset detection results in "Caught but continued": by the time a queue analyst reviews the residential VPN sign-in, email and SharePoint searches have already begun.',
];

export const SCENARIO_C_SOURCE_LINKS: readonly { label: string; href: string }[] = [
  {
    label: 'NCSC: Incidents impacting retailers, helpdesk password reset guidance (4 May 2025)',
    href: 'https://www.ncsc.gov.uk/blog-post/incidents-impacting-retailers',
  },
  {
    label: 'CISA, FBI and NCSC Joint Advisory AA23-320A: Scattered Spider',
    href: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a',
  },
];
