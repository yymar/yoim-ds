import { describe, expect, it } from 'vitest'

import { shouldReject } from './afgewezen'
import { safeNextPath } from './callback'

const user = { id: 'u1' }
const error = { message: 'upstream connect error' }

describe('shouldReject', () => {
  it('wijst af wie wel ingelogd is maar geen profiel heeft', () => {
    expect(shouldReject({ user, userError: null, profile: null, profileError: null })).toBe(true)
  })

  it('laat een huisgenoot met profiel staan', () => {
    expect(shouldReject({ user, userError: null, profile: { id: 'u1' }, profileError: null })).toBe(false)
  })

  it('logt niet uit als het profiel niet op te halen was', () => {
    // Een storing van PostgREST is geen "geen profiel".
    expect(shouldReject({ user, userError: null, profile: null, profileError: error })).toBe(false)
  })

  it('logt niet uit als Supabase Auth niet antwoordt', () => {
    expect(shouldReject({ user: null, userError: error })).toBe(false)
  })

  it('ruimt op als Auth zonder fout geen gebruiker kent', () => {
    expect(shouldReject({ user: null, userError: null })).toBe(true)
  })
})

describe('safeNextPath', () => {
  it('laat een pad binnen de app door', () => {
    expect(safeNextPath('/kaart?x=1')).toBe('/kaart?x=1')
    expect(safeNextPath(null)).toBe('/')
  })

  it('nooit een ander adres', () => {
    expect(safeNextPath('@evil.com')).toBe('/')
    expect(safeNextPath('//evil.com')).toBe('/')
    expect(safeNextPath('https://evil.com')).toBe('/')
  })
})
