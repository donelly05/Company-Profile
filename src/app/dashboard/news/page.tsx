'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import {
  Newspaper,
  Plus,
  Edit2,
  Trash2,
  Upload,
  Eye,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  Search,
  Calendar,
} from 'lucide-react'

interface NewsItem {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  thumbnail_path: string
  status: 'published' | 'draft'
  author_id: string
  created_at: string
}

export default function NewsManagementPage() {
  const [articles, setArticles] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Editor Modal State
  const [showEditorModal, setShowEditorModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [thumbnailPath, setThumbnailPath] = useState('/images/hero-facility.png')
  const [status, setStatus] = useState<'published' | 'draft'>('published')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [savingArticle, setSavingArticle] = useState(false)

  // Preview Modal
  const [previewArticle, setPreviewArticle] = useState<NewsItem | null>(null)

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/news')
      const data = await res.json()
      if (data.success) {
        setArticles(data.data)
      }
    } catch {
      setErrorMsg('Gagal memuat daftar berita.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchArticles()
  }, [])

  const openCreateModal = () => {
    setEditingId(null)
    setTitle('')
    setExcerpt('')
    setContent('')
    setThumbnailPath('/images/hero-facility.png')
    setStatus('published')
    setShowEditorModal(true)
  }

  const openEditModal = (article: NewsItem) => {
    setEditingId(article.id)
    setTitle(article.title)
    setExcerpt(article.excerpt)
    setContent(article.content)
    setThumbnailPath(article.thumbnail_path || '/images/hero-facility.png')
    setStatus(article.status)
    setShowEditorModal(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    setErrorMsg('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Gagal mengunggah gambar.')
        setUploadingImage(false)
        return
      }

      setThumbnailPath(data.path)
      setSuccessMsg('Thumbnail gambar berhasil diunggah!')
    } catch {
      setErrorMsg('Terjadi kesalahan saat mengunggah gambar.')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingArticle(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      if (editingId) {
        // Update
        const res = await fetch('/api/admin/news', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingId,
            title,
            excerpt,
            content,
            thumbnail_path: thumbnailPath,
            status,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || 'Gagal memperbarui berita.')
          setSavingArticle(false)
          return
        }
        setSuccessMsg('Artikel berita berhasil diperbarui!')
      } else {
        // Create
        const res = await fetch('/api/admin/news', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            excerpt,
            content,
            thumbnail_path: thumbnailPath,
            status,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || 'Gagal membuat berita.')
          setSavingArticle(false)
          return
        }
        setSuccessMsg('Artikel berita berhasil dibuat dan disimpan!')
      }

      setShowEditorModal(false)
      fetchArticles()
    } catch {
      setErrorMsg('Terjadi kesalahan saat menyimpan artikel.')
    } finally {
      setSavingArticle(false)
    }
  }

  const handleDeleteArticle = async (article: NewsItem) => {
    if (!confirm(`Hapus artikel "${article.title}"?`)) return

    setErrorMsg('')
    setSuccessMsg('')

    try {
      const res = await fetch(`/api/admin/news?id=${article.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Gagal menghapus berita.')
        return
      }
      setSuccessMsg('Artikel berita berhasil dihapus.')
      fetchArticles()
    } catch {
      setErrorMsg('Gagal menghapus berita.')
    }
  }

  const filteredArticles = articles.filter(
    (a) =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-950 flex items-center gap-2.5">
            <Newspaper className="w-7 h-7 text-forest-800" />
            Kelola Artikel Berita & Wawasan
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Publikasikan kabar terbaru yang akan langsung tampil di landing page website
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-sm shadow transition-colors"
        >
          <Plus className="w-4 h-4" />
          Buat Artikel Baru
        </button>
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-red-700 flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm text-emerald-800 flex items-start gap-2.5">
          <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-3">
        <Search className="w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Cari berita berdasarkan judul atau cuplikan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-sm outline-none bg-transparent placeholder-gray-400"
        />
      </div>

      {/* Articles List / Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-gray-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-forest-800" />
          <p className="text-sm">Memuat artikel berita...</p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-gray-200 text-gray-500">
          <Newspaper className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-base font-bold text-gray-700">Belum ada artikel berita</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">
            Mulai publikasikan wawasan lingkungan dengan membuat artikel pertama Anda.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 text-white font-bold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Tulis Artikel Sekarang
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <div
              key={article.id}
              className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
                  <Image
                    src={article.thumbnail_path || '/images/hero-facility.png'}
                    alt={article.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold uppercase shadow-sm ${
                        article.status === 'published'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {article.status === 'published' ? 'Terbit (Live)' : 'Draft'}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {new Date(article.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-forest-950 text-base line-clamp-2 leading-snug group-hover:text-forest-700 transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-xs text-gray-600 line-clamp-3 mt-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-gray-100 mt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setPreviewArticle(article)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:text-emeraldAccent transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Pratinjau
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(article)}
                    className="p-2 text-gray-500 hover:text-forest-800 hover:bg-forest-50 rounded-lg transition-colors"
                    title="Ubah Berita"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(article)}
                    className="p-2 text-gray-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                    title="Hapus Berita"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {showEditorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 relative my-8">
            <button
              type="button"
              onClick={() => setShowEditorModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-extrabold text-forest-950 mb-1">
              {editingId ? 'Ubah Artikel Berita' : 'Tulis Artikel Berita Baru'}
            </h3>
            <p className="text-xs text-gray-500 mb-6">
              Lengkapi formulir di bawah ini untuk menerbitkan berita ke landing page
            </p>

            <form onSubmit={handleSaveArticle} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Judul Artikel *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Inovasi Sirkular Baru dari GreenLoop..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Ringkasan / Cuplikan Singkat
                </label>
                <textarea
                  rows={2}
                  placeholder="Ringkasan 1-2 kalimat untuk kartu depan..."
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Isi Konten Berita Lengkap *
                </label>
                <textarea
                  rows={6}
                  required
                  placeholder="Tuliskan berita lengkap di sini..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              {/* Thumbnail Upload */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Thumbnail Gambar
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0">
                    <Image
                      src={thumbnailPath || '/images/hero-facility.png'}
                      alt="Thumbnail preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs font-bold border border-forest-200 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingImage ? 'Mengunggah...' : 'Unggah File Media Lokal'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[11px] text-gray-400 mt-1.5">
                      Disimpan di <code className="bg-gray-100 px-1 py-0.5 rounded">public/uploads/</code>. Maksimal 5 MB (JPG/PNG/WebP).
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Radio */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Status Publikasi
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={status === 'published'}
                      onChange={() => setStatus('published')}
                      className="text-forest-800 focus:ring-forest-700"
                    />
                    Terbitkan Langsung (Live)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="draft"
                      checked={status === 'draft'}
                      onChange={() => setStatus('draft')}
                      className="text-forest-800 focus:ring-forest-700"
                    />
                    Simpan sebagai Draft
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditorModal(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingArticle || uploadingImage}
                  className="px-6 py-2.5 text-sm font-bold text-white bg-forest-800 hover:bg-forest-700 rounded-xl shadow disabled:opacity-50 flex items-center gap-2"
                >
                  {savingArticle && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 relative my-8">
            <button
              type="button"
              onClick={() => setPreviewArticle(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="inline-block bg-forest-100 text-forest-800 text-xs font-bold px-3 py-1 rounded-full mb-3">
              Pratinjau Berita
            </span>

            <h3 className="text-xl sm:text-2xl font-extrabold text-forest-950 mb-3 leading-snug">
              {previewArticle.title}
            </h3>

            <div className="relative w-full h-64 rounded-2xl overflow-hidden mb-6 bg-gray-100">
              <Image
                src={previewArticle.thumbnail_path || '/images/hero-facility.png'}
                alt={previewArticle.title}
                fill
                className="object-cover"
              />
            </div>

            <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {previewArticle.content}
            </p>

            <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewArticle(null)}
                className="px-6 py-2 text-sm font-bold text-white bg-forest-800 hover:bg-forest-700 rounded-xl"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

