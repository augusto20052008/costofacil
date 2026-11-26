import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { ArrowRight } from 'lucide-react'
import { demoMode, supabase } from '../data/supabase'
import { Brand } from './Brand'
import { Workspace } from './Workspace'

function SignIn() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !supabase) return

    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: String(data.get('email')).trim(),
        password: String(data.get('password')),
      })
      if (authError) setError('No se pudo iniciar sesión. Revisa tus datos o intenta de nuevo.')
    } catch {
      setError('No se pudo conectar. Vuelve a intentar.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Entra a tu taller</h1>
      <p>Usa la cuenta de tu taller para abrir tus cotizaciones desde cualquier dispositivo.</p>
      <form className="auth-form" onSubmit={submit}>
        <label>Correo electrónico<input type="email" name="email" required autoComplete="username" maxLength={254} /></label>
        <label>Contraseña<input type="password" name="password" required autoComplete="current-password" /></label>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="button primary" disabled={busy}>
          {busy ? 'Entrando…' : 'Iniciar sesión'} <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>
    </>
  )
}

export function App() {
  const [session, setSession] = useState<Session | null | undefined>()

  useEffect(() => {
    if (!supabase) return
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, value) => {
      setSession(value)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (demoMode) return <Workspace demo />
  if (session) return <Workspace key={session.user.id} />

  return (
    <main className="auth-layout">
      <section className="auth-card panel">
        <Brand />
        {supabase
          ? session === undefined ? <p role="status">Abriendo sesión…</p> : <SignIn />
          : <><h1>Conexión pendiente</h1><p>Configura la URL y la clave publicable de Supabase para usar esta versión.</p></>}
      </section>
    </main>
  )
}
