'use client'

import { useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { siteConfig } from '@/config/site'
import { Order } from '@/lib/db'
import {
  QrCode,
  CheckCircle2,
  Clock,
  XCircle,
  Copy,
  Check,
  Calendar,
  MapPin,
  User,
  Phone,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  Download,
  Info,
} from 'lucide-react'

export default function PaymentView({ order: initialOrder }: { order: Order }) {
  const [order] = useState<Order>(initialOrder)
  const [copiedAmount, setCopiedAmount] = useState(false)
  const [copiedId, setCopiedId] = useState(false)

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  const handleCopyAmount = () => {
    navigator.clipboard.writeText(order.total_amount.toString())
    setCopiedAmount(true)
    setTimeout(() => setCopiedAmount(false), 2000)
  }

  const handleCopyId = () => {
    navigator.clipboard.writeText(order.id)
    setCopiedId(true)
    setTimeout(() => setCopiedId(false), 2000)
  }

  // Pesan WhatsApp konfirmasi otomatis
  const waGreeting = encodeURIComponent(
    `Halo Admin GreenLoop, saya ingin mengonfirmasi pembayaran tiket penjemputan limbah:\n\n` +
      `*ID Tiket:* ${order.id}\n` +
      `*Layanan:* ${order.service_name}\n` +
      `*Nama:* ${order.contact_name}\n` +
      `*Nominal:* ${formatRupiah(order.total_amount)}\n` +
      `*Tanggal Pickup:* ${order.pickup_date} (${order.pickup_time})\n\n` +
      `Berikut saya lampirkan bukti transfer QRIS. Mohon bantuannya untuk diverifikasi. Terima kasih!`
  )

  const waUrl = `${siteConfig.contact.whatsappLink}?text=${waGreeting}`

  return (
    <div className="min-h-screen bg-sand flex flex-col selection:bg-leaf selection:text-white">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Status */}
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-forest-800 mb-3">
              <QrCode className="w-3.5 h-3.5 text-leaf" />
              Selesaikan Pembayaran Deposit
            </span>
            <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight">
              Instruksi Pembayaran QRIS
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Pindai kode QRIS di bawah ini menggunakan m-Banking atau e-Wallet pilihan Anda untuk mengamankan slot penjemputan.
            </p>
          </div>

          {/* Alert Status Banner */}
          {order.status === 'dikonfirmasi' && (
            <div className="mb-8 p-5 rounded-2xl bg-emerald-50 border-2 border-leaf text-forest-900 flex items-start gap-4 shadow-sm animate-fade-in">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-base text-forest-900">
                  Selamat, pembayaran Anda telah dikonfirmasi!
                </h3>
                <p className="text-xs sm:text-sm text-forest-800 mt-1 leading-relaxed">
                  Silakan tunggu informasi selanjutnya dari admin melalui email/WhatsApp. Tim armada GreenLoop akan menghubungi Anda H-1 sebelum jadwal penjemputan.
                </p>
                {order.admin_notes && (
                  <div className="mt-2 text-xs bg-emerald-100/60 p-2.5 rounded-lg border border-emerald-200">
                    <span className="font-semibold">Catatan Admin:</span> {order.admin_notes}
                  </div>
                )}
              </div>
            </div>
          )}

          {order.status === 'menunggu_konfirmasi' && (
            <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 shadow-sm">
              <Clock className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold">Menunggu Konfirmasi Pembayaran</p>
                <p className="text-amber-800 mt-0.5">
                  Tiket reservasi Anda telah berhasil dibuat. Silakan selesaikan pembayaran QRIS, lalu kirimkan bukti transfer kepada admin kami melalui WhatsApp untuk aktivasi jadwal armada.
                </p>
              </div>
            </div>
          )}

          {order.status === 'dibatalkan' && (
            <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-3 shadow-sm">
              <XCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold">Pesanan Dibatalkan</p>
                <p className="text-red-800 mt-0.5">
                  {order.admin_notes || 'Pesanan ini telah dibatalkan oleh admin atau pengguna.'}
                </p>
              </div>
            </div>
          )}

          {/* Main Grid: QRIS Card + Details */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Left Column: QRIS Slot / Spot */}
            <div className="md:col-span-6 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 flex flex-col items-center text-center">
              {/* Badge Tempat QRIS */}
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700 uppercase tracking-wider mb-4">
                <Info className="w-3 h-3 text-leaf" />
                Slot QRIS Resmi Nasional
              </div>

              {/* Tempat Gambar QRIS */}
              <div className="relative group max-w-[320px] w-full rounded-2xl overflow-hidden border-2 border-gray-200 shadow-md bg-white p-2">
                <img
                  src={siteConfig.qris.image}
                  alt="QRIS Pembayaran GreenLoop"
                  className="w-full h-auto object-contain rounded-xl"
                />
              </div>

              {/* Merchant Details */}
              <div className="mt-4 space-y-1">
                <p className="font-extrabold text-forest-900 text-base">{siteConfig.qris.merchantName}</p>
                <p className="text-xs text-gray-500 font-mono">NMID: {siteConfig.qris.nmid}</p>
              </div>

              {/* Action: Unduh QRIS */}
              <a
                href={siteConfig.qris.image}
                download="QRIS-GreenLoop.svg"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-leaf hover:text-forest-800 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Simpan / Unduh Gambar QRIS
              </a>

              {/* Info Box untuk Desainer / Pemilik Website */}
              <div className="mt-6 p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-[11px] text-left text-forest-800 leading-relaxed">
                <span className="font-bold block mb-0.5">💡 Catatan Penempatan QRIS:</span>
                Ini adalah slot display QRIS resmi. Anda dapat menaruh gambar QRIS asli usaha Anda sewaktu-waktu di file{' '}
                <code className="bg-white px-1 py-0.5 rounded text-leaf font-mono">public/images/qris-placeholder.svg</code>{' '}
                atau memperbarui konfigurasi di <code className="bg-white px-1 py-0.5 rounded text-leaf font-mono">src/config/site.ts</code>.
              </div>
            </div>

            {/* Right Column: Order Details & Payment Guide */}
            <div className="md:col-span-6 space-y-6">
              {/* Box Rincian Tiket */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                  <div>
                    <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
                      Kode Tiket Pemesanan
                    </span>
                    <span className="font-mono font-bold text-lg text-forest-900">{order.id}</span>
                  </div>
                  <button
                    onClick={handleCopyId}
                    className="p-2 rounded-xl text-gray-500 hover:text-leaf hover:bg-emerald-50 transition-colors cursor-pointer"
                    title="Salin ID Pesanan"
                  >
                    {copiedId ? <Check className="w-4 h-4 text-leaf" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                {/* Amount to Pay */}
                <div className="bg-sand/70 rounded-2xl p-4 border border-emerald-100 mb-5 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-gray-500 block">Total Nominal Deposit:</span>
                    <span className="text-2xl font-black text-forest-900 tracking-tight">
                      {formatRupiah(order.total_amount)}
                    </span>
                  </div>
                  <button
                    onClick={handleCopyAmount}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-forest-800 hover:bg-emerald-50 hover:border-leaf transition-all shadow-sm cursor-pointer"
                  >
                    {copiedAmount ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-leaf" />
                        <span className="text-leaf">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-gray-500" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Service & Pickup Meta */}
                <div className="space-y-3 text-xs text-gray-600">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-leaf mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-bold text-gray-800">Layanan: </span>
                      {order.service_name}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-leaf mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-bold text-gray-800">Jadwal: </span>
                      {order.pickup_date} ({order.pickup_time})
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-leaf mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-bold text-gray-800">Lokasi: </span>
                      {order.pickup_address}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <User className="w-4 h-4 text-leaf mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-bold text-gray-800">Narahubung: </span>
                      {order.contact_name} ({order.whatsapp_number})
                    </div>
                  </div>
                </div>
              </div>

              {/* Box Cara Bayar */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-gray-100">
                <h3 className="font-bold text-sm text-forest-900 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-leaf" />
                  Langkah Pembayaran
                </h3>

                <ol className="space-y-2 text-xs text-gray-600 list-decimal list-inside leading-relaxed">
                  {siteConfig.qris.instructions.map((step, idx) => (
                    <li key={idx} className="pl-1">
                      <span className="text-gray-700">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim Bukti Pembayaran via WhatsApp</span>
                </a>

                <Link
                  href="/orders"
                  className="w-full py-3 px-4 rounded-2xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <span>Lihat Riwayat & Status di "Pesanan Anda"</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
