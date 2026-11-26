import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { isPublishable, supabaseOrigin } from './src/data/settings.ts'

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_SUPABASE_')
  const publicSettings = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY']
  if (Object.keys(env).some(name => !publicSettings.includes(name))) {
    throw new Error('La configuración VITE_SUPABASE_ solo admite la URL y la clave publicable.')
  }
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  const url = env.VITE_SUPABASE_URL?.trim()

  if (key && !isPublishable(key)) {
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY debe contener una clave publicable o anon.')
  }
  if ((key || url) && (!key || !url || !supabaseOrigin(url, command === 'serve'))) {
    throw new Error('Configura una URL de Supabase válida junto a la clave publicable.')
  }

  return { plugins: [react()] }
})
