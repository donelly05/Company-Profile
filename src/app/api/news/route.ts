import { NextResponse } from 'next/server'
import { getNews } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const articles = await getNews(true)
    return NextResponse.json({ success: true, data: articles })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
