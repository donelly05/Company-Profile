import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getRoles, createRole, updateRole, deleteRole } from '@/lib/db'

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
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  const roles = await getRoles()
  return NextResponse.json({ success: true, data: roles })
}

export async function POST(req: NextRequest) {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  try {
    const { name, description, permissions } = await req.json()

    if (!name) {
      return NextResponse.json({ success: false, error: 'Nama role wajib diisi.' }, { status: 400 })
    }

    const cleanName = name.toLowerCase().replace(/[^a-z0-9_-]/g, '')
    const id = `role-${cleanName}`

    const res = await createRole({
      id,
      name: cleanName,
      description: description || '',
      permissions: permissions || ['read'],
      is_system: false,
    })

    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Role baru berhasil ditambahkan.' })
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
    const { id, description, permissions } = await req.json()

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID role wajib disertakan.' }, { status: 400 })
    }

    const res = await updateRole(id, { description, permissions })
    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Role berhasil diperbarui.' })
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
      return NextResponse.json({ success: false, error: 'ID role wajib disertakan.' }, { status: 400 })
    }

    const res = await deleteRole(id)
    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Role berhasil dihapus.' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

