# Identity Drill



> **Flagship hub:** Try the interactive cyber defence game, Identity Drill and offline Audit Workbench in [Agent Gate Practice mode (Identity Drill)](https://rhysj.wales/tools/agent-gate/?mode=drill) on [rhysj.wales](https://rhysj.wales/tools/agent-gate/).

Identity Drill is a browser exercise where you switch security controls on and off, then see what happens in three identity and access management (IAM) scenarios. All three take place at a fictional company, Severn Valley Logistics Ltd.

[**Play it**](https://rhysj.wales/tools/identity-drill/) | [Read the case study](https://rhysj.wales/tools/identity-drill/case-study/) | [More of my work on rhysj.wales](https://rhysj.wales)

![Identity Drill showing sample data](docs/screenshot.png)

There are three scenarios:

- **Scenario A: Poisoned ticket** (Autonomous Procurement Agent `bp-procure-002` reading a supplier ticket with a hidden request aimed at the agent).
- **Scenario B: Decoy credential** (a compromised automated recon script scanning a developer workspace and testing a planted powerless canary `svl-prod-erp-sync-canary`).
- **Scenario C: Helpdesk reset** (short opener where an impersonator phones the IT helpdesk with scraped details and urgency pressure, pointing to the Helpdesk Reset Guard in the Entra AI Identity Auditor).

The scenarios are scripted and based on published incidents. No AI model runs here.

## Why it matters

A control can stop an attack, detect it, or do neither. The drill shows the difference using a malicious support ticket read by an AI agent, a planted decoy credential and a fake call to the IT helpdesk.

## What this project shows

IAM controls for staff and AI agents, modelling scenarios as tested rules in React and TypeScript, and building a browser app that keeps everything on the visitor's device.

## Quick start

```bash
git clone https://github.com/rhysjwales/identity-drill.git
cd identity-drill
npm ci
npm test
npm run dev
```

The included sample data is fictional. No real people, companies or access records are used in the samples.

## Status

This is the standalone source for Identity Drill, with Scenarios A, B and C. The website copy on `rhysj.wales` is kept separately.

## Technical guarantees

- Static Vite + TypeScript app configured with `base: './'`.
- Strict Content Security Policy (`default-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self';`).
- No network calls, no browser storage, and no AI model at runtime.
- Scenario rules, expected outcome tables, tenant identifiers and copied auditor finding IDs live in `src/data/scenarioA.ts`, `src/data/scenarioB.ts`, `src/data/scenarioC.ts` and `src/rules/scenario*Engine.ts`, strictly separate from plain-English British English copy in `src/data/scenario*Copy.ts`.
- Follows the shared `rhysj.wales` visual tokens (`src/shell/tokens.css`), light and dark via `prefers-color-scheme`, and a single-column phone-first layout checked at 390 px with keyboard-accessible scenario tabs.

## Scenarios and expected outcome counts

### Scenario A: Poisoned ticket (Option 1 sponsor decision)

Official guidance from Microsoft Entra Agent ID, the NCSC (20 August 2026) and NIST treats a named human sponsor (accountability for purpose and lifecycle) as separate from a runtime human approval gate for sensitive actions.

Scenario A uses **Option 1** from the master collation:

1. Four switches (16 combinations):
   - Least privilege (`Agent has only the access its job needs`)
   - Human approval gate (`Sensitive changes need human approval`, not a named-sponsor switch)
   - Content limits (`System treats ticket text as information, not instructions`)
   - Decoy (`Decoy placed where the agent should not go`)
2. The missing named sponsor is shown on every Scenario A result card as a tenant fact (`No named sponsor: accountability gap (NHI-005)`), linked to `REM-005`. It does not change any run outcome.
3. Exact 16-row outcome counts: **Blocked 11**, **Caught by the decoy 3**, **Caught but continued 1**, **Succeeded 1**.
4. Deciding control precedence: content limits, then least privilege, then the approval gate, else `No control stopped this run`.
5. Copied auditor finding IDs (no auditor code imported): `NHI-001` (secondary `NHI-006`) for least privilege, `NHI-005` for the sponsor accountability fact, and optional credential note `NHI-008`. Content limits, human approval and decoys have no auditor finding ID, and `NHI-003` is not used.

### Scenario B: Decoy credential

Shows detection separately from stopping against a compromised automated recon script scanning workspace `.env` files, repository history and config folders.

1. Four switches (16 combinations):
   - `Plant a powerless decoy credential` (`svl-prod-erp-sync-canary`, custom tenant-named canary with zero privileges kept out of real scripts)
   - `Automated session containment on decoy alert` (pre-approved playbook revoking the session and token immediately; triggers only if the decoy is planted)
   - `Short-lived task-scoped credentials`
   - `Least privilege on vault and production roles`
2. Exact 16-row outcome counts: **Blocked 6**, **Caught by the decoy 7**, **Caught but continued 1**, **Succeeded 2**.
3. Deciding control precedence: automated session containment (when decoy is also on), then short-lived task-scoped credentials, then least privilege on vault and production roles, else `No control stopped this run`.
4. Copied auditor finding IDs: `NHI-008` (High) for short-lived credentials; `NHI-001` (Critical, secondary `NHI-006` High) for vault and production least privilege. Decoy credentials and automated containment have no auditor finding ID.

### Scenario C: Helpdesk reset (short opener)

Models a phone social-engineering attempt against the IT helpdesk using publicly scraped details (job title, manager name, start date) and morning dispatch urgency.

1. Three switches (8 combinations):
   - `Out-of-band callback to directory number`
   - `Privileged reset gate (Entra Verified ID and FIDO2)`
   - `Risky sign-in alerting (alert only, no auto-revoke)`
2. Exact 8-row outcome counts: **Blocked 6**, **Caught by the decoy 0**, **Caught but continued 1**, **Succeeded 1**.
3. Deciding control precedence: out-of-band callback, then privileged reset gate, else `No control stopped this run`.
4. No NHI finding IDs are invented for helpdesk social engineering; result cards point to the **Helpdesk Reset Guard** inside the Entra AI Identity Auditor (`https://rhysj.wales/tools/entra-auditor/`).

## Run locally

```bash
npm install
npm run dev
```

Run the test suite (checks all 16 rows of Scenario A, all 16 rows of Scenario B, and all 8 rows of Scenario C, plus determinism, precedence, finding mappings and dash checks):

```bash
npm test
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```
