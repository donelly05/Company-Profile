import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getOrders } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getSession()
    if (!session || session.role_name !== 'admin') {
      return NextResponse.json({ success: false, error: 'Akses ditolak: Hanya untuk administrator.' }, { status: 403 })
    }

    const orders = await getOrders()
    return NextResponse.json({ success: true, data: orders })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
