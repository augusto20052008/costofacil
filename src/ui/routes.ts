const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/

export const paths = {
  products: '#/productos',
  quotes: '#/cotizaciones',
  newProduct: '#/productos/nuevo',
  exampleProduct: '#/productos/ejemplo',
  newQuote: '#/cotizaciones/nueva',
  blankQuote: '#/cotizaciones/nueva/desde-cero',
  product: (id: string) => `#/productos/${id}`,
  duplicate: (id: string) => `#/productos/${id}/duplicar`,
  quote: (id: string) => `#/cotizaciones/${id}`,
  copyQuote: (id: string) => `#/cotizaciones/${id}/duplicar`,
  customerQuote: (id: string) => `#/cotizaciones/${id}/cliente`,
  quoteFrom: (id: string) => `#/cotizaciones/nueva/${id}`,
}

export function readRoute(hash: string) {
  if (hash === paths.newProduct) return { page: 'newProduct' } as const
  if (hash === paths.exampleProduct) return { page: 'exampleProduct' } as const
  if (hash === paths.quotes) return { page: 'quotes' } as const
  if (hash === paths.newQuote) return { page: 'newQuote' } as const
  if (hash === paths.blankQuote) return { page: 'blankQuote' } as const
  if (!hash || hash === paths.products) return { page: 'products' } as const

  const [, section, item, action, extra] = hash.split('/')
  if (extra !== undefined) return { page: 'missing' } as const
  if (section === 'productos' && item && uuid.test(item)) {
    if (action === 'duplicar') return { page: 'duplicate', id: item } as const
    if (!action) return { page: 'product', id: item } as const
  }
  if (section === 'cotizaciones') {
    if (item === 'nueva' && action && uuid.test(action)) return { page: 'quoteFrom', id: action } as const
    if (item && uuid.test(item)) {
      if (action === 'duplicar') return { page: 'copyQuote', id: item } as const
      if (action === 'cliente') return { page: 'customerQuote', id: item } as const
      if (!action) return { page: 'quote', id: item } as const
    }
  }
  return { page: 'missing' } as const
}
