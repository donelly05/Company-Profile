import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { createOrder, getOrders } from '@/lib/db'
import { siteConfig } from '@/config/site'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 })
    }

    // Pengguna biasa hanya melihat pesanan miliknya sendiri
    const orders = await getOrders(session.id)
    return NextResponse.json({ success: true, data: orders })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Silakan login terlebih dahulu untuk melakukan pemesanan.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      service_id,
      volume_estimate,
      pickup_date,
      pickup_time,
      pickup_address,
      contact_name,
      whatsapp_number,
      notes,
    } = body

    // Validasi layanan
    const selectedService = siteConfig.services.find((s) => s.id === service_id)
    if (!selectedService) {
      return NextResponse.json(
        { success: false, error: 'Layanan yang dipilih tidak valid.' },
        { status: 400 }
      )
    }

    // Validasi field wajib
    if (!pickup_date || !pickup_time || !pickup_address?.trim() || !contact_name?.trim() || !whatsapp_number?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Mohon lengkapi seluruh informasi penjemputan dan kontak WhatsApp.' },
        { status: 400 }
      )
    }

    // Validasi tanggal tidak boleh di masa lalu
    const today = new Date().toISOString().split('T')[0]
    if (pickup_date < today) {
      return NextResponse.json(
        { success: false, error: 'Tanggal penjemputan tidak boleh tanggal kemarin.' },
        { status: 400 }
      )
    }

    const result = await createOrder({
      user_id: session.id,
      service_id: selectedService.id,
      service_name: selectedService.title,
      volume_estimate: volume_estimate || 'Belum diestimasi',
      pickup_date,
      pickup_time,
      pickup_address: pickup_address.trim(),
      contact_name: contact_name.trim(),
      whatsapp_number: whatsapp_number.trim(),
      total_amount: selectedService.depositAmount,
      status: 'menunggu_konfirmasi',
      notes: notes?.trim() || '',
      admin_notes: '',
    })

    if (!result.success || !result.order) {
      return NextResponse.json({ success: false, error: result.error || 'Gagal menyimpan pesanan.' }, { status: 500 })
    }

    return NextResponse.json({ success: true, order: result.order })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
