import { calculate } from '../domain/quote'
import { exampleProducts } from './examples'
import { conflict } from './store'
import type { Entry, Product, Quote, Store } from './store'

const key = 'costofacil.demo.v2'
const space = 'demo'

function read(): { products: Product[]; quotes: Quote[] } {
  const saved = localStorage.getItem(key)
  if (saved) {
    try {
      const data = JSON.parse(saved)
      if (Array.isArray(data?.products) && Array.isArray(data?.quotes)) return data
    } catch {
      // Older or invalid demo data can be replaced with the examples.
    }
  }

  const now = new Date().toISOString()
  return {
    products: exampleProducts().map((body, index) => ({
      space_id: space, id: `00000000-0000-4000-8000-00000000000${index}`,
      revision: 1, body, price_cents: calculate(body)!.priceCents, updated_at: now,
    })),
    quotes: [],
  }
}

function write(data: ReturnType<typeof read>) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    throw new Error('El navegador no pudo guardar la demo. Revisa el almacenamiento y vuelve a intentar.')
  }
}

function sameBody(left: Entry, right: Entry) {
  return JSON.stringify(left.body) === JSON.stringify(right.body)
}

export const demoStore: Store = {
  async load() {
    const data = read()
    write(data)
    return data
  },
  async saveProduct(entry) {
    const data = read()
    const existing = data.products.find(product => product.id === entry.id)
    if (existing && sameBody(existing, entry) && existing.revision >= entry.revision) return existing
    if ((existing?.revision ?? 0) !== entry.revision) throw conflict()

    const totals = calculate(entry.body)
    if (!totals) throw new Error('Revisa el nombre, las partidas y el porcentaje.')
    const product: Product = {
      ...entry, space_id: space, revision: entry.revision + 1,
      price_cents: totals.priceCents, updated_at: new Date().toISOString(),
    }
    data.products = [product, ...data.products.filter(item => item.id !== product.id)]
    write(data)
    return product
  },
  async writeQuote(entry, productId, finalize) {
    const data = read()
    const existing = data.quotes.find(quote => quote.id === entry.id)
    if (existing && sameBody(existing, entry) && existing.product_id === productId
      && existing.revision >= entry.revision && (!finalize || existing.saved_at)) return existing

    if (existing?.saved_at || (existing?.revision ?? 0) !== entry.revision) throw conflict()
    const totals = finalize ? calculate(entry.body) : null
    if (finalize && !totals) throw new Error('Revisa el nombre, las partidas y el porcentaje.')
    const now = new Date().toISOString()
    const quote: Quote = {
      ...entry, space_id: space, product_id: productId, revision: entry.revision + 1,
      calculation: totals, saved_at: finalize ? now : null, updated_at: now,
    }
    data.quotes = [quote, ...data.quotes.filter(item => item.id !== quote.id)]
    write(data)
    return quote
  },
}
