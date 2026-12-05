import React, { useEffect, useRef, useState } from 'react'
import { DailySummaryPanel, TraderRiskPanel } from './TradingWorkflows.jsx'
import { buildDailySummary, calculateTradeRisk, DEFAULT_TRADE_RISK_INPUTS } from './traderRisk.js'
import { getNavigationTarget, navItems } from './navigation.js'

const alerts = [
  { id: 'TXN1024', vendor: 'ABC Technologies', amount: '₹82,450', score: 91, tone: 'red', reason: 'Amount is 4.8x above the vendor baseline', tag: 'Sample hold', factors: [['Amount deviation', '+31%'], ['New vendor', '+24%'], ['Unusual timing', '+17%'], ['Frequency anomaly', '+10%']] },
  { id: 'TXN1026', vendor: 'QRS Logistics', amount: '₹65,200', score: 73, tone: 'amber', reason: 'Rapid repeat payment within 18 minutes', tag: 'Review', factors: [['Frequency anomaly', '+28%'], ['Location deviation', '+18%'], ['Amount deviation', '+14%'], ['New category', '+9%']] },
  { id: 'INV-4821', vendor: 'Nexus Cloud Services', amount: '₹1,24,800', score: 68, tone: 'amber', reason: 'Invoice number resembles a previously paid record', tag: 'Review', factors: [['Duplicate similarity', '+29%'], ['Amount deviation', '+19%'], ['Vendor change', '+11%'], ['Timing anomaly', '+8%']] },
]

const storageKey = 'finguard-local-workflows-v1'

function readStoredState() {
  const fallback = { riskInputs: DEFAULT_TRADE_RISK_INPUTS, dismissedAlertIds: [], riskAlertDismissed: false, error: '' }
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (!saved) return fallback
    const parsed = JSON.parse(saved)
    const keys = Object.keys(DEFAULT_TRADE_RISK_INPUTS)
    if (!parsed.riskInputs || keys.some((key) => typeof parsed.riskInputs[key] !== 'string') || !Array.isArray(parsed.dismissedAlertIds)) {
      return { ...fallback, error: 'Saved local settings were invalid; defaults are in use.' }
    }
    return {
      riskInputs: Object.fromEntries(keys.map((key) => [key, parsed.riskInputs[key]])),
      dismissedAlertIds: parsed.dismissedAlertIds.filter((id) => alerts.some((alert) => alert.id === id)),
      riskAlertDismissed: parsed.riskAlertDismissed === true,
      error: '',
    }
  } catch {
    return { ...fallback, error: 'Could not read saved local settings; defaults are in use.' }
  }
}

function App() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [selectedAlertId, setSelectedAlertId] = useState(alerts[0].id)
  const [revenueDrop, setRevenueDrop] = useState(0)
  const [expenseRise, setExpenseRise] = useState(0)
  const [invoiceStage, setInvoiceStage] = useState('ready')
  const [question, setQuestion] = useState('')
  const [copilotAnswer, setCopilotAnswer] = useState('')
  const [alertQuery, setAlertQuery] = useState('')
  const [alertView, setAlertView] = useState('open')
  const [storedState, setStoredState] = useState(readStoredState)
  const [persistenceNotice, setPersistenceNotice] = useState(storedState.error)
  const skipFirstSave = useRef(true)

  const projectedCash = Math.max(2.1, 12.8 - revenueDrop * 0.31 - expenseRise * 0.22).toFixed(1)
  const cashRisk = projectedCash < 7 ? 'High risk' : projectedCash < 10 ? 'Watch' : 'Stable'
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const riskAssessment = calculateTradeRisk(storedState.riskInputs)
  const openDemoAlerts = alerts.filter((alert) => !storedState.dismissedAlertIds.includes(alert.id)).length
  const dismissedDemoAlerts = alerts.length - openDemoAlerts
  const openAlertCount = openDemoAlerts
  const visibleAlerts = alerts.filter((alert) => {
    const isDismissed = storedState.dismissedAlertIds.includes(alert.id)
    const matchesView = alertView === 'all' || (alertView === 'dismissed' ? isDismissed : !isDismissed)
    const query = alertQuery.trim().toLowerCase()
    return matchesView && (!query || `${alert.id} ${alert.vendor} ${alert.reason}`.toLowerCase().includes(query))
  })
  const selectedAlert = visibleAlerts.find((alert) => alert.id === selectedAlertId) || visibleAlerts[0] || null
  const dailySummary = buildDailySummary({
    date: new Intl.DateTimeFormat('en-IN', { dateStyle: 'long' }).format(new Date()),
    openDemoAlerts,
    dismissedDemoAlerts,
    riskInputs: storedState.riskInputs,
    riskAssessment,
    riskAlertDismissed: storedState.riskAlertDismissed,
    projectedCash,
    invoiceStage,
  })

  useEffect(() => {
    if (skipFirstSave.current) {
      skipFirstSave.current = false
      return
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        riskInputs: storedState.riskInputs,
        dismissedAlertIds: storedState.dismissedAlertIds,
        riskAlertDismissed: storedState.riskAlertDismissed,
      }))
      setPersistenceNotice('')
    } catch (error) {
      setPersistenceNotice(`Could not save local settings: ${error.message}`)
    }
  }, [storedState])

  const updateRiskInput = (name, value) => {
    setStoredState((current) => ({ ...current, riskInputs: { ...current.riskInputs, [name]: value } }))
  }

  const toggleAlertDismissal = (id) => {
    setStoredState((current) => {
      const dismissed = current.dismissedAlertIds.includes(id)
      return {
        ...current,
        dismissedAlertIds: dismissed
          ? current.dismissedAlertIds.filter((alertId) => alertId !== id)
          : [...current.dismissedAlertIds, id],
      }
    })
  }

  const toggleRiskAlertDismissal = () => {
    setStoredState((current) => ({ ...current, riskAlertDismissed: !current.riskAlertDismissed }))
  }

  const navigateTo = (label) => {
    setActiveNav(label)
    const target = getNavigationTarget(label)
    if (target) document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
  }

  const askCopilot = (prompt = question) => {
    const answer = prompt.toLowerCase().includes('review')
      ? 'This demo has a sample alert, TXN1024, with illustrative details. Review the displayed sample data; it does not contain a live payment or vendor history.'
      : 'This dashboard uses sample figures only. Adjust the local what-if simulator to see its illustrative arithmetic; no live expense data is connected.'
    setCopilotAnswer(answer)
    setQuestion('')
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand"><span className="brand-mark">F</span><span>FinGuard <em>AI</em></span></div>
        <div className="workspace-switcher"><span className="workspace-dot" /> Acme Holdings <span className="chevron">⌄</span></div>
        <nav aria-label="Workspace sections">
          <p className="nav-label">Workspace</p>
          {navItems.map(([label, icon]) => <button aria-current={activeNav === label ? 'page' : undefined} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => navigateTo(label)} key={label}><span className="nav-icon" aria-hidden="true">{icon}</span>{label}{label === 'Transactions' && <span className="nav-count" aria-label={`${openAlertCount} open alerts`}>{openAlertCount}</span>}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="monitor-card"><span className="pulse" /><div><strong>Demo workspace</strong><small>Local interactions only</small></div></div>
          <button className="nav-item" onClick={() => navigateTo('Trading Performance Analyst')}><span className="nav-icon">⚙</span>Risk settings</button>
          <div className="user-row"><span className="avatar">SC</span><div><strong>Sai Chandh</strong><small>Finance admin</small></div><span className="more">•••</span></div>
        </div>
      </aside>

      <main className="main-content" id="main-content">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark" aria-hidden="true">F</span> FinGuard <em>AI</em></div><div className="breadcrumb"><span>Workspace</span><b aria-hidden="true">/</b><strong>{activeNav}</strong></div><span className="demo-badge">Demo data</span><div className="top-actions"><button className="icon-button" aria-label="Search alerts" onClick={() => document.getElementById('alert-search')?.focus()}>⌕</button><button className="icon-button notification" aria-label="Open alerts" onClick={() => { setAlertView('open'); document.getElementById('priority-alerts')?.scrollIntoView({ behavior: 'smooth' }) }}>♢<i aria-hidden="true" /></button><span className="top-avatar" aria-label="Signed in as Sai Chandh">SC</span></div></header>
        <nav className="mobile-nav" aria-label="Workspace sections">
          {navItems.map(([label, icon]) => <button aria-current={activeNav === label ? 'page' : undefined} className={`mobile-nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => navigateTo(label)} key={label}><span aria-hidden="true">{icon}</span>{label}</button>)}
        </nav>

        <div className="page-content">
          <section className="welcome-row"><div><p className="eyebrow">{new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase()}</p><h1>{greeting}, Sai Chandh<span aria-hidden="true">.</span></h1><p className="subhead">Here is your demo financial pulse for the week ahead.</p></div><button className="outline-button" aria-label="View today's local summary" onClick={() => document.getElementById('daily-summary')?.scrollIntoView({ behavior: 'smooth' })}><span aria-hidden="true">↥</span> Today's summary</button></section>

          <section className="metric-grid">
            <Metric title="Demo net cash position" value="₹12.8 Cr" change="+8.4%" note="illustrative" icon="◒" accent="green" />
            <Metric title="Open sample alerts" value={openAlertCount} change="Illustrative alert list" note="Local state" icon="!" accent="coral" />
            <Metric title="Sample invoice issues" value="23" change="4 new today" note="illustrative" icon="▣" accent="gold" />
            <Metric title="Sample cash outlook" value="Stable" change="₹4.1 Cr" note="illustrative" icon="↗" accent="blue" />
          </section>

          <div className="content-grid">
            <section className="panel forecast-panel" id="cash-flow-panel"><div className="panel-heading"><div><p className="eyebrow">ILLUSTRATIVE CASH FLOW</p><h2>Cash-flow example</h2></div><span className="file-type">Six-month example</span></div><div className="forecast-summary"><div><span className="summary-label">Example closing cash</span><strong>₹12.8 Cr</strong><span className="positive">Illustrative values</span></div><div className="legend"><span><i className="legend-line actual" aria-hidden="true" />Sample</span><span><i className="legend-line forecast" aria-hidden="true" />Example</span></div></div><div className="chart-wrap"><Chart /></div><div className="months"><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span><span>Jan</span></div></section>

            <section className="panel insight-panel"><div className="panel-heading"><div><p className="eyebrow">DEMO SIGNALS</p><h2>Illustrative dashboard signals</h2></div><button className="more-button" aria-label="Show all sample alerts" onClick={() => { setAlertView('all'); document.getElementById('priority-alerts')?.scrollIntoView({ behavior: 'smooth' }) }}>•••</button></div><div className="signal-list"><Signal tone="coral" icon="!" title="Sample vendor payment anomaly" body="Illustrative alert data; no live vendor history is connected." action="Review sample alerts" onClick={() => { setAlertView('open'); document.getElementById('priority-alerts')?.scrollIntoView({ behavior: 'smooth' }) }} /><Signal tone="gold" icon="◷" title="Illustrative cash outlook" body="The chart and what-if values are examples, not a market or account feed." action="View simulator" onClick={() => document.getElementById('simulator-panel')?.scrollIntoView({ behavior: 'smooth' })} /><Signal tone="green" icon="✓" title="Sample invoice workflow" body="This local workflow does not upload or parse a document." action="View workflow" onClick={() => document.getElementById('invoice-panel')?.scrollIntoView({ behavior: 'smooth' })} /></div></section>
          </div>

          <div className="content-grid lower-grid">
            <section className="panel alert-panel" id="priority-alerts"><div className="panel-heading"><div><p className="eyebrow">DEMO RISK OPERATIONS</p><h2>Priority alerts <span className="heading-count">{openAlertCount}</span></h2></div><button className="text-button" onClick={() => setAlertView('all')}>View all <span>↗</span></button></div><div className="alert-controls"><input id="alert-search" type="search" value={alertQuery} onChange={(event) => setAlertQuery(event.target.value)} aria-label="Search alerts by ID, vendor, or reason" placeholder="Search demo alerts" /><select value={alertView} onChange={(event) => setAlertView(event.target.value)} aria-label="Filter alerts"><option value="open">Open</option><option value="dismissed">Dismissed</option><option value="all">All</option></select></div><div className="alert-list">{visibleAlerts.length ? visibleAlerts.map((alert) => { const dismissed = storedState.dismissedAlertIds.includes(alert.id); return <button key={alert.id} className={`alert-row ${selectedAlert?.id === alert.id ? 'selected' : ''}`} onClick={() => setSelectedAlertId(alert.id)}><span className={`risk-dot ${alert.tone}`} /><span className="alert-main"><strong>{alert.id}</strong><small>{alert.vendor}{dismissed ? ' · dismissed' : ''}</small></span><span className="alert-amount">{alert.amount}</span><span className={`score ${alert.tone}`}>{alert.score}</span><span className="row-arrow">→</span></button> }) : <p className="empty-alerts">No alerts match this search and filter.</p>}</div></section>

            <section className="panel detail-panel">{selectedAlert ? <><div className="detail-top"><div><p className="eyebrow">SAMPLE ALERT DETAILS</p><h2>{selectedAlert.id}</h2></div><span className={`status-pill ${selectedAlert.tone}`}>{selectedAlert.tag}</span></div><div className="detail-score"><div className="score-ring" style={{ '--score': `${selectedAlert.score * 3.6}deg` }}><strong>{selectedAlert.score}</strong><small>/100</small></div><div><span className="risk-label">{selectedAlert.score > 80 ? 'Sample high score' : 'Sample review score'}</span><p>{selectedAlert.reason}</p></div></div><div className="factor-list">{selectedAlert.factors.map(([factor, impact]) => <div className="factor" key={factor}><span>{factor}</span><div className="factor-bar"><i style={{ width: impact.replace('+', '').replace('%', '') * 2.5 + '%' }} /></div><b>{impact}</b></div>)}</div><button className="primary-button" onClick={() => toggleAlertDismissal(selectedAlert.id)}>{storedState.dismissedAlertIds.includes(selectedAlert.id) ? 'Restore alert' : 'Dismiss sample alert'} <span>↗</span></button></> : <div className="empty-detail"><p className="eyebrow">SAMPLE ALERT DETAILS</p><h2>No alert selected</h2><p>No demo alerts match the current search and filter.</p></div>}</section>
          </div>

          <div className="content-grid workflow-grid">
            <TraderRiskPanel
              inputs={storedState.riskInputs}
              assessment={riskAssessment}
              alertDismissed={storedState.riskAlertDismissed}
              onInputChange={updateRiskInput}
              onToggleDismiss={toggleRiskAlertDismissal}
            />
            <div id="daily-summary">
              <DailySummaryPanel summary={dailySummary} />
              {persistenceNotice && <p className="storage-notice" role="status">{persistenceNotice}</p>}
            </div>
          </div>

          <section className="workspace-row"><section className="panel simulator-panel" id="simulator-panel"><div className="panel-heading"><div><p className="eyebrow">DECISION LAB</p><h2>What-if simulator</h2></div><span className="live-chip">Fixed demo math</span></div><p className="panel-copy">Illustrative arithmetic from fixed starting values; no account or market data is connected.</p><div className="slider-row"><label htmlFor="revenue-slider">Revenue change <b>{revenueDrop > 0 ? `-${revenueDrop}%` : 'No change'}</b></label><input id="revenue-slider" aria-label="Revenue change percentage" type="range" min="0" max="20" value={revenueDrop} onChange={(e) => setRevenueDrop(Number(e.target.value))} /></div><div className="slider-row"><label htmlFor="expense-slider">Vendor costs <b>{expenseRise > 0 ? `+${expenseRise}%` : 'No change'}</b></label><input id="expense-slider" aria-label="Vendor cost increase percentage" type="range" min="0" max="30" value={expenseRise} onChange={(e) => setExpenseRise(Number(e.target.value))} /></div><div className="simulation-result"><div><span>Illustrative projected cash</span><strong>₹{projectedCash} Cr</strong></div><div className={`risk-state ${cashRisk.replace(' ', '-').toLowerCase()}`}>{cashRisk}<small>Based on demo assumptions</small></div></div></section>

            <section className="panel invoice-panel" id="invoice-panel"><div className="panel-heading"><div><p className="eyebrow">LOCAL DEMO</p><h2>Sample invoice workflow</h2></div><span className="file-type">No upload</span></div>{invoiceStage === 'ready' ? <button className="upload-box" onClick={() => setInvoiceStage('scanning')}><span className="upload-icon" aria-hidden="true">✓</span><strong>Run sample validation</strong><small>No file is selected or uploaded</small></button> : <div className="invoice-progress"><div className="doc-icon" aria-hidden="true">▤</div><div className="progress-copy"><strong>Sample invoice</strong><small>{invoiceStage === 'scanning' ? 'Running a local demonstration step; no document is parsed.' : 'Sample validation complete; no document was processed.'}</small><div className="progress-track"><i className={invoiceStage === 'scanning' ? 'scanning' : 'complete'} /></div></div>{invoiceStage === 'scanning' ? <button className="stop-button" onClick={() => setInvoiceStage('complete')}>Complete</button> : <button className="stop-button" onClick={() => setInvoiceStage('ready')}>Reset</button>}</div>}<div className="workflow"><span className={invoiceStage !== 'ready' ? 'done' : ''}>Start sample</span><i aria-hidden="true" /> <span className={invoiceStage === 'complete' ? 'done' : ''}>Validate demo</span><i aria-hidden="true" /> <span>Review</span></div></section>
          </section>

          <section className="copilot-bar" id="copilot-panel" aria-label="Demo financial assistant"><div className="copilot-icon" aria-hidden="true">✦</div><div className="copilot-copy"><strong>Ask FinGuard (demo)</strong><span aria-live="polite">{copilotAnswer || 'Fixed demo replies; no connected financial data.'}</span></div>{copilotAnswer && <button className="clear-answer" onClick={() => setCopilotAnswer('')} aria-label="Clear assistant answer">×</button>}<input aria-label="Ask FinGuard demo assistant a question" value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askCopilot()} placeholder="e.g. Which sample alerts should I review?" /><button className="ask-button" onClick={() => askCopilot(question || 'Why did expenses increase?')}>Ask <span aria-hidden="true">↗</span></button></section><div className="prompt-chips" aria-label="Suggested demo questions"><button onClick={() => askCopilot('Why did expenses increase?')}>How does the simulator work?</button><button onClick={() => askCopilot('Which payments should I review first?')}>Which sample alert is listed?</button><button onClick={() => navigateTo('Cash flow')}>View illustrative cash flow</button></div>
        </div>
      </main>
    </div>
  )
}

function Metric({ title, value, change, note, icon, accent }) { return <div className="metric-card"><div className={`metric-icon ${accent}`}>{icon}</div><div><span className="metric-title">{title}</span><strong className="metric-value">{value}</strong><span className={`metric-change ${accent}`}>{change} <small>{note}</small></span></div></div> }
function Signal({ tone, icon, title, body, action, onClick }) { return <div className="signal"><span className={`signal-icon ${tone}`}>{icon}</span><div><strong>{title}</strong><p>{body}</p><button onClick={onClick}>{action} <span>↗</span></button></div></div> }
function Chart() { return <svg className="chart" viewBox="0 0 720 220" preserveAspectRatio="none" role="img" aria-label="Illustrative cash-flow chart"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#59c4a0" stopOpacity=".2" /><stop offset="1" stopColor="#59c4a0" stopOpacity="0" /></linearGradient></defs><g className="grid-lines"><line x1="0" y1="40" x2="720" y2="40" /><line x1="0" y1="100" x2="720" y2="100" /><line x1="0" y1="160" x2="720" y2="160" /></g><path className="area" d="M0,178 C45,160 75,180 115,140 S180,155 215,124 S265,76 305,108 S350,120 395,72 S440,92 478,82 L478,220 L0,220Z" /><path className="actual-line" d="M0,178 C45,160 75,180 115,140 S180,155 215,124 S265,76 305,108 S350,120 395,72 S440,92 478,82" /><path className="forecast-line" d="M478,82 C525,72 548,116 580,100 S630,110 662,126 S690,116 720,142" /><line className="today-line" x1="478" y1="28" x2="478" y2="205" /><text x="488" y="23">EXAMPLE</text><circle cx="478" cy="82" r="5" /><circle cx="720" cy="142" r="5" /></svg> }

export default App
