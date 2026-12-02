import { notFound, redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getOrderById } from '@/lib/db'
import PaymentView from './PaymentView'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Pembayaran Deposit QRIS | GreenLoop',
  description: 'Selesaikan deposit penjemputan limbah dengan memindai kode QRIS standar nasional GreenLoop.',
}

export default async function PaymentPage({ params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/payment/${params.id}`)}`)
  }

  const order = await getOrderById(params.id)
  if (!order) {
    notFound()
  }

  // Hanya pemilik pesanan atau admin yang dapat melihat
  if (order.user_id !== session.id && session.role_name !== 'admin') {
    redirect('/orders')
  }

  return <PaymentView order={order} />
}
