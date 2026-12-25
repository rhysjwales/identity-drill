import type { ReactNode } from 'react';
import './shell.css';

export interface AppShellProps {
  toolName: string;
  children: ReactNode;
}

const TOOLS_URL = 'https://rhysj.wales/tools/';
const HOME_URL = 'https://rhysj.wales/';

function BrandMark() {
  return (
    <span className="mark-ring" aria-hidden="true">
      <svg viewBox="0 0 32 32" focusable="false" aria-hidden="true">
        <circle className="mark-disc" cx="16" cy="16" r="15.2" />
        <circle className="mark-circle" cx="16" cy="16" r="14.25" strokeWidth="0.75" />
      </svg>
      <span className="mark-letters">RJ</span>
    </span>
  );
}

/** Shared page chrome: skip link, top bar with brand mark and nav, main landmark and dark footer. */
export function AppShell({ toolName, children }: AppShellProps) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="container top-bar">
          <a className="brand" href={HOME_URL}>
            <BrandMark />
            <span>Rhys Jones</span>
          </a>
          <nav className="top-nav" aria-label="Tools">
            <ul>
              <li>
                <a className="btn btn-secondary" href={TOOLS_URL}>
                  <span aria-hidden="true">&larr;</span> Back to tools
                </a>
              </li>
            </ul>
          </nav>
          <div className="header-badges">
            <span className="chip chip-info">Browser-only simulation, no network calls</span>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <div className="container">{children}</div>
      </main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <p className="footer-brand">
              <BrandMark />
              <span>Rhys Jones</span>
            </p>
            <p>South Wales</p>
            <p className="footer-note">
              {toolName} is a scripted browser exercise based on published incidents. Fictional
              tenant only; no AI model runs here.
            </p>
          </div>
          <nav className="footer-nav" aria-label="Footer">
            <ul>
              <li>
                <a href={TOOLS_URL}>Tools</a>
              </li>
              <li>
                <a href="https://rhysj.wales/work/">Work</a>
              </li>
              <li>
                <a href="https://github.com/rhysjwales" rel="noopener noreferrer">
                  GitHub
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </>
  );
}
