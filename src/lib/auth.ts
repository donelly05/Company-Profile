import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

export interface UserSession {
  id: string
  name: string
  email: string
  role_id: string
  role_name: string
}

const COOKIE_NAME = 'greenloop_session'
const JWT_SECRET_STRING = process.env.AUTH_SECRET || 'greenloop_jwt_secret_key_minimum_32_characters_long_2026'
const JWT_KEY = new TextEncoder().encode(JWT_SECRET_STRING)

/**
 * Hash password dengan bcrypt (10 rounds)
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

/**
 * Verifikasi kecocokan password dengan hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Buat JWT bertanda tangan
 */
export async function createToken(session: UserSession): Promise<string> {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_KEY)
}

/**
 * Verifikasi dan ekstrak payload JWT
 */
export async function verifyToken(token: string): Promise<UserSession | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_KEY)
    return payload as unknown as UserSession
  } catch (err) {
    return null
  }
}

/**
 * Ambil sesi pengguna aktif dari cookie
 */
export async function getSession(): Promise<UserSession | null> {
  try {
    const cookieStore = cookies()
    const token = cookieStore.get(COOKIE_NAME)?.value
    if (!token) return null
    return await verifyToken(token)
  } catch {
    return null
  }
}

/**
 * Simpan sesi ke cookie httpOnly
 */
export async function setSessionCookie(session: UserSession) {
  const token = await createToken(session)
  const cookieStore = cookies()
  
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 hari
    path: '/',
  })
}

/**
 * Hapus cookie sesi saat logout
 */
export async function clearSessionCookie() {
  const cookieStore = cookies()
  cookieStore.delete(COOKIE_NAME)
}

