export const navItems = [
  ['Overview', '⌂', 'main-content'],
  ['Transactions', '↗', 'priority-alerts'],
  ['Invoices', '▣', 'invoice-panel'],
  ['Cash flow', '◒', 'cash-flow-panel'],
  ['Trading Performance Analyst', '↗', 'trader-risk-panel'],
  ['Copilot', '✦', 'copilot-panel'],
]

export function getNavigationTarget(label) {
  return navItems.find(([itemLabel]) => itemLabel === label)?.[2] ?? null
}
