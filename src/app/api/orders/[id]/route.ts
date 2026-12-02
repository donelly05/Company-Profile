import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getOrderById } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 })
    }

    const order = await getOrderById(params.id)
    if (!order) {
      return NextResponse.json({ success: false, error: 'Tiket pesanan tidak ditemukan.' }, { status: 404 })
    }

    // Hanya pemilik tiket atau admin yang boleh melihat detail pesanan
    if (order.user_id !== session.id && session.role_name !== 'admin') {
      return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
    }

    return NextResponse.json({ success: true, order })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
