import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ success: false, authenticated: false, user: null }, { status: 401 })
  }
  return NextResponse.json({ success: true, authenticated: true, user: session })
}
