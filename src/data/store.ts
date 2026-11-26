import type { Calculation, QuoteBody } from '../domain/quote'

export type Product = {
  space_id: string
  id: string
  revision: number
  body: QuoteBody
  price_cents: number
  updated_at: string
}

export type Quote = {
  space_id: string
  id: string
  product_id: string | null
  revision: number
  body: QuoteBody
  calculation: Calculation | null
  saved_at: string | null
  updated_at: string
}

export type Entry = { id: string; revision: number; body: QuoteBody }

export interface Store {
  load(): Promise<{ products: Product[]; quotes: Quote[] }>
  saveProduct(entry: Entry): Promise<Product>
  writeQuote(entry: Entry, productId: string | null, finalize: boolean): Promise<Quote>
}

export function conflict() {
  return new Error('Este registro cambió en otra sesión. Conserva tus cambios y vuelve a abrir el registro para revisar la versión guardada.')
}
