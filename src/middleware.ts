import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isValidSession, sessionCookieName } from '@/lib/session'

const PUBLIC = ['/login', '/api/login', '/api/health']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (
    PUBLIC.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico' ||
    pathname === '/logo.png'
  ) {
    return NextResponse.next()
  }

  if (await isValidSession(request.cookies.get(sessionCookieName())?.value)) {
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    return NextResponse.next()
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const login = new URL('/login', request.url)
  login.searchParams.set('next', pathname)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
}
