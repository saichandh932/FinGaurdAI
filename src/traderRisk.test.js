import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDailySummary, calculateTradeRisk, formatINR } from './traderRisk.js'

test('calculates absolute entry-stop risk and alerts only when it exceeds the budget', () => {
  assert.deepEqual(calculateTradeRisk({
    entryPrice: '100',
    stopPrice: '95',
    positionSize: '10',
    riskBudget: '49',
  }), {
    valid: true,
    estimatedLoss: 50,
    riskBudget: 49,
    exceedsLimit: true,
  })

  assert.equal(calculateTradeRisk({
    entryPrice: '95',
    stopPrice: '100',
    positionSize: '10',
    riskBudget: '50',
  }).exceedsLimit, false)
})

test('rejects missing, non-finite, non-positive, and equal-price inputs', () => {
  for (const inputs of [
    { entryPrice: '', stopPrice: '95', positionSize: '10', riskBudget: '50' },
    { entryPrice: 'Infinity', stopPrice: '95', positionSize: '10', riskBudget: '50' },
    { entryPrice: '100', stopPrice: '95', positionSize: '0', riskBudget: '50' },
    { entryPrice: '100', stopPrice: '95', positionSize: '10', riskBudget: '-1' },
    { entryPrice: '100', stopPrice: '100', positionSize: '10', riskBudget: '50' },
    { entryPrice: '1e308', stopPrice: '1', positionSize: '1e308', riskBudget: '50' },
  ]) {
    assert.equal(calculateTradeRisk(inputs).valid, false)
  }
})

test('allows a zero risk budget and flags any positive estimated loss', () => {
  const assessment = calculateTradeRisk({
    entryPrice: '100',
    stopPrice: '99',
    positionSize: '1',
    riskBudget: '0',
  })

  assert.equal(assessment.valid, true)
  assert.equal(assessment.exceedsLimit, true)
})

test('formats INR and generates a summary that reflects current local state', () => {
  assert.equal(formatINR(123456.78), '₹1,23,456.78')
  const text = buildDailySummary({
    date: '5 December 2026',
    openDemoAlerts: 2,
    dismissedDemoAlerts: 1,
    riskInputs: { entryPrice: '100', stopPrice: '90', positionSize: '10', riskBudget: '50' },
    riskAssessment: { valid: true, estimatedLoss: 100, riskBudget: 50, exceedsLimit: true },
    riskAlertDismissed: false,
    projectedCash: '11.4',
    invoiceStage: 'ready',
  })

  assert.match(text, /2 open, 1 dismissed/)
  assert.match(text, /₹100.00 \(above the ₹50.00 user-set limit\)/)
  assert.match(text, /no document was uploaded or parsed/)
  assert.match(text, /no live account, market feed, model, email, or trade execution/)
})
