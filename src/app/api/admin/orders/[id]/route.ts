import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { updateOrderStatus, getOrderById } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session || session.role_name !== 'admin') {
      return NextResponse.json({ success: false, error: 'Akses ditolak: Hanya untuk administrator.' }, { status: 403 })
    }

    const body = await request.json()
    const { status, admin_notes } = body

    if (!['menunggu_konfirmasi', 'dikonfirmasi', 'dibatalkan'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Status pesanan tidak valid.' }, { status: 400 })
    }

    const existing = await getOrderById(params.id)
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Pesanan tidak ditemukan.' }, { status: 404 })
    }

    const result = await updateOrderStatus(params.id, status, admin_notes)
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || 'Gagal memperbarui status.' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Status pesanan berhasil diperbarui.' })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
