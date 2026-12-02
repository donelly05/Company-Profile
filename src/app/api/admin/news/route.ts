import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getNews, createNews, updateNews, deleteNews } from '@/lib/db'

export const dynamic = 'force-dynamic'

async function checkAdmin() {
  const session = await getSession()
  if (!session || session.role_name !== 'admin') {
    return null
  }
  return session
}

export async function GET() {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  const news = await getNews(false) // all articles including drafts
  return NextResponse.json({ success: true, data: news })
}

export async function POST(req: NextRequest) {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  try {
    const { title, excerpt, content, thumbnail_path, status } = await req.json()

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: 'Judul dan isi konten artikel wajib diisi.' },
        { status: 400 }
      )
    }

    // Buat slug aman
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 80)

    const result = await createNews({
      title: title.trim(),
      slug,
      excerpt: excerpt?.trim() || title.slice(0, 140),
      content,
      thumbnail_path: thumbnail_path || '/images/hero-facility.png',
      status: status === 'draft' ? 'draft' : 'published',
      author_id: admin.id,
    })

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Artikel berita berhasil dibuat.', data: result.news })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  try {
    const { id, title, excerpt, content, thumbnail_path, status } = await req.json()

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID berita wajib disertakan.' }, { status: 400 })
    }

    const updateData: any = {}
    if (title !== undefined) {
      updateData.title = title.trim()
      updateData.slug = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 80)
    }
    if (excerpt !== undefined) updateData.excerpt = excerpt.trim()
    if (content !== undefined) updateData.content = content
    if (thumbnail_path !== undefined) updateData.thumbnail_path = thumbnail_path
    if (status !== undefined) updateData.status = status

    const res = await updateNews(id, updateData)
    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Artikel berita berhasil diperbarui.' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await checkAdmin()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID berita wajib disertakan.' }, { status: 400 })
    }

    const res = await deleteNews(id)
    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Artikel berita berhasil dihapus.' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

