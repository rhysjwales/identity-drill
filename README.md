# Identity Drill (Scenario A)

Identity Drill is the first slice of a static, browser-only portfolio exercise for identity and access management (IAM) controls on AI agents. It covers **Scenario A only**: the Autonomous Procurement Agent (`bp-procure-002`) in the fictional **Severn Valley Logistics Ltd** tenant reading a supplier ticket that carries a hidden request aimed at the agent.

Scripted simulation based on published incidents. Fictional tenant. No AI model runs here.

## Status

This project is **not published**. It is not deployed, not linked from `rhysj.wales`, and has no configured git remote.

## Technical guarantees

- Static Vite + TypeScript app configured with `base: './'`.
- Strict Content Security Policy (`default-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self';`).
- No network calls, no browser storage, and no AI model at runtime.
- Rules, expected outcomes, tenant identifiers and auditor finding IDs live in `src/data/scenarioA.ts` and `src/rules/scenarioAEngine.ts`, separate from plain-English copy in `src/data/scenarioACopy.ts`.
- Follows the shared `rhysj.wales` visual tokens (`src/shell/tokens.css`), light and dark via `prefers-color-scheme`, and a single-column phone-first layout checked at 390 px.

## Option 1 sponsor decision

Official guidance from Microsoft Entra Agent ID, the NCSC (20 August 2026) and NIST treats a named human sponsor (accountability for purpose and lifecycle) as separate from a runtime human approval gate for sensitive actions.

This build uses **Option 1** from the master collation:

1. The four switches are:
   - Least privilege (`Agent has only the access its job needs`)
   - Human approval gate (`Sensitive changes need human approval`, not a named-sponsor switch)
   - Content limits (`System treats ticket text as information, not instructions`)
   - Decoy (`Decoy placed where the agent should not go`)
2. The missing named sponsor is shown on every result card as a tenant fact (`No named sponsor: accountability gap (NHI-005)`), linked to `REM-005`. It does not change any run outcome.
3. Outcome counts across all 16 switch combinations stay at: **Blocked 11**, **Caught by the decoy 3**, **Caught but continued 1**, **Succeeded 1**.
4. `detected` and `stopped` are tracked as separate flags. Turning content limits on ends the run at step 2 before the decoy step, so those rows are always **Blocked** with no detection.
5. Deciding control precedence is: content limits, then least privilege, then the approval gate. If nothing stopped the run, the card states `No control stopped this run`.
6. Auditor findings are copied as data (no code imported from the auditor): `NHI-001` (secondary `NHI-006`) for least privilege, `NHI-005` for the sponsor accountability fact, and optional credential note `NHI-008`. Content limits, human approval and decoys have no auditor finding ID, and `NHI-003` is not used.

## Run locally

```bash
npm install
npm run dev
```

Run the test suite (checks all 16 combinations, content-limits behaviour, determinism and finding mappings):

```bash
npm test
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```
