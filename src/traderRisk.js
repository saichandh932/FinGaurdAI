export const DEFAULT_TRADE_RISK_INPUTS = {
  entryPrice: '100',
  stopPrice: '95',
  positionSize: '10',
  riskBudget: '250',
}

export function calculateTradeRisk(inputs) {
  const keys = ['entryPrice', 'stopPrice', 'positionSize', 'riskBudget']
  if (keys.some((key) => inputs[key] == null || String(inputs[key]).trim() === '')) {
    return { valid: false, error: 'Enter a value in every field.' }
  }
  const values = keys.map((key) => Number(inputs[key]))

  if (values.slice(0, 3).some((value) => !Number.isFinite(value) || value <= 0) ||
      !Number.isFinite(values[3]) || values[3] < 0) {
    return { valid: false, error: 'Prices and position size must be positive; risk budget cannot be negative.' }
  }

  const [entryPrice, stopPrice, positionSize, riskBudget] = values
  if (entryPrice === stopPrice) {
    return { valid: false, error: 'Entry and stop prices must be different.' }
  }

  const estimatedLoss = Math.abs(entryPrice - stopPrice) * positionSize
  if (!Number.isFinite(estimatedLoss)) {
    return { valid: false, error: 'Calculated loss exceeds the supported number range.' }
  }
  return {
    valid: true,
    estimatedLoss,
    riskBudget,
    exceedsLimit: estimatedLoss > riskBudget,
  }
}

export function formatINR(amount) {
  if (!Number.isFinite(amount)) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

export function buildDailySummary({
  date,
  openDemoAlerts,
  dismissedDemoAlerts,
  riskInputs,
  riskAssessment,
  riskAlertDismissed,
  projectedCash,
  invoiceStage,
}) {
  const riskLine = riskAssessment.valid
    ? `Estimated trade risk: ${formatINR(riskAssessment.estimatedLoss)} (${riskAssessment.exceedsLimit ? 'above' : 'within'} the ${formatINR(riskAssessment.riskBudget)} user-set limit). Alert: ${riskAssessment.exceedsLimit ? (riskAlertDismissed ? 'dismissed' : 'open') : 'none'}.`
    : `Estimated trade risk: unavailable — ${riskAssessment.error}`

  return [
    `FinGuard local daily summary — ${date}`,
    'Demo workspace; no live account, market feed, model, email, or trade execution.',
    `Sample alerts: ${openDemoAlerts} open, ${dismissedDemoAlerts} dismissed.`,
    `Trader risk inputs (INR): entry ${riskInputs.entryPrice || '—'}, stop ${riskInputs.stopPrice || '—'}, position size ${riskInputs.positionSize || '—'}, risk budget ${riskInputs.riskBudget || '—'}.`,
    riskLine,
    `What-if simulator: illustrative projected cash ₹${projectedCash} Cr.`,
    `Invoice workflow: ${invoiceStage === 'ready' ? 'not started' : invoiceStage === 'complete' ? 'sample validation complete' : 'sample validation in progress'}; no document was uploaded or parsed.`,
  ].join('\n')
}
