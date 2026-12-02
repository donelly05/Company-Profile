import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getOrders } from '@/lib/db'
import UserDashboardView from './UserDashboardView'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Dashboard Pengguna | GreenLoop',
  description: 'Kelola tiket pemesanan penjemputan limbah, pantau status pembayaran QRIS, dan lihat kontribusi sirkular Anda.',
}

export default async function UserDashboardPage() {
  const session = await getSession()
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent('/user')}`)
  }

  const orders = await getOrders(session.id)

  return <UserDashboardView user={session} initialOrders={orders} />
}
