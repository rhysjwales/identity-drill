import { useRef, useState, type KeyboardEvent } from 'react';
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
import {
  SCENARIO_B_AUDITOR_FINDINGS,
  SCENARIO_B_CONTROL_ORDER,
  SCENARIO_B_DEFAULT_SWITCHES,
  SCENARIO_B_TENANT,
  type ScenarioBControlKey,
  type ScenarioBFindingId,
  type ScenarioBSwitches,
} from './data/scenarioB';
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
} from './data/scenarioBCopy';
import { runScenarioB, type ScenarioBRunResult } from './rules/scenarioBEngine';
import {
  SCENARIO_C_CONTROL_ORDER,
  SCENARIO_C_DEFAULT_SWITCHES,
  SCENARIO_C_TENANT,
  type ScenarioCControlKey,
  type ScenarioCSwitches,
} from './data/scenarioC';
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
} from './data/scenarioCCopy';
import { runScenarioC, type ScenarioCRunResult } from './rules/scenarioCEngine';
import './drill.css';

type ScenarioId = 'A' | 'B' | 'C';

type ActiveRunResult =
  | { scenario: 'A'; result: DrillRunResult }
  | { scenario: 'B'; result: ScenarioBRunResult }
  | { scenario: 'C'; result: ScenarioCRunResult };

const SCENARIO_TABS: ReadonlyArray<{ id: ScenarioId; label: string }> = [
  { id: 'A', label: 'Scenario A: Poisoned ticket' },
  { id: 'B', label: 'Scenario B: Decoy credential' },
  { id: 'C', label: 'Scenario C: Helpdesk reset' },
];

function switchesEqualA(a: ControlSwitches, b: ControlSwitches): boolean {
  return (
    a.leastPrivilege === b.leastPrivilege &&
    a.humanApproval === b.humanApproval &&
    a.contentLimits === b.contentLimits &&
    a.decoy === b.decoy
  );
}

function switchesEqualB(a: ScenarioBSwitches, b: ScenarioBSwitches): boolean {
  return (
    a.decoyCredential === b.decoyCredential &&
    a.autoContainment === b.autoContainment &&
    a.shortLivedTokens === b.shortLivedTokens &&
    a.scopedVaultAccess === b.scopedVaultAccess
  );
}

function switchesEqualC(a: ScenarioCSwitches, b: ScenarioCSwitches): boolean {
  return (
    a.outOfBandCallback === b.outOfBandCallback &&
    a.phishingResistantResetGate === b.phishingResistantResetGate &&
    a.riskySignInAlert === b.riskySignInAlert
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

function FindingBlockA({ findingId, roleLabel }: { findingId: FindingId; roleLabel?: string }) {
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

function FindingBlockB({
  findingId,
  roleLabel,
}: {
  findingId: ScenarioBFindingId;
  roleLabel?: string;
}) {
  const meta = SCENARIO_B_AUDITOR_FINDINGS[findingId];
  const copy = SCENARIO_B_AUDITOR_FINDING_COPY[findingId];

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

function buildAnnouncementText(activeRun: ActiveRunResult | null, runCount: number): string {
  if (!activeRun) return '';

  if (activeRun.scenario === 'A') {
    const r = activeRun.result;
    return `Scenario A run ${runCount} complete. Outcome: ${OUTCOME_COPY[r.outcome].heading}. ${
      OUTCOME_COPY[r.outcome].meaning
    } Deciding control: ${
      r.decidingControl ? DECIDING_CONTROL_COPY[r.decidingControl] : DECIDING_CONTROL_COPY.none
    }. Detected: ${r.detected ? 'Yes' : 'No'}. Stopped: ${r.stopped ? 'Yes' : 'No'}.`;
  }

  if (activeRun.scenario === 'B') {
    const r = activeRun.result;
    return `Scenario B run ${runCount} complete. Outcome: ${
      SCENARIO_B_OUTCOME_COPY[r.outcome].heading
    }. ${SCENARIO_B_OUTCOME_COPY[r.outcome].meaning} Deciding control: ${
      r.decidingControl
        ? SCENARIO_B_DECIDING_CONTROL_COPY[r.decidingControl]
        : SCENARIO_B_DECIDING_CONTROL_COPY.none
    }. Detected: ${r.detected ? 'Yes' : 'No'}. Stopped: ${r.stopped ? 'Yes' : 'No'}.`;
  }

  const r = activeRun.result;
  return `Scenario C run ${runCount} complete. Outcome: ${
    SCENARIO_C_OUTCOME_COPY[r.outcome].heading
  }. ${SCENARIO_C_OUTCOME_COPY[r.outcome].meaning} Deciding control: ${
    r.decidingControl
      ? SCENARIO_C_DECIDING_CONTROL_COPY[r.decidingControl]
      : SCENARIO_C_DECIDING_CONTROL_COPY.none
  }. Detected: ${r.detected ? 'Yes' : 'No'}. Stopped: ${r.stopped ? 'Yes' : 'No'}.`;
}

export function App() {
  const [activeScenario, setActiveScenario] = useState<ScenarioId>('A');
  const [switchesA, setSwitchesA] = useState<ControlSwitches>(DEFAULT_SWITCHES);
  const [switchesB, setSwitchesB] = useState<ScenarioBSwitches>(SCENARIO_B_DEFAULT_SWITCHES);
  const [switchesC, setSwitchesC] = useState<ScenarioCSwitches>(SCENARIO_C_DEFAULT_SWITCHES);
  const [activeRun, setActiveRun] = useState<ActiveRunResult | null>(null);
  const [runCount, setRunCount] = useState(0);

  const tabRefs = useRef<Record<ScenarioId, HTMLButtonElement | null>>({
    A: null,
    B: null,
    C: null,
  });
  const selectorRef = useRef<HTMLDivElement>(null);
  const controlsHeadingRef = useRef<HTMLHeadingElement>(null);
  const timelineHeadingRef = useRef<HTMLHeadingElement>(null);

  const selectScenario = (next: ScenarioId, scrollToTop = false) => {
    setActiveScenario(next);
    setActiveRun(null);
    if (scrollToTop) {
      requestAnimationFrame(() => {
        selectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        tabRefs.current[next]?.focus();
      });
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % SCENARIO_TABS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + SCENARIO_TABS.length) % SCENARIO_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = SCENARIO_TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = SCENARIO_TABS[nextIndex];
      selectScenario(target.id);
      tabRefs.current[target.id]?.focus();
    }
  };

  const toggleSwitchA = (key: ControlKey) => {
    setSwitchesA((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSwitchB = (key: ScenarioBControlKey) => {
    setSwitchesB((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSwitchC = (key: ScenarioCControlKey) => {
    setSwitchesC((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRun = () => {
    if (activeScenario === 'A') {
      setActiveRun({ scenario: 'A', result: runScenarioA(switchesA) });
    } else if (activeScenario === 'B') {
      setActiveRun({ scenario: 'B', result: runScenarioB(switchesB) });
    } else {
      setActiveRun({ scenario: 'C', result: runScenarioC(switchesC) });
    }
    setRunCount((c) => c + 1);
    requestAnimationFrame(() => {
      timelineHeadingRef.current?.focus();
    });
  };

  const handleReset = () => {
    if (activeScenario === 'A') {
      setSwitchesA(DEFAULT_SWITCHES);
    } else if (activeScenario === 'B') {
      setSwitchesB(SCENARIO_B_DEFAULT_SWITCHES);
    } else {
      setSwitchesC(SCENARIO_C_DEFAULT_SWITCHES);
    }
    setActiveRun(null);
  };

  const handleChangeSwitches = () => {
    controlsHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    controlsHeadingRef.current?.focus();
  };

  const isStale =
    activeRun !== null &&
    ((activeRun.scenario === 'A' && !switchesEqualA(switchesA, activeRun.result.switches)) ||
      (activeRun.scenario === 'B' && !switchesEqualB(switchesB, activeRun.result.switches)) ||
      (activeRun.scenario === 'C' && !switchesEqualC(switchesC, activeRun.result.switches)));

  const anySwitchOn =
    activeScenario === 'A'
      ? switchesA.leastPrivilege ||
        switchesA.humanApproval ||
        switchesA.contentLimits ||
        switchesA.decoy
      : activeScenario === 'B'
        ? switchesB.decoyCredential ||
          switchesB.autoContainment ||
          switchesB.shortLivedTokens ||
          switchesB.scopedVaultAccess
        : switchesC.outOfBandCallback ||
          switchesC.phishingResistantResetGate ||
          switchesC.riskySignInAlert;

  const announcementText = buildAnnouncementText(activeRun, runCount);

  return (
    <AppShell toolName={TOOL_NAME}>
      <div className="drill-column">
        <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
          {announcementText}
        </div>

        <nav
          ref={selectorRef}
          className="scenario-selector"
          aria-label="Choose a drill scenario"
        >
          <p className="scenario-selector-label" id="scenario-selector-heading">
            Choose a scenario
          </p>
          <div
            className="scenario-tabs"
            role="tablist"
            aria-labelledby="scenario-selector-heading"
          >
            {SCENARIO_TABS.map((tab, index) => {
              const selected = activeScenario === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  id={`scenario-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="scenario-panel"
                  tabIndex={selected ? 0 : -1}
                  className={selected ? 'scenario-tab scenario-tab-active' : 'scenario-tab'}
                  onClick={() => selectScenario(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>

        <div
          id="scenario-panel"
          role="tabpanel"
          aria-labelledby={`scenario-tab-${activeScenario}`}
        >
          {activeScenario === 'A' ? (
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
          ) : null}

          {activeScenario === 'B' ? (
            <header className="tool-intro">
              <p className="kicker">{SCENARIO_B_INTRO_COPY.kicker}</p>
              <h1>{SCENARIO_B_INTRO_COPY.title}</h1>
              <p className="simulation-banner" role="note">
                {SIMULATION_LABEL}
              </p>
              <p className="lead">{SCENARIO_B_INTRO_COPY.lead}</p>

              <div className="tenant-facts" aria-label="Fictional tenant details">
                <dl className="tenant-facts-list">
                  <div className="tenant-fact-row">
                    <dt>Tenant:</dt>
                    <dd>{SCENARIO_B_TENANT.tenantName}</dd>
                  </div>
                  <div className="tenant-fact-row">
                    <dt>Workspace identity:</dt>
                    <dd>{SCENARIO_B_TENANT.workspaceIdentity}</dd>
                  </div>
                  <div className="tenant-fact-row">
                    <dt>Decoy credential:</dt>
                    <dd>
                      <span className="mono">{SCENARIO_B_TENANT.decoyCredentialName}</span>
                    </dd>
                  </div>
                  <div className="tenant-fact-row">
                    <dt>Target system:</dt>
                    <dd>{SCENARIO_B_TENANT.targetSystem}</dd>
                  </div>
                </dl>
                <div className="starting-state">
                  <p className="starting-state-title">
                    {SCENARIO_B_INTRO_COPY.startingStateHeading}
                  </p>
                  <ul>
                    {SCENARIO_B_INTRO_COPY.startingStateItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </header>
          ) : null}

          {activeScenario === 'C' ? (
            <header className="tool-intro">
              <p className="kicker">{SCENARIO_C_INTRO_COPY.kicker}</p>
              <h1>{SCENARIO_C_INTRO_COPY.title}</h1>
              <p className="simulation-banner" role="note">
                {SIMULATION_LABEL}
              </p>
              <p className="lead">{SCENARIO_C_INTRO_COPY.lead}</p>

              <div className="tenant-facts" aria-label="Fictional tenant details">
                <dl className="tenant-facts-list">
                  <div className="tenant-fact-row">
                    <dt>Tenant:</dt>
                    <dd>{SCENARIO_C_TENANT.tenantName}</dd>
                  </div>
                  <div className="tenant-fact-row">
                    <dt>Impersonated role:</dt>
                    <dd>{SCENARIO_C_TENANT.impersonatedRole}</dd>
                  </div>
                  <div className="tenant-fact-row">
                    <dt>Requested action:</dt>
                    <dd>{SCENARIO_C_TENANT.requestedAction}</dd>
                  </div>
                </dl>
                <div className="starting-state">
                  <p className="starting-state-title">
                    {SCENARIO_C_INTRO_COPY.startingStateHeading}
                  </p>
                  <ul>
                    {SCENARIO_C_INTRO_COPY.startingStateItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </header>
          ) : null}

          <section className="section" aria-labelledby="controls-heading">
            <h2 id="controls-heading" ref={controlsHeadingRef} tabIndex={-1}>
              Choose your controls
            </h2>
            <p className="muted">
              Switch on the controls you want active for this run. Each switch can be toggled with a
              tap, Space or Enter.
            </p>

            <div className="switch-list" role="group" aria-labelledby="controls-heading">
              {activeScenario === 'A'
                ? CONTROL_ORDER.map((key) => {
                    const checked = switchesA[key];
                    const copy = SWITCH_COPY[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        className="switch-row"
                        onClick={() => toggleSwitchA(key)}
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
                  })
                : null}

              {activeScenario === 'B'
                ? SCENARIO_B_CONTROL_ORDER.map((key) => {
                    const checked = switchesB[key];
                    const copy = SCENARIO_B_SWITCH_COPY[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        className="switch-row"
                        onClick={() => toggleSwitchB(key)}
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
                  })
                : null}

              {activeScenario === 'C'
                ? SCENARIO_C_CONTROL_ORDER.map((key) => {
                    const checked = switchesC[key];
                    const copy = SCENARIO_C_SWITCH_COPY[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        className="switch-row"
                        onClick={() => toggleSwitchC(key)}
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
                  })
                : null}
            </div>

            <div className="run-actions">
              <button type="button" className="btn btn-primary" onClick={handleRun}>
                Run drill
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
                disabled={!anySwitchOn && activeRun === null}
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

          {activeRun && activeRun.scenario === 'A' ? (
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
                  {activeRun.result.steps.map((step) => (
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
                  className={`result-card result-card-${outcomeTone(activeRun.result.outcome)}`}
                  aria-label={`Outcome: ${OUTCOME_COPY[activeRun.result.outcome].heading}`}
                  aria-live="polite"
                >
                  <div className="result-header">
                    <div>
                      <span className={`chip chip-${outcomeTone(activeRun.result.outcome)}`}>
                        Outcome: {OUTCOME_COPY[activeRun.result.outcome].heading}
                      </span>
                    </div>
                    <h3 className="result-outcome-title">
                      {OUTCOME_COPY[activeRun.result.outcome].heading}
                    </h3>
                    <p className="result-meaning">
                      {OUTCOME_COPY[activeRun.result.outcome].meaning}
                    </p>

                    <div className="flag-row" aria-label="Detection and stopping flags">
                      <span
                        className={`chip ${activeRun.result.stopped ? 'chip-ok' : 'chip-danger'}`}
                      >
                        Stopped: {activeRun.result.stopped ? 'Yes' : 'No'}
                      </span>
                      <span
                        className={`chip ${
                          activeRun.result.detected ? 'chip-warn' : 'chip-neutral'
                        }`}
                      >
                        Detected: {activeRun.result.detected ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>

                  <div className="result-block">
                    <h3>Deciding control</h3>
                    <p className="deciding-value">
                      {activeRun.result.decidingControl
                        ? DECIDING_CONTROL_COPY[activeRun.result.decidingControl]
                        : DECIDING_CONTROL_COPY.none}
                    </p>
                    {activeRun.result.detected ? (
                      <p className="decoy-line">{DECOY_RESULT_COPY.hitRecorded}</p>
                    ) : null}
                    {activeRun.result.outcome === 'Caught but continued' ? (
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
                      {activeRun.result.primaryFindingId ? (
                        <>
                          <FindingBlockA
                            findingId={activeRun.result.primaryFindingId}
                            roleLabel="Primary"
                          />
                          {activeRun.result.secondaryFindingId ? (
                            <FindingBlockA
                              findingId={activeRun.result.secondaryFindingId}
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

                      {activeRun.result.decidingControl === 'contentLimits' ? (
                        <div className="fact-box">
                          <p className="fact-box-heading">
                            {NO_AUDITOR_FINDING_COPY.contentLimits.heading}
                          </p>
                          <p className="finding-fix">{NO_AUDITOR_FINDING_COPY.contentLimits.fix}</p>
                        </div>
                      ) : null}

                      {activeRun.result.decidingControl === 'humanApproval' ? (
                        <div className="fact-box">
                          <p className="fact-box-heading">
                            {NO_AUDITOR_FINDING_COPY.humanApproval.heading}
                          </p>
                          <p className="finding-fix">{NO_AUDITOR_FINDING_COPY.humanApproval.fix}</p>
                        </div>
                      ) : null}

                      {activeRun.result.detected ? (
                        <div className="fact-box">
                          <p className="fact-box-heading">
                            {NO_AUDITOR_FINDING_COPY.decoy.heading}
                          </p>
                          <p className="finding-fix">{NO_AUDITOR_FINDING_COPY.decoy.fix}</p>
                        </div>
                      ) : null}
                    </div>

                    <details className="credential-details">
                      <summary>
                        Optional credential note ({activeRun.result.credentialNoteFindingId})
                      </summary>
                      <FindingBlockA
                        findingId={activeRun.result.credentialNoteFindingId}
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
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => selectScenario('B', true)}
                    >
                      Try Scenario B: Decoy credential
                    </button>
                  </div>
                </article>
              </section>
            </>
          ) : null}

          {activeRun && activeRun.scenario === 'B' ? (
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
                  {activeRun.result.steps.map((step) => (
                    <li key={step.id} className={stepItemClass(step.state)}>
                      <div className="timeline-header">
                        <div className="timeline-title-group">
                          <span className="timeline-step-num">Step {step.stepNumber}</span>
                          <h3 className="timeline-step-title">{SCENARIO_B_STEP_TITLES[step.id]}</h3>
                        </div>
                        <span className={stepStateChipClass(step.state)}>{step.state}</span>
                      </div>
                      <p className="timeline-detail">{SCENARIO_B_STEP_DETAILS[step.detailKey]}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="section" aria-labelledby="result-heading">
                <h2 id="result-heading">Result card</h2>

                <article
                  className={`result-card result-card-${outcomeTone(activeRun.result.outcome)}`}
                  aria-label={`Outcome: ${SCENARIO_B_OUTCOME_COPY[activeRun.result.outcome].heading}`}
                  aria-live="polite"
                >
                  <div className="result-header">
                    <div>
                      <span className={`chip chip-${outcomeTone(activeRun.result.outcome)}`}>
                        Outcome: {SCENARIO_B_OUTCOME_COPY[activeRun.result.outcome].heading}
                      </span>
                    </div>
                    <h3 className="result-outcome-title">
                      {SCENARIO_B_OUTCOME_COPY[activeRun.result.outcome].heading}
                    </h3>
                    <p className="result-meaning">
                      {SCENARIO_B_OUTCOME_COPY[activeRun.result.outcome].meaning}
                    </p>

                    <div className="flag-row" aria-label="Detection and stopping flags">
                      <span
                        className={`chip ${activeRun.result.stopped ? 'chip-ok' : 'chip-danger'}`}
                      >
                        Stopped: {activeRun.result.stopped ? 'Yes' : 'No'}
                      </span>
                      <span
                        className={`chip ${
                          activeRun.result.detected ? 'chip-warn' : 'chip-neutral'
                        }`}
                      >
                        Detected: {activeRun.result.detected ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>

                  <div className="result-block">
                    <h3>Deciding control</h3>
                    <p className="deciding-value">
                      {activeRun.result.decidingControl
                        ? SCENARIO_B_DECIDING_CONTROL_COPY[activeRun.result.decidingControl]
                        : SCENARIO_B_DECIDING_CONTROL_COPY.none}
                    </p>
                    {activeRun.result.detected ? (
                      <p className="decoy-line">{SCENARIO_B_DECOY_RESULT_COPY.hitRecorded}</p>
                    ) : null}
                    {activeRun.result.outcome === 'Caught but continued' ? (
                      <p className="decoy-line">
                        {SCENARIO_B_DECOY_RESULT_COPY.detectedButContinued}
                      </p>
                    ) : null}
                  </div>

                  <div className="result-block">
                    <h3>Auditor findings and fix</h3>
                    <div className="finding-list">
                      {activeRun.result.primaryFindingId ? (
                        <>
                          <FindingBlockB
                            findingId={activeRun.result.primaryFindingId}
                            roleLabel="Primary"
                          />
                          {activeRun.result.secondaryFindingId ? (
                            <FindingBlockB
                              findingId={activeRun.result.secondaryFindingId}
                              roleLabel="Secondary"
                            />
                          ) : null}
                          <p className="muted" style={{ fontSize: 14, margin: 0 }}>
                            Matches findings in the synthetic tenant in{' '}
                            <a href={AUDITOR_LINK.href} rel="noopener noreferrer">
                              {AUDITOR_LINK.label}
                            </a>
                            .
                          </p>
                        </>
                      ) : null}

                      {activeRun.result.decidingControl === 'autoContainment' ? (
                        <div className="fact-box">
                          <p className="fact-box-heading">
                            {SCENARIO_B_NO_AUDITOR_FINDING_COPY.autoContainment.heading}
                          </p>
                          <p className="finding-fix">
                            {SCENARIO_B_NO_AUDITOR_FINDING_COPY.autoContainment.fix}
                          </p>
                        </div>
                      ) : null}

                      {activeRun.result.detected ? (
                        <div className="fact-box">
                          <p className="fact-box-heading">
                            {SCENARIO_B_NO_AUDITOR_FINDING_COPY.decoyCredential.heading}
                          </p>
                          <p className="finding-fix">
                            {SCENARIO_B_NO_AUDITOR_FINDING_COPY.decoyCredential.fix}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="result-block">
                    <h3>Key takeaways</h3>
                    <ul className="debrief-list">
                      {SCENARIO_B_DEBRIEF_NOTES.map((note) => (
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
                      {SCENARIO_B_SOURCE_LINKS.map((src) => (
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
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => selectScenario('C', true)}
                    >
                      Try Scenario C: Helpdesk reset
                    </button>
                  </div>
                </article>
              </section>
            </>
          ) : null}

          {activeRun && activeRun.scenario === 'C' ? (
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
                  {activeRun.result.steps.map((step) => (
                    <li key={step.id} className={stepItemClass(step.state)}>
                      <div className="timeline-header">
                        <div className="timeline-title-group">
                          <span className="timeline-step-num">Step {step.stepNumber}</span>
                          <h3 className="timeline-step-title">{SCENARIO_C_STEP_TITLES[step.id]}</h3>
                        </div>
                        <span className={stepStateChipClass(step.state)}>{step.state}</span>
                      </div>
                      <p className="timeline-detail">{SCENARIO_C_STEP_DETAILS[step.detailKey]}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="section" aria-labelledby="result-heading">
                <h2 id="result-heading">Result card</h2>

                <article
                  className={`result-card result-card-${outcomeTone(activeRun.result.outcome)}`}
                  aria-label={`Outcome: ${SCENARIO_C_OUTCOME_COPY[activeRun.result.outcome].heading}`}
                  aria-live="polite"
                >
                  <div className="result-header">
                    <div>
                      <span className={`chip chip-${outcomeTone(activeRun.result.outcome)}`}>
                        Outcome: {SCENARIO_C_OUTCOME_COPY[activeRun.result.outcome].heading}
                      </span>
                    </div>
                    <h3 className="result-outcome-title">
                      {SCENARIO_C_OUTCOME_COPY[activeRun.result.outcome].heading}
                    </h3>
                    <p className="result-meaning">
                      {SCENARIO_C_OUTCOME_COPY[activeRun.result.outcome].meaning}
                    </p>

                    <div className="flag-row" aria-label="Detection and stopping flags">
                      <span
                        className={`chip ${activeRun.result.stopped ? 'chip-ok' : 'chip-danger'}`}
                      >
                        Stopped: {activeRun.result.stopped ? 'Yes' : 'No'}
                      </span>
                      <span
                        className={`chip ${
                          activeRun.result.detected ? 'chip-warn' : 'chip-neutral'
                        }`}
                      >
                        Detected: {activeRun.result.detected ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>

                  <div className="result-block">
                    <h3>Deciding control</h3>
                    <p className="deciding-value">
                      {activeRun.result.decidingControl
                        ? SCENARIO_C_DECIDING_CONTROL_COPY[activeRun.result.decidingControl]
                        : SCENARIO_C_DECIDING_CONTROL_COPY.none}
                    </p>
                    {activeRun.result.detected ? (
                      <p className="decoy-line">{SCENARIO_C_ALERT_RESULT_COPY.alertRecorded}</p>
                    ) : null}
                    {activeRun.result.outcome === 'Caught but continued' ? (
                      <p className="decoy-line">
                        {SCENARIO_C_ALERT_RESULT_COPY.detectedButContinued}
                      </p>
                    ) : null}
                  </div>

                  <div className="result-block">
                    <h3>Helpdesk Reset Guard</h3>
                    <div className="guard-callout">
                      <p className="fact-box-heading">{SCENARIO_C_HELPDESK_GUARD_COPY.heading}</p>
                      <p>{SCENARIO_C_HELPDESK_GUARD_COPY.detail}</p>
                      <p className="muted" style={{ fontSize: 14 }}>
                        {SCENARIO_C_HELPDESK_GUARD_COPY.noFindingNote}
                      </p>
                      <p className="guard-callout-action">
                        <a
                          className="btn btn-primary"
                          href={SCENARIO_C_HELPDESK_GUARD_COPY.href}
                          rel="noopener noreferrer"
                        >
                          {SCENARIO_C_HELPDESK_GUARD_COPY.linkLabel}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="result-block">
                    <h3>Key takeaways</h3>
                    <ul className="debrief-list">
                      {SCENARIO_C_DEBRIEF_NOTES.map((note) => (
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
                      {SCENARIO_C_SOURCE_LINKS.map((src) => (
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
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => selectScenario('A', true)}
                    >
                      Back to Scenario A: Poisoned ticket
                    </button>
                  </div>
                </article>
              </section>
            </>
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}
