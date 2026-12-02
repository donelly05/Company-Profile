'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { siteConfig } from '@/config/site'
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  FileText,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Truck,
  Sparkles,
  LogIn,
} from 'lucide-react'

const VOLUME_OPTIONS = [
  { id: 'v1', label: '< 50 kg (Kantong / Karung Kecil)', desc: 'Cocok untuk limbah kantor harian atau e-waste perorangan' },
  { id: 'v2', label: '50 - 200 kg (Pick-up Bak)', desc: 'Cocok untuk limbah restoran, ruko, atau gudang kecil' },
  { id: 'v3', label: '200 - 500 kg (Truk Engkel)', desc: 'Cocok untuk gedung perkantoran, hotel, atau pabrik ringan' },
  { id: 'v4', label: '> 500 kg / Armada Truk Fuso', desc: 'Cocok untuk kawasan industri atau pembersihan fasilitas besar' },
]

const TIME_SLOTS = [
  { id: 't1', label: 'Pagi (08:00 - 12:00 WIB)', desc: 'Armada sesi pertama' },
  { id: 't2', label: 'Siang (13:00 - 17:00 WIB)', desc: 'Armada sesi kedua' },
]

export default function BookingForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryService = searchParams.get('service')

  const [currentUser, setCurrentUser] = useState<any>(null)
  const [authChecked, setAuthChecked] = useState(false)

  // Form states
  const [selectedServiceId, setSelectedServiceId] = useState(queryService || 'korporasi')
  const [volumeEstimate, setVolumeEstimate] = useState(VOLUME_OPTIONS[1].label)
  const [pickupDate, setPickupDate] = useState('')
  const [pickupTime, setPickupTime] = useState(TIME_SLOTS[0].label)
  const [pickupAddress, setPickupAddress] = useState('')
  const [contactName, setContactName] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [notes, setNotes] = useState('')

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Set minimum date to tomorrow
  const minDate = new Date()
  minDate.setDate(minDate.getDate() + 1)
  const minDateString = minDate.toISOString().split('T')[0]

  useEffect(() => {
    // Cek status sesi pengguna
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((res) => {
        if ((res.authenticated || res.success) && res.user) {
          setCurrentUser(res.user)
          setContactName(res.user.name || '')
        }
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true))

    // Set default pickup date ke besok
    setPickupDate(minDateString)
  }, [minDateString])

  useEffect(() => {
    if (queryService && siteConfig.services.some((s) => s.id === queryService)) {
      setSelectedServiceId(queryService)
    }
  }, [queryService])

  const selectedService = siteConfig.services.find((s) => s.id === selectedServiceId) || siteConfig.services[0]

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!currentUser) {
      router.push(`/login?callbackUrl=${encodeURIComponent('/booking?service=' + selectedServiceId)}`)
      return
    }

    if (!pickupDate || !pickupTime || !pickupAddress.trim() || !contactName.trim() || !whatsappNumber.trim()) {
      setErrorMsg('Mohon lengkapi seluruh kolom formulir bertanda wajib (*).')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: selectedService.id,
          volume_estimate: volumeEstimate,
          pickup_date: pickupDate,
          pickup_time: pickupTime,
          pickup_address: pickupAddress,
          contact_name: contactName,
          whatsapp_number: whatsappNumber,
          notes,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Terjadi kesalahan saat memproses pesanan.')
      }

      // Berhasil, arahkan langsung ke halaman pembayaran QRIS
      router.push(`/payment/${data.order.id}`)
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengirim pesanan. Silakan coba beberapa saat lagi.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-sand flex flex-col selection:bg-leaf selection:text-white">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-forest-800 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-leaf" />
              Sistem Booking Online GreenLoop
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-900 tracking-tight">
              Jadwalkan Penjemputan Limbah
            </h1>
            <p className="mt-2 text-sm sm:text-base text-gray-600">
              Pilih layanan sirkular kami, tentukan lokasi dan tanggal, lalu selesaikan deposit verifikasi melalui QRIS.
            </p>
          </div>

          {/* Auth Warning jika belum login */}
          {authChecked && !currentUser && (
            <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Anda belum masuk ke akun GreenLoop
                  </p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Silakan login terlebih dahulu agar tiket pesanan penjemputan dan nomor resi dapat Anda pantau di menu "Pesanan Anda".
                  </p>
                </div>
              </div>
              <Link
                href={`/login?callbackUrl=${encodeURIComponent('/booking')}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-semibold hover:bg-forest-900 transition-colors shadow-sm flex-shrink-0"
              >
                <LogIn className="w-4 h-4" />
                Masuk / Login
              </Link>
            </div>
          )}

          {errorMsg && (
            <div className="mb-8 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Left Side (Inputs) */}
            <div className="lg:col-span-8 space-y-8">
              {/* Step 1: Pilih Layanan */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 rounded-full bg-forest-800 text-white flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-forest-900">Pilih Jenis Layanan</h2>
                    <p className="text-xs text-gray-500">Tentukan jenis penanganan limbah yang Anda butuhkan</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {siteConfig.services.map((srv) => {
                    const isSelected = selectedServiceId === srv.id
                    return (
                      <div
                        key={srv.id}
                        onClick={() => setSelectedServiceId(srv.id)}
                        className={`p-4 rounded-2xl cursor-pointer border-2 transition-all relative ${
                          isSelected
                            ? 'border-leaf bg-emerald-50/40 shadow-sm'
                            : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50/50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-forest-100 text-forest-800">
                            {srv.tag}
                          </span>
                          {isSelected && <CheckCircle2 className="w-5 h-5 text-leaf" />}
                        </div>
                        <h3 className="font-bold text-forest-900 text-sm mt-2 line-clamp-1">
                          {srv.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {srv.description}
                        </p>
                        <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                          <span className="text-gray-400">Deposit Booking:</span>
                          <span className="font-bold text-forest-800">{formatRupiah(srv.depositAmount)}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Step 2: Estimasi Volume & Waktu */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 rounded-full bg-forest-800 text-white flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-forest-900">Muatan & Jadwal Penjemputan</h2>
                    <p className="text-xs text-gray-500">Bantu tim logistik kami menyiapkan jenis armada yang sesuai</p>
                  </div>
                </div>

                <div className="space-y-5">
                  {/* Estimasi Volume */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-2">
                      Estimasi Berat / Muatan Limbah *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {VOLUME_OPTIONS.map((vol) => (
                        <button
                          key={vol.id}
                          type="button"
                          onClick={() => setVolumeEstimate(vol.label)}
                          className={`text-left p-3 rounded-xl border transition-all text-xs ${
                            volumeEstimate === vol.label
                              ? 'border-leaf bg-emerald-50/50 font-semibold text-forest-900 ring-1 ring-leaf'
                              : 'border-gray-200 text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <div className="font-medium text-forest-900">{vol.label}</div>
                          <div className="text-[11px] text-gray-500 mt-0.5">{vol.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tanggal & Waktu */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pickupDate" className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-leaf" />
                        Tanggal Penjemputan *
                      </label>
                      <input
                        id="pickupDate"
                        type="date"
                        min={minDateString}
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf bg-white"
                      />
                      <span className="text-[11px] text-gray-400 mt-1 block">Minimal H+1 untuk persiapan rute armada</span>
                    </div>

                    <div>
                      <label htmlFor="pickupTime" className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-leaf" />
                        Sesi Jam Penjemputan *
                      </label>
                      <select
                        id="pickupTime"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf bg-white"
                      >
                        {TIME_SLOTS.map((t) => (
                          <option key={t.id} value={t.label}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3: Alamat & Kontak */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 rounded-full bg-forest-800 text-white flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-forest-900">Alamat & Narahubung Penjemputan</h2>
                    <p className="text-xs text-gray-500">Driver kami akan berkoordinasi langsung dengan kontak ini</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="pickupAddress" className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-leaf" />
                      Alamat Penjemputan Lengkap *
                    </label>
                    <textarea
                      id="pickupAddress"
                      rows={3}
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      required
                      placeholder="Contoh: Gedung Artha Graha Lt. 8, Jl. Jend. Sudirman Kav 52-53, Senayan, Kby. Baru, Jakarta Selatan (Patokan: Masuk lewat loading dock utara)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf placeholder:text-gray-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contactName" className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-leaf" />
                        Nama Penanggung Jawab / PIC *
                      </label>
                      <input
                        id="contactName"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        required
                        placeholder="Contoh: Budi Santoso"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf placeholder:text-gray-400"
                      />
                    </div>

                    <div>
                      <label htmlFor="whatsappNumber" className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-leaf" />
                        Nomor WhatsApp Aktif *
                      </label>
                      <input
                        id="whatsappNumber"
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        required
                        placeholder="Contoh: 081234567890"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="notes" className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-leaf" />
                      Catatan Tambahan untuk Armada (Opsional)
                    </label>
                    <input
                      id="notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: Butuh surat izin bongkar muat sebelum jam 09:00"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf placeholder:text-gray-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Order Summary Card */}
            <div className="lg:col-span-4 sticky top-28 space-y-6">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-forest-900 text-base mb-4 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-leaf" />
                  Ringkasan Booking Penjemputan
                </h3>

                <div className="space-y-3 text-xs border-b border-gray-100 pb-4 mb-4">
                  <div className="flex justify-between items-start">
                    <span className="text-gray-500">Layanan:</span>
                    <span className="font-bold text-forest-900 text-right max-w-[180px]">
                      {selectedService.title}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Estimasi Berat:</span>
                    <span className="font-medium text-gray-800">{volumeEstimate.split(' ')[0]} {volumeEstimate.split(' ')[1]}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Jadwal Tanggal:</span>
                    <span className="font-medium text-gray-800">{pickupDate || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Sesi Waktu:</span>
                    <span className="font-medium text-gray-800">{pickupTime.split(' ')[0]}</span>
                  </div>
                </div>

                {/* Total Deposit */}
                <div className="space-y-1 mb-5">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs text-gray-500">Total Deposit Tiket:</span>
                    <span className="text-xl font-extrabold text-forest-900">
                      {formatRupiah(selectedService.depositAmount)}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Deposit ini adalah jaminan reservasi slot armada GreenLoop dan akan dipotongkan dari tagihan akhir penimbangan riil.
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-2xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-sm transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? (
                    <span className="inline-block animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <>
                      <span className="text-white font-bold">Lanjut ke Pembayaran QRIS</span>
                      <ArrowRight className="w-4 h-4 text-white" />
                    </>
                  )}
                </button>

                {/* Trust Badge */}
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2.5 text-[11px] text-gray-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Transaksi terverifikasi dengan QRIS Standar Bank Indonesia.</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
