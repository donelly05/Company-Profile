import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { saveFile } from '@/lib/storage'

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session || session.role_name !== 'admin') {
      return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ success: false, error: 'File tidak ditemukan.' }, { status: 400 })
    }

    const result = await saveFile(file, 'news')
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, path: result.path })
  } catch (err: any) {
    console.error('Upload error:', err)
    return NextResponse.json({ success: false, error: 'Gagal mengunggah file.' }, { status: 500 })
  }
}

