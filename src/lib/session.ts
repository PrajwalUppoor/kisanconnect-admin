const COOKIE = 'kc_admin'

export function sessionCookieName() {
  return COOKIE
}

function secret() {
  const value = process.env.ADMIN_PASSWORD
  if (!value) throw new Error('ADMIN_PASSWORD is not set')
  return value
}

function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let out = 0
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return out === 0
}

export async function signSession() {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode('kisanconnect-admin'))
  return hex(sig)
}

export async function isValidSession(token: string | undefined | null) {
  if (!token || !process.env.ADMIN_PASSWORD) return false
  return safeEqual(token, await signSession())
}

export function verifyPassword(password: string) {
  return safeEqual(password, secret())
}
