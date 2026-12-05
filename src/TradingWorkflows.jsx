import React from 'react'
import { formatINR } from './traderRisk.js'

const riskFields = [
  ['entryPrice', 'Entry price', '₹ per unit'],
  ['stopPrice', 'Stop price', '₹ per unit'],
  ['positionSize', 'Position size', 'units'],
  ['riskBudget', 'Account risk budget', '₹ (zero allowed)'],
]

export function TraderRiskPanel({ inputs, assessment, alertDismissed, onInputChange, onToggleDismiss }) {
  return (
    <section className="panel trader-risk-panel" id="trader-risk-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">TRADING PERFORMANCE ANALYST</p>
          <h2>Trader risk-limit alert</h2>
        </div>
        <span className="file-type">Local rule</span>
      </div>
      <p className="panel-copy">Estimate planned loss from values you enter. This is a calculator, not a recommendation.</p>
      <p className="risk-default-note">Prefilled starting values are illustrative placeholders, not account or market data. Replace them with your own inputs.</p>
      <div className="risk-input-grid">
        {riskFields.map(([name, label, unit]) => (
          <label className="risk-input" htmlFor={`risk-${name}`} key={name}>
            <span>{label} <small>{unit}</small></span>
            <input
              id={`risk-${name}`}
              type="number"
              min={name === 'riskBudget' ? '0' : '0.01'}
              step="any"
              inputMode="decimal"
              value={inputs[name]}
              onChange={(event) => onInputChange(name, event.target.value)}
            />
          </label>
        ))}
      </div>
      <p className="risk-formula">Formula: |entry price − stop price| × position size. Alert when estimated loss is greater than your account risk budget.</p>
      {!assessment.valid ? (
        <p className="risk-feedback invalid" role="status">{assessment.error}</p>
      ) : assessment.exceedsLimit ? (
        <div className={`risk-feedback alert ${alertDismissed ? 'dismissed' : ''}`} role="status" aria-live="polite">
          <div>
            <strong>{alertDismissed ? 'Alert dismissed' : 'Risk limit exceeded'}</strong>
            <span>Estimated loss {formatINR(assessment.estimatedLoss)} · budget {formatINR(assessment.riskBudget)}</span>
            {alertDismissed && <small>The entered values still exceed your limit.</small>}
          </div>
          <button className="text-button" onClick={onToggleDismiss}>{alertDismissed ? 'Restore alert' : 'Dismiss'}</button>
        </div>
      ) : (
        <p className="risk-feedback within" role="status" aria-live="polite">
          Estimated loss {formatINR(assessment.estimatedLoss)} is within your {formatINR(assessment.riskBudget)} limit.
        </p>
      )}
      <p className="workflow-note">Rule-based estimate only. Values are saved in this browser when local storage is available.</p>
    </section>
  )
}

export function DailySummaryPanel({ summary }) {
  const [message, setMessage] = React.useState('')

  async function copySummary() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable in this browser or page context.')
      await navigator.clipboard.writeText(summary)
      setMessage('Summary copied to clipboard.')
    } catch (error) {
      setMessage(`Could not copy summary: ${error.message}`)
    }
  }

  function downloadSummary() {
    let url
    try {
      const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' })
      url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `finguard-daily-summary-${new Date().toISOString().slice(0, 10)}.txt`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setMessage('Summary downloaded.')
    } catch (error) {
      setMessage(`Could not download summary: ${error.message}`)
    } finally {
      if (url) URL.revokeObjectURL(url)
    }
  }

  return (
    <section className="panel daily-summary-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">BUSINESS PROCESS AUTOMATION</p>
          <h2>Today's local summary</h2>
        </div>
        <span className="file-type">Auto-generated</span>
      </div>
      <p className="panel-copy">Refreshes from the current demo dashboard, risk inputs, and local actions. Nothing is scheduled or emailed.</p>
      <pre className="summary-preview">{summary}</pre>
      <div className="summary-actions">
        <button className="outline-button" onClick={copySummary}>Copy summary</button>
        <button className="primary-button" onClick={downloadSummary}>Download .txt</button>
      </div>
      <p className="summary-status" role="status" aria-live="polite">{message}</p>
    </section>
  )
}
