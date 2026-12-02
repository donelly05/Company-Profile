import { NextRequest, NextResponse } from 'next/server'
import { getUserByEmail } from '@/lib/db'
import { comparePassword, setSessionCookie } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email dan kata sandi wajib diisi.' },
        { status: 400 }
      )
    }

    const user = await getUserByEmail(email.toLowerCase().trim())
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Email atau kata sandi tidak sesuai.' },
        { status: 401 }
      )
    }

    if (user.status === 'inactive') {
      return NextResponse.json(
        { success: false, error: 'Akun Anda dinonaktifkan. Hubungi administrator.' },
        { status: 403 }
      )
    }

    const isMatch = await comparePassword(password, user.password_hash)
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: 'Email atau kata sandi tidak sesuai.' },
        { status: 401 }
      )
    }

    const sessionPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role_id: user.role_id,
      role_name: user.role?.name || 'user',
    }

    await setSessionCookie(sessionPayload)

    return NextResponse.json({
      success: true,
      message: 'Login berhasil.',
      user: sessionPayload,
    })
  } catch (err: any) {
    console.error('Login error:', err)
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan sistem saat proses login.' },
      { status: 500 }
    )
  }
}

