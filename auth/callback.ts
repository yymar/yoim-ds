import { NextResponse } from 'next/server'

import { createServerSupabase } from './server'

/**
 * Het pad waar de bezoeker na het inloggen heen gaat: alleen een pad binnen
 * deze app, nooit een adres. `next=@evil.com` maakt van `https://yoim.nl` plus
 * die waarde een URL met host `evil.com`, en dan stuurt onze eigen callback
 * iemand na een echte Google-login door naar een vreemde site. `//evil.com` is
 * dezelfde truc met een schuine streep.
 */
export function safeNextPath(next: string | null): string {
  const path = next ?? '/'
  return path.startsWith('/') && !path.startsWith('//') ? path : '/'
}

/**
 * Wisselt de OAuth-code in voor een sessie en stuurt door naar de app.
 *
 *   // app/auth/callback/route.ts
 *   export { GET } from '@yoim/ds/auth/callback'
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNextPath(searchParams.get('next'))

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/login?fout=ontbrekende_code`)
  }

  const supabase = await createServerSupabase()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(`${origin}/auth/login?fout=inloggen_mislukt`)
  }

  // Achter de proxy van Vercel is `origin` het interne adres; zonder deze
  // correctie belandt de gebruiker na het inloggen op een verkeerde host.
  const forwardedHost = request.headers.get('x-forwarded-host')
  if (process.env.NODE_ENV !== 'development' && forwardedHost) {
    return NextResponse.redirect(`https://${forwardedHost}${next}`)
  }

  return NextResponse.redirect(`${origin}${next}`)
}
