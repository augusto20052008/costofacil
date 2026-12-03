import { createClient } from '@supabase/supabase-js'
import { devices, expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { exampleProducts } from '../../src/data/examples'
import { isPublishable } from '../../src/data/settings'

function required(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`Falta la variable de prueba ${name}.`)
  return value
}

type Credentials = { email: string; password: string }

async function signIn(page: Page, credentials: Credentials, url: string) {
  await page.goto(url)
  await page.getByLabel('Correo electrónico').fill(credentials.email)
  await page.getByLabel('Contraseña').fill(credentials.password)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
}

test('sincroniza una cotización entre sesiones y aísla el acceso en Supabase', async ({ browser }) => {
  const baseURL = required('COSTOFACIL_TEST_URL')
  const apiURL = required('VITE_SUPABASE_URL')
  const key = required('VITE_SUPABASE_PUBLISHABLE_KEY')
  if (!isPublishable(key)) throw new Error('Las pruebas de la API requieren una clave publicable.')

  const first = { email: required('COSTOFACIL_TEST_A_EMAIL'), password: required('COSTOFACIL_TEST_A_PASSWORD') }
  const second = { email: required('COSTOFACIL_TEST_B_EMAIL'), password: required('COSTOFACIL_TEST_B_PASSWORD') }
  if (first.email === second.email) throw new Error('La prueba requiere dos cuentas distintas.')

  async function createSession(credentials: Credentials) {
    const client = createClient(apiURL, key, { auth: { persistSession: false, autoRefreshToken: false } })
    const { error } = await client.auth.signInWithPassword(credentials)
    expect(error, 'inicia sesión con la cuenta de prueba').toBeNull()
    return client
  }

  const [owner, other] = await Promise.all([createSession(first), createSession(second)])
  const workspace = await owner.rpc('cf_bootstrap')
  expect(workspace.error).toBeNull()
  const space = workspace.data
  const name = `Mesa de comedor ${crypto.randomUUID().slice(0, 8)}`
  const body = { ...exampleProducts()[0]!, name }
  const product = await owner.rpc('cf_save_product', {
    p_space: space, p_id: crypto.randomUUID(), p_expected_revision: 0, p_body: body,
  })
  expect(product.error).toBeNull()

  const mobile = await browser.newContext({ ...devices['Pixel 7'] })
  const desktop = await browser.newContext({ ...devices['Desktop Chrome'] })
  const outsider = await browser.newContext()
  try {
    const mobilePage = await mobile.newPage()
    await signIn(mobilePage, first, baseURL)
    await mobilePage.getByRole('link', { name: `Cotizar ${name}`, exact: true }).click()
    await mobilePage.getByRole('button', { name: 'Guardar borrador' }).click()
    await expect(mobilePage.getByRole('heading', { name: 'Continuar borrador' })).toBeVisible()
    const draftURL = mobilePage.url()
    const quoteId = new URL(draftURL).hash.split('/').at(-1)!

    const desktopPage = await desktop.newPage()
    await signIn(desktopPage, first, draftURL)
    await expect(desktopPage.getByRole('heading', { name: 'Continuar borrador' })).toBeVisible()
    await desktopPage.getByRole('button', { name: 'Calcular precio' }).click()
    await expect(desktopPage.getByText('$185,51', { exact: true })).toBeVisible()

    // El servidor acepta el guardado, pero el navegador pierde la respuesta.
    const write = '**/rest/v1/rpc/cf_write_quote'
    let firstSaveStatus: number | undefined
    await desktopPage.route(write, async route => {
      const response = await route.fetch()
      firstSaveStatus = response.status()
      await route.abort('connectionreset')
    }, { times: 1 })
    await desktopPage.getByRole('button', { name: 'Guardar cotización' }).click()
    await desktopPage.getByRole('button', { name: 'Sí, guardar' }).click()
    await expect(desktopPage.getByRole('alert')).toContainText('No se pudo confirmar')
    expect(firstSaveStatus).toBe(200)
    await desktopPage.getByRole('button', { name: 'Guardar cotización' }).click()
    await desktopPage.getByRole('button', { name: 'Sí, guardar' }).click()
    await expect(desktopPage.getByRole('heading', { name, exact: true })).toBeVisible()

    await mobilePage.reload()
    await expect(mobilePage.getByRole('heading', { name, exact: true })).toBeVisible()
    await mobilePage.getByRole('button', { name: 'Preparar para WhatsApp' }).click()
    const message = mobilePage.getByLabel('Mensaje listo para WhatsApp')
    await expect(message).toHaveValue(/Precio: \$185,51/)
    await expect(message).not.toHaveValue(/142,70|42,81|Tablones/)

    const saved = await owner.from('cf_quotes').select('id, revision, calculation').eq('id', quoteId)
    expect(saved.error).toBeNull()
    expect(saved.data).toEqual([expect.objectContaining({ id: quoteId, revision: 2 })])
    const otherRead = await other.from('cf_quotes').select('id').eq('space_id', space).eq('id', quoteId)
    expect(otherRead.error).toBeNull()
    expect(otherRead.data).toEqual([])

    const request = { p_space: space, p_id: quoteId, p_expected_revision: 2,
      p_product: product.data.id, p_body: body, p_finalize: true }
    const otherWrite = await other.rpc('cf_write_quote', request)
    expect(otherWrite.error?.code).toBe('42501')
    const personal = await owner.from('cf_spaces').select('id').eq('kind', 'personal').single()
    expect(personal.error).toBeNull()
    const personalWrite = await owner.rpc('cf_write_quote', { ...request, p_space: personal.data!.id })
    expect(personalWrite.error?.code).toBe('42501')
    const outsiderPage = await outsider.newPage()
    await signIn(outsiderPage, second, draftURL)
    await expect(outsiderPage.getByRole('heading', { name: 'Registro no disponible' })).toBeVisible()
  } finally {
    await Promise.all([mobile.close(), desktop.close(), outsider.close()])
  }
})
