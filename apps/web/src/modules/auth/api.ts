import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Both values are public by design. Without them the site works, just without sign-in.
export const authEnabled = Boolean(url && key)

let client: Promise<SupabaseClient> | undefined

// The sign-in library is loaded on demand: it is not part of the first page load
function load() {
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, { auth: { flowType: 'pkce' } }),
  )
  return client
}

type Listener = (session: { user: { id: string; user_metadata?: Record<string, unknown> } } | null) => void

// Calls the listener with the current session, then at each sign-in or sign-out
export function onSessionChange(listener: Listener) {
  if (!authEnabled) return () => {}
  let stop = () => {}
  let cancelled = false
  load().then((supabase) => {
    if (cancelled) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => listener(session))
    stop = () => data.subscription.unsubscribe()
  })
  return () => {
    cancelled = true
    stop()
  }
}

export async function signInWithGitHub() {
  const supabase = await load()
  await supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: window.location.origin } })
}

export async function signOut() {
  const supabase = await load()
  await supabase.auth.signOut()
}

// The access token to send to our own API, or null when signed out. The library renews it when it is about to expire.
export async function getAccessToken(): Promise<string | null> {
  if (!authEnabled) return null
  const supabase = await load()
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}
