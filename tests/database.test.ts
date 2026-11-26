import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { exampleProducts } from '../src/data/examples'
import type { Product, Quote } from '../src/data/store'
import { calculate } from '../src/domain/quote'
import type { QuoteBody } from '../src/domain/quote'

const owner = '00000000-0000-4000-8000-000000000001'
const otherOwner = '00000000-0000-4000-8000-000000000002'
const table = exampleProducts()[0]!
let db: PGlite

async function asRole(role: 'authenticated' | 'anon', uid = '') {
  await db.exec('reset role')
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid])
  await db.exec(`set role ${role}`)
}

async function asOwner(uid = owner) {
  await asRole('authenticated', uid)
  const result = await db.query<{ space: string }>('select public.cf_bootstrap() as space')
  return result.rows[0]!.space
}

async function saveProduct(space: string, id: string, revision: number, body: QuoteBody) {
  const result = await db.query<{ item: Product }>(
    'select public.cf_save_product($1, $2, $3, $4) as item', [space, id, revision, JSON.stringify(body)],
  )
  return result.rows[0]!.item
}

async function saveQuote(space: string, id: string, options: {
  body?: QuoteBody; revision?: number; product?: string; finalize?: boolean
} = {}) {
  const { body = table, revision = 0, product = null, finalize = true } = options
  const result = await db.query<{ item: Quote }>(
    'select public.cf_write_quote($1, $2, $3, $4, $5, $6) as item',
    [space, id, revision, product, JSON.stringify(body), finalize],
  )
  return result.rows[0]!.item
}

beforeAll(async () => {
  db = new PGlite()
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    grant usage on schema auth to authenticated, anon;
    alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `)
  await db.query('insert into auth.users values ($1), ($2)', [owner, otherOwner])
  const migration = new URL('../supabase/migrations/202611260001_quotations.sql', import.meta.url)
  await db.exec(await readFile(migration, 'utf8'))
})

afterAll(async () => { await db?.close() })

describe('migración PostgreSQL', () => {
  it('bloquea el acceso anónimo y al rol autenticado sin identidad', async () => {
    await asRole('anon')
    await expect(db.query('select public.cf_bootstrap()')).rejects.toMatchObject({ code: '42501' })
    await expect(db.query('select * from public.cf_quotes')).rejects.toMatchObject({ code: '42501' })
    await expect(saveQuote(crypto.randomUUID(), crypto.randomUUID())).rejects.toMatchObject({ code: '42501' })
    await asRole('authenticated')
    await expect(db.query('select public.cf_bootstrap()')).rejects.toMatchObject({ code: '42501' })
  })

  it('aísla lecturas, mutaciones y referencias entre dos cuentas y Personal', async () => {
    const space = await asOwner()
    const { rows } = await db.query<{ id: string }>("select id from public.cf_spaces where kind = 'personal'")
    const personal = rows[0]!.id
    const product = await saveProduct(space, crypto.randomUUID(), 0, table)
    const quote = await saveQuote(space, crypto.randomUUID(), { product: product.id })
    expect((await db.query('select id from public.cf_quotes where id = $1', [quote.id])).rows).toEqual([{ id: quote.id }])
    expect(await asOwner()).toBe(space)

    await expect(saveQuote(personal, quote.id)).rejects.toMatchObject({ code: '42501' })
    await expect(saveProduct(personal, crypto.randomUUID(), 0, table)).rejects.toMatchObject({ code: '42501' })
    expect((await db.query('select id from public.cf_quotes where space_id = $1', [personal])).rows).toEqual([])
    await expect(db.query('update public.cf_quotes set body = body')).rejects.toMatchObject({ code: '42501' })
    await expect(db.query('update costofacil.quotes set body = body')).rejects.toMatchObject({ code: '42501' })

    const otherSpace = await asOwner(otherOwner)
    expect((await db.query('select id from public.cf_spaces where id = $1', [space])).rows).toEqual([])
    expect((await db.query('select id from public.cf_quotes where id = $1', [quote.id])).rows).toEqual([])
    expect((await db.query('select id from costofacil.quotes where id = $1', [quote.id])).rows).toEqual([])
    expect((await db.query('select id from public.cf_products where id = $1', [product.id])).rows).toEqual([])
    await expect(saveQuote(space, quote.id, { revision: 1 })).rejects.toMatchObject({ code: '42501' })
    await expect(saveQuote(otherSpace, quote.id, { product: product.id })).rejects.toMatchObject({ code: '23503' })
  })

  it('guarda borradores, detecta versiones viejas y mantiene una cotización inmutable', async () => {
    const space = await asOwner()
    const product = await saveProduct(space, crypto.randomUUID(), 0, table)
    const id = crypto.randomUUID()
    const empty = { ...table, name: '', lines: [] }
    const draft = await saveQuote(space, id, { product: product.id, finalize: false, body: empty })
    expect(draft).toMatchObject({ revision: 1, saved_at: null, body: empty, calculation: null })
    const edited = await saveQuote(space, id, { revision: 1, product: product.id, finalize: false })
    expect(edited.revision).toBe(2)
    await expect(saveQuote(space, id, { revision: 1, product: product.id, body: empty, finalize: false }))
      .rejects.toMatchObject({ code: '40001' })

    const saved = await saveQuote(space, id, { revision: 2, product: product.id })
    expect(saved).toMatchObject({ revision: 3, calculation: calculate(table) })
    expect(await saveQuote(space, id, { revision: 2, product: product.id })).toEqual(saved)
    await saveProduct(space, product.id, 1, { ...table, markup: '40' })
    await expect(saveQuote(space, id, { revision: 3, body: { ...table, markup: '40' }, product: product.id }))
      .rejects.toMatchObject({ code: '40001' })
    const result = await db.query<{ calculation: Quote['calculation'] }>(
      'select calculation from public.cf_quotes where id = $1', [id],
    )
    expect(result.rows).toEqual([{ calculation: calculate(table) }])
  })

  it('rechaza importes inválidos y guarda una sola vez ante reintentos del alta', async () => {
    const space = await asOwner()
    const id = crypto.randomUUID()
    const body = {
      ...table, markup: '12,5',
      lines: [{ ...table.lines[0]!, quantity: '1,005', unitCost: '1,00' }],
    }
    await expect(saveQuote(space, id, { body: { ...body, lines: [{ ...body.lines[0]!, quantity: '1e3' }] } }))
      .rejects.toMatchObject({ code: '22023' })
    await expect(saveQuote(space, id, { body: { ...body, markup: '30\n' } }))
      .rejects.toMatchObject({ code: '22023' })
    expect((await db.query('select id from public.cf_quotes where id = $1', [id])).rows).toEqual([])
    const saved = await saveQuote(space, id, { body })
    expect(saved.calculation).toEqual(calculate(body))
    expect(await saveQuote(space, id, { body })).toEqual(saved)
    expect((await db.query('select id from public.cf_quotes where id = $1', [id])).rows).toEqual([{ id }])
  })
})
