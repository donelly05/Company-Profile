import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export default async function OrdersPage() {
  const session = await getSession()
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent('/user/orders')}`)
  }
  // Redirect ke user portal yang baru
  redirect('/user/orders')
}
