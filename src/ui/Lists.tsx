import { useState } from 'react'
import { ArrowRight, ClipboardList, Copy, Package, Pencil, Plus, RefreshCw, Search, Tag } from 'lucide-react'
import { FurnitureArt } from './Furniture'
import { money, quoteReference } from '../domain/quote'
import type { QuoteBody } from '../domain/quote'
import type { Product, Quote } from '../data/store'
import { paths } from './routes'

const dateFormat = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'medium', timeZone: 'America/Guayaquil',
})
export function dateLabel(instant: string) {
  return dateFormat.format(new Date(instant))
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es-EC')
}

function Filter({ label, filter, onFilter, onRefresh, refreshing }: {
  label: string; filter: string; onFilter: (filter: string) => void
  onRefresh: () => void; refreshing: boolean
}) {
  return (
    <div className="list-tools">
      <div className="search-box">
        <Search size={19} aria-hidden="true" />
        <input aria-label={label} placeholder={label} type="search" value={filter}
          onChange={event => onFilter(event.target.value)} />
      </div>
      <button className="button icon-button" onClick={onRefresh} disabled={refreshing}
        aria-label="Actualizar lista" title="Actualizar lista">
        <RefreshCw size={18} aria-hidden="true" />
      </button>
    </div>
  )
}

function productSummary(body: QuoteBody) {
  const materials = body.lines.filter(line => line.category === 'materials').length
  const hours = body.lines
    .filter(line => line.category === 'labor' && /hora/i.test(line.unit))
    .reduce((total, line) => total + (Number(line.quantity.replace(',', '.')) || 0), 0)
  const parts = [`${materials} ${materials === 1 ? 'material' : 'materiales'}`]
  if (hours) parts.push(`${String(hours).replace('.', ',')} h de trabajo`)
  return parts.join(' · ')
}

export function Products({ products, quotes, refresh, refreshing, seed }: {
  products: Product[]; quotes: Quote[]; refresh: () => void; refreshing: boolean; seed: () => void
}) {
  const [filter, setFilter] = useState('')
  const needle = normalize(filter.trim())
  const items = products.filter(({ body }) => normalize(`${body.name} ${body.description}`).includes(needle))
  const recent = quotes.filter(quote => quote.saved_at && quote.calculation)
    .sort((a, b) => (b.saved_at ?? '').localeCompare(a.saved_at ?? '')).slice(0, 2)

  return (
    <>
      <header className="page-heading">
        <div><p className="eyebrow">Tu taller</p><h1>Mis productos</h1></div>
        <a className="button primary fab" href={paths.newQuote}><Plus size={20} aria-hidden="true" /> Nueva cotización</a>
      </header>
      <a className="price-banner" href={paths.newQuote}>
        <span>
          <small>¿Te piden un precio?</small>
          <strong>Toca un mueble</strong>
          <small>Los precios base se pueden cambiar</small>
        </span>
        <span className="price-banner-icon"><Tag size={24} aria-hidden="true" /></span>
      </a>
      {recent.length > 0 && (
        <section className="home-section" aria-labelledby="recent-title">
          <div className="home-section-heading">
            <h2 id="recent-title">Recientes ({recent.length})</h2>
            <a href={paths.quotes}>Ver todo</a>
          </div>
          <ul className="item-list panel">
            {recent.map(quote => (
              <li className="list-row product-row" key={quote.id}>
                <a className="item-label" href={paths.quote(quote.id)}>
                  <FurnitureArt name={quote.body.name} size={52} />
                  <span><span className="item-title">{quote.body.name}</span>
                    <p>Guardada {dateLabel(quote.saved_at!)}</p></span>
                </a>
                <span className="price-stack"><strong className="amount">{money(quote.calculation!.priceCents)}</strong><small>cotizado</small></span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="home-section" aria-labelledby="products-title">
        <div className="home-section-heading">
          <h2 id="products-title">Mis productos ({products.length})</h2>
        </div>
      <section className="panel list-panel" aria-label="Catálogo de productos">
        <div className="list-toolbar">
          <Filter label="Buscar productos" filter={filter} onFilter={setFilter} onRefresh={refresh} refreshing={refreshing} />
          <a className="button" href={paths.newProduct}><Plus size={18} aria-hidden="true" /> Nuevo producto</a>
        </div>
        {items.length > 0 ? (
          <>
            <ul className="item-list">
              {items.map(product => (
                <li className="list-row product-row" key={product.id}>
                  <a className="item-label" href={paths.quoteFrom(product.id)} aria-label={`Cotizar ${product.body.name}`}>
                    <FurnitureArt name={product.body.name} />
                    <span><span className="item-title">{product.body.name}</span>
                      <p>{productSummary(product.body)}</p></span>
                  </a>
                  <div className="item-end">
                    <span className="price-stack"><strong className="amount">{money(product.price_cents)}</strong><small>precio base</small></span>
                    <a className="button icon-button" href={paths.product(product.id)} title="Editar ficha"
                      aria-label={`Editar ${product.body.name}`}><Pencil size={17} aria-hidden="true" /></a>
                    <a className="button icon-button" href={paths.duplicate(product.id)} title="Duplicar ficha"
                      aria-label={`Duplicar ${product.body.name}`}><Copy size={17} aria-hidden="true" /></a>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="empty-state">
            <span className="item-icon"><Package size={23} aria-hidden="true" /></span>
            <h2>{needle ? 'Sin resultados' : 'Aún no hay productos'}</h2>
            {needle
              ? <button className="button" onClick={() => setFilter('')}>Limpiar búsqueda</button>
              : <button className="button" onClick={seed}>Cargar mesa de ejemplo</button>}
          </div>
        )}
      </section>
      </section>
    </>
  )
}

export function Quotes({ quotes, refresh, refreshing }: {
  quotes: Quote[]; refresh: () => void; refreshing: boolean
}) {
  const [filter, setFilter] = useState('')
  const [status, setStatus] = useState<'all' | 'draft' | 'saved'>('all')
  const needle = normalize(filter.trim())
  const hasFilter = needle !== '' || status !== 'all'
  const items = quotes.filter(quote => {
    const matchesStatus = status === 'all' || (status === 'saved' ? !!quote.saved_at : !quote.saved_at)
    const title = quote.body.name || 'Borrador sin nombre'
    const searchable = `${title} ${quote.body.description} ${quoteReference(quote.id)}`
    return matchesStatus && normalize(searchable).includes(needle)
  })

  return (
    <>
      <header className="page-heading">
        <div><h1>Cotizaciones</h1><p>Abre un borrador o consulta un precio guardado.</p></div>
        <a className="button primary" href={paths.newQuote}><Plus size={20} aria-hidden="true" /> Nueva cotización</a>
      </header>
      <section className="panel list-panel" aria-label="Historial de cotizaciones">
        <div className="list-toolbar">
          <Filter label="Buscar cotizaciones" filter={filter} onFilter={setFilter} onRefresh={refresh} refreshing={refreshing} />
          <div className="quote-status-filters" role="group" aria-label="Filtrar por estado">
            <button className="button toggle" aria-pressed={status === 'all'} onClick={() => setStatus('all')}>Todas</button>
            <button className="button toggle" aria-pressed={status === 'draft'} onClick={() => setStatus('draft')}>Borradores</button>
            <button className="button toggle" aria-pressed={status === 'saved'} onClick={() => setStatus('saved')}>Guardadas</button>
          </div>
        </div>
        {items.length > 0 ? (
          <ul className="item-list">
            {items.map(quote => (
              <li className="list-row" key={quote.id}>
                <div className="item-label">
                  <FurnitureArt name={quote.body.name} size={48} />
                  <div>
                    <a className="item-title" href={paths.quote(quote.id)}>{quote.body.name || 'Borrador sin nombre'}</a>
                    <p>{dateLabel(quote.saved_at ?? quote.updated_at)}</p>
                  </div>
                </div>
                <div className="item-end">
                  <span className={quote.saved_at ? 'status saved' : 'status'}>{quote.saved_at ? 'Guardada' : 'Borrador'}</span>
                  {quote.calculation && <strong className="amount">{money(quote.calculation.priceCents)}</strong>}
                  <a href={paths.quote(quote.id)} className="button row-action">{quote.saved_at ? 'Abrir' : 'Continuar'} <ArrowRight size={16} aria-hidden="true" /></a>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <span className="item-icon"><ClipboardList size={23} aria-hidden="true" /></span>
            <h2>{hasFilter ? 'Sin resultados' : 'Aún no hay cotizaciones'}</h2>
            {hasFilter
              ? <button className="button" onClick={() => { setFilter(''); setStatus('all') }}>Quitar filtros</button>
              : <a className="button" href={paths.newQuote}>Crear primera cotización</a>}
          </div>
        )}
      </section>
    </>
  )
}

export function QuoteSource({ products }: { products: Product[] }) {
  return (
    <>
      <header className="page-heading">
        <div><h1>Nueva cotización</h1><p>Elige una ficha para copiar sus costos o empieza con una cotización en blanco.</p></div>
        <a className="button primary" href={paths.blankQuote}>
          <Plus size={19} aria-hidden="true" /> Empezar desde cero
        </a>
      </header>
      {products.length > 0 && (
        <section className="panel list-panel" aria-label="Elegir producto">
          <ul className="item-list">
            {products.map(product => (
              <li className="list-row" key={product.id}>
                <div className="item-label">
                  <FurnitureArt name={product.body.name} />
                  <div><a href={paths.quoteFrom(product.id)} className="item-title">{product.body.name}</a>
                    <p>{product.body.description}</p></div>
                </div>
                <a className="button row-action" href={paths.quoteFrom(product.id)}
                  aria-label={`Usar ${product.body.name}`}>Usar ficha <ArrowRight size={16} aria-hidden="true" /></a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
