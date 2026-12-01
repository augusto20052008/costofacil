export const categories = {
  materials: 'Materiales',
  labor: 'Mano de obra',
  other: 'Otros gastos',
} as const

export type Category = keyof typeof categories

export interface Line {
  id: string
  category: Category
  label: string
  unit: string
  quantity: string
  unitCost: string
}

export interface QuoteBody {
  name: string
  description: string
  markup: string
  lines: Line[]
}

export interface Calculation {
  subtotals: Record<Category, number>
  costCents: number
  profitCents: number
  priceCents: number
}

export const maxLines = 60

function parseFixed(raw: string, precision: number, max: bigint) {
  const pattern = new RegExp(`^[0-9]{1,6}(?:[.,][0-9]{1,${precision}})?$`)
  if (pattern.exec(raw)?.[0] !== raw) return null

  const [whole = '', fraction = ''] = raw.split(/[.,]/)
  const value = BigInt(whole + fraction.padEnd(precision, '0'))
  return value <= max ? value : null
}

export function lineAmount(line: Line): number | null {
  const quantity = parseFixed(line.quantity, 3, 100_000_000n)
  const unitCost = parseFixed(line.unitCost, 2, 10_000_000n)
  if (!line.label.trim() || quantity === null || quantity === 0n || unitCost === null) return null

  return Number((quantity * unitCost + 500n) / 1000n)
}

export function calculate(body: QuoteBody): Calculation | null {
  const markup = parseFixed(body.markup, 2, 100_000n)
  if (!body.name.trim() || markup === null || body.lines.length > maxLines) return null

  const subtotals = { materials: 0, labor: 0, other: 0 }
  for (const line of body.lines) {
    const amount = lineAmount(line)
    if (amount === null) return null
    subtotals[line.category] += amount
  }

  const costCents = subtotals.materials + subtotals.labor + subtotals.other
  if (!costCents) return null

  const profitCents = Number((BigInt(costCents) * markup + 5000n) / 10000n)
  return { subtotals, costCents, profitCents, priceCents: costCents + profitCents }
}

const usd = new Intl.NumberFormat('es-EC', {
  style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol',
})

export function money(cents: number) {
  return usd.format(cents / 100).replace(/[\u00a0\u202f]/g, '')
}

export function quoteReference(id: string) {
  return `CF-${id.toUpperCase()}`
}

export function whatsappMessage(body: QuoteBody, priceCents: number) {
  return [
    'Hola, te comparto la cotización de CostoFácil.',
    body.name.trim(),
    body.description.trim(),
    `Precio: ${money(priceCents)}`,
  ].filter(Boolean).join('\n')
}

export function whatsappNumber(raw: string): string | null {
  const compact = raw.replace(/[\s().-]/g, '')
  if (/^09\d{8}$/.test(compact)) return `593${compact.slice(1)}`
  const international = compact.replace(/^\+/, '')
  return /^[1-9]\d{7,14}$/.test(international) ? international : null
}

export function whatsappUrl(message: string, number?: string) {
  const query = new URLSearchParams({ text: message })
  return `https://wa.me/${number ? whatsappNumber(number) ?? '' : ''}?${query.toString()}`
}

export function newLine(category: Category): Line {
  return {
    id: crypto.randomUUID(), category, label: '', quantity: '1',
    unit: category === 'labor' ? 'hora' : '', unitCost: '',
  }
}

export function newBody(): QuoteBody {
  return { name: '', description: '', markup: '30', lines: [newLine('materials')] }
}
