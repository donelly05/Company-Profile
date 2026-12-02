'use client'

import { useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Order } from '@/lib/db'
import { siteConfig } from '@/config/site'
import {
  PackageCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  MapPin,
  QrCode,
  MessageCircle,
  Plus,
  ArrowRight,
  Sparkles,
} from 'lucide-react'

export default function OrdersView({
  initialOrders,
  userName,
}: {
  initialOrders: Order[]
  userName: string
}) {
  const [orders] = useState<Order[]>(initialOrders)
  const [activeTab, setActiveTab] = useState<'all' | 'menunggu_konfirmasi' | 'dikonfirmasi' | 'dibatalkan'>('all')

  const filteredOrders = orders.filter((o) => {
    if (activeTab === 'all') return true
    return o.status === activeTab
  })

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  const confirmedCount = orders.filter((o) => o.status === 'dikonfirmasi').length
  const pendingCount = orders.filter((o) => o.status === 'menunggu_konfirmasi').length

  return (
    <div className="min-h-screen bg-sand flex flex-col selection:bg-leaf selection:text-white">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-forest-800 mb-2">
                <PackageCheck className="w-3.5 h-3.5 text-leaf" />
                Portal Pelacakan Pesanan
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
                Pesanan Anda, {userName.split(' ')[0]}
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Pantau verifikasi deposit QRIS dan persiapan armada penjemputan limbah Anda.
              </p>
            </div>

            <Link
              href="/booking"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-leaf hover:bg-forest-800 text-white font-bold text-xs sm:text-sm transition-all shadow-sm hover:shadow-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Pesanan Baru</span>
            </Link>
          </div>

          {/* Banner Notifikasi jika ada pesanan yang sudah dikonfirmasi */}
          {confirmedCount > 0 && (
            <div className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 text-forest-900 flex items-start gap-3.5 shadow-sm">
              <Sparkles className="w-5 h-5 text-leaf mt-0.5 flex-shrink-0 animate-pulse" />
              <div>
                <p className="font-bold text-sm text-forest-900">
                  Kabar Baik! Anda memiliki {confirmedCount} tiket pesanan yang telah dikonfirmasi.
                </p>
                <p className="text-xs text-forest-800 mt-0.5 leading-relaxed">
                  Selamat, pembayaran Anda telah dikonfirmasi! Silakan tunggu informasi selanjutnya dari admin melalui email/WhatsApp. Tim armada GreenLoop segera merapat sesuai jadwal.
                </p>
              </div>
            </div>
          )}

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 border-b border-gray-200 pb-3 mb-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'text-gray-600 hover:text-forest-900 hover:bg-gray-100'
              }`}
            >
              Semua ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('menunggu_konfirmasi')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'menunggu_konfirmasi'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-amber-700 hover:bg-amber-50'
              }`}
            >
              Menunggu Konfirmasi ({pendingCount})
            </button>
            <button
              onClick={() => setActiveTab('dikonfirmasi')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'dikonfirmasi'
                  ? 'bg-leaf text-white shadow-sm'
                  : 'text-gray-600 hover:text-leaf hover:bg-emerald-50'
              }`}
            >
              Dikonfirmasi ({confirmedCount})
            </button>
            <button
              onClick={() => setActiveTab('dibatalkan')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'dibatalkan'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-red-700 hover:bg-red-50'
              }`}
            >
              Dibatalkan ({orders.filter((o) => o.status === 'dibatalkan').length})
            </button>
          </div>

          {/* Order List */}
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm max-w-md mx-auto my-12">
              <div className="w-16 h-16 rounded-full bg-sand text-leaf flex items-center justify-center mx-auto mb-4">
                <PackageCheck className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-forest-900">Belum Ada Pesanan</h3>
              <p className="text-xs text-gray-500 mt-1 mb-6">
                {activeTab === 'all'
                  ? 'Anda belum memiliki tiket penjemputan limbah. Jadwalkan armada GreenLoop sekarang!'
                  : `Tidak ada pesanan dengan status "${activeTab.replace('_', ' ')}".`}
              </p>
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-800 text-white text-xs font-bold hover:bg-forest-900 transition-colors shadow-sm"
              >
                <span>Jadwalkan Penjemputan</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((ord) => {
                const waUrl = `${siteConfig.contact.whatsappLink}?text=${encodeURIComponent(
                  `Halo Admin GreenLoop, saya ingin menanyakan progres tiket #${ord.id} (${ord.service_name}) untuk penjemputan tanggal ${ord.pickup_date}.`
                )}`

                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:border-gray-200 transition-all"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-sm bg-sand px-3 py-1 rounded-xl text-forest-900 border border-emerald-100">
                          {ord.id}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(ord.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      {/* Status Badges */}
                      <div>
                        {ord.status === 'dikonfirmasi' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Dikonfirmasi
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

                    {/* Middle Info */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-8 space-y-2">
                        <h3 className="font-bold text-base text-forest-900">
                          {ord.service_name}
                        </h3>

                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-gray-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-leaf" />
                            {ord.pickup_date} ({ord.pickup_time})
                          </span>
                          <span>•</span>
                          <span>Muatan: {ord.volume_estimate}</span>
                          <span>•</span>
                          <span className="font-semibold text-forest-800">
                            Deposit: {formatRupiah(ord.total_amount)}
                          </span>
                        </div>

                        <div className="flex items-start gap-1 text-xs text-gray-500">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                          <span className="line-clamp-1">{ord.pickup_address}</span>
                        </div>

                        {/* Banner Konfirmasi per item */}
                        {ord.status === 'dikonfirmasi' && (
                          <p className="text-[11px] text-emerald-700 bg-emerald-50/60 p-2 rounded-xl border border-emerald-100 font-medium">
                            ✓ Selamat, pembayaran Anda telah dikonfirmasi! Silakan tunggu informasi selanjutnya dari admin melalui email/WhatsApp.
                          </p>
                        )}

                        {ord.status === 'dibatalkan' && ord.admin_notes && (
                          <p className="text-[11px] text-red-700 bg-red-50/60 p-2 rounded-xl border border-red-100">
                            Alasan pembatalan: {ord.admin_notes}
                          </p>
                        )}
                      </div>

                      {/* Right Actions */}
                      <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col items-stretch gap-2 justify-end">
                        <Link
                          href={`/payment/${ord.id}`}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold transition-colors shadow-sm"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Lihat QRIS & Detail</span>
                        </Link>

                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 text-xs font-semibold text-gray-700 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Hubungi Admin</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
