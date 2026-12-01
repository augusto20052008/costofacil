import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, Clipboard, Copy, FileText, MessageCircle, Printer } from 'lucide-react'
import { money, quoteReference, whatsappMessage, whatsappNumber, whatsappUrl } from '../domain/quote'
import type { Quote } from '../data/store'
import { Brand } from './Brand'
import { dateLabel } from './Lists'
import { Totals } from './QuoteEditor'
import { paths } from './routes'

export function QuoteDetails({ quote }: { quote: Quote }) {
  const [sharing, setSharing] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
  const [phone, setPhone] = useState('')
  const preview = useRef<HTMLTextAreaElement>(null)
  const totals = quote.calculation
  const invalidPhone = phone.trim() !== '' && !whatsappNumber(phone)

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
        <div><h1>{quote.body.name}</h1><p>{dateLabel(quote.saved_at)} · <span className="quote-reference">{quoteReference(quote.id)}</span></p></div>
        <span className="status saved"><Check size={15} aria-hidden="true" /> Guardada</span>
      </header>
      <div className="editor-layout">
        <section className="panel editor-panel">
          <h2>Para el cliente</h2>
          {quote.body.description && <p>{quote.body.description}</p>}
          {sharing ? (
            <>
              <label>Mensaje listo para WhatsApp<textarea ref={preview} readOnly rows={5} value={message} /></label>
              <details className="recipient-options">
                <summary>Elegir número de WhatsApp</summary>
                <label>Teléfono del cliente (opcional)
                  <input type="tel" value={phone} maxLength={34} autoComplete="off"
                    aria-invalid={invalidPhone} aria-describedby="recipient-help"
                    onChange={event => setPhone(event.target.value)} />
                </label>
                <p id="recipient-help" className={invalidPhone ? 'field-error' : 'muted'}>
                  Usa un celular ecuatoriano que empiece por 09 o un número con código de país.
                </p>
              </details>
              <div className="share-actions">
                <button className="button" onClick={() => void copy()}><Clipboard size={17} aria-hidden="true" /> Copiar texto</button>
                {invalidPhone ? (
                  <button className="button primary" disabled>Abrir WhatsApp</button>
                ) : (
                  <a className="button primary" href={whatsappUrl(message, phone)} target="_blank" rel="noopener noreferrer">
                    <MessageCircle size={17} aria-hidden="true" /> Abrir WhatsApp
                  </a>
                )}
              </div>
              {copyStatus && <p className="muted" role="status">{copyStatus}</p>}
            </>
          ) : (
            <button className="button primary inline-action" onClick={() => setSharing(true)}>
              <MessageCircle size={18} aria-hidden="true" /> Preparar para WhatsApp
            </button>
          )}
          <div className="share-actions quote-secondary-actions">
            <a className="button" href={paths.customerQuote(quote.id)}>
              <FileText size={17} aria-hidden="true" /> Ver cotización para el cliente
            </a>
            <a className="button" href={paths.copyQuote(quote.id)}>
              <Copy size={17} aria-hidden="true" /> Duplicar cotización
            </a>
          </div>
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

export function QuoteDocument({ quote, date, priceCents }: { quote: Quote; date: string; priceCents: number }) {
  const reference = quoteReference(quote.id)

  useEffect(() => {
    const previous = document.title
    document.title = `Cotización ${reference} · CostoFácil`
    return () => { document.title = previous }
  }, [reference])

  return (
    <>
      <div className="quote-document-tools">
        <a className="back-link" href={paths.quote(quote.id)}><ArrowLeft size={17} aria-hidden="true" /> Volver a la cotización</a>
        <button className="button primary" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" /> Imprimir o guardar PDF
        </button>
      </div>
      <article className="panel quote-document" aria-labelledby="quote-document-name">
        <header className="quote-document-header">
          <Brand />
          <p>Cotización</p>
        </header>
        <dl className="quote-document-meta">
          <div><dt>Referencia</dt><dd className="quote-reference">{reference}</dd></div>
          <div><dt>Fecha</dt><dd><time dateTime={date}>{dateLabel(date)}</time></dd></div>
        </dl>
        <div className="quote-document-work">
          <h1 id="quote-document-name">{quote.body.name}</h1>
          {quote.body.description && <p>{quote.body.description}</p>}
        </div>
        <div className="quote-document-total">
          <span>Precio cotizado (USD)</span>
          <strong className="amount">{money(priceCents)}</strong>
        </div>
      </article>
    </>
  )
}
