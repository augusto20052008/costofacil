import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Check, Plus, Save, Trash2, TrendingUp } from 'lucide-react'
import { calculate, categories, lineAmount, maxLines, money, newLine } from '../domain/quote'
import type { Calculation, Category, Line, QuoteBody } from '../domain/quote'
import type { Entry } from '../data/store'
import { paths } from './routes'

export function Totals({ totals, markup }: { totals: Calculation; markup: string }) {
  return (
    <dl className="totals">
      {Object.entries(categories).map(([key, label]) => (
        <div key={key}><dt>{label}</dt><dd>{money(totals.subtotals[key as Category])}</dd></div>
      ))}
      <div className="totals-cost"><dt>Costo total</dt><dd>{money(totals.costCents)}</dd></div>
      <div><dt>Ganancia estimada ({markup.replace('.', ',')} %)</dt><dd>{money(totals.profitCents)}</dd></div>
    </dl>
  )
}

function PricePanel({ totals, markup }: { totals: Calculation | null; markup: string }) {
  return (
    <aside className="panel price-panel" aria-label="Resumen de precio">
      <p>Precio sugerido</p>
      <strong className="hero-price amount">{totals ? money(totals.priceCents) : '—'}</strong>
      {totals
        ? <Totals totals={totals} markup={markup} />
        : <p className="muted">Completa el nombre, las partidas y el porcentaje para calcular el precio.</p>}
    </aside>
  )
}

const shares: { key: Category | 'profit'; label: string }[] = [
  { key: 'materials', label: 'Materiales' },
  { key: 'labor', label: 'Mano de obra' },
  { key: 'other', label: 'Otros gastos' },
  { key: 'profit', label: 'Tu ganancia' },
]

function percent(part: number, total: number) {
  return total ? Math.round((part * 100) / total) : 0
}

function PriceHero({ totals }: { totals: Calculation | null }) {
  return (
    <aside className="price-hero-block" aria-label="Resumen de precio">
      <div className="panel price-hero">
        <p>Cobra por este trabajo</p>
        <strong className="hero-price amount">{totals ? money(totals.priceCents) : '—'}</strong>
        {totals && <span className="profit-pill">Ganas {money(totals.profitCents)} en este trabajo</span>}
      </div>
    </aside>
  )
}

function Breakdown({ totals }: { totals: Calculation }) {
  const parts = shares.map(share => ({
    ...share, cents: share.key === 'profit' ? totals.profitCents : totals.subtotals[share.key],
  })).filter(part => part.cents > 0)
  return (
    <section className="panel editor-panel" aria-labelledby="breakdown-title">
      <h2 id="breakdown-title">¿De dónde sale el precio?</h2>
      <div className="share-bar" aria-hidden="true">
        {parts.map(part => <span key={part.key} className={`share-${part.key}`} style={{ flexGrow: part.cents }} />)}
      </div>
      <dl className="totals share-list">
        {parts.map(part => (
          <div key={part.key}><dt><span className={`dot share-${part.key}`} aria-hidden="true" />
            {part.label} · {percent(part.cents, totals.priceCents)} %</dt><dd>{money(part.cents)}</dd></div>
        ))}
        <div className="totals-cost"><dt>Te cuesta hacerlo</dt><dd>{money(totals.costCents)}</dd></div>
      </dl>
    </section>
  )
}

function MarkupFields({ value, onChange, showError }: {
  value: string; onChange: (markup: string) => void; showError: boolean
}) {
  const presets = ['20', '30', '40']
  const [custom, setCustom] = useState(!presets.includes(value))
  const other = custom || !presets.includes(value)
  return (
    <section className="panel editor-panel" aria-labelledby="markup-title">
      <div className="section-heading">
        <h2 id="markup-title">¿Cuánto quieres ganar?</h2>
        <span className="muted small-note">sobre el costo</span>
      </div>
      <div className="markup-options">
        {presets.map(option => (
          <button className="button toggle" type="button" key={option} aria-pressed={!other && value === option}
            onClick={() => { setCustom(false); onChange(option) }}>{option} %</button>
        ))}
        <button className="button toggle" type="button" aria-pressed={other}
          onClick={() => { setCustom(true); document.getElementById('markup-input')?.focus() }}>Otro</button>
      </div>
      <label hidden={!other}>Porcentaje<input id="markup-input" inputMode="decimal" value={value} maxLength={10}
        aria-invalid={showError} aria-describedby={showError ? 'markup-error' : undefined}
        onChange={event => onChange(event.target.value)} /></label>
      {showError && <p className="field-error" id="markup-error">Ingresa un porcentaje de 0 a 1.000, con hasta dos decimales.</p>}
    </section>
  )
}

function CostLine({ line, index, onChange, onRemove, showErrors }: {
  line: Line; index: number; onChange: (line: Line) => void; onRemove: () => void; showErrors: boolean
}) {
  const amount = lineAmount(line)
  const problem = showErrors && amount === null
  const errorId = `error-${line.id}`
  const prefix = `${categories[line.category]}, partida ${index + 1}`
  const [open, setOpen] = useState(() => !line.label.trim())
  if (!open && !problem) {
    return (
      <div className="cost-summary">
        <button type="button" className="cost-summary-button" aria-label={`Editar ${prefix}: ${line.label}`}
          onClick={() => setOpen(true)}>
          <span><strong>{line.label}</strong>
            <small>{line.quantity}{line.unit ? ` ${line.unit}` : ''} × {money(Math.round(Number(line.unitCost.replace(',', '.')) * 100) || 0)}</small></span>
          <span className="cost-summary-amount">{amount === null ? '—' : money(amount)}</span>
        </button>
      </div>
    )
  }
  return (
    <div className="cost-row">
      <label>Concepto<input autoComplete="off" maxLength={100} value={line.label}
        aria-label={`${prefix}: concepto`} aria-describedby={problem ? errorId : undefined}
        aria-invalid={problem && !line.label.trim()} id={`line-${line.id}`}
        onChange={event => onChange({ ...line, label: event.target.value })} /></label>
      <label>Cantidad<input inputMode="decimal" maxLength={12} value={line.quantity}
        aria-label={`${prefix}: cantidad`} aria-describedby={problem ? errorId : undefined}
        onChange={event => onChange({ ...line, quantity: event.target.value })} /></label>
      <label>Unidad<input autoComplete="off" maxLength={24} value={line.unit}
        aria-label={`${prefix}: unidad`}
        onChange={event => onChange({ ...line, unit: event.target.value })} /></label>
      <label>Valor unitario<input inputMode="decimal" maxLength={12} value={line.unitCost}
        aria-label={`${prefix}: valor unitario`} aria-describedby={problem ? errorId : undefined}
        onChange={event => onChange({ ...line, unitCost: event.target.value })} /></label>
      <div className="line-cost">
        <output aria-label={`Subtotal de ${prefix}`}>{amount === null ? '—' : money(amount)}</output>
        <button type="button" className="button icon-button delete-button" onClick={onRemove}
          title="Quitar partida" aria-label={`Quitar ${prefix}`}><Trash2 size={17} aria-hidden="true" /></button>
        {amount !== null && <button type="button" className="button icon-button" onClick={() => setOpen(false)}
          title="Listo" aria-label={`Cerrar ${prefix}`}><Check size={17} aria-hidden="true" /></button>}
      </div>
      {problem && <p className="field-error" id={errorId}>Revisa el concepto, la cantidad y el valor unitario.</p>}
    </div>
  )
}

export function QuoteEditor({ initial, title, mode, onSave, onDirty }: {
  initial: () => Entry; title: string; mode: 'product' | 'quote'
  onSave: (entry: Entry, finalize: boolean) => Promise<void>
  onDirty: (dirty: boolean) => void
}) {
  const [entry] = useState(initial)
  const [body, setBody] = useState(entry.body)
  const [review, setReview] = useState(false)
  const [showErrors, setShowErrors] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const inFlight = useRef(false)
  const onFocus = useRef<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  const totals = calculate(body)
  const costOnly = totals ?? calculate({ ...body, markup: '0' })
  const invalidMarkup = showErrors && !!costOnly && !totals
  const costStep = mode === 'quote' && !review
  const back = mode === 'product' ? paths.products : paths.quotes

  useEffect(() => {
    if (!onFocus.current) return
    document.getElementById(onFocus.current)?.focus()
    onFocus.current = null
  }, [body.lines])

  useEffect(() => {
    if (review) heading.current?.focus()
  }, [review])

  function change(next: QuoteBody) {
    setBody(next)
    onDirty(true)
    if (error) setError('')
  }

  async function persist(finalize: boolean) {
    if (inFlight.current) return
    if (finalize && !totals) {
      setShowErrors(true)
      setError('Completa el nombre, las partidas válidas y el porcentaje.')
      return
    }
    inFlight.current = true
    onDirty(true)
    setBusy(true)
    setError('')
    try {
      await onSave({ ...entry, body }, finalize)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No se pudo guardar. Vuelve a intentar.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === 'product') {
      void persist(true)
      return
    }
    if (review) {
      if (!totals) {
        setShowErrors(true)
        setError('Ingresa un porcentaje válido para calcular el precio.')
        return
      }
      setConfirming(true)
      return
    }
    if (!costOnly) {
      setShowErrors(true)
      setError('Completa el nombre y al menos una partida con costo. Puedes guardar un borrador.')
      return
    }
    setError('')
    setReview(true)
  }

  function add(category: Category) {
    const line = newLine(category)
    onFocus.current = `line-${line.id}`
    change({ ...body, lines: [...body.lines, line] })
  }

  return (
    <>
      {review ? (
        <button type="button" className="back-link back-button" onClick={() => {
          setError('')
          setReview(false)
          heading.current?.focus()
        }}><ArrowLeft size={17} aria-hidden="true" /> Volver a costos</button>
      ) : (
        <a className="back-link" href={back}><ArrowLeft size={17} aria-hidden="true" /> {mode === 'product' ? 'Productos' : 'Cotizaciones'}</a>
      )}
      <header className={review ? 'page-heading price-review-heading' : 'page-heading'}>
        <div><h1 ref={heading} tabIndex={-1}>{review ? 'Precio sugerido' : title}</h1>
          {review && <p>{body.name}</p>}</div>
      </header>
      <form noValidate onSubmit={submit}>
        <fieldset className="editor-fieldset" disabled={busy}>
          <div className={`editor-layout${review ? ' price-review' : mode === 'quote' ? ' cost-step' : ''}`}>
            {review && <PriceHero totals={totals} />}
            <div className="editor-main">
              {!review ? (
                <>
                  <section className="panel editor-panel" aria-labelledby="work-title">
                    <h2 id="work-title">Datos del trabajo</h2>
                    <label>Nombre<input value={body.name} onChange={event => change({ ...body, name: event.target.value })}
                      maxLength={100} autoComplete="off" aria-required="true" aria-invalid={showErrors && !body.name.trim()} /></label>
                    <label>Descripción para el cliente<textarea value={body.description} maxLength={240} rows={2}
                      onChange={event => change({ ...body, description: event.target.value })} /></label>
                  </section>
                  {(Object.keys(categories) as Category[]).map(category => (
                    <section className="panel editor-panel" key={category} aria-labelledby={`group-${category}`}>
                      <div className="section-heading">
                        <h2 id={`group-${category}`}>{categories[category]}</h2>
                        {costOnly && <span className="subtotal-pill">{money(costOnly.subtotals[category])}</span>}
                      </div>
                      {body.lines.filter(line => line.category === category).map((line, index) => (
                        <CostLine key={line.id} line={line} index={index} showErrors={showErrors}
                          onChange={next => change({ ...body, lines: body.lines.map(item => item.id === next.id ? next : item) })}
                          onRemove={() => change({ ...body, lines: body.lines.filter(item => item.id !== line.id) })} />
                      ))}
                      <button type="button" className="add-line" disabled={body.lines.length >= maxLines}
                        aria-label={`Añadir partida a ${categories[category]}`} onClick={() => add(category)}>
                        <Plus size={17} aria-hidden="true" /> {category === 'materials' ? 'Agregar material' : category === 'labor' ? 'Agregar mano de obra' : 'Agregar gasto'}
                      </button>
                    </section>
                  ))}
                  {body.lines.length === maxLines && <p className="muted">Alcanzaste el máximo de 60 partidas.</p>}
                </>
              ) : null}
              {!costStep && <MarkupFields value={body.markup} showError={invalidMarkup}
                onChange={markup => change({ ...body, markup })} />}
              {review && totals && <Breakdown totals={totals} />}
            </div>
            {!review && <PricePanel totals={totals} markup={body.markup} />}
          </div>
          <div className={mode === 'quote' ? 'editor-actions quote-actions' : 'editor-actions'}>
            {costStep && <div className="cost-action-total"><span>Te cuesta hacerlo</span>
              <strong className="amount">{costOnly ? money(costOnly.costCents) : '—'}</strong></div>}
            {error && <p className="alert" role="alert">{error}</p>}
            <div className="action-buttons">
              {mode === 'quote' && !review && (
                <button type="button" className="button" onClick={() => void persist(false)}>Guardar borrador</button>
              )}
              <button className="button primary" type="submit">
                {mode === 'product' || review ? <Save size={18} aria-hidden="true" /> : <TrendingUp size={18} aria-hidden="true" />}
                {busy ? 'Guardando…' : mode === 'product' ? 'Guardar producto' : review ? 'Guardar cotización' : 'Calcular precio'}
              </button>
            </div>
          </div>
        </fieldset>
      </form>
      {confirming && totals && (
        <div className="dialog-backdrop" onKeyDown={event => { if (event.key === 'Escape') setConfirming(false) }}>
          <section className="panel confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <h2 id="confirm-title">¿Guardar esta cotización?</h2>
            <p>{body.name}</p>
            <strong className="hero-price amount">{money(totals.priceCents)}</strong>
            <p className="muted">Ganancia de {money(totals.profitCents)} sobre un costo de {money(totals.costCents)}. Después podrás prepararla para WhatsApp.</p>
            <div className="action-buttons">
              <button type="button" className="button" onClick={() => setConfirming(false)}>Volver a revisar</button>
              <button type="button" className="button primary" autoFocus disabled={busy}
                onClick={() => { setConfirming(false); void persist(true) }}><Check size={18} aria-hidden="true" /> Sí, guardar</button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
