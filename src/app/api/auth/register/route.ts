import { NextRequest, NextResponse } from 'next/server'
import { getUserByEmail, createUser } from '@/lib/db'
import { hashPassword, setSessionCookie } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Nama, email, dan kata sandi wajib diisi.' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Kata sandi minimal harus 6 karakter.' },
        { status: 400 }
      )
    }

    const cleanEmail = email.toLowerCase().trim()
    const existing = await getUserByEmail(cleanEmail)
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Alamat email ini sudah terdaftar. Silakan login.' },
        { status: 400 }
      )
    }

    const password_hash = await hashPassword(password)
    const result = await createUser({
      name: name.trim(),
      email: cleanEmail,
      password_hash,
      role_id: 'role-user',
      status: 'active',
    })

    if (!result.success || !result.user) {
      return NextResponse.json(
        { success: false, error: result.error || 'Gagal mendaftarkan akun.' },
        { status: 500 }
      )
    }

    const sessionPayload = {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      role_id: result.user.role_id,
      role_name: 'user',
    }

    await setSessionCookie(sessionPayload)

    return NextResponse.json({
      success: true,
      message: 'Pendaftaran berhasil.',
      user: sessionPayload,
    })
  } catch (err: any) {
    console.error('Register error:', err)
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan sistem saat proses registrasi.' },
      { status: 500 }
    )
  }
}

