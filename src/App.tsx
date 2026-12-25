import { useRef, useState } from 'react';
import { AppShell } from './shell/AppShell';
import {
  AUDITOR_FINDINGS,
  CONTROL_ORDER,
  DEFAULT_SWITCHES,
  SCENARIO_A_TENANT,
  type ControlKey,
  type ControlSwitches,
  type FindingId,
  type OutcomeId,
  type Severity,
  type StepState,
} from './data/scenarioA';
import {
  AUDITOR_FINDING_COPY,
  AUDITOR_LINK,
  DEBRIEF_NOTES,
  DECIDING_CONTROL_COPY,
  DECOY_RESULT_COPY,
  INTRO_COPY,
  NO_AUDITOR_FINDING_COPY,
  OUTCOME_COPY,
  SIMULATION_LABEL,
  SOURCE_LINKS,
  SPONSOR_FACT_COPY,
  STEP_DETAILS,
  STEP_TITLES,
  SWITCH_COPY,
  TOOL_NAME,
} from './data/scenarioACopy';
import { runScenarioA, type DrillRunResult } from './rules/scenarioAEngine';
import './drill.css';

function switchesEqual(a: ControlSwitches, b: ControlSwitches): boolean {
  return (
    a.leastPrivilege === b.leastPrivilege &&
    a.humanApproval === b.humanApproval &&
    a.contentLimits === b.contentLimits &&
    a.decoy === b.decoy
  );
}

function outcomeTone(outcome: OutcomeId): 'ok' | 'warn' | 'danger' {
  switch (outcome) {
    case 'Blocked':
    case 'Caught by the decoy':
      return 'ok';
    case 'Caught but continued':
      return 'warn';
    case 'Succeeded':
      return 'danger';
  }
}

function stepStateChipClass(state: StepState): string {
  switch (state) {
    case 'stopped':
      return 'chip chip-ok';
    case 'detected':
      return 'chip chip-warn';
    case 'went ahead':
      return 'chip chip-neutral';
  }
}

function stepItemClass(state: StepState): string {
  switch (state) {
    case 'stopped':
      return 'timeline-item timeline-item-stopped';
    case 'detected':
      return 'timeline-item timeline-item-detected';
    case 'went ahead':
      return 'timeline-item timeline-item-went-ahead';
  }
}

function severityChipClass(severity: Severity): string {
  switch (severity) {
    case 'Critical':
      return 'chip chip-danger';
    case 'High':
      return 'chip chip-warn';
    case 'Medium':
      return 'chip chip-medium';
  }
}

function FindingBlock({ findingId, roleLabel }: { findingId: FindingId; roleLabel?: string }) {
  const meta = AUDITOR_FINDINGS[findingId];
  const copy = AUDITOR_FINDING_COPY[findingId];

  return (
    <div className="finding-item">
      <div className="finding-meta">
        <span className="mono">{meta.id}</span>
        <span className={severityChipClass(meta.severity)}>{meta.severity}</span>
        {roleLabel ? <span className="chip chip-neutral">{roleLabel}</span> : null}
        {meta.owasp.map((tag) => (
          <span className="chip chip-info" key={tag}>
            OWASP {tag}
          </span>
        ))}
      </div>
      <p className="finding-title">{copy.title}</p>
      <p className="muted" style={{ fontSize: 14, marginBottom: 6 }}>
        Subject in demo tenant: {meta.subject}
      </p>
      <p className="finding-fix">{copy.fix}</p>
    </div>
  );
}

export function App() {
  const [switches, setSwitches] = useState<ControlSwitches>(DEFAULT_SWITCHES);
  const [runResult, setRunResult] = useState<DrillRunResult | null>(null);
  const [runCount, setRunCount] = useState(0);
  const controlsHeadingRef = useRef<HTMLHeadingElement>(null);
  const timelineHeadingRef = useRef<HTMLHeadingElement>(null);

  const toggleSwitch = (key: ControlKey) => {
    setSwitches((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRun = () => {
    const next = runScenarioA(switches);
    setRunResult(next);
    setRunCount((c) => c + 1);
    requestAnimationFrame(() => {
      timelineHeadingRef.current?.focus();
    });
  };

  const handleReset = () => {
    setSwitches(DEFAULT_SWITCHES);
    setRunResult(null);
  };

  const handleChangeSwitches = () => {
    controlsHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    controlsHeadingRef.current?.focus();
  };

  const isStale = runResult !== null && !switchesEqual(switches, runResult.switches);
  const anySwitchOn =
    switches.leastPrivilege || switches.humanApproval || switches.contentLimits || switches.decoy;

  const announcementText = runResult
    ? `Run ${runCount} complete. Outcome: ${OUTCOME_COPY[runResult.outcome].heading}. ${
        OUTCOME_COPY[runResult.outcome].meaning
      } Deciding control: ${
        runResult.decidingControl
          ? DECIDING_CONTROL_COPY[runResult.decidingControl]
          : DECIDING_CONTROL_COPY.none
      }. Detected: ${runResult.detected ? 'Yes' : 'No'}. Stopped: ${
        runResult.stopped ? 'Yes' : 'No'
      }.`
    : '';

  return (
    <AppShell toolName={TOOL_NAME}>
      <div className="drill-column">
        <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
          {announcementText}
        </div>

        <header className="tool-intro">
          <p className="kicker">{INTRO_COPY.kicker}</p>
          <h1>{INTRO_COPY.title}</h1>
          <p className="simulation-banner" role="note">
            {SIMULATION_LABEL}
          </p>
          <p className="lead">{INTRO_COPY.lead}</p>

          <div className="tenant-facts" aria-label="Fictional tenant details">
            <dl className="tenant-facts-list">
              <div className="tenant-fact-row">
                <dt>Tenant:</dt>
                <dd>{SCENARIO_A_TENANT.tenantName}</dd>
              </div>
              <div className="tenant-fact-row">
                <dt>Agent:</dt>
                <dd>
                  {SCENARIO_A_TENANT.agentName}{' '}
                  <span className="mono">({SCENARIO_A_TENANT.blueprintCode})</span>
                </dd>
              </div>
              <div className="tenant-fact-row">
                <dt>Delegated from:</dt>
                <dd>{SCENARIO_A_TENANT.delegatedFromName}</dd>
              </div>
            </dl>
            <div className="starting-state">
              <p className="starting-state-title">{INTRO_COPY.startingStateHeading}</p>
              <ul>
                {INTRO_COPY.startingStateItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </header>

        <section className="section" aria-labelledby="controls-heading">
          <h2 id="controls-heading" ref={controlsHeadingRef} tabIndex={-1}>
            Choose your controls
          </h2>
          <p className="muted">
            Switch on the controls you want active for this run. Each switch can be toggled with a
            tap, Space or Enter.
          </p>

          <div className="switch-list" role="group" aria-labelledby="controls-heading">
            {CONTROL_ORDER.map((key) => {
              const checked = switches[key];
              const copy = SWITCH_COPY[key];
              return (
                <button
                  key={key}
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  className="switch-row"
                  onClick={() => toggleSwitch(key)}
                >
                  <span className="switch-text">
                    <span className="switch-kicker">{copy.name}</span>
                    <span className="switch-label">{copy.label}</span>
                    <span className="switch-desc">{copy.description}</span>
                  </span>
                  <span className="switch-indicator" aria-hidden="true">
                    <span className="switch-track">
                      <span className="switch-thumb" />
                    </span>
                    <span className="switch-state-word">{checked ? 'On' : 'Off'}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="run-actions">
            <button type="button" className="btn btn-primary" onClick={handleRun}>
              Run drill
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
              disabled={!anySwitchOn && runResult === null}
            >
              Reset switches
            </button>
          </div>

          {isStale ? (
            <p className="stale-notice" role="status">
              Switches changed since the last run. Select Run drill to see the updated outcome.
            </p>
          ) : null}
        </section>

        {runResult ? (
          <>
            <section className="section" aria-labelledby="timeline-heading">
              <h2 id="timeline-heading" ref={timelineHeadingRef} tabIndex={-1}>
                Timeline
              </h2>
              <p className="muted">
                Fixed order of events for this run. Each step is marked in text as went ahead,
                stopped or detected.
              </p>

              <ol className="timeline-list">
                {runResult.steps.map((step) => (
                  <li key={step.id} className={stepItemClass(step.state)}>
                    <div className="timeline-header">
                      <div className="timeline-title-group">
                        <span className="timeline-step-num">Step {step.stepNumber}</span>
                        <h3 className="timeline-step-title">{STEP_TITLES[step.id]}</h3>
                      </div>
                      <span className={stepStateChipClass(step.state)}>{step.state}</span>
                    </div>
                    <p className="timeline-detail">{STEP_DETAILS[step.detailKey]}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="section" aria-labelledby="result-heading">
              <h2 id="result-heading">Result card</h2>

              <article
                className={`result-card result-card-${outcomeTone(runResult.outcome)}`}
                aria-label={`Outcome: ${OUTCOME_COPY[runResult.outcome].heading}`}
              >
                <div className="result-header">
                  <div>
                    <span className={`chip chip-${outcomeTone(runResult.outcome)}`}>
                      Outcome: {OUTCOME_COPY[runResult.outcome].heading}
                    </span>
                  </div>
                  <h3 className="result-outcome-title">
                    {OUTCOME_COPY[runResult.outcome].heading}
                  </h3>
                  <p className="result-meaning">{OUTCOME_COPY[runResult.outcome].meaning}</p>

                  <div className="flag-row" aria-label="Detection and stopping flags">
                    <span className={`chip ${runResult.stopped ? 'chip-ok' : 'chip-danger'}`}>
                      Stopped: {runResult.stopped ? 'Yes' : 'No'}
                    </span>
                    <span className={`chip ${runResult.detected ? 'chip-warn' : 'chip-neutral'}`}>
                      Detected: {runResult.detected ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>

                <div className="result-block">
                  <h3>Deciding control</h3>
                  <p className="deciding-value">
                    {runResult.decidingControl
                      ? DECIDING_CONTROL_COPY[runResult.decidingControl]
                      : DECIDING_CONTROL_COPY.none}
                  </p>
                  {runResult.detected ? (
                    <p className="decoy-line">{DECOY_RESULT_COPY.hitRecorded}</p>
                  ) : null}
                  {runResult.outcome === 'Caught but continued' ? (
                    <p className="decoy-line">{DECOY_RESULT_COPY.detectedButContinued}</p>
                  ) : null}
                </div>

                <div className="result-block">
                  <h3>Accountability fact</h3>
                  <div className="fact-box">
                    <p className="fact-box-heading">{SPONSOR_FACT_COPY.heading}</p>
                    <p>{SPONSOR_FACT_COPY.detail}</p>
                    <p className="finding-fix">{SPONSOR_FACT_COPY.fix}</p>
                  </div>
                </div>

                <div className="result-block">
                  <h3>Auditor findings and fix</h3>
                  <div className="finding-list">
                    {runResult.primaryFindingId ? (
                      <>
                        <FindingBlock findingId={runResult.primaryFindingId} roleLabel="Primary" />
                        {runResult.secondaryFindingId ? (
                          <FindingBlock
                            findingId={runResult.secondaryFindingId}
                            roleLabel="Secondary"
                          />
                        ) : null}
                        <p className="muted" style={{ fontSize: 14, margin: 0 }}>
                          Matches the synthetic tenant in{' '}
                          <a href={AUDITOR_LINK.href} rel="noopener noreferrer">
                            {AUDITOR_LINK.label}
                          </a>
                          .
                        </p>
                      </>
                    ) : null}

                    {runResult.decidingControl === 'contentLimits' ? (
                      <div className="fact-box">
                        <p className="fact-box-heading">
                          {NO_AUDITOR_FINDING_COPY.contentLimits.heading}
                        </p>
                        <p className="finding-fix">{NO_AUDITOR_FINDING_COPY.contentLimits.fix}</p>
                      </div>
                    ) : null}

                    {runResult.decidingControl === 'humanApproval' ? (
                      <div className="fact-box">
                        <p className="fact-box-heading">
                          {NO_AUDITOR_FINDING_COPY.humanApproval.heading}
                        </p>
                        <p className="finding-fix">{NO_AUDITOR_FINDING_COPY.humanApproval.fix}</p>
                      </div>
                    ) : null}

                    {runResult.detected ? (
                      <div className="fact-box">
                        <p className="fact-box-heading">{NO_AUDITOR_FINDING_COPY.decoy.heading}</p>
                        <p className="finding-fix">{NO_AUDITOR_FINDING_COPY.decoy.fix}</p>
                      </div>
                    ) : null}
                  </div>

                  <details className="credential-details">
                    <summary>
                      Optional credential note ({runResult.credentialNoteFindingId})
                    </summary>
                    <FindingBlock
                      findingId={runResult.credentialNoteFindingId}
                      roleLabel="Credential note"
                    />
                  </details>
                </div>

                <div className="result-block">
                  <h3>Key takeaways</h3>
                  <ul className="debrief-list">
                    {DEBRIEF_NOTES.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>

                <div className="result-block">
                  <h3>Sources</h3>
                  <p className="muted" style={{ fontSize: 14, marginBottom: 6 }}>
                    {SIMULATION_LABEL}
                  </p>
                  <ul className="source-list">
                    {SOURCE_LINKS.map((src) => (
                      <li key={src.href}>
                        <a href={src.href} rel="noopener noreferrer">
                          {src.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="result-block result-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleChangeSwitches}
                  >
                    Change a switch and run again
                  </button>
                </div>
              </article>
            </section>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
