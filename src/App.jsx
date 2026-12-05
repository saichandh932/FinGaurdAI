import React, { useState } from 'react'

const alerts = [
  { id: 'TXN1024', vendor: 'ABC Technologies', amount: '₹82,450', score: 91, tone: 'red', reason: 'Amount is 4.8x above the vendor baseline', tag: 'Payment hold', factors: [['Amount deviation', '+31%'], ['New vendor', '+24%'], ['Unusual timing', '+17%'], ['Frequency anomaly', '+10%']] },
  { id: 'TXN1026', vendor: 'QRS Logistics', amount: '₹65,200', score: 73, tone: 'amber', reason: 'Rapid repeat payment within 18 minutes', tag: 'Review', factors: [['Frequency anomaly', '+28%'], ['Location deviation', '+18%'], ['Amount deviation', '+14%'], ['New category', '+9%']] },
  { id: 'INV-4821', vendor: 'Nexus Cloud Services', amount: '₹1,24,800', score: 68, tone: 'amber', reason: 'Invoice number resembles a previously paid record', tag: 'Review', factors: [['Duplicate similarity', '+29%'], ['Amount deviation', '+19%'], ['Vendor change', '+11%'], ['Timing anomaly', '+8%']] },
]

const navItems = [
  ['Overview', '⌂'], ['Transactions', '↗'], ['Invoices', '▣'], ['Cash flow', '◒'], ['Copilot', '✦'],
]

function App() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [selectedAlert, setSelectedAlert] = useState(alerts[0])
  const [revenueDrop, setRevenueDrop] = useState(0)
  const [expenseRise, setExpenseRise] = useState(0)
  const [invoiceStage, setInvoiceStage] = useState('ready')
  const [question, setQuestion] = useState('')
  const [copilotAnswer, setCopilotAnswer] = useState('')

  const projectedCash = Math.max(2.1, 12.8 - revenueDrop * 0.31 - expenseRise * 0.22).toFixed(1)
  const cashRisk = projectedCash < 7 ? 'High risk' : projectedCash < 10 ? 'Watch' : 'Stable'

  const askCopilot = (prompt = question) => {
    const answer = prompt.toLowerCase().includes('review')
      ? 'Start with TXN1024. It is 4.8x above ABC Technologies historical range and has a new vendor profile. I recommend holding payment until Finance Manager approval.'
      : 'Expenses rose 18.7% this month. Vendor payments drove 32% of the increase, with three vendors accounting for 61% of the variance.'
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
          {navItems.map(([label, icon]) => <button aria-current={activeNav === label ? 'page' : undefined} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => setActiveNav(label)} key={label}><span className="nav-icon" aria-hidden="true">{icon}</span>{label}{label === 'Transactions' && <span className="nav-count" aria-label={`${alerts.length} alerts`}>{alerts.length}</span>}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="monitor-card"><span className="pulse" /><div><strong>Monitoring live</strong><small>Last sync 2 min ago</small></div></div>
          <button className="nav-item" disabled title="Demo only"><span className="nav-icon">⚙</span>Settings</button>
          <div className="user-row"><span className="avatar">SC</span><div><strong>Sai Chandh</strong><small>Finance admin</small></div><span className="more">•••</span></div>
        </div>
      </aside>

      <main className="main-content" id="main-content">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark" aria-hidden="true">F</span> FinGuard <em>AI</em></div><div className="breadcrumb"><span>Workspace</span><b aria-hidden="true">/</b><strong>{activeNav}</strong></div><span className="demo-badge">Demo data</span><div className="top-actions"><button className="icon-button" aria-label="Search" disabled title="Demo only">⌕</button><button className="icon-button notification" aria-label="Notifications" disabled title="Demo only">♢<i aria-hidden="true" /></button><span className="top-avatar" aria-label="Signed in as Sai Chandh">SC</span></div></header>
        <nav className="mobile-nav" aria-label="Workspace sections">
          {navItems.map(([label, icon]) => <button aria-current={activeNav === label ? 'page' : undefined} className={`mobile-nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => setActiveNav(label)} key={label}><span aria-hidden="true">{icon}</span>{label}</button>)}
        </nav>

        <div className="page-content">
          <section className="welcome-row"><div><p className="eyebrow">MONDAY, 14 SEPTEMBER 2026</p><h1>Good morning, Sai Chandh<span aria-hidden="true">.</span></h1><p className="subhead">Here is your financial pulse for the week ahead.</p></div><button className="outline-button" aria-label="Export financial report" disabled title="Demo only"><span aria-hidden="true">↥</span> Export report</button></section>

          <section className="metric-grid">
            <Metric title="Net cash position" value="₹12.8 Cr" change="+8.4%" note="vs last month" icon="◒" accent="green" />
            <Metric title="Risk alerts" value="17" change="6 high priority" note="Needs attention" icon="!" accent="coral" />
            <Metric title="Invoice issues" value="23" change="4 new today" note="Across 148 invoices" icon="▣" accent="gold" />
            <Metric title="Cash outlook" value="Stable" change="₹4.1 Cr" note="Projected Jan close" icon="↗" accent="blue" />
          </section>

          <div className="content-grid">
            <section className="panel forecast-panel"><div className="panel-heading"><div><p className="eyebrow">LIQUIDITY INTELLIGENCE</p><h2>Cash flow forecast</h2></div><button className="select-button" aria-label="Choose forecast period">Next 6 months <span aria-hidden="true">⌄</span></button></div><div className="forecast-summary"><div><span className="summary-label">Projected closing cash</span><strong>₹12.8 Cr</strong><span className="positive">↗ 4.2% from today</span></div><div className="legend"><span><i className="legend-line actual" aria-hidden="true" />Actual</span><span><i className="legend-line forecast" aria-hidden="true" />Forecast</span></div></div><div className="chart-wrap"><Chart /></div><div className="months"><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span><span>Jan</span></div></section>

            <section className="panel insight-panel"><div className="panel-heading"><div><p className="eyebrow">AI SIGNALS</p><h2>What needs your eye</h2></div><button className="more-button" aria-label="More AI signal options" disabled title="Demo only">•••</button></div><div className="signal-list"><Signal tone="coral" icon="!" title="Vendor payment anomaly" body="ABC Technologies is 4.8x above its usual range." action="Review transaction" /><Signal tone="gold" icon="◷" title="Cash pressure approaching" body="January closing cash may fall below your safety buffer." action="View forecast" /><Signal tone="green" icon="✓" title="Controls are working" body="Duplicate invoice detection blocked 3 payments this week." action="See audit trail" /></div></section>
          </div>

          <div className="content-grid lower-grid">
            <section className="panel alert-panel"><div className="panel-heading"><div><p className="eyebrow">RISK OPERATIONS</p><h2>Priority alerts <span className="heading-count">{alerts.length}</span></h2></div><button className="text-button" disabled title="Demo only">View all <span>↗</span></button></div><div className="alert-list">{alerts.map((alert) => <button key={alert.id} className={`alert-row ${selectedAlert.id === alert.id ? 'selected' : ''}`} onClick={() => setSelectedAlert(alert)}><span className={`risk-dot ${alert.tone}`} /><span className="alert-main"><strong>{alert.id}</strong><small>{alert.vendor}</small></span><span className="alert-amount">{alert.amount}</span><span className={`score ${alert.tone}`}>{alert.score}</span><span className="row-arrow">→</span></button>)}</div></section>

            <section className="panel detail-panel"><div className="detail-top"><div><p className="eyebrow">EXPLAINABLE DECISION</p><h2>{selectedAlert.id}</h2></div><span className={`status-pill ${selectedAlert.tone}`}>{selectedAlert.tag}</span></div><div className="detail-score"><div className="score-ring" style={{ '--score': `${selectedAlert.score * 3.6}deg` }}><strong>{selectedAlert.score}</strong><small>/100</small></div><div><span className="risk-label">{selectedAlert.score > 80 ? 'High risk' : 'Review recommended'}</span><p>{selectedAlert.reason}</p></div></div><div className="factor-list">{selectedAlert.factors.map(([factor, impact]) => <div className="factor" key={factor}><span>{factor}</span><div className="factor-bar"><i style={{ width: impact.replace('+', '').replace('%', '') * 2.5 + '%' }} /></div><b>{impact}</b></div>)}</div><button className="primary-button" onClick={() => setActiveNav('Transactions')}>Open investigation <span>↗</span></button></section>
          </div>

          <section className="workspace-row"><section className="panel simulator-panel"><div className="panel-heading"><div><p className="eyebrow">DECISION LAB</p><h2>What-if simulator</h2></div><span className="live-chip"><i aria-hidden="true" /> Live model</span></div><p className="panel-copy">Stress-test your cash position before the market does.</p><div className="slider-row"><label htmlFor="revenue-slider">Revenue change <b>{revenueDrop > 0 ? `-${revenueDrop}%` : 'No change'}</b></label><input id="revenue-slider" aria-label="Revenue change percentage" type="range" min="0" max="20" value={revenueDrop} onChange={(e) => setRevenueDrop(Number(e.target.value))} /></div><div className="slider-row"><label htmlFor="expense-slider">Vendor costs <b>{expenseRise > 0 ? `+${expenseRise}%` : 'No change'}</b></label><input id="expense-slider" aria-label="Vendor cost increase percentage" type="range" min="0" max="30" value={expenseRise} onChange={(e) => setExpenseRise(Number(e.target.value))} /></div><div className="simulation-result"><div><span>Projected cash</span><strong>₹{projectedCash} Cr</strong></div><div className={`risk-state ${cashRisk.replace(' ', '-').toLowerCase()}`}>{cashRisk}<small>{projectedCash < 7 ? 'Reduce discretionary spend' : 'Within safety buffer'}</small></div></div></section>

            <section className="panel invoice-panel"><div className="panel-heading"><div><p className="eyebrow">INVOICE INTELLIGENCE</p><h2>Process a document</h2></div><span className="file-type">PDF</span></div>{invoiceStage === 'ready' ? <button className="upload-box" onClick={() => setInvoiceStage('scanning')} aria-label="Upload an invoice PDF"><span className="upload-icon" aria-hidden="true">↥</span><strong>Drop an invoice here</strong><small>or click to browse your files</small></button> : <div className="invoice-progress"><div className="doc-icon" aria-hidden="true">▤</div><div className="progress-copy"><strong>invoice_nexus.pdf</strong><small>{invoiceStage === 'scanning' ? 'Reading fields and matching purchase order...' : 'Ready for finance manager approval'}</small><div className="progress-track"><i className={invoiceStage === 'scanning' ? 'scanning' : 'complete'} /></div></div>{invoiceStage === 'scanning' ? <button className="stop-button" onClick={() => setInvoiceStage('complete')}>View</button> : <span className="checkmark" aria-label="Invoice validation complete">✓</span>}</div>}<div className="workflow"><span className={invoiceStage !== 'ready' ? 'done' : ''}>Extract</span><i aria-hidden="true" /> <span className={invoiceStage === 'complete' ? 'done' : ''}>Validate</span><i aria-hidden="true" /> <span>Recommend</span></div></section>
          </section>

          <section className="copilot-bar" aria-label="Financial copilot"><div className="copilot-icon" aria-hidden="true">✦</div><div className="copilot-copy"><strong>Ask FinGuard Copilot</strong><span aria-live="polite">{copilotAnswer || 'Ask a question about your financial data.'}</span></div>{copilotAnswer && <button className="clear-answer" onClick={() => setCopilotAnswer('')} aria-label="Clear copilot answer">×</button>}<input aria-label="Ask FinGuard Copilot a question" value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askCopilot()} placeholder="e.g. Which payments should I review first?" /><button className="ask-button" onClick={() => askCopilot(question || 'Why did expenses increase?')}>Ask <span aria-hidden="true">↗</span></button></section><div className="prompt-chips" aria-label="Suggested copilot questions"><button onClick={() => askCopilot('Why did expenses increase?')}>Why did expenses increase?</button><button onClick={() => askCopilot('Which payments should I review first?')}>Which payments should I review first?</button><button onClick={() => setActiveNav('Cash flow')}>Will we have enough cash next month?</button></div>
        </div>
      </main>
    </div>
  )
}

function Metric({ title, value, change, note, icon, accent }) { return <div className="metric-card"><div className={`metric-icon ${accent}`}>{icon}</div><div><span className="metric-title">{title}</span><strong className="metric-value">{value}</strong><span className={`metric-change ${accent}`}>{change} <small>{note}</small></span></div></div> }
function Signal({ tone, icon, title, body, action }) { return <div className="signal"><span className={`signal-icon ${tone}`}>{icon}</span><div><strong>{title}</strong><p>{body}</p><button>{action} <span>↗</span></button></div></div> }
function Chart() { return <svg className="chart" viewBox="0 0 720 220" preserveAspectRatio="none" role="img" aria-label="Cash flow history and forecast"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#59c4a0" stopOpacity=".2" /><stop offset="1" stopColor="#59c4a0" stopOpacity="0" /></linearGradient></defs><g className="grid-lines"><line x1="0" y1="40" x2="720" y2="40" /><line x1="0" y1="100" x2="720" y2="100" /><line x1="0" y1="160" x2="720" y2="160" /></g><path className="area" d="M0,178 C45,160 75,180 115,140 S180,155 215,124 S265,76 305,108 S350,120 395,72 S440,92 478,82 L478,220 L0,220Z" /><path className="actual-line" d="M0,178 C45,160 75,180 115,140 S180,155 215,124 S265,76 305,108 S350,120 395,72 S440,92 478,82" /><path className="forecast-line" d="M478,82 C525,72 548,116 580,100 S630,110 662,126 S690,116 720,142" /><line className="today-line" x1="478" y1="28" x2="478" y2="205" /><text x="488" y="23">TODAY</text><circle cx="478" cy="82" r="5" /><circle cx="720" cy="142" r="5" /></svg> }

export default App
