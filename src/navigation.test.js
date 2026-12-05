import test from 'node:test'
import assert from 'node:assert/strict'
import { getNavigationTarget, navItems } from './navigation.js'

test('every desktop and mobile nav item has a stable section target', () => {
  assert.deepEqual(
    navItems.map(([label, , target]) => [label, target]),
    [
      ['Overview', 'main-content'],
      ['Transactions', 'priority-alerts'],
      ['Invoices', 'invoice-panel'],
      ['Cash flow', 'cash-flow-panel'],
      ['Trading Performance Analyst', 'trader-risk-panel'],
      ['Copilot', 'copilot-panel'],
    ],
  )

  assert.equal(getNavigationTarget('Unknown'), null)
})
