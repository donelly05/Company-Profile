'use client'

import { useState, useEffect } from 'react'
import {
  PackageCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  MessageCircle,
  Calendar,
  MapPin,
  User,
  Phone,
  RefreshCw,
  AlertCircle,
  Check,
  X,
  FileText,
  DollarSign,
} from 'lucide-react'
import { Order } from '@/lib/db'

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<'all' | 'menunggu_konfirmasi' | 'dikonfirmasi' | 'dibatalkan'>('all')

  // Modal Cancel
  const [selectedOrderForCancel, setSelectedOrderForCancel] = useState<Order | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/orders')
      const data = await res.json()
      if (data.success && data.data) {
        setOrders(data.data)
      }
    } catch (err) {
      console.error('Gagal mengambil daftar pesanan:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  const handleUpdateStatus = async (orderId: string, status: Order['status'], adminNotes = '') => {
    setUpdatingId(orderId)
    setFeedbackMsg(null)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, admin_notes: adminNotes }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Gagal memperbarui status')
      }

      setFeedbackMsg({
        type: 'success',
        text: `Pesanan #${orderId} berhasil ${status === 'dikonfirmasi' ? 'dikonfirmasi' : 'dibatalkan'}.`,
      })

      // Update state lokal
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status, admin_notes: adminNotes, updated_at: new Date().toISOString() } : o))
      )

      if (selectedOrderForCancel) {
        setSelectedOrderForCancel(null)
        setCancelReason('')
      }
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Terjadi kesalahan sistem.' })
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredOrders = orders.filter((o) => {
    const matchesFilter = activeFilter === 'all' || o.status === activeFilter
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      o.id.toLowerCase().includes(q) ||
      o.contact_name.toLowerCase().includes(q) ||
      o.whatsapp_number.includes(q) ||
      o.service_name.toLowerCase().includes(q) ||
      o.pickup_address.toLowerCase().includes(q)

    return matchesFilter && matchesSearch
  })

  const pendingCount = orders.filter((o) => o.status === 'menunggu_konfirmasi').length
  const confirmedCount = orders.filter((o) => o.status === 'dikonfirmasi').length
  const cancelledCount = orders.filter((o) => o.status === 'dibatalkan').length
  const totalDeposit = orders
    .filter((o) => o.status === 'dikonfirmasi')
    .reduce((acc, curr) => acc + (curr.total_amount || 0), 0)

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Manajemen Pesanan Masuk</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Verifikasi transfer pembayaran QRIS pelanggan dan kelola status jadwal penjemputan armada.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Muat Ulang Data</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Total Pesanan</span>
            <span className="w-8 h-8 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center">
              <PackageCheck className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-gray-900 mt-2">{orders.length}</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-800">Menunggu Konfirmasi</span>
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-amber-900 mt-2">{pendingCount}</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-800">Dikonfirmasi</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-leaf flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-forest-900 mt-2">{confirmedCount}</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Deposit Dikonfirmasi</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-forest-900 mt-2 truncate">
            {formatRupiah(totalDeposit)}
          </p>
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`p-4 rounded-xl text-sm flex items-center justify-between ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-forest-900'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-leaf" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID tiket, nama pelanggan, no WA, atau lokasi..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf bg-gray-50/50"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-forest-900 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Semua ({orders.length})
          </button>
          <button
            onClick={() => setActiveFilter('menunggu_konfirmasi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'menunggu_konfirmasi'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-gray-600 hover:text-amber-800 hover:bg-amber-50'
            }`}
          >
            Menunggu ({pendingCount})
          </button>
          <button
            onClick={() => setActiveFilter('dikonfirmasi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'dikonfirmasi'
                ? 'bg-leaf text-white shadow-xs'
                : 'text-gray-600 hover:text-leaf hover:bg-emerald-50'
            }`}
          >
            Dikonfirmasi ({confirmedCount})
          </button>
          <button
            onClick={() => setActiveFilter('dibatalkan')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'dibatalkan'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-red-700 hover:bg-red-50'
            }`}
          >
            Dibatalkan ({cancelledCount})
          </button>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 text-gray-400 text-sm">
          <div className="inline-block animate-spin w-6 h-6 border-2 border-leaf border-t-transparent rounded-full mb-2" />
          <p>Memuat data pesanan...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 text-gray-500 text-sm">
          <PackageCheck className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="font-semibold text-gray-700">Tidak ada tiket pesanan ditemukan.</p>
          <p className="text-xs text-gray-400 mt-1">
            {searchQuery ? 'Coba ganti kata kunci pencarian Anda.' : 'Belum ada pesanan masuk pada filter ini.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => {
            // Bersihkan nomor WhatsApp untuk link wa.me
            let cleanPhone = ord.whatsapp_number.replace(/[^0-9]/g, '')
            if (cleanPhone.startsWith('0')) {
              cleanPhone = '62' + cleanPhone.slice(1)
            }

            const waChatUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
              `Halo Bpk/Ibu ${ord.contact_name}, kami dari Tim GreenLoop ingin mengonfirmasi jadwal penjemputan limbah #${ord.id} (${ord.service_name}) pada tanggal ${ord.pickup_date} (${ord.pickup_time})...`
            )}`

            const isUpdating = updatingId === ord.id

            return (
              <div
                key={ord.id}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-xs hover:border-gray-300 transition-all"
              >
                {/* Order Top Meta */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg">
                      #{ord.id}
                    </span>
                    <span className="text-xs text-gray-400">
                      Dibuat:{' '}
                      {new Date(ord.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div>
                    {ord.status === 'dikonfirmasi' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-leaf" />
                        Pembayaran Dikonfirmasi
                      </span>
                    )}
                    {ord.status === 'menunggu_konfirmasi' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Menunggu Konfirmasi
                      </span>
                    )}
                    {ord.status === 'dibatalkan' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                        <XCircle className="w-3.5 h-3.5 text-red-600" />
                        Dibatalkan
                      </span>
                    )}
                  </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Left Column: Service & Customer */}
                  <div className="lg:col-span-8 space-y-2.5 text-xs text-gray-600">
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-bold text-base text-gray-900">{ord.service_name}</h3>
                      <span className="font-bold text-sm text-forest-800">
                        Deposit: {formatRupiah(ord.total_amount)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>
                          <strong className="text-gray-700">Pelanggan:</strong> {ord.contact_name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>
                          <strong className="text-gray-700">WhatsApp:</strong>{' '}
                          <a
                            href={waChatUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-leaf hover:underline font-medium"
                          >
                            {ord.whatsapp_number}
                          </a>
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>
                          <strong className="text-gray-700">Jadwal:</strong> {ord.pickup_date} ({ord.pickup_time})
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <PackageCheck className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>
                          <strong className="text-gray-700">Muatan:</strong> {ord.volume_estimate}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 pt-1 border-t border-gray-100">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="text-gray-700">Alamat Penjemputan:</strong> {ord.pickup_address}
                      </div>
                    </div>

                    {ord.notes && (
                      <div className="flex items-start gap-2 bg-slate-50 p-2 rounded-lg text-slate-700">
                        <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <strong>Catatan Pelanggan:</strong> {ord.notes}
                        </div>
                      </div>
                    )}

                    {ord.admin_notes && (
                      <div className="bg-amber-50 border border-amber-200 p-2 rounded-lg text-amber-900">
                        <strong>Catatan Admin:</strong> {ord.admin_notes}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Action Buttons */}
                  <div className="lg:col-span-4 flex flex-col gap-2 pt-2 lg:pt-0 lg:border-l lg:border-gray-100 lg:pl-5">
                    {/* Tombol Konfirmasi Pembayaran */}
                    {ord.status === 'menunggu_konfirmasi' && (
                      <button
                        onClick={() => handleUpdateStatus(ord.id, 'dikonfirmasi')}
                        disabled={isUpdating}
                        className="w-full py-2.5 px-3 rounded-xl bg-leaf hover:bg-forest-700 text-white text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        <span>{isUpdating ? 'Memproses...' : 'Konfirmasi Pembayaran'}</span>
                      </button>
                    )}

                    {/* Pintasan WhatsApp */}
                    <a
                      href={waChatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <span>Hubungi via WhatsApp</span>
                    </a>

                    {/* Tombol Tolak / Batalkan */}
                    {ord.status !== 'dibatalkan' && (
                      <button
                        onClick={() => {
                          setSelectedOrderForCancel(ord)
                          setCancelReason('')
                        }}
                        disabled={isUpdating}
                        className="w-full py-2 px-3 rounded-xl bg-white hover:bg-red-50 border border-gray-200 hover:border-red-200 text-gray-600 hover:text-red-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Tolak / Batalkan</span>
                      </button>
                    )}

                    {/* Jika dibatalkan, beri opsi kembalikan ke aktif bila diperlukan */}
                    {ord.status === 'dibatalkan' && (
                      <button
                        onClick={() => handleUpdateStatus(ord.id, 'menunggu_konfirmasi', '')}
                        disabled={isUpdating}
                        className="w-full py-2 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Aktifkan Kembali</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal Batalkan Pesanan */}
      {selectedOrderForCancel && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="font-bold text-base text-gray-900">Batalkan Pesanan #{selectedOrderForCancel.id}</h3>
              <button
                onClick={() => setSelectedOrderForCancel(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600 mb-4">
              Silakan tuliskan alasan pembatalan tiket pesanan ini. Catatan ini akan ditampilkan kepada pelanggan di portal
              "Pesanan Anda".
            </p>

            <div className="space-y-3 mb-5">
              <label htmlFor="cancelReasonInput" className="block text-xs font-semibold text-gray-700">
                Alasan Pembatalan / Catatan Admin *
              </label>
              <textarea
                id="cancelReasonInput"
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Contoh: Bukti transfer QRIS tidak sesuai dengan nominal tiket deposit, atau lokasi alamat penjemputan di luar jangkauan operasional armada saat ini."
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedOrderForCancel(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleUpdateStatus(selectedOrderForCancel.id, 'dibatalkan', cancelReason)}
                disabled={!cancelReason.trim() || updatingId === selectedOrderForCancel.id}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 transition-colors shadow-xs"
              >
                {updatingId === selectedOrderForCancel.id ? 'Memproses...' : 'Konfirmasi Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
