import { describe, expect, it } from 'vitest'
import { exampleProducts } from '../src/data/examples'
import { calculate, money, whatsappMessage, whatsappNumber, whatsappUrl } from '../src/domain/quote'

const table = exampleProducts()[0]!

describe('cálculo de cotizaciones', () => {
  it('reproduce la mesa del caso de aceptación', () => {
    expect(calculate(table)).toEqual({
      subtotals: { materials: 9270, labor: 4200, other: 800 },
      costCents: 14270, profitCents: 4281, priceCents: 18551,
    })
    expect(calculate({ ...table, markup: '40' })?.priceCents).toBe(19978)
    expect(calculate({ ...table, markup: '0' })?.priceCents).toBe(14270)
    expect(calculate({ ...table, markup: '12,5' })?.priceCents).toBe(16054)
  })

  it('redondea cada partida antes de redondear el recargo', () => {
    const line = { ...table.lines[0]!, quantity: '0,5', unitCost: '0,01' }
    const totals = calculate({ ...table, markup: '50', lines: [line, { ...line, id: crypto.randomUUID() }] })
    expect(totals).toMatchObject({ costCents: 2, profitCents: 1, priceCents: 3 })
  })

  it.each(['12abc', '1e2', '-1', '1.234,50', '8 ', '8\n', '100000,01', ''])('rechaza el valor unitario %j', value => {
    expect(calculate({ ...table, lines: [{ ...table.lines[0]!, unitCost: value }] })).toBeNull()
  })

  it('prepara solamente la descripción y el precio público', () => {
    const message = whatsappMessage(table, 18551)
    expect(message).toContain(money(18551))
    expect(message).not.toContain(money(14270))
    expect(message).not.toContain(money(4281))
    expect(message).not.toContain('Tablones')
    const url = new URL(whatsappUrl(message))
    expect(url.origin).toBe('https://wa.me')
    expect(url.searchParams.get('text')).toBe(message)
  })

  it('normaliza números de WhatsApp ecuatorianos e internacionales', () => {
    expect(whatsappNumber('099 000 0000')).toBe('593990000000')
    expect(whatsappNumber('+593 (99) 000-0000')).toBe('593990000000')
    expect(whatsappNumber('+1 202 555 0100')).toBe('12025550100')
    expect(whatsappNumber('099 000 abc')).toBeNull()
    expect(whatsappNumber('+093990000000')).toBeNull()
    expect(new URL(whatsappUrl('Cotización', '+593 99 000 0000')).pathname).toBe('/593990000000')
  })
})
