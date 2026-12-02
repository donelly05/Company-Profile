import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getOrders } from '@/lib/db'
import UserOrdersView from './UserOrdersView'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Tiket & Pesanan Saya | GreenLoop Portal',
  description: 'Kelola seluruh tiket penjemputan limbah, periksa status deposit QRIS, dan pantau kedatangan armada.',
}

export default async function UserOrdersPage() {
  const session = await getSession()
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent('/user/orders')}`)
  }

  const orders = await getOrders(session.id)

  return <UserOrdersView initialOrders={orders} />
}
