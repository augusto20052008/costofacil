export function isPublishable(key: string) {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true
  const parts = key.split('.')
  if (parts.length !== 3 || parts.some(part => !/^[A-Za-z0-9_-]+$/.test(part))) return false

  try {
    const claim = atob((parts[1] ?? '').replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(claim)?.role === 'anon'
  } catch {
    return false
  }
}

export function supabaseOrigin(value: string, allowLocal: boolean) {
  try {
    const url = new URL(value)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    const allowed = url.protocol === 'https:' || (allowLocal && local && url.protocol === 'http:')
    if (!allowed || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null
    return url.origin
  } catch {
    return null
  }
}
