import { expect, it } from 'vitest'
import { isPublishable, supabaseOrigin } from '../src/data/settings'

it('acepta claves publicables y excluye claves privilegiadas', () => {
  const token = (role: string) => `e30.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.e30`
  expect(isPublishable('sb_publishable_example')).toBe(true)
  expect(isPublishable(token('anon'))).toBe(true)
  expect(isPublishable('sb_secret_example')).toBe(false)
  expect(isPublishable(token('service_role'))).toBe(false)
})

it('permite HTTPS y reserva HTTP para desarrollo local', () => {
  expect(supabaseOrigin('https://example.supabase.co/', false)).toBe('https://example.supabase.co')
  expect(supabaseOrigin('https://user:pass@example.supabase.co', true)).toBeNull()
  expect(supabaseOrigin('https://example.supabase.co/rest/v1', true)).toBeNull()
  expect(supabaseOrigin('http://example.test', true)).toBeNull()
  expect(supabaseOrigin('http://127.0.0.1:54321', false)).toBeNull()
  expect(supabaseOrigin('http://127.0.0.1:54321', true)).toBe('http://127.0.0.1:54321')
})
