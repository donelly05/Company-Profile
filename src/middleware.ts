import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const COOKIE_NAME = 'greenloop_session'
const JWT_SECRET_STRING = process.env.AUTH_SECRET || 'greenloop_jwt_secret_key_minimum_32_characters_long_2026'
const JWT_KEY = new TextEncoder().encode(JWT_SECRET_STRING)

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Lindungi rute /orders dan /user (hanya pengguna yang sudah login)
  if (pathname.startsWith('/orders') || pathname.startsWith('/user')) {
    const token = request.cookies.get(COOKIE_NAME)?.value

    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    try {
      await jwtVerify(token, JWT_KEY)
      return NextResponse.next()
    } catch {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      const response = NextResponse.redirect(loginUrl)
      response.cookies.delete(COOKIE_NAME)
      return response
    }
  }

  // Lindungi seluruh rute /dashboard
  if (pathname.startsWith('/dashboard')) {
    const token = request.cookies.get(COOKIE_NAME)?.value

    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    try {
      const { payload } = await jwtVerify(token, JWT_KEY)
      const user = payload as { role_name?: string }

      // Hanya role 'admin' yang berhak masuk ke dashboard
      if (user.role_name !== 'admin') {
        const homeUrl = new URL('/login', request.url)
        homeUrl.searchParams.set('error', 'unauthorized')
        return NextResponse.redirect(homeUrl)
      }

      return NextResponse.next()
    } catch (err) {
      // Token tidak valid atau kedaluwarsa
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      const response = NextResponse.redirect(loginUrl)
      response.cookies.delete(COOKIE_NAME)
      return response
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/orders/:path*', '/user/:path*'],
}

