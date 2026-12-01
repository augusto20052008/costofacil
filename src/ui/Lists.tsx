import { useState } from 'react'
import { ArrowRight, ClipboardList, Copy, Package, Pencil, Plus, RefreshCw, Search } from 'lucide-react'
import { money, quoteReference } from '../domain/quote'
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

export function Products({ products, refresh, refreshing, seed }: {
  products: Product[]; refresh: () => void; refreshing: boolean; seed: () => void
}) {
  const [filter, setFilter] = useState('')
  const needle = normalize(filter.trim())
  const items = products.filter(({ body }) => normalize(`${body.name} ${body.description}`).includes(needle))

  return (
    <>
      <header className="page-heading">
        <div><h1>Mis productos</h1><p>Reutiliza los costos de tus trabajos al cotizar.</p></div>
        <a className="button primary" href={paths.newQuote}><Plus size={20} aria-hidden="true" /> Nueva cotización</a>
      </header>
      <section className="panel list-panel" aria-label="Catálogo de productos">
        <div className="list-toolbar">
          <Filter label="Buscar productos" filter={filter} onFilter={setFilter} onRefresh={refresh} refreshing={refreshing} />
          <a className="button" href={paths.newProduct}><Plus size={18} aria-hidden="true" /> Nuevo producto</a>
        </div>
        {items.length > 0 ? (
          <>
            <ul className="item-list">
              {items.map(product => (
                <li className="list-row" key={product.id}>
                  <div className="item-label">
                    <span className="item-icon"><Package size={22} aria-hidden="true" /></span>
                    <div><a className="item-title" href={paths.product(product.id)}>{product.body.name}</a>
                      {product.body.description && <p>{product.body.description}</p>}</div>
                  </div>
                  <div className="item-end">
                    <span className="sr-only">Precio sugerido</span>
                    <strong className="amount">{money(product.price_cents)}</strong>
                    <a className="button icon-button" href={paths.product(product.id)} title="Editar ficha"
                      aria-label={`Editar ${product.body.name}`}><Pencil size={17} aria-hidden="true" /></a>
                    <a className="button icon-button" href={paths.duplicate(product.id)} title="Duplicar ficha"
                      aria-label={`Duplicar ${product.body.name}`}><Copy size={17} aria-hidden="true" /></a>
                    <a className="button row-action" href={paths.quoteFrom(product.id)}
                      aria-label={`Cotizar ${product.body.name}`}>Cotizar <ArrowRight size={16} aria-hidden="true" /></a>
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
                  <span className="item-icon"><ClipboardList size={22} aria-hidden="true" /></span>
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
                  <span className="item-icon"><Package size={22} aria-hidden="true" /></span>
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
