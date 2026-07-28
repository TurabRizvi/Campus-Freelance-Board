import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// NOTE: Next.js 16 renamed middleware.ts -> proxy.ts and the exported
// function from `middleware` to `proxy`.

const AUTH_PAGES = ['/login', '/register']

export function proxy(req: NextRequest) {
  const token = req.cookies.get('cfb_token')?.value
  const { pathname } = req.nextUrl

  // Logged-in users shouldn't see the login/register forms again
  if (token && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Everything under /dashboard requires a session
  if (!token && pathname.startsWith('/dashboard')) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/login', '/register', '/dashboard/:path*'],
}
