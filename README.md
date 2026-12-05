# FinGuard AI

> This is a local, browser-only demo. Dashboard figures and responses are illustrative; it does not connect to financial accounts, market feeds, or AI services.

An interactive front-end prototype of a financial operations dashboard, including a user-input trader risk-limit alert and a locally generated daily summary.

The repository includes sample alerts, illustrative cash-flow arithmetic, sample invoice workflow controls, and a keyword-based demo assistant. The trader risk check applies an explicit arithmetic rule to values entered by the user; it is not a market or performance analysis.

[![Deployment](https://img.shields.io/badge/deployment-demo-blue)](https://fingaurdai.vercel.app)
[![Stack](https://img.shields.io/badge/stack-React%2019%20%2B%20Vite%206-646CFF)](#tech-stack)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

The deployment link is separate from this local repository build; its deployed interface and behavior may differ.

## Screenshots

![FinGuard AI dashboard running locally](docs/screenshots/dashboard.png)

<!-- TODO: Add a mobile screenshot at docs/screenshots/mobile.png. -->
**Mobile layout:** TODO — add a screenshot.

## Features

- Dashboard summary with cash, risk-alert, and invoice-issue metrics.
- Illustrative cash-flow chart and static AI-signal cards.
- Selectable demo alerts with displayed risk scores and contributing factors.
- Trading Performance Analyst panel with a transparent trader risk-limit alert: `|entry price − stop price| × position size`, compared with the user's account risk budget.
- Search, filter, dismiss, and restore sample alerts.
- Automatically refreshed daily summary of the current demo state and local inputs, with copy and text-download actions.
- Risk inputs and alert dismissals saved in browser local storage when available; storage failures are shown in the UI.
- What-if simulator with revenue and vendor-cost sliders.
- Sample invoice workflow controls that do not upload or parse documents.
- Demo assistant prompt field and suggested prompts with fixed, clearly labeled responses.
- Responsive navigation and layout styles.

The summary is generated in the browser from the current page state; it is not scheduled, emailed, or sent to a service.

## Real vs. simulated

| Feature | Current implementation |
|---|---|
| Sample alert scores and signals | Hard-coded illustrative values and text |
| Cash forecast | Static illustrative data |
| Trader risk-limit alert | User-entered values and the explicit rule `absolute(entry − stop) × position size`; compares against a user-entered limit |
| Daily summary | Generated locally from current demo figures and local input/action state; copy/download only |
| What-if simulator | Rule-based arithmetic with fixed demo starting values (not ML or a cash forecast) |
| Assistant | Keyword rule returning fixed demo responses (not an LLM) |
| Invoice workflow | Sample UI state only; no document selection, upload, parsing, or approval |
| Persistence | Browser local storage for trader inputs and alert dismissals; may be unavailable or cleared by the browser |

## Architecture

```text
index.html
  └── src/main.jsx — mounts the React application
        ├── src/App.jsx — dashboard UI, sample data, and local interactions
        │     ├── Metric / Signal — small display components
        │     └── Chart — inline SVG chart
        ├── src/TradingWorkflows.jsx — trader risk form and summary actions
        ├── src/traderRisk.js — risk calculation, INR formatting, and summary generation
        ├── src/navigation.js — shared navigation labels and section targets
        ├── src/traderRisk.test.js — trader risk and summary tests
        ├── src/navigation.test.js — navigation target mapping test
        └── src/index.css — application styles and responsive breakpoints
```

## Tech stack

- React 19.0.0
- Vite 6.4.6
- JavaScript with JSX
- CSS
- npm

## Getting started

Node.js and npm are required; the repository does not pin a Node.js version.

```sh
npm install
npm run dev
```

Create a production build and serve it locally with:

```sh
npm run build
npm run preview
```

Run the focused business-logic tests with:

```sh
npm test
```

## Environment

No environment variables or API integrations are required by the current prototype. There is no `.env.example` file.

## Project structure

```text
.
├── index.html       # Vite HTML entry point
├── package.json     # Dependencies and npm scripts
├── package-lock.json
└── src
    ├── App.jsx      # Dashboard UI and local demo interactions
    ├── index.css    # Styles and responsive layouts
    ├── main.jsx     # React application entry point
    ├── TradingWorkflows.jsx # Trader risk form and local summary actions
    ├── traderRisk.js        # Risk calculation and summary logic
    ├── traderRisk.test.js   # Focused risk and summary tests
    ├── navigation.js        # Navigation labels and target mapping
    └── navigation.test.js   # Focused navigation mapping test
```

## Limitations

- Dashboard amounts, sample alert scores, cash chart, and demo assistant replies are static illustrative data.
- The trader risk-limit alert is arithmetic over user-entered values only; it is not a trader-performance score, market signal, risk model, or investment recommendation.
- The daily summary is local and on-demand through the current page state. There is no email service, backend, or background scheduler.
- Browser persistence depends on local storage and does not sync across devices or users.
- The sample invoice workflow does not select, upload, or parse a document.
- There is no authentication, financial-account connection, live market-data integration, trained AI model, or trade execution.

## Roadmap

- Connect a real, documented financial or market-data source with appropriate error and rate-limit handling.
- Add a backend for securely managing financial data and user access.
- Develop and validate a real risk model with explainable outputs.
- Implement invoice upload, extraction, and validation with clear progress and error states.
- Add automated tests and accessibility/responsive-layout checks.

## Disclaimer

This project is an educational demo. It is not financial advice and does not execute trades.

## Author

**Pathuri Sai Chandh**

- GitHub: [saichandh932](https://github.com/saichandh932)
- LinkedIn: [Pathuri Sai Chandh](https://www.linkedin.com/in/pathurisaichandh)
