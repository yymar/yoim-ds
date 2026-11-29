import { NextResponse } from 'next/server'

import { createServerSupabase } from './server'

/**
 * Of /auth/afgewezen deze sessie mag beëindigen.
 *
 * Alleen als vaststaat dat er geen profiel is: wel ingelogd bij Google, niet
 * op de allowlist. Een storing bij Supabase Auth of PostgREST is geen
 * afwijzing. Dan blijft de sessie staan en gaat de bezoeker terug naar de app,
 * die de fout zelf laat zien.
 */
export function shouldReject({
  user,
  userError,
  profile,
  profileError,
}: {
  user: unknown
  userError: unknown
  profile?: unknown
  profileError?: unknown
}): boolean {
  // Zonder gebruiker valt er alleen iets op te ruimen als Auth gewoon
  // antwoordde. Zonder sessie stuurt de app zelf al door naar het inlogscherm.
  if (!user) return !userError
  return !profileError && !profile
}

/**
 * Wel ingelogd bij Google, niet op de allowlist (`profiles`).
 *
 * De sessie gaat hier weg en de melding komt op het inlogscherm zelf te staan.
 * Zonder uitloggen zou proxy.ts deze bezoeker heen en weer blijven sturen
 * tussen de app en het inlogscherm.
 *
 *   // app/auth/afgewezen/route.ts
 *   export { GET } from '@yoim/ds/auth/afgewezen'
 */
export async function GET(request: Request) {
  const supabase = await createServerSupabase()

  // Eerst kijken of deze bezoeker wel afgewezen hoort te worden. De
  // sessiecookie staat op `sameSite: lax` en gaat dus mee bij een navigatie
  // vanaf een andere site: een vreemde pagina met
  // `location = '/auth/afgewezen'` mag een huisgenoot niet uitloggen.
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  const lookup = user
    ? await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle()
    : null

  const reject = shouldReject({
    user,
    userError,
    profile: lookup?.data,
    profileError: lookup?.error,
  })

  if (!reject) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // Alleen dit apparaat: de afwijzing gaat over deze sessie, en een globale
  // signOut logde de bezoeker uit op alle domeinen en al zijn apparaten.
  await supabase.auth.signOut({ scope: 'local' })

  return NextResponse.redirect(new URL('/auth/login?fout=geen_toegang', request.url))
}
