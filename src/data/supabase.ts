import { createClient } from '@supabase/supabase-js'
import { isPublishable, supabaseOrigin } from './settings'
import { conflict } from './store'
import type { Product, Quote, Store } from './store'

export const demoMode = import.meta.env.MODE === 'demo' || import.meta.env.MODE === 'e2e'
  || (import.meta.env.DEV && !import.meta.env.VITE_SUPABASE_URL && !import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)

type Database = {
  public: {
    Tables: Record<never, never>
    Views: {
      cf_products: { Row: Product; Relationships: [] }
      cf_quotes: { Row: Quote; Relationships: [] }
    }
    Functions: {
      cf_bootstrap: { Args: Record<never, never>; Returns: string }
      cf_save_product: {
        Args: { p_space: string; p_id: string; p_expected_revision: number; p_body: Product['body'] }
        Returns: Product
      }
      cf_write_quote: {
        Args: {
          p_space: string; p_id: string; p_expected_revision: number; p_body: Quote['body']
          p_product: string | null; p_finalize: boolean
        }
        Returns: Quote
      }
    }
  }
}

function clientFromEnv() {
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  const value = import.meta.env.VITE_SUPABASE_URL?.trim()
  if (demoMode || !key || !value || !isPublishable(key)) return null

  const origin = supabaseOrigin(value, import.meta.env.DEV)
  if (!origin) return null
  return createClient<Database>(origin, key, { auth: { detectSessionInUrl: false } })
}

export const supabase = clientFromEnv()

type DatabaseError = { code: string }

function saveError(error: DatabaseError | null) {
  switch (error?.code) {
    case '40001': return conflict()
    case '22023': return new Error('La base rechazó estos datos. Revisa el nombre, las partidas y el porcentaje.')
    case '23503': return new Error('La ficha de origen ya no está disponible. Abre el catálogo para revisarla.')
    case '42501':
    case 'PGRST301': return new Error('La sesión o el espacio ya no están disponibles. Revisa tu acceso.')
    default: return new Error('No se pudo confirmar el guardado. Revisa la conexión y vuelve a intentar.')
  }
}

export async function openStore(): Promise<Store> {
  const client = supabase
  if (!client) throw new Error('La conexión a Supabase no está configurada.')

  const { data: space, error } = await client.rpc('cf_bootstrap')
  if (error || !space) throw new Error('No se pudo abrir Negocio. Revisa la conexión y la configuración de la base.')

  return {
    async load() {
      const products: Product[] = []
      const quotes: Quote[] = []
      const pageSize = 100
      for (let offset = 0; ; offset += pageSize) {
        const [productPage, quotePage] = await Promise.all([
          client.from('cf_products').select('*').eq('space_id', space)
            .order('id').range(offset, offset + pageSize - 1),
          client.from('cf_quotes').select('*').eq('space_id', space)
            .order('id').range(offset, offset + pageSize - 1),
        ])
        if (productPage.error || quotePage.error) throw new Error('No se pudieron cargar los registros de Negocio.')
        products.push(...productPage.data)
        quotes.push(...quotePage.data)
        if (productPage.data.length < pageSize && quotePage.data.length < pageSize) break
      }
      products.sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      quotes.sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      return { products, quotes }
    },
    async saveProduct(entry) {
      const { data, error } = await client.rpc('cf_save_product', {
        p_space: space, p_id: entry.id, p_body: entry.body, p_expected_revision: entry.revision,
      })
      if (error || !data) throw saveError(error)
      return data
    },
    async writeQuote(entry, productId, finalize) {
      const { data, error } = await client.rpc('cf_write_quote', {
        p_space: space, p_id: entry.id, p_body: entry.body, p_expected_revision: entry.revision,
        p_product: productId, p_finalize: finalize,
      })
      if (error || !data) throw saveError(error)
      return data
    },
  }
}
