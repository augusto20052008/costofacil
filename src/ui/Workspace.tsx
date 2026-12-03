import { useEffect, useRef, useState } from 'react'
import { BriefcaseBusiness, ClipboardList, LogOut, Moon, Package, Sun } from 'lucide-react'
import { demoStore } from '../data/demo'
import { exampleProducts } from '../data/examples'
import { openStore, supabase } from '../data/supabase'
import type { Entry, Store } from '../data/store'
import { newBody } from '../domain/quote'
import { Brand } from './Brand'
import { Products, Quotes, QuoteSource } from './Lists'
import { QuoteDetails, QuoteDocument } from './QuoteDetails'
import { QuoteEditor } from './QuoteEditor'
import { paths, readRoute } from './routes'

type WorkspaceState = { store: Store; records: Awaited<ReturnType<Store['load']>> }

function startEntry(body = newBody()): Entry {
  return { id: crypto.randomUUID(), revision: 0, body }
}

function replaceItem<T extends { id: string }>(items: T[], item: T) {
  return [item, ...items.filter(existing => existing.id !== item.id)]
}

function ThemeButton() {
  const [dark, setDark] = useState(() => {
    try {
      const choice = localStorage.getItem('costofacil.theme')
      if (choice === 'dark' || choice === 'light') return choice === 'dark'
    } catch {
      // The theme can still be changed for this session.
    }
    return matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  function toggle() {
    setDark(!dark)
    try {
      localStorage.setItem('costofacil.theme', dark ? 'light' : 'dark')
    } catch {
      // No persistence is necessary to apply the theme.
    }
  }

  return (
    <button className="button icon-button" aria-label={dark ? 'Activar tema claro' : 'Activar tema oscuro'} onClick={toggle}>
      {dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
    </button>
  )
}

export function Workspace({ demo = false }: { demo?: boolean }) {
  const [hash, setHash] = useState(location.hash)
  const [workspace, setWorkspace] = useState<WorkspaceState>()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const dirty = useRef(false)
  const mounted = useRef(false)
  const dataVersion = useRef(0)
  const currentHash = useRef(hash)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    let active = true
    mounted.current = true
    const version = dataVersion.current
    async function start() {
      try {
        const store = demo ? demoStore : await openStore()
        const records = await store.load()
        if (active && version === dataVersion.current && !dirty.current) setWorkspace({ store, records })
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : 'No se pudo abrir el taller.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void start()
    return () => {
      active = false
      mounted.current = false
    }
  }, [demo, loadAttempt])

  useEffect(() => {
    function navigate() {
      const next = location.hash
      if (next === currentHash.current) return
      if (dirty.current && !window.confirm('Hay cambios sin guardar. ¿Quieres salir?')) {
        history.replaceState(history.state, '', currentHash.current || paths.products)
        return
      }
      dirty.current = false
      currentHash.current = next
      setHash(next)
      main.current?.focus()
      window.scrollTo(0, 0)
    }
    function preserve(event: BeforeUnloadEvent) {
      if (!dirty.current) return
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('beforeunload', preserve)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('beforeunload', preserve)
    }
  }, [])

  function reload() {
    setError('')
    setNotice('')
    setLoading(true)
    setLoadAttempt(attempt => attempt + 1)
  }

  async function signOut() {
    if (!supabase || (dirty.current && !window.confirm('Hay cambios sin guardar. ¿Quieres cerrar sesión?'))) return
    try {
      const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
      if (signOutError) setError('No se pudo cerrar la sesión. Vuelve a intentar.')
    } catch {
      setError('No se pudo cerrar la sesión. Vuelve a intentar.')
    }
  }

  function go(destination: string) {
    dirty.current = false
    location.hash = destination
  }

  function onDirty(value: boolean) {
    dirty.current = value
    if (value && notice) setNotice('')
  }

  const route = readRoute(hash)
  const inQuotes = hash.startsWith('#/cotizaciones')

  function content() {
    if (!workspace) {
      return (
        <section className="panel empty-state">
          {loading ? <p role="status">Abriendo Negocio…</p> : <button className="button" onClick={reload}>Volver a intentar</button>}
        </section>
      )
    }

    const { store, records } = workspace
    const product = 'id' in route ? records.products.find(item => item.id === route.id) : undefined
    const quote = route.page === 'quote' || route.page === 'copyQuote' || route.page === 'customerQuote'
      ? records.quotes.find(item => item.id === route.id) : undefined

    async function saveProduct(entry: Entry) {
      const item = await store.saveProduct(entry)
      if (!mounted.current) return
      dataVersion.current++
      if (currentHash.current === hash) {
        setNotice('Producto guardado.')
        go(paths.products)
      }
      setWorkspace(previous => previous && ({
        ...previous, records: { ...previous.records, products: replaceItem(previous.records.products, item) },
      }))
    }

    async function saveQuote(entry: Entry, finalize: boolean, productId: string | null) {
      const item = await store.writeQuote(entry, productId, finalize)
      if (!mounted.current) return
      dataVersion.current++
      if (currentHash.current === hash) {
        setNotice(item.saved_at ? 'Cotización guardada.' : 'Borrador guardado.')
        go(paths.quote(item.id))
      }
      setWorkspace(previous => previous && ({
        ...previous, records: { ...previous.records, quotes: replaceItem(previous.records.quotes, item) },
      }))
    }

    if (route.page === 'products') {
      return <Products products={records.products} quotes={records.quotes} refresh={reload} refreshing={loading}
        seed={() => { setNotice(''); go(paths.exampleProduct) }} />
    }
    if (route.page === 'quotes') return <Quotes quotes={records.quotes} refresh={reload} refreshing={loading} />
    if (route.page === 'newQuote') return <QuoteSource products={records.products} />
    if (route.page === 'quote' && quote?.saved_at) return <QuoteDetails key={quote.id} quote={quote} />
    if (route.page === 'customerQuote' && quote?.saved_at && quote.calculation) {
      return <QuoteDocument quote={quote} date={quote.saved_at} priceCents={quote.calculation.priceCents} />
    }
    if (route.page === 'copyQuote' && quote?.saved_at) {
      return <QuoteEditor key={hash} mode="quote" title="Duplicar cotización"
        initial={() => startEntry(quote.body)}
        onSave={(entry, finalize) => saveQuote(entry, finalize, quote.product_id)} onDirty={onDirty} />
    }
    if (route.page === 'newProduct' || route.page === 'exampleProduct' || (product && (route.page === 'product' || route.page === 'duplicate'))) {
      const duplicate = route.page === 'duplicate'
      return <QuoteEditor key={`${hash}:${product?.revision ?? 0}`} mode="product"
        title={duplicate ? 'Duplicar producto' : product ? 'Editar producto' : 'Nuevo producto'}
        initial={() => {
          if (product && !duplicate) return product
          if (product) return startEntry({ ...product.body, name: `${product.body.name.slice(0, 92)} (copia)` })
          return startEntry(route.page === 'exampleProduct' ? exampleProducts()[0] : undefined)
        }}
        onSave={saveProduct} onDirty={onDirty} />
    }
    if (route.page === 'blankQuote' || (route.page === 'quoteFrom' && product) || (route.page === 'quote' && quote)) {
      const productId = quote ? quote.product_id : product?.id ?? null
      return <QuoteEditor key={`${hash}:${quote?.revision ?? 0}`} mode="quote" title={quote ? 'Continuar borrador' : 'Nueva cotización'}
        initial={() => quote ?? startEntry(product?.body)}
        onSave={(entry, finalize) => saveQuote(entry, finalize, productId)}
        onDirty={onDirty} />
    }
    return (
      <section className="panel empty-state">
        <h1>Registro no disponible</h1>
        <a className="button" href={inQuotes ? paths.quotes : paths.products}>Volver al listado</a>
      </section>
    )
  }

  return (
    <div className="app-layout">
      <a className="skip-link" href="#contenido" onClick={event => { event.preventDefault(); main.current?.focus() }}>Saltar al contenido</a>
      <aside className="sidebar">
        <a href={paths.products} className="brand-link"><Brand /></a>
        <nav aria-label="Navegación principal">
          <a href={paths.products} aria-current={!inQuotes ? 'page' : undefined}><Package size={21} aria-hidden="true" /> Productos</a>
          <a href={paths.quotes} aria-current={inQuotes ? 'page' : undefined}><ClipboardList size={21} aria-hidden="true" /> Cotizaciones</a>
        </nav>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="space-label"><BriefcaseBusiness size={18} aria-hidden="true" /> <strong>Negocio</strong>
            {demo && <span className="demo-badge">Datos de ejemplo</span>}</div>
          <div className="top-actions">
            <ThemeButton />
            {!demo && <button className="button icon-button" aria-label="Cerrar sesión" title="Cerrar sesión"
              onClick={() => void signOut()}><LogOut size={19} aria-hidden="true" /></button>}
          </div>
        </header>
        <main className="workspace-main" id="contenido" tabIndex={-1} ref={main}>
          {error && <p className="alert" role="alert">{error}</p>}
          {notice && <p className="notice" role="status">{notice}</p>}
          {content()}
        </main>
      </div>
    </div>
  )
}
