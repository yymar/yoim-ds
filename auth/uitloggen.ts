import { NextResponse } from 'next/server'

import { createServerSupabase } from './server'

/**
 * Uitloggen op dit apparaat. Een globale signOut (de standaard van Supabase)
 * trekt ook de sessies op alle andere apparaten in, voor elke app op hetzelfde
 * Supabase-project.
 *
 *   // app/auth/uitloggen/route.ts
 *   export { POST } from '@yoim/ds/auth/uitloggen'
 */
export async function POST(request: Request) {
  const supabase = await createServerSupabase()
  await supabase.auth.signOut({ scope: 'local' })

  return NextResponse.redirect(new URL('/auth/login', request.url), { status: 303 })
}
