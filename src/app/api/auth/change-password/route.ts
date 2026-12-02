import { NextRequest, NextResponse } from 'next/server'
import { getSession, comparePassword, hashPassword } from '@/lib/auth'
import { getUserById, updateUser } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 })
    }

    const { oldPassword, newPassword } = await req.json()

    if (!oldPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'Kata sandi lama dan baru wajib diisi.' },
        { status: 400 }
      )
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Kata sandi baru minimal 6 karakter.' },
        { status: 400 }
      )
    }

    const user = await getUserById(session.id)
    if (!user) {
      return NextResponse.json({ success: false, error: 'Pengguna tidak ditemukan.' }, { status: 404 })
    }

    const isMatch = await comparePassword(oldPassword, user.password_hash)
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: 'Kata sandi lama salah.' },
        { status: 400 }
      )
    }

    const newHash = await hashPassword(newPassword)
    const updateRes = await updateUser(user.id, { password_hash: newHash })

    if (!updateRes.success) {
      return NextResponse.json(
        { success: false, error: updateRes.error || 'Gagal mengubah kata sandi.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, message: 'Kata sandi berhasil diperbarui.' })
  } catch (err: any) {
    console.error('Change password error:', err)
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan sistem saat memperbarui kata sandi.' },
      { status: 500 }
    )
  }
}

