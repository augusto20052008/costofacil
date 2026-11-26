import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Check, Clipboard, MessageCircle } from 'lucide-react'
import { money, whatsappMessage, whatsappUrl } from '../domain/quote'
import type { Quote } from '../data/store'
import { dateLabel } from './Lists'
import { Totals } from './QuoteEditor'
import { paths } from './routes'

export function QuoteDetails({ quote }: { quote: Quote }) {
  const [sharing, setSharing] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
  const preview = useRef<HTMLTextAreaElement>(null)
  const totals = quote.calculation

  useEffect(() => {
    if (sharing) preview.current?.focus()
  }, [sharing])

  if (!totals || !quote.saved_at) return null
  const message = whatsappMessage(quote.body, totals.priceCents)

  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setCopyStatus('Mensaje copiado')
    } catch {
      preview.current?.focus()
      preview.current?.select()
      setCopyStatus('Texto seleccionado. Puedes copiarlo manualmente.')
    }
  }

  return (
    <>
      <a className="back-link" href={paths.quotes}><ArrowLeft size={17} aria-hidden="true" /> Cotizaciones</a>
      <header className="page-heading">
        <div><h1>{quote.body.name}</h1><p>{dateLabel(quote.saved_at)}</p></div>
        <span className="status saved"><Check size={15} aria-hidden="true" /> Guardada</span>
      </header>
      <div className="editor-layout">
        <section className="panel editor-panel">
          <h2>Para el cliente</h2>
          {quote.body.description && <p>{quote.body.description}</p>}
          {sharing ? (
            <>
              <label>Mensaje listo para WhatsApp<textarea ref={preview} readOnly rows={5} value={message} /></label>
              <div className="share-actions">
                <button className="button" onClick={() => void copy()}><Clipboard size={17} aria-hidden="true" /> Copiar texto</button>
                <a className="button primary" href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer">
                  Abrir WhatsApp <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
              {copyStatus && <p className="muted" role="status">{copyStatus}</p>}
            </>
          ) : (
            <button className="button primary inline-action" onClick={() => setSharing(true)}>
              <MessageCircle size={18} aria-hidden="true" /> Preparar para WhatsApp
            </button>
          )}
        </section>
        <aside className="panel price-panel" aria-label="Resumen de la cotización">
          <p>Precio guardado</p>
          <strong className="hero-price amount">{money(totals.priceCents)}</strong>
          <Totals totals={totals} markup={quote.body.markup} />
        </aside>
      </div>
    </>
  )
}
