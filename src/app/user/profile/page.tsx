import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getUserById } from '@/lib/db'
import UserProfileView from './UserProfileView'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Profil & Keamanan Akun | GreenLoop Portal',
  description: 'Kelola informasi identitas dan ubah kata sandi akun GreenLoop Anda.',
}

export default async function UserProfilePage() {
  const session = await getSession()
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent('/user/profile')}`)
  }

  const user = await getUserById(session.id)
  if (!user) {
    redirect('/login')
  }

  return (
    <UserProfileView
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role_name: user.role?.name || session.role_name,
        created_at: user.created_at,
      }}
    />
  )
}
