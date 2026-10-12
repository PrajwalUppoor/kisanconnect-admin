import { NextResponse } from 'next/server'
import { sessionCookieName, signSession, verifyPassword } from '@/lib/session'

export async function POST(request: Request) {
  try {
    const { password } = await request.json()
    if (!password || !verifyPassword(String(password))) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
    }
    const res = NextResponse.json({ ok: true })
    res.cookies.set(sessionCookieName(), await signSession(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })
    return res
  } catch {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
