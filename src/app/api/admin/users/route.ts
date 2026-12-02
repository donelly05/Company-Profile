import { NextRequest, NextResponse } from 'next/server'
import { getSession, hashPassword } from '@/lib/auth'
import { getUsers, createUser, updateUser, deleteUser, getUserByEmail } from '@/lib/db'

export const dynamic = 'force-dynamic'

async function checkAdmin() {
  const session = await getSession()
  if (!session || session.role_name !== 'admin') {
    return null
  }
  return session
}

export async function GET() {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak: Hanya admin yang diizinkan.' }, { status: 403 })
  }

  const users = await getUsers()
  // Sembunyikan hash password dari respons
  const safeUsers = users.map(({ password_hash, ...rest }) => rest)
  return NextResponse.json({ success: true, data: safeUsers })
}

export async function POST(req: NextRequest) {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  try {
    const { name, email, password, role_id, status } = await req.json()

    if (!name || !email || !password || !role_id) {
      return NextResponse.json(
        { success: false, error: 'Nama, email, password, dan role wajib diisi.' },
        { status: 400 }
      )
    }

    const cleanEmail = email.toLowerCase().trim()
    const existing = await getUserByEmail(cleanEmail)
    if (existing) {
      return NextResponse.json({ success: false, error: 'Email sudah terdaftar.' }, { status: 400 })
    }

    const password_hash = await hashPassword(password)
    const result = await createUser({
      name: name.trim(),
      email: cleanEmail,
      password_hash,
      role_id,
      status: status || 'active',
    })

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'User berhasil ditambahkan.' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  try {
    const { id, name, role_id, status } = await req.json()

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID user wajib disertakan.' }, { status: 400 })
    }

    // Admin tidak bisa menonaktifkan dirinya sendiri
    if (id === admin.id && status === 'inactive') {
      return NextResponse.json(
        { success: false, error: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' },
        { status: 400 }
      )
    }

    const updateData: any = {}
    if (name !== undefined) updateData.name = name.trim()
    if (role_id !== undefined) updateData.role_id = role_id
    if (status !== undefined) updateData.status = status

    const res = await updateUser(id, updateData)
    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Data user berhasil diperbarui.' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID user wajib disertakan.' }, { status: 400 })
    }

    // Admin tidak bisa menghapus dirinya sendiri
    if (id === admin.id) {
      return NextResponse.json(
        { success: false, error: 'Anda tidak dapat menghapus akun Anda sendiri saat sedang aktif.' },
        { status: 400 }
      )
    }

    const res = await deleteUser(id)
    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'User berhasil dihapus.' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

