'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  PackageCheck,
  Clock,
  CheckCircle2,
  CalendarPlus,
  ArrowRight,
  QrCode,
  Calendar,
  MapPin,
  Leaf,
  MessageCircle,
  Truck,
  Sparkles,
} from 'lucide-react'
import { Order } from '@/lib/db'
import { siteConfig } from '@/config/site'

export default function UserDashboardView({
  user,
  initialOrders,
}: {
  user: { id: string; name: string; email: string; role_name: string }
  initialOrders: Order[]
}) {
  const [orders] = useState<Order[]>(initialOrders)

  const pendingCount = orders.filter((o) => o.status === 'menunggu_konfirmasi').length
  const confirmedCount = orders.filter((o) => o.status === 'dikonfirmasi').length

  const latestOrder = orders.length > 0 ? orders[0] : null

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  // Estimasi dampak lingkungan
  const estimatedWasteKg = orders.reduce((acc, curr) => {
    if (curr.volume_estimate.includes('500')) return acc + 600
    if (curr.volume_estimate.includes('200')) return acc + 250
    if (curr.volume_estimate.includes('50')) return acc + 100
    return acc + 30
  }, 0)

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-700/80 text-emerald-300 text-xs font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Portal Pengguna Aktif
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Selamat Datang, {user.name} 👋
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-gray-200 leading-relaxed">
            Pantau status reservasi armada, selesaikan pembayaran QRIS, dan jadwalkan penjemputan limbah daur ulang Anda dengan mudah.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-leaf hover:bg-forest-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-colors"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Jadwalkan Penjemputan Baru</span>
            </Link>
            <Link
              href="/user/orders"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm transition-colors border border-white/20"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Lihat Semua Tiket ({orders.length})</span>
            </Link>
          </div>
        </div>

        {/* Decorative background shape */}
        <div className="absolute right-0 bottom-0 translate-x-10 translate-y-10 w-64 h-64 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Total Tiket</span>
            <span className="w-8 h-8 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center">
              <PackageCheck className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-forest-950 mt-2">{orders.length}</p>
          <span className="text-[11px] text-gray-400 mt-1 block">Pesanan tercatat</span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200 bg-amber-50/20 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-800">Menunggu QRIS</span>
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-amber-900 mt-2">{pendingCount}</p>
          <span className="text-[11px] text-amber-700 mt-1 block">Perlu konfirmasi</span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-200 bg-emerald-50/20 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-800">Dikonfirmasi</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-leaf flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-forest-900 mt-2">{confirmedCount}</p>
          <span className="text-[11px] text-emerald-700 mt-1 block">Siap dijemput</span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Dampak Sirkular</span>
            <span className="w-8 h-8 rounded-xl bg-forest-50 text-emerald-700 flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-black text-forest-900 mt-2">~{estimatedWasteKg} kg</p>
          <span className="text-[11px] text-emerald-800 font-semibold mt-1 block">Limbah terkelola</span>
        </div>
      </div>

      {/* Latest Order Live Tracker */}
      {latestOrder && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/80 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4 mb-5">
            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                Tiket Pesanan Terkini
              </span>
              <h2 className="text-lg font-bold text-forest-900 mt-0.5">
                {latestOrder.service_name} (#{latestOrder.id})
              </h2>
            </div>

            <div>
              {latestOrder.status === 'dikonfirmasi' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-leaf" />
                  Pembayaran Dikonfirmasi
                </span>
              ) : latestOrder.status === 'menunggu_konfirmasi' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  Menunggu Pembayaran QRIS
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                  Dibatalkan
                </span>
              )}
            </div>
          </div>

          {/* Stepper Progres */}
          <div className="py-4 px-2">
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="space-y-2">
                <div className="w-8 h-8 mx-auto rounded-full bg-leaf text-white flex items-center justify-center font-bold text-xs">
                  ✓
                </div>
                <p className="font-bold text-forest-900 text-[11px]">Tiket Dibuat</p>
              </div>

              <div className="space-y-2">
                <div
                  className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center font-bold text-xs ${
                    latestOrder.status === 'dikonfirmasi'
                      ? 'bg-leaf text-white'
                      : 'bg-amber-100 text-amber-800 ring-2 ring-amber-300'
                  }`}
                >
                  {latestOrder.status === 'dikonfirmasi' ? '✓' : '2'}
                </div>
                <p className="font-bold text-forest-900 text-[11px]">Deposit QRIS</p>
              </div>

              <div className="space-y-2">
                <div
                  className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center font-bold text-xs ${
                    latestOrder.status === 'dikonfirmasi'
                      ? 'bg-leaf text-white'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {latestOrder.status === 'dikonfirmasi' ? '✓' : '3'}
                </div>
                <p className="font-bold text-forest-900 text-[11px]">Verifikasi Admin</p>
              </div>

              <div className="space-y-2">
                <div
                  className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center font-bold text-xs ${
                    latestOrder.status === 'dikonfirmasi'
                      ? 'bg-forest-800 text-white animate-pulse'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                </div>
                <p className="font-bold text-forest-900 text-[11px]">Jadwal Armada</p>
              </div>
            </div>
          </div>

          {/* Order Meta details */}
          <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-leaf flex-shrink-0" />
              <span>
                <strong>Jadwal:</strong> {latestOrder.pickup_date} ({latestOrder.pickup_time})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-leaf flex-shrink-0" />
              <span className="truncate">
                <strong>Alamat:</strong> {latestOrder.pickup_address}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-leaf flex-shrink-0" />
              <span>
                <strong>Total Deposit:</strong> {formatRupiah(latestOrder.total_amount)}
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-3 pt-3">
            <Link
              href={`/payment/${latestOrder.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs transition-colors shadow-xs"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Buka QRIS & Panduan Bayar</span>
            </Link>
          </div>
        </div>
      )}

      {/* Services Quick Selection */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-forest-900">Pilih Layanan Penjemputan Limbah</h2>
            <p className="text-xs text-gray-500 mt-0.5">Jadwalkan penjemputan limbah dengan estimasi deposit transparan</p>
          </div>
          <Link
            href="/booking"
            className="text-xs font-bold text-leaf hover:text-forest-800 inline-flex items-center gap-1"
          >
            Form Lengkap <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {siteConfig.services.slice(0, 6).map((srv) => (
            <div
              key={srv.id}
              className="p-4 rounded-2xl border border-gray-200/80 hover:border-leaf hover:bg-emerald-50/30 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-forest-800 bg-sand px-2 py-0.5 rounded-full inline-block mb-2">
                  {srv.tag}
                </span>
                <h3 className="font-bold text-sm text-forest-900">{srv.title}</h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{srv.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="font-bold text-xs text-forest-800">{formatRupiah(srv.depositAmount)}</span>
                <Link
                  href={`/booking?service=${srv.id}`}
                  className="px-3 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1"
                >
                  <span>Pesan</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Service Banner */}
      <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <MessageCircle className="w-5 h-5 text-emerald-700 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-bold text-sm text-forest-900">Butuh Bantuan atau Koordinasi Armada?</h3>
            <p className="text-xs text-gray-600 mt-0.5">
              Tim Customer Support GreenLoop siap melayani pertanyaan seputar deposit QRIS, sertifikat ESG, dan jadwal armada penjemputan.
            </p>
          </div>
        </div>

        <a
          href={siteConfig.contact.whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs flex-shrink-0 self-start sm:self-auto"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Chat WhatsApp CS</span>
        </a>
      </div>
    </div>
  )
}
